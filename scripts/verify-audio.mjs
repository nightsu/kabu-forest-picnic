import { readFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const lines = JSON.parse(await readFile(new URL('src/game/voiceLines.json', root), 'utf8'));
const allowPending = process.argv.includes('--allow-pending');
const missing = [];
const invalid = [];
for (const line of lines) {
  let bytes;
  try {
    bytes = await readFile(new URL(`src/assets/audio/${line.id}.mp3`, root));
  } catch {
    missing.push(line.id);
    continue;
  }
  const isMp3 =
    bytes.subarray(0, 3).toString() === 'ID3' || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0);
  if (bytes.length < 1000 || !isMp3) invalid.push(line.id);
}
if (invalid.length) {
  throw new Error(`Invalid MP3 recordings (${invalid.length}): ${invalid.join(', ')}`);
}
if (missing.length && !allowPending) {
  throw new Error(
    `Missing recordings (${missing.length}): ${missing.join(', ')}. Run MINIMAX_API_KEY=... npm run audio:generate before deployment.`,
  );
}
if (missing.length) {
  console.warn(
    `WARN ${lines.length - missing.length}/${lines.length} voice files present; ${missing.length} pending MiniMax TTS generation (${missing.join(', ')})`,
  );
} else {
  console.log(`PASS all ${lines.length} voice files present with MP3 headers`);
}
