import { useEffect, useId, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import type { Animal, Blanket, Discovery, Food, Weather } from '../game/model';

export type ArtProps = {
  preserveAspectRatio?: string;
  className?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
};

export function FoodArt({ food, ...props }: ArtProps & { food: Food }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" {...props}>
      {food === 'apple' && (
        <g stroke="#5b392b" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="60" cy="103" rx="30" ry="7" fill="#3a5d42" opacity=".15" stroke="none" />
          <path
            d="M60 35C44 26 24 38 24 62c0 24 15 41 30 41 4 0 5-2 6-2s2 2 6 2c15 0 30-17 30-41 0-24-20-36-36-27Z"
            fill="#e86259"
          />
          <path
            d="M41 45c-6 7-8 16-6 25"
            fill="none"
            stroke="#ffd4cf"
            strokeWidth="5"
            opacity=".7"
          />
          <path d="M60 34c1-10 5-17 11-20" fill="none" stroke="#6c4532" strokeWidth="4.5" />
          <path d="M63 23c10-9 22-7 25 2-9 6-19 6-25-2Z" fill="#7bb661" />
        </g>
      )}
      {food === 'banana' && (
        <g stroke="#6b4e24" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="60" cy="101" rx="33" ry="7" fill="#3a5d42" opacity=".15" stroke="none" />
          <path
            d="M27 78c18 22 57 18 70-12 7-15 6-33 0-43-4-4-11-3-11 3 1 13-3 26-14 36-11 10-25 13-39 8-6-2-10 3-6 8Z"
            fill="#f7d459"
          />
          <path
            d="M43 81c19 3 39-7 47-27"
            fill="none"
            stroke="#fff3b5"
            strokeWidth="4.5"
            opacity=".8"
          />
          <path d="M87 23c3-4 8-5 11-2" fill="none" stroke="#6b4e24" strokeWidth="5" />
        </g>
      )}
      {food === 'bread' && (
        <g stroke="#6d4728" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="60" cy="102" rx="36" ry="7" fill="#3a5d42" opacity=".15" stroke="none" />
          <path
            d="M23 50c-5-14 6-27 21-25 6-7 26-7 32 0 15-2 26 11 21 25l-4 40c-1 7-6 11-13 11H40c-7 0-12-4-13-11l-4-40Z"
            fill="#c98544"
          />
          <path
            d="M31 51c-3-10 5-19 16-18 5-5 21-5 26 0 11-1 19 8 16 18l-3 36c-1 4-4 7-9 7H43c-5 0-8-3-9-7l-3-36Z"
            fill="#f9e6be"
          />
          <circle cx="48" cy="58" r="2.2" fill="#d9b27a" stroke="none" />
          <circle cx="67" cy="64" r="2.6" fill="#d9b27a" stroke="none" />
          <circle cx="55" cy="76" r="2" fill="#d9b27a" stroke="none" />
        </g>
      )}
      {food === 'strawberry' && (
        <g stroke="#652c31" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="60" cy="103" rx="26" ry="7" fill="#3a5d42" opacity=".15" stroke="none" />
          <path
            d="M60 31c21 0 34 14 31 35-3 20-18 36-31 36S32 86 29 66c-3-21 10-35 31-35Z"
            fill="#ef5b67"
          />
          <path
            d="M39 32c5-11 16-12 21-5 5-7 16-6 21 5-6 5-13 4-21 0-8 4-15 5-21 0Z"
            fill="#6cb25c"
          />
          <path d="M60 18v11" fill="none" stroke="#538d46" strokeWidth="4" />
          <g fill="#ffe9a3" stroke="none">
            <ellipse cx="47" cy="53" rx="2.3" ry="3.4" />
            <ellipse cx="60" cy="49" rx="2.3" ry="3.4" />
            <ellipse cx="73" cy="54" rx="2.3" ry="3.4" />
            <ellipse cx="52" cy="70" rx="2.3" ry="3.4" />
            <ellipse cx="68" cy="70" rx="2.3" ry="3.4" />
            <ellipse cx="60" cy="84" rx="2.3" ry="3.4" />
          </g>
        </g>
      )}
      {food === 'carrot' && (
        <g stroke="#6c3e20" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="60" cy="103" rx="27" ry="6.5" fill="#3a5d42" opacity=".15" stroke="none" />
          <path
            d="M74 36c9-12 21-15 26-8-4 8-12 13-22 14M68 33c3-14 11-22 20-18-1 10-6 18-16 22M64 33c-5-13-2-23 6-24 4 8 3 16-2 24"
            fill="#6db45c"
          />
          <path
            d="M66 34c11 4 15 16 8 27L42 98c-5 6-14 4-14-4l16-47c4-11 13-16 22-13Z"
            fill="#f28738"
          />
          <path d="M52 54l12 4M45 70l10 3M39 83l7 2" fill="none" stroke="#c95d1d" strokeWidth="3" />
        </g>
      )}
      {food === 'water' && (
        <g stroke="#395768" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="60" cy="105" rx="28" ry="6.5" fill="#3a5d42" opacity=".15" stroke="none" />
          <path d="M47 22h26v10H47Z" fill="#f2b866" />
          <rect x="42" y="30" width="36" height="10" rx="4" fill="#d9e8ef" />
          <path
            d="M40 42h40c7 0 12 6 12 13v35c0 8-6 14-14 14H42c-8 0-14-6-14-14V55c0-7 5-13 12-13Z"
            fill="#8ec9e6"
          />
          <path
            d="M32 69c10-5 18 4 28 0s18-5 28 0v21c0 6-5 10-10 10H42c-6 0-10-4-10-10V69Z"
            fill="#66b1d9"
            stroke="none"
            opacity=".65"
          />
          <path d="M40 53v28" fill="none" stroke="#eaf8ff" strokeWidth="5" opacity=".75" />
          <circle cx="60" cy="70" r="9" fill="#fff7e2" stroke="#537a8c" strokeWidth="2.4" />
          <path d="M60 65c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8Z" fill="#63b3dc" stroke="none" />
        </g>
      )}
    </svg>
  );
}

export type AnimalGesture = 'greet' | 'eat';

const ANIMAL_PALETTES = {
  rabbit: { body: '#faf4ea', inner: '#f3c6c2', nose: '#e08989', stroke: '#6c5a4c' },
  bear: { body: '#c78c57', inner: '#ebd2b1', nose: '#593b29', stroke: '#5a3b27' },
  squirrel: { body: '#a9aeb3', inner: '#ebeef0', nose: '#545b63', stroke: '#4d535a' },
} as const;

export function AnimalArt({
  animal,
  happy = false,
  gesture,
  ...props
}: ArtProps & { animal: Animal; happy?: boolean; gesture?: AnimalGesture }) {
  const reducedMotion = useReducedMotion();
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (!gesture) return;
    const sequence = reducedMotion
      ? [gesture === 'eat' ? 3 : 1, 0]
      : gesture === 'eat'
        ? [3, 2, 3, 2, 3, 0]
        : [1, 2, 1, 2, 1, 0];
    const timers = sequence.map((pose, index) =>
      window.setTimeout(() => setFrame(pose), index * (reducedMotion ? 700 : 230)),
    );
    return () => timers.forEach(window.clearTimeout);
  }, [gesture, reducedMotion]);
  const pose = gesture ? frame : happy ? 1 : 0;
  const palette = ANIMAL_PALETTES[animal];
  const smiling = happy || pose > 0;
  return (
    <svg
      viewBox="0 0 160 200"
      aria-hidden="true"
      data-pose={pose}
      data-gesture={gesture}
      overflow="visible"
      {...props}
    >
      <ellipse cx="80" cy="191" rx="49" ry="5" fill="#37593c" opacity=".13" />
      <g stroke={palette.stroke} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        {animal === 'squirrel' && (
          <path
            d="M112 162c28-10 38-46 22-72-10-16-30-16-34 2-3 12 6 20 14 16"
            fill={palette.body}
          />
        )}
        {animal === 'rabbit' ? (
          <>
            <ellipse
              cx="62"
              cy="48"
              rx="12"
              ry="34"
              transform="rotate(-8 62 48)"
              fill={palette.body}
            />
            <ellipse
              cx="62"
              cy="50"
              rx="6"
              ry="22"
              transform="rotate(-8 62 50)"
              fill={palette.inner}
              stroke="none"
            />
            <ellipse
              cx="98"
              cy="48"
              rx="12"
              ry="34"
              transform="rotate(8 98 48)"
              fill={palette.body}
            />
            <ellipse
              cx="98"
              cy="50"
              rx="6"
              ry="22"
              transform="rotate(8 98 50)"
              fill={palette.inner}
              stroke="none"
            />
          </>
        ) : (
          <>
            <circle cx="52" cy="64" r={animal === 'bear' ? 16 : 13} fill={palette.body} />
            <circle
              cx="52"
              cy="64"
              r={animal === 'bear' ? 8 : 6}
              fill={palette.inner}
              stroke="none"
            />
            <circle cx="108" cy="64" r={animal === 'bear' ? 16 : 13} fill={palette.body} />
            <circle
              cx="108"
              cy="64"
              r={animal === 'bear' ? 8 : 6}
              fill={palette.inner}
              stroke="none"
            />
          </>
        )}
        <ellipse cx="80" cy="150" rx="34" ry="38" fill={palette.body} />
        <ellipse cx="80" cy="156" rx="20" ry="24" fill={palette.inner} stroke="none" opacity=".8" />
        <ellipse cx="80" cy="96" rx="39" ry="34" fill={palette.body} />
        <ellipse cx="80" cy="107" rx="16" ry="11" fill={palette.inner} stroke="none" />
        {smiling ? (
          <>
            <path d="M62 93q5-6 10 0M88 93q5-6 10 0" fill="none" strokeWidth="3.2" />
          </>
        ) : (
          <>
            <circle cx="67" cy="93" r="4" fill="#3a332d" stroke="none" />
            <circle cx="93" cy="93" r="4" fill="#3a332d" stroke="none" />
          </>
        )}
        <circle cx="58" cy="104" r="6" fill="#f5a7a7" stroke="none" opacity=".55" />
        <circle cx="102" cy="104" r="6" fill="#f5a7a7" stroke="none" opacity=".55" />
        <ellipse cx="80" cy="102" rx="5" ry="3.5" fill={palette.nose} stroke="none" />
        <path d={smiling ? 'M73 108q7 7 14 0' : 'M75 109q5 4 10 0'} fill="none" strokeWidth="2.8" />
        <ellipse cx="56" cy="184" rx="13" ry="8" fill={palette.body} />
        <ellipse cx="104" cy="184" rx="13" ry="8" fill={palette.body} />
      </g>
    </svg>
  );
}

export function BasketArt({
  className = '',
  foods = [],
}: {
  className?: string;
  foods?: readonly Food[];
}) {
  const id = useId();
  return (
    <svg viewBox="0 0 210 180" className={className} aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <path d="M0 89Q105 110 210 89V180H0Z" />
        </clipPath>
      </defs>
      <ellipse cx="105" cy="164" rx="74" ry="12" fill="#37593c" opacity=".16" />
      <path
        d="M52 86C52 30 158 30 158 86"
        fill="none"
        stroke="#8d5a34"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M52 86C52 30 158 30 158 86"
        fill="none"
        stroke="#c98e55"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M28 88h154l-16 64c-3 11-12 16-24 16H68c-12 0-21-5-24-16L28 88Z"
        fill="#b87a45"
        stroke="#6d4323"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {foods.map((food, i) => {
        const rear = foods.length > 3 && i < 3;
        const count = rear ? 3 : Math.min(3, foods.length > 3 ? foods.length - 3 : foods.length);
        const column = rear ? i : foods.length > 3 ? i - 3 : i;
        return (
          <g key={food} className="basket-item">
            <FoodArt
              food={food}
              x={105 - count * 25 + column * 50}
              y={rear ? 37 : 53}
              width={50}
              height={55}
            />
          </g>
        );
      })}
      <g clipPath={`url(#${id})`}>
        <path
          d="M28 88h154l-16 64c-3 11-12 16-24 16H68c-12 0-21-5-24-16L28 88Z"
          fill="#d69c5d"
          stroke="#6d4323"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M36 112h138M42 134h126M49 154h112M70 96l6 68M105 96v70M140 96l-6 68"
          stroke="#9d6334"
          strokeWidth="3"
          strokeLinecap="round"
          opacity=".65"
        />
        <rect
          x="22"
          y="80"
          width="166"
          height="18"
          rx="9"
          fill="#e4b072"
          stroke="#6d4323"
          strokeWidth="3.5"
        />
      </g>
    </svg>
  );
}

export function UmbrellaArt({
  layer = 'all',
  ...props
}: ArtProps & { layer?: 'all' | 'pole' | 'canopy' | 'canopy-back' }) {
  const id = useId();
  return (
    <svg
      viewBox={
        layer === 'canopy' || layer === 'canopy-back'
          ? '0 0 600 120'
          : layer === 'pole'
            ? '0 120 600 210'
            : '0 0 600 330'
      }
      preserveAspectRatio="none"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <clipPath id={id}>
          <path
            d={
              layer === 'canopy'
                ? 'M0 0H600V120H330Q310 100 299 100Q288 100 268 120H0Z'
                : layer === 'canopy-back'
                  ? 'M0 0H600V120H0Z'
                  : layer === 'pole'
                    ? 'M270 120H325V330H270Z'
                    : 'M0 0H600V120H325V330H270V120H0Z'
            }
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect
          x="291"
          y="108"
          width="18"
          height="214"
          rx="9"
          fill="#9c6b43"
          stroke="#614025"
          strokeWidth="3"
        />
        <path
          d="M28 112C82 22 212 10 300 10s218 12 272 102c-46-16-86-16-136 0-48-16-90-16-136 0-46-16-88-16-136 0-50-16-90-16-136 0Z"
          fill="#e78478"
          stroke="#6b3b36"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M164 112C194 34 252 14 300 10c48 4 106 24 136 102-46-16-88-16-136 0-46-16-88-16-136 0Z"
          fill="#fbf3de"
          stroke="#6b3b36"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <circle cx="300" cy="10" r="8" fill="#f2c46b" stroke="#6b3b36" strokeWidth="3" />
      </g>
    </svg>
  );
}

const BLANKET_PALETTES: Record<Blanket, { base: string; stripe: string; trim: string }> = {
  peach: { base: '#f6d1c1', stripe: '#e8a28d', trim: '#fff7ef' },
  sage: { base: '#cde0c8', stripe: '#98bc92', trim: '#f5fbf2' },
  lavender: { base: '#d9d0ea', stripe: '#ae9fd0', trim: '#f8f5ff' },
};

export function BlanketArt({ color = 'peach', ...props }: ArtProps & { color?: Blanket }) {
  const palette = BLANKET_PALETTES[color];
  return (
    <svg viewBox="0 0 540 250" preserveAspectRatio="none" aria-hidden="true" {...props}>
      <path
        d="M52 24h436l36 202H16L52 24Z"
        fill={palette.base}
        stroke="#7b6859"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <g opacity=".45" fill={palette.stripe}>
        <polygon points="118,26 164,26 146,224 92,224" />
        <polygon points="244,26 296,26 300,224 240,224" />
        <polygon points="376,26 422,26 448,224 394,224" />
        <polygon points="40,86 500,86 508,126 32,126" />
        <polygon points="26,160 514,160 520,196 20,196" />
      </g>
      <path
        d="M60 34h420l32 182H28L60 34Z"
        fill="none"
        stroke={palette.trim}
        strokeWidth="4"
        strokeDasharray="10 8"
      />
    </svg>
  );
}

export function ButterflyArt({ animated = false }: { animated?: boolean } = {}) {
  if (!animated) {
    return (
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <g stroke="#5b4338" strokeWidth="3" strokeLinejoin="round">
          <ellipse cx="42" cy="52" rx="24" ry="18" transform="rotate(-18 42 52)" fill="#f7c86a" />
          <ellipse cx="78" cy="52" rx="24" ry="18" transform="rotate(18 78 52)" fill="#f7c86a" />
          <ellipse cx="46" cy="76" rx="16" ry="13" transform="rotate(14 46 76)" fill="#f3a668" />
          <ellipse cx="74" cy="76" rx="16" ry="13" transform="rotate(-14 74 76)" fill="#f3a668" />
          <rect x="55" y="38" width="10" height="48" rx="5" fill="#63483b" />
          <path
            d="M58 40c-6-12-12-15-16-14M62 40c6-12 12-15 16-14"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 520 480" className="butterfly-puppet" aria-hidden="true">
      <g className="butterfly-wing butterfly-wing-left" data-butterfly-part="left-wing">
        <ellipse
          cx="185"
          cy="210"
          rx="108"
          ry="82"
          transform="rotate(-18 185 210)"
          fill="#f7c86a"
          stroke="#5b4338"
          strokeWidth="10"
        />
        <ellipse
          cx="205"
          cy="316"
          rx="72"
          ry="56"
          transform="rotate(14 205 316)"
          fill="#f3a668"
          stroke="#5b4338"
          strokeWidth="10"
        />
      </g>
      <g className="butterfly-wing butterfly-wing-right" data-butterfly-part="right-wing">
        <ellipse
          cx="335"
          cy="210"
          rx="108"
          ry="82"
          transform="rotate(18 335 210)"
          fill="#f7c86a"
          stroke="#5b4338"
          strokeWidth="10"
        />
        <ellipse
          cx="315"
          cy="316"
          rx="72"
          ry="56"
          transform="rotate(-14 315 316)"
          fill="#f3a668"
          stroke="#5b4338"
          strokeWidth="10"
        />
      </g>
      <g data-butterfly-part="body">
        <rect x="242" y="150" width="36" height="196" rx="18" fill="#63483b" />
        <path
          d="M254 156c-20-44-42-56-56-50M266 156c20-44 42-56 56-50"
          fill="none"
          stroke="#5b4338"
          strokeWidth="9"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export type FrogPose = 'idle' | 'crouch' | 'leap' | 'land';

function FrogPoseArt({ pose }: { pose: FrogPose }) {
  const dy = pose === 'crouch' ? 20 : pose === 'leap' ? -28 : pose === 'land' ? 10 : 0;
  return (
    <g
      transform={`translate(0 ${dy})`}
      stroke="#3c5e3a"
      strokeWidth="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="155" cy="135" rx="34" ry="34" fill="#82bd6e" />
      <ellipse cx="275" cy="135" rx="34" ry="34" fill="#82bd6e" />
      <circle cx="155" cy="132" r="14" fill="#2e3b2e" stroke="none" />
      <circle cx="275" cy="132" r="14" fill="#2e3b2e" stroke="none" />
      <ellipse cx="215" cy="225" rx="122" ry="92" fill="#82bd6e" />
      <ellipse cx="215" cy="248" rx="82" ry="54" fill="#d9ebb8" stroke="none" />
      <path d="M170 218q45 28 90 0" fill="none" />
      <ellipse cx="122" cy="306" rx="36" ry="20" fill="#6ea95c" />
      <ellipse cx="308" cy="306" rx="36" ry="20" fill="#6ea95c" />
    </g>
  );
}

export function FrogArt({ animated = false, pose }: { animated?: boolean; pose?: FrogPose } = {}) {
  const poses: readonly FrogPose[] = pose
    ? [pose]
    : animated
      ? ['idle', 'crouch', 'leap', 'land']
      : ['idle'];
  return (
    <svg
      viewBox="0 0 430 370"
      className={animated && !pose ? 'frog-poses' : undefined}
      overflow="visible"
      aria-hidden="true"
    >
      {poses.map((frame) => (
        <g key={frame} className={`frog-pose frog-pose-${frame}`} data-frog-pose={frame}>
          <FrogPoseArt pose={frame} />
        </g>
      ))}
    </svg>
  );
}

export function AcornArt(props: ArtProps) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" {...props}>
      <g stroke="#5b3a24" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="60" cy="104" rx="24" ry="6" fill="#3a5d42" opacity=".15" stroke="none" />
        <path d="M60 22c3-8 9-12 15-12" fill="none" strokeWidth="5" />
        <path d="M32 52c0 28 14 48 28 50 14-2 28-22 28-50H32Z" fill="#c98548" />
        <path d="M25 54c0-18 16-30 35-30s35 12 35 30c-12 6-58 6-70 0Z" fill="#8c5430" />
        <path
          d="M40 38l8 12M56 34l8 16M72 36l6 14"
          stroke="#6c3d20"
          strokeWidth="2.4"
          opacity=".6"
        />
      </g>
    </svg>
  );
}

export function DiscoveryArt({ item }: { item: Discovery }) {
  return (
    <svg viewBox="0 0 160 120" aria-hidden="true">
      {item === 'butterfly' && (
        <g stroke="#4b6845" strokeWidth="3" strokeLinejoin="round">
          <ellipse cx="80" cy="86" rx="64" ry="26" fill="#7cb36d" />
          <circle cx="52" cy="70" r="10" fill="#f7b2b7" />
          <circle cx="82" cy="62" r="11" fill="#ffe17d" />
          <circle cx="110" cy="74" r="10" fill="#d9b8f5" />
        </g>
      )}
      {item === 'frog' && (
        <g stroke="#44707a" strokeWidth="3" strokeLinejoin="round">
          <ellipse cx="80" cy="84" rx="66" ry="26" fill="#89c9d4" />
          <ellipse cx="62" cy="82" rx="22" ry="12" fill="#7ab86b" />
          <ellipse cx="104" cy="90" rx="18" ry="10" fill="#7ab86b" />
        </g>
      )}
      {item === 'acorn' && (
        <g stroke="#5b3d28" strokeWidth="3" strokeLinejoin="round">
          <path d="M44 96l8-56h56l8 56c-20 10-52 10-72 0Z" fill="#a87248" />
          <ellipse cx="80" cy="40" rx="28" ry="10" fill="#e1bc8c" />
          <ellipse cx="80" cy="74" rx="14" ry="16" fill="#4f3320" />
        </g>
      )}
    </svg>
  );
}

export function WeatherArt({ weather }: { weather: Weather }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      {weather === 'sun' ? (
        <g stroke="#b87624" strokeWidth="4" strokeLinecap="round">
          <circle cx="60" cy="60" r="26" fill="#f9d05b" />
          <path d="M60 16v12M60 92v12M16 60h12M92 60h12M29 29l9 9M82 82l9 9M91 29l-9 9M38 82l-9 9" />
        </g>
      ) : (
        <g stroke="#507385" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M34 72h54a16 16 0 0 0 2-32 22 22 0 0 0-42-6 18 18 0 0 0-14 38Z" fill="#c2dce8" />
          <path d="M44 82l-5 14M62 82l-5 14M80 82l-5 14" stroke="#6aa9cc" strokeWidth="4.5" />
        </g>
      )}
    </svg>
  );
}

export function ForestArt() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <g stroke="#466844" strokeWidth="3.2" strokeLinejoin="round">
        <ellipse cx="60" cy="96" rx="46" ry="14" fill="#9bc782" />
        <rect x="34" y="64" width="10" height="28" rx="4" fill="#9e6d45" />
        <circle cx="39" cy="52" r="22" fill="#77b368" />
        <rect x="74" y="60" width="12" height="32" rx="4" fill="#9e6d45" />
        <circle cx="80" cy="46" r="24" fill="#639e58" />
      </g>
    </svg>
  );
}
