import { createHash } from 'node:crypto';
import { mkdir, readdir, rename, rm, stat, utimes, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { isValidMp3Buffer } from './voiceProfiles.mjs';

export class TtsHttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function sha256Hex(value) {
  return createHash('sha256').update(value).digest('hex');
}

export function createTtsService({ config, catalog, limiter, fetchImpl = fetch }) {
  const inFlight = new Map();
  let writesSinceEvict = 0;
  let evicting = false;

  function withGroupId(path) {
    return config.groupId
      ? `${config.apiBase}${path}?GroupId=${encodeURIComponent(config.groupId)}`
      : `${config.apiBase}${path}`;
  }

  function resolveClipPath(cacheName, line) {
    const profile = config.roleProfiles[line.role] || config.roleProfiles.narrator;
    const nameKey = sha256Hex(cacheName).slice(0, 24);
    const voiceSig = sha256Hex(
      `${config.model}|${profile.voice_id}|${profile.speed}|${profile.pitch}|${profile.emotion}`,
    ).slice(0, 10);
    return {
      profile,
      nameDir: join(config.cacheDir, nameKey),
      filePath: join(config.cacheDir, nameKey, `${line.id}-${voiceSig}.mp3`),
    };
  }

  async function fileExists(filePath) {
    try {
      const info = await stat(filePath);
      return info.isFile() && info.size >= 512;
    } catch {
      return false;
    }
  }

  async function touchQuietly(filePath) {
    try {
      const now = new Date();
      await utimes(filePath, now, now);
    } catch {
      /* best effort for LRU */
    }
  }

  async function maybeEvictCache() {
    if (evicting || config.maxCacheBytes <= 0) return;
    evicting = true;
    try {
      const entries = await readdir(config.cacheDir, { withFileTypes: true }).catch(() => []);
      const nameStats = [];
      let totalBytes = 0;

      for (const entry of entries) {
        if (!entry.isDirectory()) continue;
        const dirPath = join(config.cacheDir, entry.name);
        const files = await readdir(dirPath, { withFileTypes: true }).catch(() => []);
        let dirBytes = 0;
        let latestAtimeMs = 0;
        for (const file of files) {
          if (!file.isFile()) continue;
          const info = await stat(join(dirPath, file.name)).catch(() => null);
          if (!info) continue;
          dirBytes += info.size;
          latestAtimeMs = Math.max(latestAtimeMs, info.atimeMs || info.mtimeMs);
        }
        totalBytes += dirBytes;
        nameStats.push({ dirPath, dirBytes, latestAtimeMs });
      }

      if (totalBytes <= config.maxCacheBytes) return;
      nameStats.sort((a, b) => a.latestAtimeMs - b.latestAtimeMs);
      const targetBytes = Math.floor(config.maxCacheBytes * 0.85);
      for (const item of nameStats) {
        if (totalBytes <= targetBytes) break;
        await rm(item.dirPath, { recursive: true, force: true });
        totalBytes -= item.dirBytes;
      }
    } finally {
      evicting = false;
    }
  }

  async function callMiniMax(text, profile) {
    if (!config.apiKey) {
      throw new TtsHttpError(503, 'TTS_NOT_CONFIGURED', '语音服务尚未配置密钥，已切换默认配音。');
    }

    const payload = JSON.stringify({
      model: config.model,
      text,
      stream: false,
      language_boost: /[A-Za-z]/.test(text) ? 'auto' : 'Chinese',
      output_format: 'hex',
      voice_setting: {
        voice_id: profile.voice_id,
        speed: profile.speed,
        vol: 1.0,
        pitch: profile.pitch,
        emotion: profile.emotion,
      },
      audio_setting: {
        sample_rate: 32000,
        bitrate: 128000,
        format: 'mp3',
        channel: 1,
      },
      subtitle_enable: false,
    });

    const retryDelays = [1200, 2500];
    for (let attempt = 0; attempt <= retryDelays.length; attempt++) {
      let response;
      let result;
      try {
        response = await fetchImpl(withGroupId('/t2a_v2'), {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${config.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: payload,
          signal: AbortSignal.timeout(25_000),
        });
        result = await response.json();
      } catch {
        if (attempt < retryDelays.length) {
          await new Promise((r) => setTimeout(r, retryDelays[attempt]));
          continue;
        }
        throw new TtsHttpError(502, 'UPSTREAM_UNAVAILABLE', '语音服务暂时繁忙，已切换默认配音。');
      }

      const statusCode = result?.base_resp?.status_code;
      if (response.ok && statusCode === 0 && result?.data?.audio) {
        const bytes = Buffer.from(result.data.audio, 'hex');
        if (!isValidMp3Buffer(bytes)) {
          throw new TtsHttpError(502, 'INVALID_AUDIO', '生成的音频格式无效。');
        }
        return bytes;
      }

      const retriable = response.status === 429 || response.status >= 500 || statusCode === 1002;
      if (retriable && attempt < retryDelays.length) {
        await new Promise((r) => setTimeout(r, retryDelays[attempt]));
        continue;
      }

      throw new TtsHttpError(
        502,
        'UPSTREAM_ERROR',
        `MiniMax TTS 合成失败 (HTTP ${response.status}, code=${statusCode ?? 'unknown'})`,
      );
    }

    throw new TtsHttpError(502, 'UPSTREAM_ERROR', 'MiniMax TTS 合成失败');
  }

  async function isNameCached(cacheName, lineId = 'chapter-0') {
    const line = catalog.getPersonalizedLine(lineId);
    if (!line) return false;
    const { filePath } = resolveClipPath(cacheName, line);
    return fileExists(filePath);
  }

  async function getOrSynthesize({ name, cacheName, lineId, ip }) {
    const line = catalog.getPersonalizedLine(lineId);
    if (!line) {
      throw new TtsHttpError(404, 'UNKNOWN_LINE', '该语音条目不支持个性化合成。');
    }

    const { profile, filePath } = resolveClipPath(cacheName, line);
    if (await fileExists(filePath)) {
      void touchQuietly(filePath);
      return { filePath, cached: true };
    }

    const flightKey = filePath;
    if (inFlight.has(flightKey)) {
      return inFlight.get(flightKey);
    }

    const task = (async () => {
      if (await fileExists(filePath)) {
        return { filePath, cached: true };
      }

      // Check whether this name has already been cached on disk before counting against IP new-name quota.
      const dirExists = await stat(dirname(filePath))
        .then((s) => s.isDirectory())
        .catch(() => false);
      if (!dirExists && !limiter.canCreateNewName(ip, cacheName)) {
        throw new TtsHttpError(
          429,
          'NAME_QUOTA_EXCEEDED',
          '今天体验的新名字比较多啦，明天再来试试新名字吧。',
        );
      }

      if (!limiter.tryConsumeDailyBudget()) {
        throw new TtsHttpError(
          503,
          'DAILY_LIMIT_REACHED',
          '今日定制语音名额已用完，已自动切换默认语音。',
        );
      }

      const text = catalog.renderText(line, name);
      const bytes = await callMiniMax(text, profile);

      await mkdir(dirname(filePath), { recursive: true });
      const tmpPath = `${filePath}.tmp-${process.pid}-${Math.random().toString(36).slice(2, 8)}`;
      await writeFile(tmpPath, bytes);
      await rename(tmpPath, filePath);
      limiter.recordNewName(ip, cacheName);

      writesSinceEvict += 1;
      if (writesSinceEvict >= 25) {
        writesSinceEvict = 0;
        void maybeEvictCache();
      }

      return { filePath, cached: false };
    })();

    inFlight.set(flightKey, task);
    try {
      return await task;
    } finally {
      inFlight.delete(flightKey);
    }
  }

  async function prepareName({ name, cacheName, ip, preloadIds = ['chapter-0'] }) {
    const validIds = preloadIds.filter((id) => Boolean(catalog.getPersonalizedLine(id)));
    const readyIds = [];
    let degradedReason = null;

    for (const id of validIds) {
      try {
        await getOrSynthesize({ name, cacheName, lineId: id, ip });
        readyIds.push(id);
      } catch (error) {
        if (error instanceof TtsHttpError) {
          degradedReason = error.code;
        } else {
          degradedReason = 'TTS_FAILED';
        }
        break;
      }
    }

    return {
      ok: true,
      name,
      personalized: readyIds.length > 0,
      readyIds,
      degradedReason,
      personalizedLineIds: catalog.personalizedIds,
    };
  }

  return {
    isNameCached,
    getOrSynthesize,
    prepareName,
    resolveClipPath,
  };
}
