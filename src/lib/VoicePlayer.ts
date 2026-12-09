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

/** A single voice channel: new interactions replace old speech, never queue it. */
export class VoicePlayer {
  private current: { id: string; clip: Clip; fromPreload: boolean } | null = null;
  private preloaded = new Map<string, Clip>();

  constructor(
    private readonly resolveUrl: (id: string) => string,
    private readonly createClip: CreateClip = (url) => new Audio(url),
    private readonly onSpeakingChange?: (speaking: SpeakingState | null) => void,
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
        this.onSpeakingChange?.(null);
      }
    };
    const fail = () => {
      clip.pause();
      if (fromPreload && this.preloaded.get(id) === clip) {
        this.preloaded.delete(id);
      }
      finish();
    };
    clip.onended = finish;
    clip.onerror = fail;
    // Start inside the tap handler so mobile browsers retain user activation.
    try {
      void clip.play().catch(fail);
    } catch {
      fail();
    }
  }

  stop() {
    if (!this.current) return;
    const { clip } = this.current;
    this.current = null;
    clip.onended = null;
    clip.onerror = null;
    clip.pause();
    this.onSpeakingChange?.(null);
  }
}
