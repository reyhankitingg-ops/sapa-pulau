import { useEffect, useRef, useState, type JSX } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles, Check } from 'lucide-react';
import { NusantaraArt } from '../../components/illustrations/NusantaraArt';
import { audioManager } from '../../audio/audioManager';
import type { MiniGameProps } from '../../components/GameShell';
import type { VocabItem } from '../../data/vocabulary';

export function TapGreetGame({
  level,
  language,
  onComplete,
}: MiniGameProps): JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const items = (level.payload.items as VocabItem[]) ?? [];

  const [greetedIds, setGreetedIds] = useState<string[]>([]);
  const [bouncingId, setBouncingId] = useState<string | null>(null);
  const completedRef = useRef(false);

  // Reset only when switching to a different level, NEVER on language change
  useEffect(() => {
    setGreetedIds([]);
    setBouncingId(null);
    completedRef.current = false;
  }, [level.id]);

  const handleTapItem = (item: VocabItem) => {
    audioManager.unlock();
    audioManager.playSfx('pop');
    void audioManager.speak({
      key: `${item.audioKey}_cue`,
      text: `${item.label[language]}. ${item.soundCue[language]}`,
      lang: language,
    });

    setBouncingId(item.id);
    window.setTimeout(() => {
      setBouncingId((prev) => (prev === item.id ? null : prev));
    }, 550);

    const next = greetedIds.includes(item.id) ? greetedIds : [...greetedIds, item.id];
    setGreetedIds(next);
    if (next.length >= items.length && items.length > 0 && !completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
  };

  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center gap-8 px-4 py-6"
      data-testid="tap-greet-stage"
    >
      <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 max-w-3xl">
        {items.map((item, idx) => {
          const isGreeted = greetedIds.includes(item.id);
          const isBouncing = bouncingId === item.id;

          return (
            <motion.button
              key={item.id}
              type="button"
              data-testid={`tap-greet-item-${idx}`}
              data-greeted={isGreeted ? 'true' : 'false'}
              aria-label={item.label[language]}
              onClick={() => handleTapItem(item)}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
              animate={
                isBouncing && !prefersReducedMotion
                  ? { y: -12, scale: 1.07 }
                  : { y: 0, scale: 1 }
              }
              transition={{ type: 'spring', stiffness: 280, damping: 18 }}
              className="touch-tier-1 relative flex items-center justify-center w-32 h-32 sm:w-40 sm:h-40 rounded-[32px] border-4 cursor-pointer focus:outline-none"
              style={{
                backgroundColor: isGreeted ? '#FFF9ED' : 'var(--color-card)',
                borderColor: isGreeted ? 'var(--color-sun)' : 'var(--color-border)',
                boxShadow: isGreeted
                  ? '0 10px 26px rgba(233, 184, 91, 0.25)'
                  : 'var(--shadow-soft)',
              }}
            >
              <NusantaraArt
                artKey={item.artKey}
                className="w-24 h-24 sm:w-32 sm:h-32"
                animate={isGreeted}
              />

              {isGreeted && (
                <motion.span
                  initial={prefersReducedMotion ? false : { scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute -top-2 -right-2 w-9 h-9 rounded-full flex items-center justify-center border-2"
                  style={{
                    backgroundColor: 'var(--color-success)',
                    borderColor: '#FFFDF8',
                    color: '#FFFDF8',
                  }}
                  aria-hidden="true"
                >
                  <Check className="w-5 h-5" strokeWidth={3} />
                </motion.span>
              )}

              {isBouncing && (
                <motion.span
                  initial={prefersReducedMotion ? false : { scale: 0.6, opacity: 0, y: 8 }}
                  animate={{ scale: 1.1, opacity: 1, y: -10 }}
                  className="absolute -top-4 -left-2 pointer-events-none"
                  style={{ color: 'var(--color-sun)' }}
                  aria-hidden="true"
                >
                  <Sparkles className="w-7 h-7" />
                </motion.span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Pure visual progress dots (zero text for ages 1-2) */}
      <div className="flex items-center justify-center gap-3" aria-hidden="true">
        {items.map((item) => {
          const isGreeted = greetedIds.includes(item.id);
          return (
            <span
              key={item.id}
              className="w-4 h-4 rounded-full transition-all duration-300"
              style={{
                backgroundColor: isGreeted ? 'var(--color-success)' : 'var(--color-border)',
                transform: isGreeted ? 'scale(1.18)' : 'scale(1)',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
