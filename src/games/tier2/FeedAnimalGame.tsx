import { useCallback, useEffect, useMemo, useRef, useState, type JSX } from 'react';
import { motion, useReducedMotion, type PanInfo } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { NusantaraArt } from '../../components/illustrations/NusantaraArt';
import { audioManager } from '../../audio/audioManager';
import { isPagePointInViewportRect } from './dragGeometry';
import type { MiniGameProps } from '../../components/GameShell';
import type { VocabItem } from '../../data/vocabulary';
import type { Language } from '../../types/game';

interface FeedAnimalPayload {
  animal: VocabItem;
  favoriteFood: VocabItem;
  distractors: VocabItem[];
  targetCount: number;
}

const COUNT_WORDS: Record<Language, readonly string[]> = {
  id: ['Satu', 'Dua', 'Tiga', 'Empat', 'Lima'],
  en: ['One', 'Two', 'Three', 'Four', 'Five'],
};

const IDLE_HINT_MS = 6000;
const SNAP_MARGIN_PX = 48;

export function FeedAnimalGame({
  level,
  language,
  onComplete,
}: MiniGameProps): JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const payload = level.payload as unknown as FeedAnimalPayload;
  const { animal, favoriteFood, distractors = [], targetCount = 3 } = payload;

  const [fedCount, setFedCount] = useState(0);
  const [isChewing, setIsChewing] = useState(false);
  const [nudgedFoodId, setNudgedFoodId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [interactionTick, setInteractionTick] = useState(0);

  const completedRef = useRef(false);
  const animalTargetRef = useRef<HTMLDivElement | null>(null);
  const justDraggedRef = useRef(false);
  const timersRef = useRef<Set<number>>(new Set());

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, ms);
    timersRef.current.add(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current.clear();
  }, []);

  // Deterministic ordering of food tray per level so favorite isn't always first
  const foodChoices = useMemo(() => {
    const all = [favoriteFood, ...distractors].filter(Boolean);
    if (all.length <= 1) return all;
    const shift = (level.regionId + level.levelNumber) % all.length;
    return [...all.slice(shift), ...all.slice(0, shift)];
  }, [favoriteFood, distractors, level.regionId, level.levelNumber]);

  // Reset ONLY when level.id changes (never on language switch)
  useEffect(() => {
    clearAllTimers();
    setFedCount(0);
    setIsChewing(false);
    setNudgedFoodId(null);
    setShowHint(false);
    setInteractionTick(0);
    completedRef.current = false;
  }, [level.id, clearAllTimers]);

  // Cleanup all timers on unmount
  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  // Gentle idle hint after > 6 seconds
  useEffect(() => {
    if (completedRef.current || fedCount >= targetCount) {
      setShowHint(false);
      return;
    }

    setShowHint(false);
    const id = window.setTimeout(() => {
      timersRef.current.delete(id);
      if (!completedRef.current) {
        setShowHint(true);
      }
    }, IDLE_HINT_MS);
    timersRef.current.add(id);

    return () => {
      window.clearTimeout(id);
      timersRef.current.delete(id);
    };
  }, [level.id, fedCount, targetCount, interactionTick]);

  const handleFeedAttempt = useCallback(
    (food: VocabItem) => {
      if (completedRef.current) return;

      audioManager.unlock();
      setShowHint(false);
      setInteractionTick((t) => t + 1);

      if (food.id === favoriteFood.id) {
        const nextCount = fedCount + 1;
        setFedCount(nextCount);
        audioManager.playSfx('success');

        const wordIndex = Math.min(nextCount, COUNT_WORDS[language].length) - 1;
        const countWord = COUNT_WORDS[language][Math.max(0, wordIndex)];
        void audioManager.speak({
          key: `number_${nextCount}`,
          text: `${countWord}! ${favoriteFood.label[language]}`,
          lang: language,
        });

        setIsChewing(true);
        scheduleTimer(() => {
          setIsChewing(false);
        }, 650);

        if (nextCount >= targetCount && !completedRef.current) {
          completedRef.current = true;
          onComplete();
        }
      } else {
        audioManager.playSfx('gentle-nudge');
        setNudgedFoodId(food.id);
        scheduleTimer(() => {
          setNudgedFoodId((prev) => (prev === food.id ? null : prev));
        }, 480);
      }
    },
    [favoriteFood, fedCount, language, targetCount, onComplete, scheduleTimer],
  );

  const handleDragEnd = (food: VocabItem, info: PanInfo) => {
    const moved = Math.hypot(info.offset.x, info.offset.y);
    if (moved < 12) {
      return;
    }

    justDraggedRef.current = true;
    scheduleTimer(() => {
      justDraggedRef.current = false;
    }, 150);

    const targetEl = animalTargetRef.current;
    if (!targetEl) return;

    const rect = targetEl.getBoundingClientRect();
    if (isPagePointInViewportRect(info.point, rect, SNAP_MARGIN_PX)) {
      handleFeedAttempt(food);
    }
  };

  return (
    <div
      data-testid="feed-animal-stage"
      className="w-full max-w-2xl mx-auto flex flex-col items-center justify-center gap-6 px-3 py-4"
    >
      {/* Animal Feeding Zone */}
      <div
        ref={animalTargetRef}
        data-testid="feed-animal-target"
        className="touch-tier-2 relative w-full max-w-md rounded-[32px] border-2 p-6 flex flex-col items-center gap-3"
        style={{
          backgroundColor: 'var(--color-card)',
          borderColor: isChewing ? 'var(--color-success)' : 'var(--color-border)',
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        {/* Cozy Thought Bubble showing favorite snack */}
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-bold"
          style={{
            backgroundColor: '#FFF9ED',
            borderColor: 'var(--color-sun)',
            color: 'var(--color-ink)',
          }}
        >
          <NusantaraArt artKey={favoriteFood.artKey} className="w-7 h-7" />
          <span>
            {language === 'id'
              ? `${animal.label.id} suka ${favoriteFood.label.id}`
              : `${animal.label.en} loves ${favoriteFood.label.en}`}
          </span>
        </div>

        {/* Animal Illustration with Chewing Bounce */}
        <motion.div
          animate={
            isChewing && !prefersReducedMotion
              ? { scale: [1, 1.12, 0.96, 1.06, 1], y: [0, -10, 0, -4, 0] }
              : { scale: 1, y: 0 }
          }
          transition={{ duration: 0.55, ease: 'easeInOut' }}
          className="relative flex items-center justify-center"
        >
          <NusantaraArt artKey={animal.artKey} className="w-32 h-32 sm:w-40 sm:h-40" animate={isChewing} />
          {isChewing && (
            <motion.span
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.6, y: 6 }}
              animate={{ opacity: 1, scale: 1.1, y: -8 }}
              className="absolute -top-2 -right-2 pointer-events-none"
              style={{ color: 'var(--color-sun)' }}
              aria-hidden="true"
            >
              <Sparkles className="w-7 h-7" />
            </motion.span>
          )}
        </motion.div>

        {/* Counting Progress Beads (1..targetCount) */}
        <div
          className="flex items-center justify-center gap-2.5 pt-1"
          aria-label={`${fedCount} / ${targetCount}`}
        >
          {Array.from({ length: targetCount }, (_, idx) => {
            const filled = idx < fedCount;
            return (
              <motion.span
                key={idx}
                animate={
                  filled && !prefersReducedMotion ? { scale: [1, 1.25, 1] } : { scale: 1 }
                }
                transition={{ duration: 0.35 }}
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2"
                style={{
                  backgroundColor: filled ? 'var(--color-success)' : 'var(--color-bg)',
                  borderColor: filled ? 'var(--color-success)' : 'var(--color-border)',
                  color: filled ? '#FFFDF8' : 'var(--color-ink-soft)',
                }}
              >
                {idx + 1}
              </motion.span>
            );
          })}
        </div>
      </div>

      {/* Food Tray — supports BOTH drag-and-drop onto animal AND direct tap */}
      <div className="w-full flex flex-wrap items-center justify-center gap-4 sm:gap-6">
        {foodChoices.map((food) => {
          const isFavorite = food.id === favoriteFood.id;
          const isHinted = showHint && isFavorite;
          const isNudged = nudgedFoodId === food.id;

          return (
            <motion.button
              key={food.id}
              type="button"
              data-testid={`feed-food-${food.id}`}
              data-favorite={isFavorite ? 'true' : 'false'}
              data-hint={isHinted ? 'true' : 'false'}
              aria-label={food.label[language]}
              drag={!prefersReducedMotion}
              dragSnapToOrigin
              dragElastic={0.18}
              onDragEnd={(_, info) => handleDragEnd(food, info)}
              onClick={() => {
                if (justDraggedRef.current) return;
                handleFeedAttempt(food);
              }}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
              animate={
                isNudged && !prefersReducedMotion
                  ? { x: [0, -8, 8, -5, 0] }
                  : isHinted && !prefersReducedMotion
                    ? { scale: [1, 1.07, 1] }
                    : { x: 0, scale: 1 }
              }
              transition={
                isNudged && !prefersReducedMotion
                  ? { duration: 0.42, ease: 'easeInOut' }
                  : isHinted && !prefersReducedMotion
                    ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
                    : { type: 'spring', stiffness: 280, damping: 20 }
              }
              className="touch-tier-2 relative flex flex-col items-center justify-center gap-1.5 px-5 py-4 rounded-[28px] border-3 cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
              style={{
                backgroundColor: isHinted ? '#FFF9ED' : 'var(--color-card)',
                borderColor: isHinted
                  ? 'var(--color-sun)'
                  : isNudged
                    ? 'var(--color-accent)'
                    : 'var(--color-border)',
                boxShadow: isHinted
                  ? '0 0 0 6px rgba(233, 184, 91, 0.35)'
                  : 'var(--shadow-soft)',
                minWidth: '112px',
              }}
            >
              <NusantaraArt artKey={food.artKey} className="w-16 h-16 sm:w-20 sm:h-20 pointer-events-none" />
              <span
                className="text-sm font-bold pointer-events-none"
                style={{ color: 'var(--color-ink)' }}
              >
                {food.label[language]}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
