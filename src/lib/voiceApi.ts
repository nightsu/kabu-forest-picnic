import lines from '../game/voiceLines.json';
import { DEFAULT_CHILD_NAME } from './childName';

export const PERSONALIZED_LINE_IDS: ReadonlySet<string> = new Set(
  lines.filter((line) => line.text.includes(DEFAULT_CHILD_NAME)).map((line) => line.id),
);

function getConfiguredApiBase(): string {
  const base = import.meta.env.VITE_TTS_API_BASE;
  return typeof base === 'string' ? base.trim().replace(/\/$/, '') : '';
}

export function resolvePersonalizedVoiceUrl(
  id: string,
  childName: string,
  apiBase = getConfiguredApiBase(),
): string | null {
  if (!childName || childName === DEFAULT_CHILD_NAME) return null;
  if (!PERSONALIZED_LINE_IDS.has(id)) return null;
  const query = new URLSearchParams({ name: childName, id });
  return `${apiBase}/api/voice/clip?${query.toString()}`;
}

export interface PrepareVoiceResult {
  ok: boolean;
  name: string;
  personalized: boolean;
  readyIds: string[];
  validationError?: boolean;
  error?: string;
}

export async function prepareChildVoice(
  name: string,
  apiBase = getConfiguredApiBase(),
): Promise<PrepareVoiceResult> {
  if (name === DEFAULT_CHILD_NAME) {
    return { ok: true, name, personalized: false, readyIds: [] };
  }

  try {
    const response = await fetch(`${apiBase}/api/voice/prepare`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
      signal: AbortSignal.timeout(15_000),
    });

    const data = (await response.json().catch(() => null)) as {
      ok?: boolean;
      name?: string;
      personalized?: boolean;
      readyIds?: string[];
      message?: string;
    } | null;

    if (response.status === 400) {
      return {
        ok: false,
        name,
        personalized: false,
        readyIds: [],
        validationError: true,
        error: data?.message || '请换一个更温柔可爱的昵称吧。',
      };
    }

    if (response.ok && data?.ok) {
      return {
        ok: true,
        name: data.name || name,
        personalized: Boolean(data.personalized),
        readyIds: Array.isArray(data.readyIds) ? data.readyIds : [],
      };
    }

    return { ok: true, name, personalized: false, readyIds: [] };
  } catch {
    // Graceful fallback when playing offline or on pure static hosting.
    return { ok: true, name, personalized: false, readyIds: [] };
  }
}
