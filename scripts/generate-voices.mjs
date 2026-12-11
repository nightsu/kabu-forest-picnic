import { readFile, writeFile, mkdir, access, mkdtemp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
for (const envFile of ['.env.local', 'env.local', '.env']) {
  const fullPath = join(root, envFile);
  if (!existsSync(fullPath)) continue;
  const content = await readFile(fullPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    const value = line
      .slice(eq + 1)
      .trim()
      .replace(/^(['"])(.*)\1$/, '$2');
    if (key && !(key in process.env)) process.env[key] = value;
  }
}
const lines = JSON.parse(await readFile(join(root, 'src/game/voiceLines.json'), 'utf8'));

const model = process.env.MINIMAX_TTS_MODEL || 'speech-2.8-hd';
// MiniMax 国内版官方接口地址（https://platform.minimax.cn/docs/api-reference/speech-t2a-http）
// 若使用海外版 Key 可设 MINIMAX_API_BASE=https://api.minimax.io/v1
const apiBase = (process.env.MINIMAX_API_BASE || 'https://api.minimax.cn/v1').replace(/\/$/, '');
// 若账号为旧版需要 GroupId 的 Key，可额外传 MINIMAX_GROUP_ID
const groupId = process.env.MINIMAX_GROUP_ID?.trim() || '';
const withGroupId = (path) =>
  groupId ? `${apiBase}${path}?GroupId=${encodeURIComponent(groupId)}` : `${apiBase}${path}`;

/**
 * MiniMax 国内版（platform.minimax.cn/docs/faq/system-voice-id）官方系统音色分角色配置。
 * 可通过环境变量覆盖任意角色音色，例如 MINIMAX_VOICE_RABBIT=lovely_girl。
 * 运行 `MINIMAX_API_KEY=... node scripts/generate-voices.mjs --list-voices` 可查看账号下全部可用音色。
 */
const ROLE_PROFILES = {
  narrator: {
    voice_id: process.env.MINIMAX_VOICE_NARRATOR || 'Chinese (Mandarin)_Gentle_Senior',
    speed: 0.94,
    pitch: 0,
    emotion: 'happy',
  },
  rabbit: {
    voice_id: process.env.MINIMAX_VOICE_RABBIT || 'lovely_girl',
    speed: 1.0,
    pitch: 1,
    emotion: 'happy',
  },
  bear: {
    voice_id: process.env.MINIMAX_VOICE_BEAR || 'Chinese (Mandarin)_Cute_Spirit',
    speed: 0.94,
    pitch: -1,
    emotion: 'happy',
  },
  squirrel: {
    voice_id: process.env.MINIMAX_VOICE_SQUIRREL || 'qiaopi_mengmei',
    speed: 1.04,
    pitch: 1,
    emotion: 'happy',
  },
  owl: {
    voice_id: process.env.MINIMAX_VOICE_OWL || 'clever_boy',
    speed: 0.95,
    pitch: 0,
    emotion: 'happy',
  },
  butterfly: {
    voice_id: process.env.MINIMAX_VOICE_BUTTERFLY || 'Chinese (Mandarin)_Crisp_Girl',
    speed: 0.98,
    pitch: 0,
    emotion: 'happy',
  },
  frog: {
    voice_id: process.env.MINIMAX_VOICE_FROG || 'cute_boy',
    speed: 1.02,
    pitch: -1,
    emotion: 'happy',
  },
  robot: {
    voice_id: process.env.MINIMAX_VOICE_ROBOT || 'Chinese (Mandarin)_Crisp_Girl',
    speed: 1.02,
    pitch: 1,
    emotion: 'happy',
  },
  robotWide: {
    voice_id: process.env.MINIMAX_VOICE_ROBOT_WIDE || 'cute_boy',
    speed: 1.0,
    pitch: 0,
    emotion: 'happy',
  },
  elevator: {
    voice_id: process.env.MINIMAX_VOICE_ELEVATOR || 'Chinese (Mandarin)_Male_Announcer',
    speed: 0.94,
    pitch: 0,
    emotion: 'neutral',
    speakerFilter: true,
  },
  kid: {
    voice_id: process.env.MINIMAX_VOICE_KID || 'lovely_girl',
    speed: 1.0,
    pitch: 1,
    emotion: 'happy',
  },
};

function parseCsvArg(prefix) {
  const found = process.argv.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length).split(',').filter(Boolean) : null;
}

if (process.argv.includes('--list-voices')) {
  const key = (process.env.MINIMAX_API_KEY || '').trim().replace(/^Bearer\s+/i, '');
  if (!key) throw new Error('请先设置环境变量 MINIMAX_API_KEY 再查询音色列表。');
  const response = await fetch(withGroupId('/get_voice'), {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ voice_type: 'system' }),
    signal: AbortSignal.timeout(30000),
  });
  const result = await response.json();
  if (!response.ok || result.base_resp?.status_code !== 0) {
    throw new Error(
      `MiniMax get_voice 失败: HTTP ${response.status}, code=${result.base_resp?.status_code}, msg=${result.base_resp?.status_msg || 'unknown'}`,
    );
  }
  const voices = result.system_voice || [];
  for (const v of voices) {
    console.log(`${v.voice_id}  —  ${v.voice_name || ''} ${(v.description || []).join(' ')}`);
  }
  console.log(`共查询到 ${voices.length} 个系统音色`);
  process.exit(0);
}

const only = parseCsvArg('--only=');
const roles = parseCsvArg('--roles=');
const fromId = process.argv.find((arg) => arg.startsWith('--from='))?.slice(7) || null;
const force = process.argv.includes('--force');
const trimExisting = process.argv.includes('--trim-existing');
const delayMs = Number(process.env.MINIMAX_DELAY_MS ?? 3500);

const AUDIO_FILTER =
  'silenceremove=start_periods=1:start_silence=0.02:start_threshold=-40dB,areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,areverse,loudnorm=I=-19:TP=-2:LRA=7';
const SPEAKER_AUDIO_FILTER =
  'highpass=f=260,lowpass=f=3800,silenceremove=start_periods=1:start_silence=0.02:start_threshold=-40dB,areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,areverse,loudnorm=I=-19:TP=-2:LRA=7';

if (trimExisting) {
  const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
  if (spawnSync(ffmpeg, ['-version'], { stdio: 'ignore' }).status !== 0) {
    throw new Error('未检测到 ffmpeg，无法裁剪现有音频静音。');
  }
  const temporary = await mkdtemp(join(tmpdir(), 'kabu-trim-'));
  let trimmed = 0;
  try {
    for (const line of lines) {
      const target = join(root, `src/assets/audio/${line.id}.mp3`);
      if (!existsSync(target)) continue;
      const outTmp = join(temporary, `${line.id}.mp3`);
      const res = spawnSync(
        ffmpeg,
        [
          '-y',
          '-v',
          'error',
          '-i',
          target,
          '-af',
          AUDIO_FILTER,
          '-ar',
          '44100',
          '-ac',
          '1',
          '-c:a',
          'libmp3lame',
          '-b:a',
          '128k',
          outTmp,
        ],
        { encoding: 'utf8' },
      );
      if (res.status !== 0) throw new Error(`ffmpeg 裁剪失败: ${line.id} ${res.stderr || ''}`);
      await writeFile(target, await readFile(outTmp));
      trimmed += 1;
    }
    console.log(`已裁剪并标准化 ${trimmed} 个现有 MP3 文件的头尾静音。`);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
  process.exit(0);
}

if (only?.some((id) => !lines.some((line) => line.id === id))) throw new Error('Unknown voice id');
if (roles?.some((role) => !ROLE_PROFILES[role])) throw new Error('Unknown role');
if (fromId && !lines.some((line) => line.id === fromId))
  throw new Error(`Unknown --from id: ${fromId}`);

const fromIndex = fromId ? lines.findIndex((line) => line.id === fromId) : 0;
const selected = lines.slice(fromIndex).filter((line) => {
  if (only && !only.includes(line.id)) return false;
  if (roles && !roles.includes(line.role || 'narrator')) return false;
  return true;
});

const pending = [];
for (const line of selected) {
  if (force) {
    pending.push(line);
    continue;
  }
  try {
    await access(join(root, `src/assets/audio/${line.id}.mp3`));
  } catch {
    pending.push(line);
  }
}

const characters = pending.reduce((total, line) => total + [...line.text].length, 0);
const byRole = pending.reduce((acc, line) => {
  const role = line.role || 'narrator';
  acc[role] = (acc[role] || 0) + 1;
  return acc;
}, {});

console.log(
  `待生成 ${pending.length} 条语音（共 ${characters} 字）; 平台 MiniMax 国内版 (${apiBase}), 模型 ${model}`,
);
console.log('角色分布:', byRole);
console.log(
  '音色配置:',
  Object.fromEntries(Object.entries(ROLE_PROFILES).map(([r, p]) => [r, p.voice_id])),
);

if (!process.argv.includes('--generate')) {
  console.log(
    '当前为预览模式（Dry run），未调用接口。全部重录请加上 --generate --force 并传入 MINIMAX_API_KEY。',
  );
  process.exit(0);
}

const rawKey = (process.env.MINIMAX_API_KEY || '').trim().replace(/^Bearer\s+/i, '');
if (!rawKey) {
  throw new Error('请先在本地环境变量设置 MINIMAX_API_KEY（切勿写入代码或提交到仓库）。');
}
const key = rawKey;

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const hasFfmpeg = spawnSync(ffmpeg, ['-version'], { stdio: 'ignore' }).status === 0;
if (!hasFfmpeg) {
  console.warn('提示: 未检测到 ffmpeg，将直接保存 MiniMax 输出的 MP3（不做 -19 LUFS 响度统一）。');
}

async function synthesizeWithRetry(line, profile) {
  const payload = JSON.stringify({
    model,
    text: line.text,
    stream: false,
    language_boost: /[A-Za-z]/.test(line.text) ? 'auto' : 'Chinese',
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
    pronunciation_dict: {
      tone: ['卡布/(ka3)(bu4)'],
    },
    subtitle_enable: false,
  });

  const retryBackoffMs = [3000, 6000, 10000, 15000, 20000];
  for (let attempt = 1; attempt <= retryBackoffMs.length + 1; attempt++) {
    let response;
    let result;
    try {
      response = await fetch(withGroupId('/t2a_v2'), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
        },
        body: payload,
        signal: AbortSignal.timeout(60000),
      });
      result = await response.json();
    } catch (error) {
      if (attempt <= retryBackoffMs.length) {
        const waitMs = retryBackoffMs[attempt - 1];
        const reason = error?.cause?.code || error?.message || 'network error';
        console.warn(
          `  [${line.id}] 网络连接超时/中断 (${reason})，${waitMs}ms 后重试 (${attempt}/${retryBackoffMs.length})...`,
        );
        await new Promise((resolve) => setTimeout(resolve, waitMs));
        continue;
      }
      throw error;
    }
    const statusCode = result.base_resp?.status_code;
    if (response.ok && statusCode === 0 && result.data?.audio) {
      return Buffer.from(result.data.audio, 'hex');
    }
    const retriable = response.status === 429 || response.status >= 500 || statusCode === 1002;
    if (retriable && attempt <= retryBackoffMs.length) {
      const waitMs = retryBackoffMs[attempt - 1];
      console.warn(
        `  [${line.id}] 遇到限流/临时错误 (HTTP ${response.status}, code=${statusCode})，${waitMs}ms 后重试 (${attempt}/${retryBackoffMs.length})...`,
      );
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      continue;
    }
    throw new Error(
      `MiniMax TTS 在 ${line.id} (${line.role || 'narrator'}/${profile.voice_id}) 中断: HTTP ${response.status}, code=${statusCode}, msg=${result.base_resp?.status_msg || 'missing_audio'}`,
    );
  }
  throw new Error(`MiniMax TTS 在 ${line.id} 重试失败`);
}

await mkdir(join(root, 'src/assets/audio'), { recursive: true });
const temporary = await mkdtemp(join(tmpdir(), 'kabu-voice-'));

try {
  for (let i = 0; i < pending.length; i++) {
    const line = pending[i];
    const role = line.role || 'narrator';
    const profile = ROLE_PROFILES[role] || ROLE_PROFILES.narrator;
    const rawBytes = await synthesizeWithRetry(line, profile);
    const outPath = join(root, `src/assets/audio/${line.id}.mp3`);

    if (hasFfmpeg) {
      const srcMp3 = join(temporary, 'source.mp3');
      const normMp3 = join(temporary, 'voice.mp3');
      await writeFile(srcMp3, rawBytes);
      const conversion = spawnSync(
        ffmpeg,
        [
          '-y',
          '-v',
          'error',
          '-i',
          srcMp3,
          '-af',
          profile.speakerFilter ? SPEAKER_AUDIO_FILTER : AUDIO_FILTER,
          '-ar',
          '44100',
          '-ac',
          '1',
          '-c:a',
          'libmp3lame',
          '-b:a',
          '128k',
          normMp3,
        ],
        { encoding: 'utf8' },
      );
      if (conversion.status !== 0) throw new Error(`ffmpeg 响度处理失败: ${line.id}`);
      await writeFile(outPath, await readFile(normMp3));
    } else {
      await writeFile(outPath, rawBytes);
    }

    console.log(
      `[${i + 1}/${pending.length}] 已保存 ${line.id}.mp3 (${role} -> ${profile.voice_id}, ${[...line.text].length} 字)`,
    );
    if (i + 1 < pending.length && delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  await writeFile(
    join(root, 'public/audio/credits.json'),
    JSON.stringify(
      {
        provider: 'MiniMax Speech (Mainland China)',
        apiBase,
        model,
        roles: ROLE_PROFILES,
        format: 'MP3 mono 44100 Hz 128 kbps, normalized to -19 LUFS',
        generatedAt: new Date().toISOString(),
        documentation: 'https://platform.minimax.cn/docs/api-reference/speech-t2a-http',
      },
      null,
      2,
    ) + '\n',
  );
  console.log('全部完成！可运行 `npm run audio:check` 校验所有 MP3 文件。');
} finally {
  await rm(temporary, { recursive: true, force: true });
}
