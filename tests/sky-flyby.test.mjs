import { describe, it, expect, vi, afterEach } from 'vite-plus/test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  AIRCRAFT_KINDS,
  AIRCRAFT_META,
  nextFlybyDelayMs,
  pickNextFlight,
} from '../src/game/skyFlyby';
import { SkyAircraftArt } from '../src/components/SkyAircraft';
import { SoundEffects } from '../src/lib/SoundEffects';

function createMockAudioContext() {
  const createdNodes = [];
  const makeParam = (initial = 0) => ({
    value: initial,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  });
  const makeNode = (type, extra = {}) => {
    const node = {
      type,
      connect: vi.fn(),
      disconnect: vi.fn(),
      ...extra,
    };
    createdNodes.push(node);
    return node;
  };
  const ctx = {
    sampleRate: 44100,
    currentTime: 1,
    destination: { type: 'destination' },
    resume: vi.fn().mockResolvedValue(undefined),
    close: vi.fn().mockResolvedValue(undefined),
    createBuffer: vi.fn((channels, length, sampleRate) => ({
      channels,
      length,
      sampleRate,
      getChannelData: () => new Float32Array(length),
    })),
    createBufferSource: vi.fn(() =>
      makeNode('bufferSource', {
        buffer: null,
        loop: false,
        start: vi.fn(),
        stop: vi.fn(),
      }),
    ),
    createBiquadFilter: vi.fn(() =>
      makeNode('biquadFilter', {
        type: 'lowpass',
        frequency: makeParam(350),
        Q: makeParam(1),
      }),
    ),
    createGain: vi.fn(() =>
      makeNode('gain', {
        gain: makeParam(1),
      }),
    ),
    createOscillator: vi.fn(() =>
      makeNode('oscillator', {
        type: 'sine',
        frequency: makeParam(440),
        start: vi.fn(),
        stop: vi.fn(),
      }),
    ),
    createStereoPanner: vi.fn(() =>
      makeNode('stereoPanner', {
        pan: makeParam(0),
      }),
    ),
  };
  return { ctx, createdNodes };
}

describe('sky flyby scheduling and art', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('picks all three aircraft types without repeating the previous kind consecutively', () => {
    const seen = new Set();
    let prev = null;
    for (let i = 0; i < 30; i++) {
      const flight = pickNextFlight(prev, () => ((i * 7 + 3) % 29) / 29);
      expect(AIRCRAFT_KINDS).toContain(flight.kind);
      if (prev) expect(flight.kind).not.toBe(prev);
      const meta = AIRCRAFT_META[flight.kind];
      expect(flight.durationMs).toBeGreaterThanOrEqual(meta.minDurationMs);
      expect(flight.durationMs).toBeLessThanOrEqual(meta.maxDurationMs);
      expect(flight.topPct).toBeGreaterThanOrEqual(meta.minTopPct);
      expect(flight.topPct).toBeLessThanOrEqual(meta.maxTopPct);
      expect(['ltr', 'rtl']).toContain(flight.direction);
      seen.add(flight.kind);
      prev = flight.kind;
    }
    expect(seen.size).toBe(3);
  });

  it('enforces quiet initial and subsequent flyby pacing intervals', () => {
    expect(nextFlybyDelayMs(true, () => 0)).toBe(18000);
    expect(nextFlybyDelayMs(true, () => 1)).toBe(28000);
    expect(nextFlybyDelayMs(false, () => 0)).toBe(45000);
    expect(nextFlybyDelayMs(false, () => 1)).toBe(75000);
  });

  it('renders pure inline vector SVG artwork for airliner, helicopter, and blimp', () => {
    for (const kind of AIRCRAFT_KINDS) {
      for (const direction of ['ltr', 'rtl']) {
        const html = renderToStaticMarkup(createElement(SkyAircraftArt, { kind, direction }));
        expect(html.startsWith('<svg')).toBe(true);
        expect(html.includes('<image')).toBe(false);
        expect(html).toContain(`sky-aircraft-${kind}`);
      }
    }
  });

  it('safely plays and stops procedural flyby audio and ducks during voice playback', async () => {
    const noAudioSfx = new SoundEffects();
    expect(() => {
      noAudioSfx.play('cloudPuff');
      noAudioSfx.playFlyby('airliner', 16, 'ltr');
      noAudioSfx.setVoiceDucking(true);
      noAudioSfx.stopFlyby();
      noAudioSfx.dispose();
    }).not.toThrow();

    vi.useFakeTimers();
    const { ctx, createdNodes } = createMockAudioContext();
    vi.stubGlobal('window', globalThis);
    vi.stubGlobal(
      'AudioContext',
      vi.fn(function MockAudioContext() {
        return ctx;
      }),
    );

    const sfx = new SoundEffects();
    for (const kind of AIRCRAFT_KINDS) {
      sfx.playFlyby(kind, 15, kind === 'helicopter' ? 'rtl' : 'ltr');
      await Promise.resolve();
    }
    sfx.setVoiceDucking(true);
    sfx.setVoiceDucking(false);
    sfx.play('cloudPuff');
    await Promise.resolve();

    expect(ctx.createBufferSource).toHaveBeenCalled();
    expect(ctx.createStereoPanner).toHaveBeenCalled();
    expect(createdNodes.some((node) => node.type === 'gain')).toBe(true);

    sfx.stopFlyby(0.2);
    vi.advanceTimersByTime(300);
    sfx.dispose();
    expect(ctx.close).toHaveBeenCalled();
  });
});
