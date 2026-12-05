import type { AircraftKind, FlybyDirection } from '../lib/SoundEffects';

export const AIRCRAFT_KINDS: readonly AircraftKind[] = ['airliner', 'helicopter', 'blimp'];

export interface AircraftMeta {
  label: string;
  minDurationMs: number;
  maxDurationMs: number;
  minTopPct: number;
  maxTopPct: number;
}

export const AIRCRAFT_META: Record<AircraftKind, AircraftMeta> = {
  airliner: {
    label: '民航小飞机',
    minDurationMs: 15000,
    maxDurationMs: 18500,
    minTopPct: 10,
    maxTopPct: 17,
  },
  helicopter: {
    label: '小直升机',
    minDurationMs: 18500,
    maxDurationMs: 22500,
    minTopPct: 14,
    maxTopPct: 22,
  },
  blimp: {
    label: '小飞艇',
    minDurationMs: 22000,
    maxDurationMs: 26500,
    minTopPct: 11,
    maxTopPct: 19,
  },
};

export interface ScheduledFlight {
  kind: AircraftKind;
  direction: FlybyDirection;
  durationMs: number;
  topPct: number;
}

function randomBetween(min: number, max: number, rng: () => number): number {
  return min + (max - min) * rng();
}

/**
 * Picks the next random sky visitor while avoiding consecutive identical aircraft kinds.
 */
export function pickNextFlight(
  lastKind: AircraftKind | null,
  rng: () => number = Math.random,
): ScheduledFlight {
  const candidates = lastKind ? AIRCRAFT_KINDS.filter((kind) => kind !== lastKind) : AIRCRAFT_KINDS;
  const kind = candidates[Math.floor(rng() * candidates.length) % candidates.length]!;
  const meta = AIRCRAFT_META[kind];
  const direction: FlybyDirection = rng() < 0.5 ? 'ltr' : 'rtl';
  return {
    kind,
    direction,
    durationMs: Math.round(randomBetween(meta.minDurationMs, meta.maxDurationMs, rng)),
    topPct: Number(randomBetween(meta.minTopPct, meta.maxTopPct, rng).toFixed(1)),
  };
}

/**
 * Restraint pacing: stay quiet after arriving at the meadow, then visit occasionally.
 */
export function nextFlybyDelayMs(isFirst: boolean, rng: () => number = Math.random): number {
  return isFirst
    ? Math.round(randomBetween(18000, 28000, rng))
    : Math.round(randomBetween(45000, 75000, rng));
}
