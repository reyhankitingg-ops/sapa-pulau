import { useEffect, useRef, useState, type JSX } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { audioManager } from '../../audio/audioManager';
import type { MiniGameProps } from '../../components/GameShell';
import type { VocabItem } from '../../data/vocabulary';

export function ColorBubblesGame({
  level,
  language,
  onComplete,
}: MiniGameProps): JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const colors = (level.payload.colors as VocabItem[]) ?? [];
  const targetCount = (level.payload.targetCount as number) ?? colors.length;
  const bubbles = colors.slice(0, targetCount);

  const [poppedIds, setPoppedIds] = useState<string[]>([]);
  const completedRef = useRef(false);

  useEffect(() => {
    setPoppedIds([]);
    completedRef.current = false;
  }, [level.id]);

  const handlePopBubble = (color: VocabItem) => {
    audioManager.unlock();
    audioManager.playSfx('pop');
    void audioManager.speak({
      key: color.audioKey,
      text: `${color.label[language]}. ${color.soundCue[language]}`,
      lang: language,
    });

    const next = poppedIds.includes(color.id) ? poppedIds : [...poppedIds, color.id];
    setPoppedIds(next);
    if (next.length >= bubbles.length && bubbles.length > 0 && !completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
  };

  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center gap-8 px-4 py-6"
      data-testid="color-bubbles-stage"
    >
      <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 max-w-3xl">
        {bubbles.map((color, idx) => {
          const isPopped = poppedIds.includes(color.id);
          const hex = color.colorHex ?? '#D97757';

          return (
            <motion.button
              key={color.id}
              type="button"
              data-testid={`color-bubble-${idx}`}
              data-popped={isPopped ? 'true' : 'false'}
              aria-label={color.label[language]}
              onClick={() => handlePopBubble(color)}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.88 }}
              animate={
                isPopped
                  ? { scale: 0.9, opacity: 0.45 }
                  : prefersReducedMotion
                    ? { y: 0, scale: 1 }
                    : { y: [0, -8, 0], scale: 1 }
              }
              transition={
                !isPopped && !prefersReducedMotion
                  ? { duration: 2.8 + (idx % 3) * 0.4, repeat: Infinity, ease: 'easeInOut' }
                  : { type: 'spring', stiffness: 260, damping: 18 }
              }
              className="touch-tier-1 relative flex items-center justify-center w-28 h-28 sm:w-36 sm:h-36 rounded-full border-4 cursor-pointer focus:outline-none"
              style={{
                backgroundColor: isPopped ? `${hex}33` : hex,
                borderColor: isPopped ? hex : '#FFFDF8',
                boxShadow: isPopped
                  ? 'none'
                  : `0 12px 28px ${hex}44, inset 0 6px 14px rgba(255,253,248,0.45)`,
              }}
            >
              {!isPopped ? (
                <span
                  className="w-9 h-5 rounded-full absolute top-5 left-6 -rotate-30"
                  style={{ backgroundColor: 'rgba(255, 253, 248, 0.55)' }}
                  aria-hidden="true"
                />
              ) : (
                <Sparkles
                  className="w-10 h-10"
                  style={{ color: hex }}
                  aria-hidden="true"
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Pure visual color progress dots */}
      <div className="flex items-center justify-center gap-3" aria-hidden="true">
        {bubbles.map((color) => {
          const isPopped = poppedIds.includes(color.id);
          const hex = color.colorHex ?? '#6B9080';
          return (
            <span
              key={color.id}
              className="w-4 h-4 rounded-full transition-all duration-300"
              style={{
                backgroundColor: isPopped ? hex : 'var(--color-border)',
                transform: isPopped ? 'scale(1.2)' : 'scale(1)',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
