import { useId } from 'react';
import type { Phase, Weather } from '../game/model';

export function Landscape({
  weather = 'sun',
  phase = 2,
  className = '',
}: {
  weather?: Weather;
  phase?: Phase;
  className?: string;
}) {
  const skyId = useId();
  const tableId = useId();
  const beamId = useId();
  const pathId = useId();
  return (
    <svg
      className={className}
      viewBox="0 0 1200 520"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d9eef5" />
          <stop offset="62%" stopColor="#f7f5e3" />
          <stop offset="100%" stopColor="#d5e8be" />
        </linearGradient>
        <linearGradient id={tableId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#edd0a6" />
          <stop offset="100%" stopColor="#dfb57e" />
        </linearGradient>
        <linearGradient id={beamId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff8d6" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#fff8d6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={pathId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ede0b8" />
          <stop offset="100%" stopColor="#e3ce9d" />
        </linearGradient>
      </defs>

      {/* Base sky, clouds & distant hills (visible directly in Phase 1/2, and through window in Phase 0) */}
      <rect width="1200" height="520" fill={`url(#${skyId})`} />
      <g fill="#fffdf5" opacity=".84">
        <ellipse cx="320" cy="88" rx="58" ry="22" />
        <ellipse cx="292" cy="76" rx="27" ry="18" />
        <ellipse cx="790" cy="74" rx="64" ry="23" />
        <ellipse cx="812" cy="62" rx="31" ry="19" />
      </g>
      {weather === 'rain' && (
        <g fill="#a9bcc8" opacity=".82">
          <ellipse cx="260" cy="76" rx="95" ry="31" />
          <ellipse cx="595" cy="58" rx="110" ry="33" />
          <ellipse cx="940" cy="72" rx="92" ry="30" />
        </g>
      )}
      <ellipse cx="600" cy="310" rx="680" ry="110" fill="#bbd7a8" />

      {phase !== 0 && (
        <>
          <g>
            <rect x="128" y="262" width="24" height="90" rx="8" fill="#9e6d45" />
            <ellipse cx="140" cy="239" rx="59" ry="53" fill="#78b36c" />
            <ellipse cx="106" cy="263" rx="36" ry="33" fill="#8ac07b" />
          </g>
          <g>
            <rect x="1047" y="258" width="26" height="92" rx="8" fill="#9e6d45" />
            <ellipse cx="1060" cy="232" rx="63" ry="56" fill="#6aa461" />
            <ellipse cx="1098" cy="260" rx="38" ry="34" fill="#82ba75" />
          </g>
          <ellipse cx="260" cy="345" rx="390" ry="120" fill="#a8cd8e" />
          <ellipse cx="940" cy="355" rx="410" ry="120" fill="#9ec685" />
          <ellipse cx="600" cy="425" rx="750" ry="140" fill="#c2dca4" />
        </>
      )}

      {/* Phase 1: Integrated woodland trail, stepping stones, trickling brook & dappled sunbeams */}
      {phase === 1 && (
        <g>
          <g fill="#7cb075">
            <polygon points="255,194 283,268 227,268" />
            <polygon points="415,210 437,272 393,272" fill="#8ab980" />
            <polygon points="772,200 798,270 746,270" />
            <polygon points="942,184 972,266 912,266" fill="#6ca168" />
          </g>
          <g>
            <ellipse cx="52" cy="330" rx="84" ry="62" fill="#6fa964" />
            <ellipse cx="188" cy="304" rx="68" ry="48" fill="#7bb66e" />
            <ellipse cx="315" cy="294" rx="56" ry="37" fill="#88bf79" />
            <ellipse cx="865" cy="296" rx="71" ry="42" fill="#7cb66e" />
            <ellipse cx="1015" cy="312" rx="82" ry="53" fill="#6ca661" />
            <ellipse cx="1152" cy="340" rx="80" ry="61" fill="#5f9a57" />
          </g>
          <path
            d="M530 294 C536 332 548 368 556 402 H634 C612 366 576 328 542 294 Z"
            fill="#89cbd7"
          />
          <path
            d="M546 304c14 22 28 46 42 80"
            fill="none"
            stroke="#e4f7fa"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity=".7"
          />
          <ellipse cx="520" cy="286" rx="46" ry="23" fill="#8dc47b" />
          <ellipse cx="572" cy="292" rx="32" ry="18" fill="#98cc85" />
          <path
            d="M85 520 C195 450 285 435 355 420 C440 400 520 358 595 330 L678 294 L704 296 C675 318 660 332 646 342 C570 390 495 440 430 468 L275 520 Z"
            fill={`url(#${pathId})`}
            stroke="#c9b382"
            strokeWidth="3"
          />
          <g transform="translate(564 346) rotate(-22)">
            <rect
              x="-36"
              y="-5.5"
              width="72"
              height="15"
              rx="5"
              fill="#d39f68"
              stroke="#6e4728"
              strokeWidth="2.2"
            />
            <path d="M-18 -4v12M0 -4v12M18 -4v12" stroke="#8d5d36" strokeWidth="2" />
            <rect
              x="-28.5"
              y="-18"
              width="5"
              height="20"
              rx="2"
              fill="#9c693d"
              stroke="#6e4728"
              strokeWidth="1.6"
            />
            <rect
              x="-2.5"
              y="-20"
              width="5"
              height="20"
              rx="2"
              fill="#9c693d"
              stroke="#6e4728"
              strokeWidth="1.6"
            />
            <rect
              x="23.5"
              y="-18"
              width="5"
              height="20"
              rx="2"
              fill="#9c693d"
              stroke="#6e4728"
              strokeWidth="1.6"
            />
            <rect
              x="-33"
              y="-19.5"
              width="66"
              height="4.5"
              rx="2"
              fill="#b88250"
              stroke="#6e4728"
              strokeWidth="1.8"
            />
          </g>
          <g transform="translate(708 294)">
            <rect
              x="-3.5"
              y="-4"
              width="7"
              height="44"
              rx="3"
              fill="#8d5f39"
              stroke="#5c3b22"
              strokeWidth="2"
            />
            <path
              d="M-20 -9h42l10 9-10 9h-42Z"
              fill="#d9aa72"
              stroke="#6d4527"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </g>
          {weather === 'sun' && (
            <g>
              <polygon points="175,0 290,0 495,425 340,425" fill={`url(#${beamId})`} />
              <polygon points="430,0 530,0 710,405 580,405" fill={`url(#${beamId})`} />
            </g>
          )}
        </g>
      )}

      {weather === 'rain' && <rect width="1200" height="520" fill="#5c8292" opacity=".16" />}

      {/* Phase 0: Cozy indoor room with real window cutout looking out onto sky/hills/rain */}
      {phase === 0 && (
        <g>
          {weather === 'rain' && (
            <g stroke="#8baca5" strokeWidth="2.2" opacity=".48">
              <path d="M680 64l-5 16M738 88l-5 16M802 56l-5 16M862 98l-5 16M712 152l-5 16M786 168l-5 16M852 178l-5 16" />
            </g>
          )}
          {/* Wall panels framing the window opening (x: 642..928, y: 38..252) */}
          <rect x="0" y="0" width="642" height="274" fill="#faf4e4" />
          <rect x="928" y="0" width="272" height="274" fill="#faf4e4" />
          <rect x="640" y="0" width="290" height="38" fill="#faf4e4" />
          <rect x="640" y="252" width="290" height="22" fill="#faf4e4" />
          <g fill="#f3ebd6" opacity=".45">
            {[110, 210, 310, 410, 510, 590, 990, 1090].map((x) => (
              <rect key={x} x={x} y="0" width="22" height="274" />
            ))}
          </g>
          <rect x="0" y="274" width="1200" height="84" fill="#ede6d3" />
          <rect x="0" y="270" width="1200" height="8" fill="#d9cca9" />

          {/* Wall bunting garland */}
          <path d="M175 54 Q385 118 595 48" fill="none" stroke="#b4a286" strokeWidth="2" />
          <polygon points="228,71 256,71 242,95" fill="#f2b8a6" />
          <polygon points="296,84 324,84 310,108" fill="#bed7b8" />
          <polygon points="366,88 394,88 380,112" fill="#f8df98" />
          <polygon points="436,82 464,82 450,106" fill="#d3c4e8" />
          <polygon points="504,68 532,68 518,92" fill="#f2b8a6" />

          {/* Small decorative wall shelf */}
          <g transform="translate(285 146)">
            <ellipse
              cx="-32"
              cy="-16"
              rx="14"
              ry="12"
              fill="#fdf6e4"
              stroke="#9a836b"
              strokeWidth="2.4"
            />
            <ellipse
              cx="-32"
              cy="-29"
              rx="6"
              ry="3"
              fill="#e7a08b"
              stroke="#9a836b"
              strokeWidth="2"
            />
            <rect
              x="5"
              y="-19"
              width="18"
              height="16"
              rx="4"
              fill="#bfd7ba"
              stroke="#70876c"
              strokeWidth="2.2"
            />
            <rect
              x="36"
              y="-25"
              width="15"
              height="22"
              rx="6"
              fill="#f5d287"
              stroke="#9c7942"
              strokeWidth="2.2"
            />
            <rect
              x="-72"
              y="-5"
              width="144"
              height="11"
              rx="5"
              fill="#c89563"
              stroke="#8c603a"
              strokeWidth="2.5"
            />
          </g>

          {/* Cottage window frame, muntins, curtains & sill sprout */}
          <rect x="642" y="156" width="286" height="5" fill="#c79663" opacity=".85" />
          <rect x="782" y="38" width="5" height="214" fill="#c79663" opacity=".85" />
          <rect
            x="640"
            y="37"
            width="290"
            height="216"
            rx="8"
            fill="none"
            stroke="#c79663"
            strokeWidth="9"
          />
          <rect
            x="637"
            y="34"
            width="296"
            height="222"
            rx="10"
            fill="none"
            stroke="#8c603a"
            strokeWidth="2.5"
          />
          <path
            d="M634 34h46q-18 110 -4 216h-42Z"
            fill="#f5e5cf"
            stroke="#c4a887"
            strokeWidth="2.6"
          />
          <path
            d="M936 34h-46q18 110 4 216h42Z"
            fill="#f5e5cf"
            stroke="#c4a887"
            strokeWidth="2.6"
          />
          <rect
            x="619"
            y="26"
            width="332"
            height="8"
            rx="4"
            fill="#a8774c"
            stroke="#764e2e"
            strokeWidth="2"
          />
          <rect
            x="624"
            y="250"
            width="322"
            height="16"
            rx="7"
            fill="#d8ac78"
            stroke="#8e623b"
            strokeWidth="3"
          />
          <g transform="translate(684 236)">
            <ellipse
              cx="-8"
              cy="-22"
              rx="8"
              ry="4.5"
              transform="rotate(-26 -8 -22)"
              fill="#7cb86c"
              stroke="#4e7344"
              strokeWidth="2"
            />
            <ellipse
              cx="8"
              cy="-20"
              rx="7.5"
              ry="4"
              transform="rotate(26 8 -20)"
              fill="#8ac678"
              stroke="#4e7344"
              strokeWidth="2"
            />
            <rect x="-1.7" y="-20" width="3.5" height="16" rx="1.5" fill="#5c8d50" />
            <path d="M-14 -6h28l-4 22h-20Z" fill="#d98762" stroke="#8c4e34" strokeWidth="2.4" />
            <rect
              x="-17"
              y="-11"
              width="34"
              height="7"
              rx="3.5"
              fill="#e39671"
              stroke="#8c4e34"
              strokeWidth="2.4"
            />
          </g>

          {/* Warm oak tabletop & cream runner */}
          <rect x="0" y="347" width="1200" height="10" fill="#6e4e2e" opacity=".14" />
          <rect
            x="0"
            y="355"
            width="1200"
            height="126"
            fill={`url(#${tableId})`}
            stroke="#94653b"
            strokeWidth="3.5"
          />
          <rect
            x="0"
            y="474"
            width="1200"
            height="48"
            fill="#c28c57"
            stroke="#8b5d36"
            strokeWidth="3"
          />
          <polygon
            points="255,362 945,362 990,472 210,472"
            fill="#fbf4e4"
            stroke="#e1d2b8"
            strokeWidth="2.5"
          />
          {weather === 'sun' && (
            <polygon points="646,48 924,48 790,455 410,455" fill={`url(#${beamId})`} />
          )}
        </g>
      )}
    </svg>
  );
}
