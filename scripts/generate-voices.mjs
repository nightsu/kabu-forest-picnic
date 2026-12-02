import { readFile, writeFile, mkdir, access, mkdtemp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const lines = JSON.parse(await readFile(join(root, 'src/game/voiceLines.json'), 'utf8'));

const model = process.env.MINIMAX_TTS_MODEL || 'speech-2.6-hd';
// Mainland China default: https://api.minimaxi.com/v1
// Global / overseas key:  https://api.minimax.io/v1
const apiBase = (process.env.MINIMAX_API_BASE || 'https://api.minimaxi.com/v1').replace(/\/$/, '');

/**
 * Distinct MiniMax voice profiles per character role.
 * Override any role via env var, e.g. MINIMAX_VOICE_RABBIT=...
 * Run `MINIMAX_API_KEY=... node scripts/generate-voices.mjs --list-voices` to inspect account voices.
 */
const ROLE_PROFILES = {
  narrator: {
    voice_id: process.env.MINIMAX_VOICE_NARRATOR || 'Chinese (Mandarin)_Warm_Bestie',
    speed: 0.94,
    pitch: 0,
    emotion: 'happy',
  },
  rabbit: {
    voice_id: process.env.MINIMAX_VOICE_RABBIT || 'Chinese (Mandarin)_Soft_Girl',
    speed: 1.0,
    pitch: 2,
    emotion: 'happy',
  },
  bear: {
    voice_id: process.env.MINIMAX_VOICE_BEAR || 'Chinese (Mandarin)_Pure-hearted_Boy',
    speed: 0.92,
    pitch: -2,
    emotion: 'happy',
  },
  squirrel: {
    voice_id: process.env.MINIMAX_VOICE_SQUIRREL || 'Chinese (Mandarin)_Crisp_Girl',
    speed: 1.06,
    pitch: 3,
    emotion: 'happy',
  },
  owl: {
    voice_id: process.env.MINIMAX_VOICE_OWL || 'Chinese (Mandarin)_Straightforward_Boy',
    speed: 0.96,
    pitch: 1,
    emotion: 'happy',
  },
};

function parseCsvArg(prefix) {
  const found = process.argv.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length).split(',').filter(Boolean) : null;
}

if (process.argv.includes('--list-voices')) {
  const key = process.env.MINIMAX_API_KEY;
  if (!key) throw new Error('Set MINIMAX_API_KEY locally to query available MiniMax voices.');
  const response = await fetch(`${apiBase}/get_voice`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ voice_type: 'system' }),
    signal: AbortSignal.timeout(30000),
  });
  const result = await response.json();
  if (!response.ok || result.base_resp?.status_code !== 0) {
    throw new Error(
      `MiniMax get_voice failed: HTTP ${response.status}, ${result.base_resp?.status_msg || 'unknown error'}`,
    );
  }
  const voices = result.system_voice || [];
  for (const v of voices) {
    console.log(`${v.voice_id}  —  ${v.voice_name || ''} ${(v.description || []).join(' ')}`);
  }
  console.log(`Total system voices: ${voices.length}`);
  process.exit(0);
}

const only = parseCsvArg('--only=');
const roles = parseCsvArg('--roles=');
const force = process.argv.includes('--force');

if (only?.some((id) => !lines.some((line) => line.id === id))) throw new Error('Unknown voice id');
if (roles?.some((role) => !ROLE_PROFILES[role])) throw new Error('Unknown role');

const selected = lines.filter((line) => {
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
  `${pending.length} recordings queued (${characters} characters); provider MiniMax (${apiBase}), model ${model}.`,
);
console.log('By role:', byRole);

if (!process.argv.includes('--generate')) {
  console.log(
    'Dry run only. Add --generate with MINIMAX_API_KEY set to synthesize audio (or --force --roles=rabbit,bear,squirrel,owl to re-voice all characters).',
  );
  process.exit(0);
}

const key = process.env.MINIMAX_API_KEY;
if (!key) {
  throw new Error('Set MINIMAX_API_KEY locally; never use a VITE_ variable or commit a key.');
}

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const hasFfmpeg = spawnSync(ffmpeg, ['-version'], { stdio: 'ignore' }).status === 0;
if (!hasFfmpeg) {
  console.warn(
    'Warning: ffmpeg not found; saving MiniMax MP3 directly without LUFS normalization.',
  );
}

await mkdir(join(root, 'src/assets/audio'), { recursive: true });
const temporary = await mkdtemp(join(tmpdir(), 'kabu-voice-'));

try {
  for (const line of pending) {
    const role = line.role || 'narrator';
    const profile = ROLE_PROFILES[role] || ROLE_PROFILES.narrator;
    const response = await fetch(`${apiBase}/t2a_v2`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        text: line.text,
        stream: false,
        language_boost: 'Chinese',
        output_format: 'hex',
        voice_setting: {
          voice_id: profile.voice_id,
          speed: profile.speed,
          vol: 1.0,
          pitch: profile.pitch,
          emotion: profile.emotion,
        },
        audio_setting: {
          sample_rate: 44100,
          bitrate: 128000,
          format: 'mp3',
          channel: 1,
        },
        pronunciation_dict: {
          tone: ['卡布/ka3 bu4'],
        },
      }),
      signal: AbortSignal.timeout(60000),
    });
    const result = await response.json();
    if (!response.ok || result.base_resp?.status_code !== 0 || !result.data?.audio) {
      throw new Error(
        `MiniMax TTS stopped at ${line.id} (${role}/${profile.voice_id}): HTTP ${response.status}, code=${result.base_resp?.status_code}, msg=${result.base_resp?.status_msg || 'missing_audio'}`,
      );
    }

    const rawBytes = Buffer.from(result.data.audio, 'hex');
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
          'loudnorm=I=-19:TP=-2:LRA=7',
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
      if (conversion.status !== 0) throw new Error(`Audio normalization failed at ${line.id}`);
      await writeFile(outPath, await readFile(normMp3));
    } else {
      await writeFile(outPath, rawBytes);
    }

    console.log(
      `Saved ${line.id}.mp3 [${role} -> ${profile.voice_id}] (${[...line.text].length} chars)`,
    );
  }

  await writeFile(
    join(root, 'public/audio/credits.json'),
    JSON.stringify(
      {
        provider: 'MiniMax Speech',
        apiBase,
        model,
        roles: ROLE_PROFILES,
        format: 'MP3 mono 44100 Hz 128 kbps, normalized to -19 LUFS',
        generatedAt: new Date().toISOString(),
        documentation: 'https://platform.minimaxi.com/document/T2A%20V2',
      },
      null,
      2,
    ) + '\n',
  );
} finally {
  await rm(temporary, { recursive: true, force: true });
}
