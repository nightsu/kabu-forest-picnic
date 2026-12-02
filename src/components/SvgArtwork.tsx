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
                ? 'M0 0H600V120H0Z'
                : layer === 'canopy-back'
                  ? 'M0 0H600V120H0Z'
                  : layer === 'pole'
                    ? 'M450 120H600V330H450Z'
                    : 'M0 0H600V330H0Z'
            }
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        {/* Side-standing curved wooden pole planted on right-rear grass */}
        <path
          d="M498 106C554 128 576 196 574 316"
          fill="none"
          stroke="#614025"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M498 106C554 128 576 196 574 316"
          fill="none"
          stroke="#9c6b43"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <rect
          x="552"
          y="310"
          width="42"
          height="14"
          rx="7"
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

/**
 * Foreground umbrella dome aligned 1:1 with the 1200x520 Rive PicnicStage artboard.
 * Rendered at z-index: 3 (pointer-events: none) so animals' tall ears tuck naturally
 * behind the canopy while the curved wooden pole stays behind the animals in Rive.
 */
export function StageUmbrellaCanopy(props: ArtProps) {
  const gradId = useId();
  return (
    <svg viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f09488" />
          <stop offset="100%" stopColor="#e3796d" />
        </linearGradient>
      </defs>
      <g transform="translate(600 146)">
        <g className="stage-canopy-open">
          <g className="stage-canopy-sway">
            {/* Soft shadow under canopy rim */}
            <ellipse cx="0" cy="46" rx="270" ry="17" fill="#4e2a26" opacity="0.14" />
            {/* Outer coral-red scalloped dome */}
            <path
              d="M-288 48C-234 -44 -106 -58 0 -58C106 -58 234 -44 288 48C252 34 224 34 192 34C158 34 130 46 96 46C62 46 34 32 0 32C-34 32 -62 46 -96 46C-130 46 -158 34 -192 34C-224 34 -252 34 -288 48Z"
              fill={`url(#${gradId})`}
              stroke="#6b3b36"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* Cream center panel */}
            <path
              d="M-108 42C-82 -34 -34 -54 0 -58C34 -54 82 -34 108 42C68 32 36 32 0 32C-36 32 -68 32 -108 42Z"
              fill="#fdf6e4"
              stroke="#6b3b36"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Subtle top-left highlight */}
            <ellipse
              cx="-82"
              cy="-22"
              rx="55"
              ry="11"
              transform="rotate(-12 -82 -22)"
              fill="#ffffff"
              opacity="0.26"
            />
            {/* Brass finial tip */}
            <circle cx="0" cy="-62" r="9" fill="#f4c86e" stroke="#6b3b36" strokeWidth="3" />
            {/* Gentle dripping raindrops off the left and right edges */}
            <ellipse
              className="canopy-drip canopy-drip-left"
              cx="-284"
              cy="54"
              rx="3"
              ry="5"
              fill="#96c6d8"
            />
            <ellipse
              className="canopy-drip canopy-drip-right"
              cx="284"
              cy="54"
              rx="3"
              ry="5"
              fill="#96c6d8"
            />
          </g>
        </g>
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
        <g stroke="#5b4338" strokeWidth="2.8" strokeLinejoin="round">
          <path d="M57 58C38 30 14 26 14 48c0 16 18 22 40 16Z" fill="#f9d06d" />
          <circle cx="32" cy="46" r="6" fill="#fff6d4" stroke="none" opacity=".75" />
          <path d="M63 58C82 30 106 26 106 48c0 16-18 22-40 16Z" fill="#f9d06d" />
          <circle cx="88" cy="46" r="6" fill="#fff6d4" stroke="none" opacity=".75" />
          <path d="M56 64C34 68 24 84 36 92c10 7 20-4 22-22Z" fill="#f3a668" />
          <path d="M64 64C86 68 96 84 84 92c-10 7-20-4-22-22Z" fill="#f3a668" />
          <rect x="55" y="42" width="10" height="44" rx="5" fill="#684a3c" />
          <circle cx="60" cy="40" r="6.5" fill="#684a3c" />
          <path
            d="M57 34c-6-11-12-15-17-13M63 34c6-11 12-15 17-13"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="40" cy="21" r="2.2" fill="#684a3c" stroke="none" />
          <circle cx="80" cy="21" r="2.2" fill="#684a3c" stroke="none" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 520 480" className="butterfly-puppet" aria-hidden="true">
      <g className="butterfly-wing butterfly-wing-left" data-butterfly-part="left-wing">
        <path
          d="M248 232C168 110 66 96 66 190c0 68 78 96 176 70Z"
          fill="#f9d06d"
          stroke="#5b4338"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        <circle cx="144" cy="182" r="26" fill="#fff6d4" opacity=".78" />
        <circle cx="192" cy="214" r="14" fill="#f28c6b" opacity=".6" />
        <path
          d="M244 260C150 278 108 346 158 380c44 28 84-16 92-92Z"
          fill="#f3a668"
          stroke="#5b4338"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        <circle cx="176" cy="332" r="15" fill="#fff4d2" opacity=".72" />
      </g>
      <g className="butterfly-wing butterfly-wing-right" data-butterfly-part="right-wing">
        <path
          d="M272 232C352 110 454 96 454 190c0 68-78 96-176 70Z"
          fill="#f9d06d"
          stroke="#5b4338"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        <circle cx="376" cy="182" r="26" fill="#fff6d4" opacity=".78" />
        <circle cx="328" cy="214" r="14" fill="#f28c6b" opacity=".6" />
        <path
          d="M276 260C370 278 412 346 362 380c-44 28-84-16-92-92Z"
          fill="#f3a668"
          stroke="#5b4338"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        <circle cx="344" cy="332" r="15" fill="#fff4d2" opacity=".72" />
      </g>
      <g data-butterfly-part="body">
        <rect
          x="242"
          y="168"
          width="36"
          height="178"
          rx="18"
          fill="#684a3c"
          stroke="#5b4338"
          strokeWidth="8"
        />
        <circle cx="260" cy="160" r="24" fill="#684a3c" stroke="#5b4338" strokeWidth="8" />
        <path
          d="M250 138c-22-44-44-58-62-50M270 138c22-44 44-58 62-50"
          fill="none"
          stroke="#5b4338"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <circle cx="188" cy="88" r="9" fill="#684a3c" />
        <circle cx="332" cy="88" r="9" fill="#684a3c" />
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
      {/* Back legs */}
      <ellipse cx="106" cy="272" rx="46" ry="34" transform="rotate(-18 106 272)" fill="#73b160" />
      <ellipse cx="324" cy="272" rx="46" ry="34" transform="rotate(18 324 272)" fill="#73b160" />
      {/* Webbed feet */}
      <ellipse cx="104" cy="314" rx="40" ry="18" fill="#6aa557" />
      <ellipse cx="326" cy="314" rx="40" ry="18" fill="#6aa557" />
      {/* Plump body */}
      <ellipse cx="215" cy="228" rx="118" ry="88" fill="#88c474" />
      <ellipse cx="215" cy="252" rx="80" ry="52" fill="#e1f1c4" stroke="none" />
      {/* Eye bumps */}
      <circle cx="152" cy="136" r="38" fill="#88c474" />
      <circle cx="278" cy="136" r="38" fill="#88c474" />
      <circle cx="152" cy="134" r="24" fill="#fffdf6" stroke="none" />
      <circle cx="278" cy="134" r="24" fill="#fffdf6" stroke="none" />
      <circle cx="154" cy="134" r="13" fill="#2b382b" stroke="none" />
      <circle cx="276" cy="134" r="13" fill="#2b382b" stroke="none" />
      <circle cx="159" cy="128" r="5" fill="#ffffff" stroke="none" />
      <circle cx="281" cy="128" r="5" fill="#ffffff" stroke="none" />
      {/* Rosy cheeks & gentle smile */}
      <ellipse cx="136" cy="204" rx="22" ry="14" fill="#f5a7a7" stroke="none" opacity=".6" />
      <ellipse cx="294" cy="204" rx="22" ry="14" fill="#f5a7a7" stroke="none" opacity=".6" />
      <path d="M166 206q49 32 98 0" fill="none" strokeWidth="9" />
      {/* Little front hands */}
      <path d="M168 270l-14 38M262 270l14 38" strokeWidth="14" stroke="#78b564" />
      <path d="M168 270l-14 38M262 270l14 38" strokeWidth="7" stroke="#3c5e3a" />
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

export function OwlArt({ animated = false, ...props }: ArtProps & { animated?: boolean }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={animated ? 'owl-art owl-animated' : 'owl-art'}
      aria-hidden="true"
      {...props}
    >
      <g stroke="#5b3d28" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {/* Soft perch shadow */}
        <ellipse cx="60" cy="106" rx="28" ry="6" fill="#3a5d42" opacity=".18" stroke="none" />
        {/* Tiny golden feet */}
        <path
          d="M47 98v6M43 103l4-2 4 2M73 98v6M69 103l4-2 4 2"
          fill="none"
          stroke="#d9913b"
          strokeWidth="3.2"
        />
        {/* Left & right articulated wings */}
        <g className="owl-wing owl-wing-left">
          <path d="M32 62C17 65 13 81 24 91c6 5 14 2 16-6l-2-19Z" fill="#a57249" />
          <path
            d="M24 73c3 2 6 3 9 2M26 81c3 2 6 2 8 1"
            fill="none"
            stroke="#7d5231"
            strokeWidth="2"
          />
        </g>
        <g className="owl-wing owl-wing-right">
          <path d="M88 62c15 3 19 19 8 29-6 5-14 2-16-6l2-19Z" fill="#a57249" />
          <path
            d="M96 73c-3 2-6 3-9 2M94 81c-3 2-6 2-8 1"
            fill="none"
            stroke="#7d5231"
            strokeWidth="2"
          />
        </g>
        {/* Plump round owl body + cute ear tufts */}
        <path
          d="M32 40c-2-10 3-17 11-12 6-4 12-6 17-6s11 2 17 6c8-5 13 2 11 12 6 9 8 21 6 34-2 16-14 27-34 27S28 90 26 74c-2-13 0-25 6-34Z"
          fill="#c48d5e"
        />
        {/* Soft cream belly with scalloped feather marks */}
        <ellipse cx="60" cy="77" rx="22" ry="20" fill="#fbf0dc" stroke="none" />
        <path
          d="M49 71q4 4 8 0M63 71q4 4 8 0M56 79q4 4 8 0M47 84q4 3 7 0M66 84q4 3 7 0"
          fill="none"
          stroke="#c9996d"
          strokeWidth="2.1"
        />
        {/* Cream facial disc around big eyes */}
        <circle cx="47" cy="50" r="14" fill="#fff7e8" stroke="#8a5d3b" strokeWidth="2.2" />
        <circle cx="73" cy="50" r="14" fill="#fff7e8" stroke="#8a5d3b" strokeWidth="2.2" />
        {/* Big expressive eyes with glossy catchlights */}
        <circle cx="48" cy="50" r="6.8" fill="#3a281d" stroke="none" />
        <circle cx="72" cy="50" r="6.8" fill="#3a281d" stroke="none" />
        <circle cx="45.8" cy="47.8" r="2.4" fill="#fff" stroke="none" />
        <circle cx="69.8" cy="47.8" r="2.4" fill="#fff" stroke="none" />
        <circle cx="50.4" cy="52.4" r="1.2" fill="#fff" stroke="none" />
        <circle cx="74.4" cy="52.4" r="1.2" fill="#fff" stroke="none" />
        {/* Rosy cheeks */}
        <ellipse cx="36" cy="59" rx="4.5" ry="2.6" fill="#f3a6a6" opacity=".7" stroke="none" />
        <ellipse cx="84" cy="59" rx="4.5" ry="2.6" fill="#f3a6a6" opacity=".7" stroke="none" />
        {/* Tiny warm golden beak */}
        <path d="M55 56h10l-5 8-5-8Z" fill="#f2b24c" strokeWidth="2.4" />
      </g>
    </svg>
  );
}

export function DiscoveryArt({ item }: { item: Discovery }) {
  return (
    <svg viewBox="0 0 160 120" aria-hidden="true">
      {item === 'butterfly' && (
        <g stroke="#4b6845" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">
          <ellipse cx="80" cy="102" rx="64" ry="12" fill="#3f6239" opacity=".16" stroke="none" />
          {/* Layered leafy bush */}
          <circle cx="42" cy="84" r="24" fill="#6ca85e" />
          <circle cx="118" cy="84" r="24" fill="#6ca85e" />
          <circle cx="64" cy="70" r="28" fill="#7cb86c" />
          <circle cx="96" cy="70" r="28" fill="#7cb86c" />
          <ellipse cx="80" cy="90" rx="62" ry="20" fill="#86c274" />
          {/* Soft grass tufts */}
          <path
            d="M36 96l-4-10M44 96l3-9M118 96l4-10M110 96l-3-8"
            stroke="#538049"
            strokeWidth="2.4"
          />
          {/* Five-petal blossoms */}
          <g stroke="#6b4e42" strokeWidth="1.8">
            <circle cx="44" cy="66" r="7" fill="#f7b2b7" />
            <circle cx="54" cy="66" r="7" fill="#f7b2b7" />
            <circle cx="49" cy="58" r="7" fill="#f7b2b7" />
            <circle cx="49" cy="73" r="7" fill="#f7b2b7" />
            <circle cx="49" cy="66" r="4.5" fill="#ffe680" stroke="none" />

            <circle cx="77" cy="54" r="7.5" fill="#fff2a6" />
            <circle cx="88" cy="54" r="7.5" fill="#fff2a6" />
            <circle cx="82.5" cy="46" r="7.5" fill="#fff2a6" />
            <circle cx="82.5" cy="62" r="7.5" fill="#fff2a6" />
            <circle cx="82.5" cy="54" r="4.8" fill="#f3a668" stroke="none" />

            <circle cx="106" cy="72" r="6.5" fill="#dfc0f7" />
            <circle cx="116" cy="72" r="6.5" fill="#dfc0f7" />
            <circle cx="111" cy="65" r="6.5" fill="#dfc0f7" />
            <circle cx="111" cy="78" r="6.5" fill="#dfc0f7" />
            <circle cx="111" cy="72" r="4.2" fill="#ffe680" stroke="none" />
          </g>
        </g>
      )}
      {item === 'frog' && (
        <g stroke="#44707a" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">
          {/* Pond water with subtle highlight */}
          <ellipse cx="80" cy="86" rx="68" ry="26" fill="#82c5d2" />
          <ellipse cx="80" cy="82" rx="56" ry="18" fill="#9cd6e0" stroke="none" opacity=".7" />
          <path
            d="M40 88c14 5 30 6 44 4"
            fill="none"
            stroke="#e4f7fa"
            strokeWidth="2.4"
            opacity=".8"
          />
          {/* Reeds on pond edge */}
          <path
            d="M24 84c-2-14-5-24-8-32M30 82c1-12 2-20 4-28M136 82c3-14 6-22 8-30"
            stroke="#5c8a52"
            strokeWidth="2.8"
          />
          {/* Notched lily pads */}
          <path d="M42 82a20 11 0 1 0 38-3l-18 3Z" fill="#78b868" stroke="#426c47" />
          <path d="M90 92a17 9 0 1 0 32-2l-15 2Z" fill="#78b868" stroke="#426c47" />
          {/* Tiny pink lotus bud */}
          <path
            d="M104 82c0-10 6-16 8-16s8 6 8 16c-5 2-11 2-16 0Z"
            fill="#f7b7c2"
            stroke="#7d4f58"
            strokeWidth="2"
          />
        </g>
      )}
      {item === 'owl' && (
        <g stroke="#5b3d28" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">
          <ellipse cx="80" cy="104" rx="54" ry="11" fill="#3f6239" opacity=".16" stroke="none" />
          {/* Tree stump with flared roots */}
          <path
            d="M32 100c10-6 14-18 16-34l4-26h56l4 26c2 16 6 28 16 34-16 6-30 6-48 6s-32 0-48-6Z"
            fill="#a97349"
          />
          {/* Bark grain lines */}
          <path
            d="M56 54v36M104 56v34M46 86l6-10M114 86l-6-10"
            stroke="#7b4f30"
            strokeWidth="2.2"
            opacity=".7"
          />
          {/* Stump top with growth rings */}
          <ellipse cx="80" cy="40" rx="28" ry="10" fill="#e5c293" />
          <ellipse cx="80" cy="40" rx="18" ry="6" fill="none" stroke="#c39561" strokeWidth="2" />
          <ellipse cx="80" cy="40" rx="8" ry="2.8" fill="none" stroke="#c39561" strokeWidth="1.8" />
          {/* Cozy dark tree hollow */}
          <ellipse cx="80" cy="76" rx="16" ry="18" fill="#492e1c" />
          <ellipse cx="80" cy="79" rx="11" ry="12" fill="#2f1c10" stroke="none" />
          {/* Little sprout leaf on the side */}
          <path
            d="M112 72c8-8 16-8 18-2-6 6-14 6-18 2Z"
            fill="#7cb86c"
            stroke="#476c42"
            strokeWidth="2.2"
          />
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
