import { useId } from 'react';
import type { Weather } from '../game/model';

export function Landscape({
  weather = 'sun',
  className = '',
}: {
  weather?: Weather;
  className?: string;
}) {
  const skyId = useId();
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
      </defs>
      <rect width="1200" height="520" fill={`url(#${skyId})`} />
      <g fill="#fffdf5" opacity=".8">
        <ellipse cx="320" cy="88" rx="58" ry="22" />
        <ellipse cx="292" cy="76" rx="27" ry="18" />
        <ellipse cx="790" cy="74" rx="64" ry="23" />
        <ellipse cx="812" cy="62" rx="31" ry="19" />
      </g>
      <ellipse cx="600" cy="310" rx="680" ry="110" fill="#bbd7a8" />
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
      {weather === 'rain' && <rect width="1200" height="520" fill="#5c8292" opacity=".16" />}
    </svg>
  );
}
