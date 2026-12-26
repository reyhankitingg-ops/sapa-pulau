import { useEffect, useRef, useState, type JSX } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { NusantaraArt } from '../../components/illustrations/NusantaraArt';
import { audioManager } from '../../audio/audioManager';
import type { MiniGameProps } from '../../components/GameShell';
import type { VocabItem } from '../../data/vocabulary';

function HidingCover({ variant }: { variant: 'bush' | 'cloud' }): JSX.Element {
  if (variant === 'cloud') {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-24 h-24 sm:w-32 sm:h-32"
        aria-hidden="true"
      >
        <circle cx="42" cy="64" r="24" fill="#DCEAF1" />
        <circle cx="64" cy="52" r="28" fill="#E9F2F7" />
        <circle cx="84" cy="66" r="22" fill="#DCEAF1" />
        <rect x="34" y="64" width="56" height="24" rx="12" fill="#E9F2F7" />
        <circle cx="54" cy="64" r="3" fill="#7BA7BC" />
        <circle cx="70" cy="64" r="3" fill="#7BA7BC" />
        <path
          d="M58 72C60 75 64 75 66 72"
          stroke="#7BA7BC"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-24 h-24 sm:w-32 sm:h-32"
      aria-hidden="true"
    >
      <circle cx="38" cy="68" r="22" fill="#7BA08C" />
      <circle cx="62" cy="54" r="28" fill="#6B9080" />
      <circle cx="84" cy="68" r="22" fill="#82A696" />
      <rect x="30" y="68" width="62" height="22" rx="11" fill="#6B9080" />
      <circle cx="46" cy="58" r="5" fill="#E9B85B" />
      <circle cx="78" cy="60" r="4" fill="#F2C9A0" />
      <circle cx="60" cy="74" r="4" fill="#D97757" />
    </svg>
  );
}

export function PeekABooGame({
  level,
  language,
  onComplete,
}: MiniGameProps): JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const hiders = (level.payload.hiders as VocabItem[]) ?? [];

  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    setRevealedIds([]);
    setActiveId(null);
    completedRef.current = false;
  }, [level.id]);

  const handleTapSpot = (hider: VocabItem) => {
    audioManager.unlock();
    audioManager.playSfx('pop');

    const greetingText =
      language === 'id'
        ? `Cilukba! ${hider.label.id}! ${hider.soundCue.id}`
        : `Peek-a-boo! ${hider.label.en}! ${hider.soundCue.en}`;

    void audioManager.speak({
      key: `${hider.audioKey}_cue`,
      text: greetingText,
      lang: language,
    });

    setActiveId(hider.id);
    window.setTimeout(() => {
      setActiveId((prev) => (prev === hider.id ? null : prev));
    }, 600);

    const next = revealedIds.includes(hider.id) ? revealedIds : [...revealedIds, hider.id];
    setRevealedIds(next);
    if (next.length >= hiders.length && hiders.length > 0 && !completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
  };

  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center gap-8 px-4 py-6"
      data-testid="peek-a-boo-stage"
    >
      <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 max-w-3xl">
        {hiders.map((hider, idx) => {
          const isRevealed = revealedIds.includes(hider.id);
          const isActive = activeId === hider.id;
          const coverVariant: 'bush' | 'cloud' = idx % 2 === 0 ? 'bush' : 'cloud';

          return (
            <motion.button
              key={hider.id}
              type="button"
              data-testid={`peek-a-boo-spot-${idx}`}
              data-revealed={isRevealed ? 'true' : 'false'}
              aria-label={
                isRevealed
                  ? hider.label[language]
                  : language === 'id'
                    ? `Tempat sembunyi ${idx + 1}`
                    : `Hiding spot ${idx + 1}`
              }
              onClick={() => handleTapSpot(hider)}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
              animate={
                !isRevealed && !prefersReducedMotion
                  ? { rotate: [-2.5, 2.5, -2.5] }
                  : isActive && !prefersReducedMotion
                    ? { scale: 1.08, y: -10, rotate: 0 }
                    : { rotate: 0, scale: 1, y: 0 }
              }
              transition={
                !isRevealed && !prefersReducedMotion
                  ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.25 }
                  : { type: 'spring', stiffness: 260, damping: 18 }
              }
              className="touch-tier-1 relative flex items-center justify-center w-36 h-36 sm:w-44 sm:h-44 rounded-[36px] border-4 cursor-pointer focus:outline-none"
              style={{
                backgroundColor: isRevealed ? '#FFF9ED' : '#F3ECE0',
                borderColor: isRevealed ? 'var(--color-sun)' : 'var(--color-border)',
                boxShadow: 'var(--shadow-soft)',
              }}
            >
              {isRevealed ? (
                <motion.div
                  initial={prefersReducedMotion ? false : { scale: 0.4, opacity: 0, y: 16 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 16 }}
                >
                  <NusantaraArt
                    artKey={hider.artKey}
                    className="w-24 h-24 sm:w-32 sm:h-32"
                    animate
                  />
                </motion.div>
              ) : (
                <HidingCover variant={coverVariant} />
              )}

              {isRevealed && (
                <span
                  className="absolute -top-3 -right-3 w-9 h-9 rounded-full flex items-center justify-center border-2"
                  style={{
                    backgroundColor: 'var(--color-sun)',
                    borderColor: '#FFFDF8',
                    color: '#FFFDF8',
                  }}
                  aria-hidden="true"
                >
                  <Sparkles className="w-5 h-5" />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Pure visual progress dots */}
      <div className="flex items-center justify-center gap-3" aria-hidden="true">
        {hiders.map((hider) => {
          const isRevealed = revealedIds.includes(hider.id);
          return (
            <span
              key={hider.id}
              className="w-4 h-4 rounded-full transition-all duration-300"
              style={{
                backgroundColor: isRevealed ? 'var(--color-sun)' : 'var(--color-border)',
                transform: isRevealed ? 'scale(1.18)' : 'scale(1)',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
