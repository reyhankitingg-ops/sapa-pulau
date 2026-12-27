import type { JSX } from 'react';
import type { Language } from '../types/game';

export interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  language?: Language;
}

const SIZE_CONFIG = {
  sm: {
    icon: 48,
    titleClass: 'text-xl',
    taglineClass: 'text-xs',
    gapClass: 'gap-2',
  },
  md: {
    icon: 72,
    titleClass: 'text-3xl',
    taglineClass: 'text-sm',
    gapClass: 'gap-2.5',
  },
  lg: {
    icon: 104,
    titleClass: 'text-4xl sm:text-5xl',
    taglineClass: 'text-base sm:text-lg',
    gapClass: 'gap-3.5',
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
      <img
        src="/icons/icon.svg"
        width={cfg.icon}
        height={cfg.icon}
        alt="Sapa Pulau"
        className="rounded-[24%] shadow-[0_10px_22px_rgba(14,121,148,0.28)] select-none"
        draggable={false}
      />

      <div className="flex flex-col items-center gap-0.5">
        <span
          className={`font-bold tracking-tight ${cfg.titleClass}`}
          style={{
            fontFamily: 'var(--font-display)',
            color: 'var(--color-ink)',
          }}
        >
          Sapa Pulau
        </span>
        {showTagline && (
          <span
            className={`font-semibold ${cfg.taglineClass}`}
            style={{ color: 'var(--color-sea-deep)' }}
          >
            {TAGLINES[language]}
          </span>
        )}
      </div>
    </div>
  );
}
