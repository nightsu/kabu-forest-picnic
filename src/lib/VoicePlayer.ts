import lines from '../game/voiceLines.json';

export type Clip = Pick<HTMLAudioElement, 'play' | 'pause' | 'volume' | 'onended' | 'onerror'> &
  Partial<Pick<HTMLAudioElement, 'currentTime' | 'preload' | 'load'>>;
type CreateClip = (url: string) => Clip;

const recordings = new Map(lines.map((line) => [line.message, line.id]));
const roles = new Map(lines.map((line) => [line.id, line.role]));

export interface SpeakingState {
  id: string;
  role?: string;
}

export type FallbackVoicePlay = (
  id: string,
  url: string,
  onEnded: () => void,
) => Promise<(() => void) | null>;

function isPlayNotAllowed(error: unknown): boolean {
  return Boolean(
    error &&
    typeof error === 'object' &&
    'name' in error &&
    (error as { name?: unknown }).name === 'NotAllowedError',
  );
}

/** A single voice channel: new interactions replace old speech, never queue it. */
export class VoicePlayer {
  private current: { id: string; clip: Clip; fromPreload: boolean } | null = null;
  private preloaded = new Map<string, Clip>();
  private stopFallback: (() => void) | null = null;

  constructor(
    private readonly resolveUrl: (id: string) => string,
    private readonly createClip: CreateClip = (url) => new Audio(url),
    private readonly onSpeakingChange?: (speaking: SpeakingState | null) => void,
    private readonly fallbackPlay?: FallbackVoicePlay,
  ) {}

  preload(ids: readonly string[]) {
    for (const id of ids) {
      if (this.preloaded.has(id)) continue;
      const url = this.resolveUrl(id);
      if (!url) continue;
      try {
        const clip = this.createClip(url);
        clip.preload = 'auto';
        clip.onerror = () => {
          if (this.preloaded.get(id) === clip) this.preloaded.delete(id);
        };
        clip.load?.();
        this.preloaded.set(id, clip);
      } catch {
        /* Preloading is best-effort. */
      }
    }
  }

  speak(message: string, options?: { restart?: boolean; onlyIfIdle?: boolean }) {
    const id = recordings.get(message);
    if (!id) return;
    this.speakById(id, options);
  }

  speakById(id: string, options?: { restart?: boolean; onlyIfIdle?: boolean }) {
    if (options?.onlyIfIdle && this.current) return;
    if (!options?.restart && this.current?.id === id) return;
    const url = this.resolveUrl(id);
    if (!url) return;
    this.stop();

    const cached = this.preloaded.get(id);
    const clip = cached ?? this.createClip(url);
    const fromPreload = Boolean(cached);
    if (fromPreload) {
      try {
        clip.currentTime = 0;
      } catch {
        /* Ignore seek errors on unbuffered elements. */
      }
    }
    clip.volume = 0.85;
    this.current = { id, clip, fromPreload };
    this.onSpeakingChange?.({ id, role: roles.get(id) });

    const finish = () => {
      if (this.current?.clip === clip) {
        this.current = null;
        this.stopFallback = null;
        this.onSpeakingChange?.(null);
      }
    };
    const fail = (error?: unknown) => {
      clip.pause();
      if (fromPreload && this.preloaded.get(id) === clip) {
        this.preloaded.delete(id);
      }
      if (isPlayNotAllowed(error) && this.fallbackPlay && this.current?.clip === clip) {
        clip.onended = null;
        clip.onerror = null;
        void this.fallbackPlay(id, url, finish)
          .then((stopFn) => {
            if (!stopFn || this.current?.clip !== clip) {
              stopFn?.();
              finish();
              return;
            }
            this.stopFallback = stopFn;
          })
          .catch(() => finish());
        return;
      }
      finish();
    };
    clip.onended = finish;
    clip.onerror = () => fail();
    // Start inside the tap handler so mobile browsers retain user activation.
    try {
      void clip.play().catch((error) => fail(error));
    } catch (error) {
      fail(error);
    }
  }

  stop() {
    if (this.stopFallback) {
      const stopFn = this.stopFallback;
      this.stopFallback = null;
      try {
        stopFn();
      } catch {
        /* ignore */
      }
    }
    if (!this.current) return;
    const { clip } = this.current;
    this.current = null;
    clip.onended = null;
    clip.onerror = null;
    clip.pause();
    this.onSpeakingChange?.(null);
  }
}
