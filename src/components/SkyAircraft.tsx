import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  AIRCRAFT_META,
  nextFlybyDelayMs,
  pickNextFlight,
  type ScheduledFlight,
} from '../game/skyFlyby';
import type { AircraftKind, FlybyDirection } from '../lib/SoundEffects';

interface ActiveFlight extends ScheduledFlight {
  id: number;
}

interface CloudPuff {
  id: number;
  xOffset: number;
  yOffset: number;
  scale: number;
}

const MAX_CLOUD_PUFFS = 6;
const CLOUD_PUFF_TTL_MS = 1450;

export function SkyAircraftArt({
  kind,
  direction,
}: {
  kind: AircraftKind;
  direction: FlybyDirection;
}) {
  const flipTransform = direction === 'rtl' ? 'translate(120 0) scale(-1 1)' : undefined;

  if (kind === 'airliner') {
    return (
      <svg
        className="sky-aircraft-svg sky-aircraft-airliner"
        viewBox="0 0 120 56"
        aria-hidden="true"
      >
        <g transform={flipTransform}>
          {/* Soft contrail dots */}
          <g fill="#ffffff" opacity="0.72">
            <circle cx="14" cy="31" r="2.8" />
            <circle cx="24" cy="30.5" r="3.4" />
            <circle cx="34" cy="30" r="3.8" />
          </g>
          {/* Tail fin */}
          <path
            d="M44 24 L37 10 Q38 8 44 10 L55 24 Z"
            fill="#8ec5d9"
            stroke="#5a6b77"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Far wing */}
          <path
            d="M72 24 L62 15 Q65 13.5 72 16 L82 24 Z"
            fill="#d9e7ee"
            stroke="#5a6b77"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Fuselage */}
          <path
            d="M42 29 Q42 22 55 22 L92 22 Q107 22 109 28.5 Q109 35 93 35 L53 35 Q42 35 42 29 Z"
            fill="#fffdf7"
            stroke="#5a6b77"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Pastel stripe & cockpit */}
          <path d="M51 30.5 H96" stroke="#f0a899" strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M95 24 Q103 24.2 105 27.5 L95 27.5 Z"
            fill="#a7d7e8"
            stroke="#5a6b77"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Cozy round cabin windows */}
          <g fill="#a7d7e8" stroke="#5a6b77" strokeWidth="1.2">
            <circle cx="62" cy="27" r="2" />
            <circle cx="71" cy="27" r="2" />
            <circle cx="80" cy="27" r="2" />
            <circle cx="88" cy="27" r="2" />
          </g>
          {/* Near wing */}
          <path
            d="M66 32 L54 43 Q58 45 65 42 L80 32 Z"
            fill="#e9f2f6"
            stroke="#5a6b77"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    );
  }

  if (kind === 'helicopter') {
    return (
      <svg
        className="sky-aircraft-svg sky-aircraft-helicopter"
        viewBox="0 0 120 56"
        aria-hidden="true"
      >
        <g transform={flipTransform}>
          {/* Landing skids */}
          <path
            d="M54 44 V48 M76 44 V48 M46 48 H84 Q88 48 89 45.5"
            fill="none"
            stroke="#6a584c"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Tail boom & rotor */}
          <path
            d="M48 31 L24 29 Q20 29 21 32.5 L48 36 Z"
            fill="#f7df8f"
            stroke="#6a584c"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M21 28 L17 20 Q20 19 24 22 L26 29 Z"
            fill="#9ecaa1"
            stroke="#6a584c"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <circle cx="21" cy="29" r="3" fill="#fffdf7" stroke="#6a584c" strokeWidth="1.8" />
          {/* Rounded cabin */}
          <path
            d="M46 33 Q46 21 66 21 Q89 21 90 33 Q90 44 68 44 Q46 44 46 33 Z"
            fill="#f7df8f"
            stroke="#6a584c"
            strokeWidth="2.2"
          />
          {/* Cabin window */}
          <path
            d="M66 24 Q84 24 86 33 L66 33 Z"
            fill="#bce2ee"
            stroke="#6a584c"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <circle cx="57" cy="30" r="3.1" fill="#bce2ee" stroke="#6a584c" strokeWidth="1.8" />
          {/* Accent stripe */}
          <path d="M51 38 H84" stroke="#9ecaa1" strokeWidth="2.6" strokeLinecap="round" />
          {/* Rotor mast & spinning top blades */}
          <path d="M67 21 V14" stroke="#6a584c" strokeWidth="2.4" strokeLinecap="round" />
          <g className="helicopter-rotor" style={{ transformOrigin: '67px 14px' }}>
            <ellipse
              cx="67"
              cy="14"
              rx="28"
              ry="2.6"
              fill="#fffdf7"
              stroke="#6a584c"
              strokeWidth="1.8"
            />
          </g>
          <circle cx="67" cy="14" r="2.8" fill="#e89a84" stroke="#6a584c" strokeWidth="1.7" />
        </g>
      </svg>
    );
  }

  return (
    <svg className="sky-aircraft-svg sky-aircraft-blimp" viewBox="0 0 120 56" aria-hidden="true">
      <g className="blimp-float">
        <g transform={flipTransform}>
          {/* Gondola */}
          <rect
            x="55"
            y="40"
            width="24"
            height="9"
            rx="4.5"
            fill="#d9ad7c"
            stroke="#6a584c"
            strokeWidth="2"
          />
          <g fill="#cde7f0">
            <circle cx="63" cy="44.5" r="1.5" />
            <circle cx="69" cy="44.5" r="1.5" />
            <circle cx="75" cy="44.5" r="1.5" />
          </g>
          {/* Tail fins */}
          <path
            d="M34 21 L24 12 Q29 10 38 15 L44 23 Z"
            fill="#f2b8a6"
            stroke="#6a584c"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M34 32 L24 41 Q29 43 38 38 L44 30 Z"
            fill="#f2b8a6"
            stroke="#6a584c"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Plump airship envelope */}
          <ellipse
            cx="67"
            cy="26.5"
            rx="37"
            ry="15.5"
            fill="#fffcf2"
            stroke="#6a584c"
            strokeWidth="2.2"
          />
          {/* Soft pastel bands */}
          <path
            d="M33 26.5 Q67 21 101 26.5"
            fill="none"
            stroke="#a9d4bf"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M35 30 Q67 25.5 99 30"
            fill="none"
            stroke="#f4c7b8"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Rudder fin */}
          <path d="M35 26.5 L22 26.5" stroke="#6a584c" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

interface SkyFlybyProps {
  active: boolean;
  pausedScheduling?: boolean;
  onStartFlight?: (kind: AircraftKind, durationSec: number, direction: FlybyDirection) => void;
  onEndFlight?: () => void;
  onPuffCloud?: () => void;
}

export function SkyFlyby({
  active,
  pausedScheduling = false,
  onStartFlight,
  onEndFlight,
  onPuffCloud,
}: SkyFlybyProps) {
  const [flight, setFlight] = useState<ActiveFlight | null>(null);
  const [puffs, setPuffs] = useState<CloudPuff[]>([]);
  const [wiggleNonce, setWiggleNonce] = useState(0);

  const lastKindRef = useRef<AircraftKind | null>(null);
  const flightIdRef = useRef(0);
  const puffIdRef = useRef(0);
  const firstPendingRef = useRef(true);
  const scheduleTimerRef = useRef(0);
  const endTimerRef = useRef(0);
  const puffTimersRef = useRef(new Set<number>());

  const clearTimers = useCallback(() => {
    if (scheduleTimerRef.current) {
      window.clearTimeout(scheduleTimerRef.current);
      scheduleTimerRef.current = 0;
    }
    if (endTimerRef.current) {
      window.clearTimeout(endTimerRef.current);
      endTimerRef.current = 0;
    }
  }, []);

  const clearPuffs = useCallback(() => {
    for (const timer of puffTimersRef.current) {
      window.clearTimeout(timer);
    }
    puffTimersRef.current.clear();
    setPuffs([]);
  }, []);

  useEffect(() => {
    if (!active) {
      clearTimers();
      clearPuffs();
      setFlight(null);
      firstPendingRef.current = true;
      onEndFlight?.();
      return;
    }
    return () => {
      clearTimers();
    };
  }, [active, clearTimers, clearPuffs, onEndFlight]);

  useEffect(() => {
    return () => {
      clearTimers();
      clearPuffs();
      onEndFlight?.();
    };
  }, [clearTimers, clearPuffs, onEndFlight]);

  useEffect(() => {
    if (!active || pausedScheduling || flight) {
      if (scheduleTimerRef.current) {
        window.clearTimeout(scheduleTimerRef.current);
        scheduleTimerRef.current = 0;
      }
      return;
    }

    const delay = nextFlybyDelayMs(firstPendingRef.current);
    scheduleTimerRef.current = window.setTimeout(() => {
      scheduleTimerRef.current = 0;
      firstPendingRef.current = false;
      const next = pickNextFlight(lastKindRef.current);
      lastKindRef.current = next.kind;
      flightIdRef.current += 1;
      const activeFlight: ActiveFlight = { ...next, id: flightIdRef.current };
      setFlight(activeFlight);
      setPuffs([]);
      onStartFlight?.(next.kind, next.durationMs / 1000, next.direction);

      endTimerRef.current = window.setTimeout(() => {
        endTimerRef.current = 0;
        setFlight((current) => (current?.id === activeFlight.id ? null : current));
        clearPuffs();
      }, next.durationMs + 120);
    }, delay);

    return () => {
      if (scheduleTimerRef.current) {
        window.clearTimeout(scheduleTimerRef.current);
        scheduleTimerRef.current = 0;
      }
    };
  }, [active, pausedScheduling, flight, onStartFlight, clearPuffs]);

  function handleTap() {
    if (!flight) return;
    setWiggleNonce((n) => n + 1);
    onPuffCloud?.();
    puffIdRef.current += 1;
    const id = puffIdRef.current;
    const tailOffset = flight.direction === 'ltr' ? -28 : 28;
    const newPuff: CloudPuff = {
      id,
      xOffset: tailOffset + (Math.random() * 10 - 5),
      yOffset: Math.random() * 8 - 6,
      scale: 0.9 + Math.random() * 0.25,
    };
    setPuffs((prev) => [...prev.slice(-(MAX_CLOUD_PUFFS - 1)), newPuff]);
    const timer = window.setTimeout(() => {
      puffTimersRef.current.delete(timer);
      setPuffs((prev) => prev.filter((item) => item.id !== id));
    }, CLOUD_PUFF_TTL_MS);
    puffTimersRef.current.add(timer);
  }

  if (!active || !flight) return null;

  return (
    <div className="sky-flyby-layer">
      <div
        key={flight.id}
        className={`sky-aircraft-track sky-aircraft-${flight.direction} sky-aircraft-kind-${flight.kind}`}
        style={{
          top: `${flight.topPct}%`,
          animationDuration: `${flight.durationMs}ms`,
        }}
      >
        <div className="sky-aircraft-anchor">
          {puffs.map((puff) => (
            <span
              key={puff.id}
              className="sky-cloud-puff"
              aria-hidden="true"
              style={{
                left: `calc(50% + ${puff.xOffset}px)`,
                top: `calc(50% + ${puff.yOffset}px)`,
              }}
            >
              <span
                className="sky-cloud-puff-drift"
                style={{ '--puff-scale': puff.scale } as CSSProperties}
              >
                <svg viewBox="0 0 46 28" aria-hidden="true">
                  <g
                    fill="#fffef9"
                    stroke="#9db4c0"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                    opacity="0.9"
                  >
                    <ellipse cx="15" cy="17" rx="9" ry="7" />
                    <ellipse cx="25" cy="13" rx="10.5" ry="8.5" />
                    <ellipse cx="33" cy="17" rx="8" ry="6.5" />
                  </g>
                </svg>
              </span>
            </span>
          ))}
          <button
            type="button"
            className="sky-aircraft-button"
            aria-label={`天上飞过一架${AIRCRAFT_META[flight.kind].label}，点点它会多吐一朵小云`}
            onClick={handleTap}
          >
            <span
              key={wiggleNonce}
              className={
                wiggleNonce > 0 ? 'sky-aircraft-body sky-aircraft-wiggle' : 'sky-aircraft-body'
              }
            >
              <SkyAircraftArt kind={flight.kind} direction={flight.direction} />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
