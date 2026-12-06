import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createRoleProfiles } from './voiceProfiles.mjs';

export async function loadEnvFiles(rootDir) {
  for (const envFile of ['.env.local', 'env.local', '.env']) {
    const fullPath = join(rootDir, envFile);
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
}

function toPositiveInt(raw, fallback) {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

export function loadConfig(env = process.env, rootDir = resolve('.')) {
  const blockedExtra = (env.TTS_BLOCKED_WORDS || '')
    .split(',')
    .map((w) => w.trim())
    .filter(Boolean);

  return {
    rootDir,
    host: env.TTS_HOST || '127.0.0.1',
    port: toPositiveInt(env.TTS_PORT || env.PORT, 8787),
    apiKey: (env.MINIMAX_API_KEY || '').trim().replace(/^Bearer\s+/i, ''),
    apiBase: (env.MINIMAX_API_BASE || 'https://api.minimax.cn/v1').replace(/\/$/, ''),
    groupId: env.MINIMAX_GROUP_ID?.trim() || '',
    model: env.MINIMAX_ONLINE_TTS_MODEL || 'speech-2.8-turbo',
    cacheDir: resolve(rootDir, env.TTS_CACHE_DIR || 'data/tts-cache'),
    maxCacheBytes: toPositiveInt(env.TTS_MAX_CACHE_BYTES, 2 * 1024 * 1024 * 1024),
    maxRequestsPerMinute: toPositiveInt(env.TTS_RATE_LIMIT_PER_MIN, 120),
    maxNewNamesPerIpPerDay: toPositiveInt(env.TTS_MAX_NEW_NAMES_PER_IP_DAY, 5),
    maxDailySyntheses: toPositiveInt(env.TTS_MAX_DAILY_SYNTHESES, 500),
    trustProxy: env.TTS_TRUST_PROXY !== 'false',
    allowedOrigins: (env.TTS_ALLOWED_ORIGINS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    blockedExtra,
    roleProfiles: createRoleProfiles(env),
  };
}
