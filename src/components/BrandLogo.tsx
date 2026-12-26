import type { JSX } from 'react';
import type { Language } from '../types/game';

export interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  language?: Language;
}

const SIZE_CONFIG = {
  sm: {
    icon: 44,
    titleClass: 'text-xl',
    taglineClass: 'text-xs',
    gapClass: 'gap-2',
  },
  md: {
    icon: 64,
    titleClass: 'text-3xl',
    taglineClass: 'text-sm',
    gapClass: 'gap-3',
  },
  lg: {
    icon: 96,
    titleClass: 'text-4xl sm:text-5xl',
    taglineClass: 'text-base sm:text-lg',
    gapClass: 'gap-4',
  },
} as const;

const TAGLINES: Record<Language, string> = {
  id: 'Main Tenang, Kenal Indonesia',
  en: 'Calm Play, Explore Indonesia',
};

export function BrandLogo({
  size = 'md',
  showTagline = true,
  language = 'id',
}: BrandLogoProps): JSX.Element {
  const cfg = SIZE_CONFIG[size];

  return (
    <div className={`inline-flex flex-col items-center text-center ${cfg.gapClass}`}>
      <svg
        width={cfg.icon}
        height={cfg.icon}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Sapa Pulau"
      >
        {/* Pastel cloud/island speech bubble */}
        <path
          d="M28 84C17 84 10 75 10 64C10 54 17 46 27 45C31 31 44 22 60 22C78 22 92 34 94 50C104 52 110 60 110 69C110 79 102 86 92 86H52L36 98L39 84H28Z"
          fill="#FFFDF8"
          stroke="#7BA7BC"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Warm sun dot */}
        <circle cx="86" cy="40" r="8" fill="#E9B85B" />
        {/* Calm sea wave */}
        <path
          d="M22 72C34 67 46 67 58 72C70 77 82 77 96 72"
          stroke="#7BA7BC"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Tiny sage island */}
        <path
          d="M66 72C70 61 84 61 89 72Z"
          fill="#6B9080"
        />
        {/* Tiny terracotta paper boat */}
        <path
          d="M32 68L45 55L56 68H32Z"
          fill="#D97757"
        />
        <path
          d="M45 55L45 45L54 55H45Z"
          fill="#E9B85B"
        />
        <path
          d="M28 68H60L55 75H33L28 68Z"
          fill="#D97757"
        />
        {/* Gentle smile */}
        <path
          d="M52 80C56 84 64 84 68 80"
          stroke="#2F2A26"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      <div className="flex flex-col items-center gap-1">
        <span
          className={`font-semibold tracking-tight ${cfg.titleClass}`}
          style={{ fontFamily: 'var(--font-display)', color: 'var(--color-ink)' }}
        >
          Sapa Pulau
        </span>
        {showTagline && (
          <span
            className={`font-medium ${cfg.taglineClass}`}
            style={{ color: 'var(--color-ink-soft)' }}
          >
            {TAGLINES[language]}
          </span>
        )}
      </div>
    </div>
  );
}
