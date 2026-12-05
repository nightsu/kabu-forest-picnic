export type SfxKind =
  | 'eat'
  | 'drink'
  | 'basket'
  | 'umbrella'
  | 'giggle'
  | 'shutter'
  | 'boop'
  | 'earFlop'
  | 'tailWhoosh';
export type AmbientMode = 'none' | 'sun' | 'rain';

/**
 * Lightweight procedural storybook SFX & ambient soundscape built on Web Audio.
 * Zero extra asset weight, safe in browsers without AudioContext, strictly respects mute.
 */
export class SoundEffects {
  private context: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private ambientMode: AmbientMode = 'none';
  private rainSource: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  private birdTimer = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined' || typeof AudioContext === 'undefined') return null;
    try {
      this.context ??= new AudioContext();
      return this.context;
    } catch {
      return null;
    }
  }

  private getNoiseBuffer(audio: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === audio.sampleRate) {
      return this.noiseBuffer;
    }
    const length = audio.sampleRate * 2;
    const buffer = audio.createBuffer(1, length, audio.sampleRate);
    const data = buffer.getChannelData(0);
    // Gentle pink-like noise approximation for rain and soft crunches.
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.08) * 0.6));
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  play(kind: SfxKind) {
    const audio = this.ensureContext();
    if (!audio) return;
    void audio
      .resume()
      .then(() => {
        const now = audio.currentTime;
        switch (kind) {
          case 'eat':
            this.playCrunch(audio, now);
            this.playCrunch(audio, now + 0.14, 0.8);
            break;
          case 'drink':
            this.playBubble(audio, now, 360, 610);
            this.playBubble(audio, now + 0.09, 440, 740);
            this.playBubble(audio, now + 0.19, 520, 860);
            break;
          case 'basket':
            this.playWoodTap(audio, now, 280, 0.05);
            this.playWoodTap(audio, now + 0.07, 360, 0.035);
            break;
          case 'umbrella':
            this.playBubble(audio, now, 980, 1480, 0.028);
            this.playBubble(audio, now + 0.08, 780, 1180, 0.022);
            break;
          case 'giggle':
            this.playBubble(audio, now, 660, 920, 0.024);
            this.playBubble(audio, now + 0.08, 760, 1080, 0.022);
            break;
          case 'shutter':
            this.playShutterClick(audio, now);
            this.playShutterClick(audio, now + 0.055);
            break;
          case 'boop':
            this.playBubble(audio, now, 420, 790, 0.036);
            this.playBubble(audio, now + 0.09, 680, 940, 0.024);
            break;
          case 'earFlop':
            this.playWoodTap(audio, now, 340, 0.032);
            this.playBubble(audio, now + 0.07, 520, 740, 0.022);
            break;
          case 'tailWhoosh':
            this.playCrunch(audio, now, 0.65);
            this.playBubble(audio, now + 0.08, 460, 700, 0.022);
            break;
        }
      })
      .catch(() => {});
  }

  setAmbient(mode: AmbientMode) {
    if (this.ambientMode === mode) return;
    this.ambientMode = mode;
    this.stopBirdLoop();
    this.stopRain();
    if (mode === 'none') return;

    const audio = this.ensureContext();
    if (!audio) return;
    if (mode === 'rain') {
      void audio
        .resume()
        .then(() => {
          if (this.ambientMode !== 'rain') return;
          this.startRain(audio);
        })
        .catch(() => {});
    } else if (mode === 'sun') {
      this.scheduleBird(audio);
    }
  }

  private playCrunch(audio: AudioContext, start: number, scale = 1) {
    const source = audio.createBufferSource();
    source.buffer = this.getNoiseBuffer(audio);
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400 * scale;
    filter.Q.value = 1.4;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.055 * scale, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.095);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);
    source.start(start, Math.random() * 0.8, 0.11);
  }

  private playBubble(audio: AudioContext, start: number, f0: number, f1: number, peak = 0.032) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f0, start);
    osc.frequency.exponentialRampToValueAtTime(f1, start + 0.085);
    gain.gain.setValueAtTime(0.0008, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.11);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(start);
    osc.stop(start + 0.12);
  }

  private playWoodTap(audio: AudioContext, start: number, freq: number, peak: number) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.65, start + 0.06);
    gain.gain.setValueAtTime(0.0008, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.085);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(start);
    osc.stop(start + 0.095);
  }

  private playShutterClick(audio: AudioContext, start: number) {
    const source = audio.createBufferSource();
    source.buffer = this.getNoiseBuffer(audio);
    const filter = audio.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.065, start + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.032);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);
    source.start(start, Math.random() * 0.5, 0.04);
  }

  private startRain(audio: AudioContext) {
    this.stopRain();
    const source = audio.createBufferSource();
    source.buffer = this.getNoiseBuffer(audio);
    source.loop = true;
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 950;
    const gain = audio.createGain();
    const now = audio.currentTime;
    gain.gain.setValueAtTime(0.0005, now);
    gain.gain.linearRampToValueAtTime(0.022, now + 0.35);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);
    source.start(now);
    this.rainSource = source;
    this.rainGain = gain;
  }

  private stopRain() {
    if (this.rainSource) {
      try {
        this.rainSource.stop();
        this.rainSource.disconnect();
      } catch {
        /* ignore */
      }
      this.rainSource = null;
    }
    if (this.rainGain) {
      try {
        this.rainGain.disconnect();
      } catch {
        /* ignore */
      }
      this.rainGain = null;
    }
  }

  private scheduleBird(audio: AudioContext) {
    this.stopBirdLoop();
    const delay = 5500 + Math.random() * 5500;
    this.birdTimer = window.setTimeout(() => {
      if (this.ambientMode !== 'sun') return;
      void audio
        .resume()
        .then(() => {
          if (this.ambientMode !== 'sun') return;
          const now = audio.currentTime;
          const base = 2200 + Math.random() * 600;
          this.playBubble(audio, now, base, base * 1.24, 0.009);
          this.playBubble(audio, now + 0.14, base * 1.12, base * 1.38, 0.008);
          this.scheduleBird(audio);
        })
        .catch(() => {});
    }, delay);
  }

  private stopBirdLoop() {
    if (this.birdTimer) {
      window.clearTimeout(this.birdTimer);
      this.birdTimer = 0;
    }
  }

  dispose() {
    this.ambientMode = 'none';
    this.stopBirdLoop();
    this.stopRain();
    if (this.context) {
      void this.context.close().catch(() => {});
      this.context = null;
    }
  }
}
