import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { VoicePlayer, type SpeakingState } from '../lib/VoicePlayer';
import {
  SoundEffects,
  type AircraftKind,
  type AmbientMode,
  type FlybyDirection,
  type SfxKind,
} from '../lib/SoundEffects';
import { recordingUrls } from '../assets/recordings';

export function useAudio() {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem('kabu-picnic:sound') !== 'off';
    } catch {
      return true;
    }
  });
  const [speaking, setSpeaking] = useState<SpeakingState | null>(null);
  const context = useRef<AudioContext | null>(null);
  const player = useRef<VoicePlayer | null>(null);
  const sfxEngine = useRef<SoundEffects | null>(null);
  const chimeVersion = useRef(0);
  const notes = useRef(new Set<OscillatorNode>());
  const hasInteracted = useRef(false);

  const getPlayer = useCallback(() => {
    player.current ??= new VoicePlayer(
      (id) => recordingUrls[id]!,
      (url) => new Audio(url),
      (next) => setSpeaking(next),
    );
    return player.current;
  }, []);

  const getSfx = useCallback(() => {
    sfxEngine.current ??= new SoundEffects();
    return sfxEngine.current;
  }, []);

  const preload = useCallback(
    (ids: readonly string[]) => {
      if (!enabled) return;
      getPlayer().preload(ids);
    },
    [enabled, getPlayer],
  );

  const speak = useCallback(
    (text: string) => {
      hasInteracted.current = true;
      if (!enabled) return;
      getPlayer().speak(text);
    },
    [enabled, getPlayer],
  );

  const speakById = useCallback(
    (id: string, options?: { restart?: boolean; onlyIfIdle?: boolean }) => {
      hasInteracted.current = true;
      if (!enabled) return;
      getPlayer().speakById(id, options);
    },
    [enabled, getPlayer],
  );

  const playSfx = useCallback(
    (kind: SfxKind) => {
      hasInteracted.current = true;
      if (!enabled) return;
      getSfx().play(kind);
    },
    [enabled, getSfx],
  );

  const setAmbient = useCallback(
    (mode: AmbientMode) => {
      if (!enabled || !hasInteracted.current) {
        sfxEngine.current?.setAmbient('none');
        return;
      }
      getSfx().setAmbient(mode);
    },
    [enabled, getSfx],
  );

  const playFlyby = useCallback(
    (kind: AircraftKind, durationSec: number, direction: FlybyDirection) => {
      if (!enabled || !hasInteracted.current) return;
      getSfx().playFlyby(kind, durationSec, direction);
    },
    [enabled, getSfx],
  );

  const stopFlyby = useCallback((fadeSec = 0.25) => {
    sfxEngine.current?.stopFlyby(fadeSec);
  }, []);

  useEffect(() => {
    sfxEngine.current?.setVoiceDucking(Boolean(speaking));
  }, [speaking]);

  const chime = useCallback(() => {
    hasInteracted.current = true;
    if (!enabled) return;
    chimeVersion.current += 1;
    for (const note of notes.current) note.stop();
    notes.current.clear();
    try {
      context.current ??= new AudioContext();
      const audio = context.current;
      const version = chimeVersion.current;
      void audio
        .resume()
        .then(() => {
          if (version !== chimeVersion.current) return;
          [523.25, 659.25, 783.99].forEach((frequency, i) => {
            const oscillator = audio.createOscillator();
            const gain = audio.createGain();
            const start = audio.currentTime + i * 0.055;
            notes.current.add(oscillator);
            oscillator.onended = () => notes.current.delete(oscillator);
            oscillator.type = 'sine';
            oscillator.frequency.value = frequency;
            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(0.025, start + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
            oscillator.connect(gain);
            gain.connect(audio.destination);
            oscillator.start(start);
            oscillator.stop(start + 0.35);
          });
        })
        .catch(() => {});
    } catch {
      /* Audio is optional; a silent device is still fully playable. */
    }
  }, [enabled]);

  useEffect(
    () => () => {
      player.current?.stop();
      sfxEngine.current?.dispose();
      if (context.current) void context.current.close().catch(() => {});
    },
    [],
  );

  const toggle = useCallback(() => {
    hasInteracted.current = true;
    player.current?.stop();
    sfxEngine.current?.setAmbient('none');
    sfxEngine.current?.stopFlyby(0.15);
    chimeVersion.current += 1;
    for (const note of notes.current) note.stop();
    notes.current.clear();
    setEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('kabu-picnic:sound', next ? 'on' : 'off');
      } catch {
        /* optional */
      }
      return next;
    });
  }, []);

  return useMemo(
    () => ({
      enabled,
      speaking,
      toggle,
      preload,
      speak,
      speakById,
      playSfx,
      setAmbient,
      playFlyby,
      stopFlyby,
      chime,
    }),
    [
      chime,
      enabled,
      playFlyby,
      playSfx,
      preload,
      setAmbient,
      speak,
      speakById,
      speaking,
      stopFlyby,
      toggle,
    ],
  );
}

export type AudioController = ReturnType<typeof useAudio>;
