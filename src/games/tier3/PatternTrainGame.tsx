import { useCallback, useEffect, useMemo, useRef, useState, type JSX } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { NusantaraArt } from '../../components/illustrations/NusantaraArt';
import { audioManager } from '../../audio/audioManager';
import type { MiniGameProps } from '../../components/GameShell';
import type { VocabItem } from '../../data/vocabulary';

interface PatternTrainPayload {
  patternType: 'ABAB' | 'AABB' | 'ABC' | 'ABBA';
  sequence: (string | null)[];
  missingIndices: number[];
  expectedIds: string[];
  choices: VocabItem[];
}

export function PatternTrainGame({
  level,
  language,
  onComplete,
}: MiniGameProps): JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const payload = level.payload as unknown as PatternTrainPayload;
  const { patternType, sequence, missingIndices, expectedIds, choices } = payload;

  const [placedByIndex, setPlacedByIndex] = useState<Record<number, string>>({});
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(
    () => missingIndices[0] ?? null,
  );
  const [nudgedChoiceId, setNudgedChoiceId] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const completedRef = useRef(false);
  const timersRef = useRef<Set<number>>(new Set());
  const languageRef = useRef(language);
  languageRef.current = language;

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

  const choiceById = useMemo(() => {
    const map = new Map<string, VocabItem>();
    for (const item of choices) {
      map.set(item.id, item);
    }
    return map;
  }, [choices]);

  const firstMissingIndex = missingIndices[0] ?? null;

  // Reset strictly on level.id (never on language switch)
  useEffect(() => {
    clearAllTimers();
    setPlacedByIndex({});
    setSelectedSlotIndex(firstMissingIndex);
    setNudgedChoiceId(null);
    setCompleted(false);
    completedRef.current = false;
  }, [level.id, firstMissingIndex, clearAllTimers]);

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  // Active unfilled slot defaults to the first remaining missing slot
  const activeSlotIndex = useMemo(() => {
    if (
      selectedSlotIndex !== null &&
      missingIndices.includes(selectedSlotIndex) &&
      !placedByIndex[selectedSlotIndex]
    ) {
      return selectedSlotIndex;
    }
    return missingIndices.find((idx) => !placedByIndex[idx]) ?? null;
  }, [selectedSlotIndex, missingIndices, placedByIndex]);

  const handleSelectChoice = (choice: VocabItem) => {
    if (completedRef.current || activeSlotIndex === null) return;
    audioManager.unlock();

    const missingPos = missingIndices.indexOf(activeSlotIndex);
    const expectedId = missingPos >= 0 ? expectedIds[missingPos] : null;

    if (choice.id === expectedId) {
      const nextPlaced: Record<number, string> = {
        ...placedByIndex,
        [activeSlotIndex]: choice.id,
      };
      setPlacedByIndex(nextPlaced);
      audioManager.playSfx('success');
      const activeLang = languageRef.current;
      void audioManager.speak({
        key: choice.audioKey,
        text: choice.label[activeLang],
        lang: activeLang,
      });

      const nextOpen = missingIndices.find((idx) => !nextPlaced[idx]) ?? null;
      setSelectedSlotIndex(nextOpen);

      if (nextOpen === null && !completedRef.current) {
        completedRef.current = true;
        setCompleted(true);
        onComplete();
      }
    } else {
      audioManager.playSfx('gentle-nudge');
      setNudgedChoiceId(choice.id);
      scheduleTimer(() => {
        setNudgedChoiceId((prev) => (prev === choice.id ? null : prev));
      }, 480);
    }
  };

  return (
    <div
      data-testid="pattern-train-stage"
      data-pattern-type={patternType}
      className="w-full max-w-3xl mx-auto flex flex-col items-center gap-6 px-3 py-2"
    >
      {/* Pattern badge */}
      <div
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-bold"
        style={{
          backgroundColor: 'var(--color-card)',
          borderColor: 'var(--color-border)',
          color: 'var(--color-ink-soft)',
        }}
      >
        <span>{language === 'id' ? 'Pola Kereta' : 'Train Pattern'}</span>
        <span
          className="px-2.5 py-0.5 rounded-full text-xs font-extrabold"
          style={{
            backgroundColor: '#FFF9ED',
            color: 'var(--color-accent)',
          }}
        >
          {patternType}
        </span>
      </div>

      {/* Animated Wooden Train on Tracks */}
      <div
        className="w-full rounded-[32px] border-2 px-4 py-6 overflow-x-auto"
        style={{
          backgroundColor: 'var(--color-card)',
          borderColor: completed ? 'var(--color-success)' : 'var(--color-border)',
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        <motion.div
          className="flex items-end justify-center gap-2 min-w-max pb-3"
          animate={
            completed && !prefersReducedMotion
              ? { x: [0, 22, 0] }
              : { x: 0 }
          }
          transition={{ duration: 1.2, ease: 'easeInOut' }}
        >
          {/* Wooden Locomotive */}
          <div
            aria-hidden="true"
            className="relative flex flex-col items-center justify-end shrink-0 mr-1"
          >
            <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
              {/* Gentle steam puff */}
              <circle cx="18" cy="14" r="6" fill="#EAF3F7" />
              <circle cx="28" cy="10" r="4.5" fill="#EAF3F7" />
              {/* Chimney */}
              <rect x="14" y="22" width="10" height="16" rx="3" fill="#8C6239" />
              {/* Boiler */}
              <rect x="10" y="34" width="42" height="24" rx="8" fill="#D97757" stroke="#8C6239" strokeWidth="2.5" />
              {/* Cabin */}
              <rect x="38" y="20" width="26" height="38" rx="6" fill="#E9B85B" stroke="#8C6239" strokeWidth="2.5" />
              <rect x="44" y="26" width="14" height="12" rx="3" fill="#FFFDF8" />
              {/* Wheels */}
              <circle cx="22" cy="60" r="8" fill="#5E564F" stroke="#2F2A26" strokeWidth="2" />
              <circle cx="50" cy="60" r="8" fill="#5E564F" stroke="#2F2A26" strokeWidth="2" />
            </svg>
          </div>

          {/* Train Carriages */}
          {sequence.map((itemId, idx) => {
            const isMissingSlot = missingIndices.includes(idx);
            const resolvedId = isMissingSlot ? placedByIndex[idx] ?? null : itemId;
            const resolvedItem = resolvedId ? choiceById.get(resolvedId) ?? null : null;
            const isFilled = resolvedItem !== null;
            const isActive = isMissingSlot && activeSlotIndex === idx && !isFilled;

            return (
              <div key={idx} className="flex items-center gap-1.5">
                {/* Wooden Coupler */}
                <span
                  aria-hidden="true"
                  className="w-2.5 h-1.5 rounded-full"
                  style={{ backgroundColor: '#8C6239' }}
                />

                {isMissingSlot ? (
                  <button
                    type="button"
                    data-testid={`train-slot-${idx}`}
                    data-filled={isFilled ? 'true' : 'false'}
                    data-active={isActive ? 'true' : 'false'}
                    onClick={() => {
                      if (!isFilled) {
                        setSelectedSlotIndex(idx);
                      }
                    }}
                    aria-label={
                      isFilled && resolvedItem
                        ? resolvedItem.label[language]
                        : language === 'id'
                          ? `Gerbong kosong ${idx + 1}`
                          : `Empty carriage ${idx + 1}`
                    }
                    className="touch-tier-3 relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-3 flex flex-col items-center justify-center transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
                    style={{
                      backgroundColor: isFilled
                        ? '#E8F3EE'
                        : isActive
                          ? '#FFF9ED'
                          : 'var(--color-bg)',
                      borderStyle: isFilled ? 'solid' : 'dashed',
                      borderColor: isFilled
                        ? 'var(--color-success)'
                        : isActive
                          ? 'var(--color-sun)'
                          : 'var(--color-border)',
                      boxShadow: isActive
                        ? '0 0 0 4px rgba(233, 184, 91, 0.35)'
                        : undefined,
                    }}
                  >
                    {resolvedItem ? (
                      <NusantaraArt artKey={resolvedItem.artKey} className="w-14 h-14" />
                    ) : (
                      <span
                        className="text-2xl font-extrabold"
                        style={{
                          color: isActive ? 'var(--color-accent)' : 'var(--color-ink-soft)',
                          fontFamily: 'var(--font-display)',
                        }}
                      >
                        ?
                      </span>
                    )}
                    {/* Carriage Wheels */}
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-2.5 left-3 w-4 h-4 rounded-full border-2"
                      style={{ backgroundColor: '#5E564F', borderColor: '#2F2A26' }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-2.5 right-3 w-4 h-4 rounded-full border-2"
                      style={{ backgroundColor: '#5E564F', borderColor: '#2F2A26' }}
                    />
                  </button>
                ) : (
                  <div
                    data-testid={`train-car-${idx}`}
                    className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-2 flex items-center justify-center"
                    style={{
                      backgroundColor: '#FAF2E4',
                      borderColor: '#C9B18F',
                    }}
                  >
                    {resolvedItem && (
                      <NusantaraArt artKey={resolvedItem.artKey} className="w-14 h-14" />
                    )}
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-2.5 left-3 w-4 h-4 rounded-full border-2"
                      style={{ backgroundColor: '#5E564F', borderColor: '#2F2A26' }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-2.5 right-3 w-4 h-4 rounded-full border-2"
                      style={{ backgroundColor: '#5E564F', borderColor: '#2F2A26' }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </motion.div>

        {/* Wooden Track Line */}
        <div
          aria-hidden="true"
          className="w-full h-2 rounded-full mt-2"
          style={{
            background:
              'repeating-linear-gradient(90deg, #A47548 0px, #A47548 16px, #E6DDD0 16px, #E6DDD0 24px)',
          }}
        />
      </div>

      {/* Motif Choice Tiles */}
      <div className="w-full flex flex-wrap items-center justify-center gap-4">
        {choices.map((choice) => {
          const isNudged = nudgedChoiceId === choice.id;
          return (
            <motion.button
              key={choice.id}
              type="button"
              data-testid={`pattern-choice-${choice.id}`}
              disabled={completed}
              onClick={() => handleSelectChoice(choice)}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              animate={
                isNudged && !prefersReducedMotion
                  ? { x: [0, -8, 8, -4, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.4, ease: 'easeInOut' }}
              className="touch-tier-3 flex flex-col items-center justify-center gap-1.5 px-5 py-3.5 rounded-[24px] border-2 cursor-pointer disabled:opacity-60 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
              style={{
                backgroundColor: 'var(--color-card)',
                borderColor: isNudged ? 'var(--color-accent)' : 'var(--color-border)',
                boxShadow: 'var(--shadow-soft)',
                minWidth: '104px',
              }}
            >
              <NusantaraArt artKey={choice.artKey} className="w-14 h-14 pointer-events-none" />
              <span
                className="text-sm font-bold pointer-events-none"
                style={{ color: 'var(--color-ink)' }}
              >
                {choice.label[language]}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
