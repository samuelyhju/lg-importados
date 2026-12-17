interface BrandLogoProps {
  variant?: 'dark' | 'light';
  showTag?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = 'dark',
  showTag = true,
  className = '',
}: BrandLogoProps) {
  const isLight = variant === 'light';
  const primaryFill = isLight ? '#FFFFFF' : '#0A2540';
  const phoneStroke = isLight ? '#93C5FD' : '#1E3A8A';
  const badgeBg = isLight ? '#0F172A' : '#0A2540';
  const badgeText = '#FFFFFF';

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        width="44"
        height="44"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="14"
          fill={isLight ? '#0A2540' : '#071A2E'}
          stroke={isLight ? '#334155' : '#0A2540'}
          strokeWidth="2"
        />
        {/* Tilted smartphone outline behind LG */}
        <g transform="rotate(8 36 30)">
          <rect
            x="24"
            y="10"
            width="23"
            height="38"
            rx="4.5"
            stroke={phoneStroke}
            strokeWidth="2.4"
            fill="none"
          />
          <rect x="32" y="13" width="7" height="2" rx="1" fill={phoneStroke} />
        </g>
        {/* Bold geometric LG monogram */}
        <path
          d="M15 16H22.5V34.5H30.5V41H15V16Z"
          fill="#FFFFFF"
        />
        <path
          d="M44.5 24.5C42.8 22.8 40.3 22 37.5 22C31.8 22 27.5 26.3 27.5 32C27.5 37.7 31.8 42 37.8 42C43.2 42 47 38.4 47 32.5V30H37.2V35.2H40.6C40.1 36.4 39 36.9 37.6 36.9C35.2 36.9 33.8 35.1 33.8 32C33.8 28.9 35.3 27.1 37.6 27.1C39.2 27.1 40.3 27.8 41 28.9L44.5 24.5Z"
          fill="#FFFFFF"
        />
        {/* Bottom IMPORTADOS plaque */}
        <rect x="11" y="46.5" width="42" height="9.5" rx="4.75" fill="#0F172A" stroke="#334155" strokeWidth="1" />
        <text
          x="32"
          y="53.3"
          textAnchor="middle"
          fill={badgeText}
          fontSize="5.8"
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, sans-serif"
          letterSpacing="0.8"
        >
          IMPORTADOS
        </text>
      </svg>

      {showTag ? (
        <span
          className={`font-display text-lg font-extrabold tracking-tight whitespace-nowrap shrink-0 ${
            isLight ? 'text-white' : 'text-[#0A2540]'
          }`}
        >
          LG Importados
        </span>
      ) : (
        <span
          className="sr-only"
          style={{ color: primaryFill, backgroundColor: badgeBg }}
        >
          LG Importados
        </span>
      )}
    </div>
  );
}
