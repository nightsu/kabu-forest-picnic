export function SkyRainbow({
  staticMode = false,
  className = '',
}: {
  staticMode?: boolean;
  className?: string;
}) {
  const bands = [
    { d: 'M110 215 A210 170 0 0 1 530 215', color: '#f3a397', width: 14 },
    { d: 'M124 215 A196 156 0 0 1 516 215', color: '#f6dc8b', width: 13 },
    { d: 'M138 215 A182 142 0 0 1 502 215', color: '#a8d5a8', width: 13 },
    { d: 'M152 215 A168 128 0 0 1 488 215', color: '#9cd2e6', width: 13 },
    { d: 'M166 215 A154 114 0 0 1 474 215', color: '#c4b5e0', width: 12 },
  ] as const;

  return (
    <svg
      className={`sky-rainbow ${staticMode ? 'sky-rainbow-static' : 'sky-rainbow-live'} ${className}`}
      viewBox="0 0 640 260"
      aria-hidden="true"
    >
      <g fill="none" strokeLinecap="round" opacity={staticMode ? 0.62 : 0.72}>
        {bands.map((band, index) => (
          <path
            key={band.color}
            d={band.d}
            stroke={band.color}
            strokeWidth={band.width}
            className={staticMode ? undefined : 'sky-rainbow-arc'}
            style={staticMode ? undefined : { animationDelay: `${index * 0.06}s` }}
          />
        ))}
      </g>
      <g fill="#fffdf7" opacity="0.88">
        <ellipse cx="132" cy="216" rx="34" ry="16" />
        <ellipse cx="158" cy="210" rx="26" ry="15" />
        <ellipse cx="110" cy="220" rx="22" ry="13" />
        <ellipse cx="506" cy="216" rx="34" ry="16" />
        <ellipse cx="480" cy="210" rx="26" ry="15" />
        <ellipse cx="530" cy="220" rx="22" ry="13" />
      </g>
    </svg>
  );
}
