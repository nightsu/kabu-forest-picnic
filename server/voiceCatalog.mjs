import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DEFAULT_CHILD_NAME } from './voiceProfiles.mjs';

export async function loadVoiceCatalog(rootDir) {
  const raw = await readFile(join(rootDir, 'src/game/voiceLines.json'), 'utf8');
  const lines = JSON.parse(raw);

  const personalizedMap = new Map();
  for (const line of lines) {
    if (typeof line?.id === 'string' && typeof line?.text === 'string') {
      if (line.text.includes(DEFAULT_CHILD_NAME)) {
        personalizedMap.set(line.id, {
          id: line.id,
          role: line.role || 'narrator',
          text: line.text,
        });
      }
    }
  }

  return {
    totalLines: lines.length,
    personalizedIds: [...personalizedMap.keys()],
    getPersonalizedLine(id) {
      return personalizedMap.get(id) ?? null;
    },
    renderText(line, childName) {
      return line.text.replaceAll(DEFAULT_CHILD_NAME, childName);
    },
  };
}
