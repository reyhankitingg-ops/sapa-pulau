import { useCallback, useEffect, useRef, useState, type JSX } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { audioManager } from '../../audio/audioManager';
import type { MiniGameProps } from '../../components/GameShell';

interface AngklungPayload {
  tubeCount: number;
  sequences: number[][];
}

const TUBE_PALETTE = [
  { bg: '#F7E1B5', border: '#E9B85B', note: 'Do' },
  { bg: '#F3C7B8', border: '#D97757', note: 'Re' },
  { bg: '#C7DDD2', border: '#6B9080', note: 'Mi' },
  { bg: '#C6DCE8', border: '#7BA7BC', note: 'Sol' },
  { bg: '#E7CEDB', border: '#B985A2', note: 'La' },
] as const;

const IDLE_HINT_MS = 6000;

export function AngklungRhythmGame({
  level,
  language,
  onComplete,
}: MiniGameProps): JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const payload = level.payload as unknown as AngklungPayload;
  const tubeCount = Math.max(2, Math.min(5, payload.tubeCount ?? 4));
  const sequences = payload.sequences?.length ? payload.sequences : [[0, 1]];

  const [roundIndex, setRoundIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [activeTube, setActiveTube] = useState<number | null>(null);
  const [nudgedTube, setNudgedTube] = useState<number | null>(null);
  const [isDemoPlaying, setIsDemoPlaying] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [interactionTick, setInteractionTick] = useState(0);

  const completedRef = useRef(false);
  const demoTimersRef = useRef<Set<number>>(new Set());
  const fxTimersRef = useRef<Set<number>>(new Set());
  const sequencesRef = useRef<number[][]>(sequences);
  sequencesRef.current = sequences;

  const clearDemoTimers = useCallback(() => {
    for (const id of demoTimersRef.current) {
      window.clearTimeout(id);
    }
    demoTimersRef.current.clear();
  }, []);

  const clearFxTimers = useCallback(() => {
    for (const id of fxTimersRef.current) {
      window.clearTimeout(id);
    }
    fxTimersRef.current.clear();
  }, []);

  const scheduleDemoTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      demoTimersRef.current.delete(id);
      fn();
    }, ms);
    demoTimersRef.current.add(id);
    return id;
  }, []);

  const scheduleFxTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      fxTimersRef.current.delete(id);
      fn();
    }, ms);
    fxTimersRef.current.add(id);
    return id;
  }, []);

  const playSequenceDemo = useCallback(
    (seq: number[], initialDelayMs = 250) => {
      clearDemoTimers();
      setIsDemoPlaying(true);
      setShowHint(false);

      seq.forEach((noteIndex, idx) => {
        const startAt = initialDelayMs + idx * 550;
        scheduleDemoTimer(() => {
          setActiveTube(noteIndex);
          audioManager.playAngklung(noteIndex);
        }, startAt);

        scheduleDemoTimer(() => {
          setActiveTube((prev) => (prev === noteIndex ? null : prev));
        }, startAt + 360);
      });

      const endAt = initialDelayMs + seq.length * 550 + 80;
      scheduleDemoTimer(() => {
        setIsDemoPlaying(false);
        setInteractionTick((t) => t + 1);
      }, endAt);
    },
    [clearDemoTimers, scheduleDemoTimer],
  );

  // Reset ONLY when switching to a different level.id
  useEffect(() => {
    clearDemoTimers();
    clearFxTimers();
    completedRef.current = false;
    setRoundIndex(0);
    setStepIndex(0);
    setActiveTube(null);
    setNudgedTube(null);
    setShowHint(false);
    setInteractionTick(0);

    playSequenceDemo(sequencesRef.current[0], 250);
  }, [level.id, clearDemoTimers, clearFxTimers, playSequenceDemo]);

  // Cleanup all timers on unmount
  useEffect(() => {
    return () => {
      clearDemoTimers();
      clearFxTimers();
    };
  }, [clearDemoTimers, clearFxTimers]);

  // Gentle idle hint after > 6 seconds when waiting for child input
  useEffect(() => {
    if (completedRef.current || isDemoPlaying) {
      setShowHint(false);
      return;
    }

    setShowHint(false);
    const id = window.setTimeout(() => {
      fxTimersRef.current.delete(id);
      if (!completedRef.current) {
        setShowHint(true);
      }
    }, IDLE_HINT_MS);
    fxTimersRef.current.add(id);

    return () => {
      window.clearTimeout(id);
      fxTimersRef.current.delete(id);
    };
  }, [level.id, roundIndex, stepIndex, isDemoPlaying, interactionTick]);

  const currentSequence = sequences[roundIndex] ?? sequences[0];
  const expectedNote = currentSequence[stepIndex];

  const handleTapTube = (tubeIndex: number) => {
    if (completedRef.current) return;

    audioManager.unlock();
    clearDemoTimers();
    setIsDemoPlaying(false);
    setShowHint(false);
    setInteractionTick((t) => t + 1);

    audioManager.playAngklung(tubeIndex);
    setActiveTube(tubeIndex);
    scheduleFxTimer(() => {
      setActiveTube((prev) => (prev === tubeIndex ? null : prev));
    }, 360);

    if (tubeIndex === expectedNote) {
      const nextStep = stepIndex + 1;
      if (nextStep >= currentSequence.length) {
        audioManager.playSfx('success');
        const nextRound = roundIndex + 1;
        if (nextRound >= sequences.length) {
          completedRef.current = true;
          setStepIndex(nextStep);
          onComplete();
        } else {
          setRoundIndex(nextRound);
          setStepIndex(0);
          playSequenceDemo(sequences[nextRound], 500);
        }
      } else {
        setStepIndex(nextStep);
      }
    } else {
      audioManager.playSfx('gentle-nudge');
      setNudgedTube(tubeIndex);
      scheduleFxTimer(() => {
        setNudgedTube((prev) => (prev === tubeIndex ? null : prev));
      }, 450);

      // Reset only the current round's step and gently replay the sequence
      setStepIndex(0);
      playSequenceDemo(currentSequence, 450);
    }
  };

  return (
    <div
      data-testid="angklung-rhythm-stage"
      className="w-full max-w-2xl mx-auto flex flex-col items-center justify-center gap-6 px-2 sm:px-3 py-4"
    >
      {/* Round indicator & Listen Again button */}
      <div className="w-full max-w-md flex items-center justify-between gap-3">
        <div className="flex items-center gap-2" aria-label={`Round ${roundIndex + 1} / ${sequences.length}`}>
          {sequences.map((_, idx) => {
            const done = idx < roundIndex;
            const current = idx === roundIndex;
            return (
              <span
                key={idx}
                className="h-3 rounded-full transition-all"
                style={{
                  width: current ? '28px' : '12px',
                  backgroundColor: done
                    ? 'var(--color-success)'
                    : current
                      ? 'var(--color-accent)'
                      : 'var(--color-border)',
                }}
              />
            );
          })}
        </div>

        <button
          type="button"
          data-testid="angklung-replay-btn"
          onClick={() => {
            audioManager.unlock();
            playSequenceDemo(currentSequence, 150);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs sm:text-sm font-bold cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
          style={{
            backgroundColor: '#FFF9ED',
            borderColor: 'var(--color-sun)',
            color: 'var(--color-ink)',
            minHeight: '44px',
          }}
        >
          <Volume2 className="w-4 h-4" style={{ color: 'var(--color-accent)' }} />
          <span>{language === 'id' ? 'Dengar Irama' : 'Listen Again'}</span>
        </button>
      </div>

      {/* Bamboo Angklung Stand */}
      <div
        className="w-full rounded-[32px] border-2 px-2.5 sm:px-6 pt-6 pb-8 flex flex-col items-center gap-5"
        style={{
          backgroundColor: 'var(--color-card)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        <p className="text-sm font-semibold text-center" style={{ color: 'var(--color-ink-soft)' }}>
          {isDemoPlaying
            ? language === 'id'
              ? 'Dengarkan nada bambu yang menyala...'
              : 'Listen to the glowing bamboo notes...'
            : language === 'id'
              ? 'Giliranmu! Ketuk tabung bambu sesuai irama.'
              : 'Your turn! Tap the bamboo tubes in rhythm.'}
        </p>

        {/* Bamboo Tubes Row — responsive for 360–390px portrait phones */}
        <div
          data-testid="angklung-tubes-row"
          className="w-full max-w-md overflow-x-auto pt-2 pb-1"
        >
          <div className="w-full flex items-end justify-center gap-1.5 sm:gap-3">
            {Array.from({ length: tubeCount }, (_, i) => {
              const palette = TUBE_PALETTE[i % TUBE_PALETTE.length];
              const isActive = activeTube === i;
              const isHinted = showHint && expectedNote === i;
              const isNudged = nudgedTube === i;
              const tubeHeight = Math.max(120, 176 - i * 14);

              return (
                <motion.button
                  key={i}
                  type="button"
                  data-testid={`angklung-tube-${i}`}
                  data-active={isActive ? 'true' : 'false'}
                  data-hint={isHinted ? 'true' : 'false'}
                  aria-label={`${language === 'id' ? 'Tabung Angklung' : 'Angklung Tube'} ${i + 1} (${palette.note})`}
                  onClick={() => handleTapTube(i)}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  animate={
                    isNudged && !prefersReducedMotion
                      ? { x: [0, -6, 6, -4, 0] }
                      : isActive && !prefersReducedMotion
                        ? { rotate: [-4, 4, -2, 0], scale: 1.06 }
                        : isHinted && !prefersReducedMotion
                          ? { scale: [1, 1.07, 1] }
                          : { x: 0, rotate: 0, scale: 1 }
                  }
                  transition={
                    isHinted && !prefersReducedMotion
                      ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
                      : { duration: 0.35, ease: 'easeInOut' }
                  }
                  className="touch-tier-2 flex-1 min-w-[52px]! sm:min-w-[74px]! max-w-[82px] min-h-[120px] relative flex flex-col items-center justify-between py-3 px-1.5 sm:px-2 rounded-t-[24px] rounded-b-[16px] border-3 cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
                  style={{
                    height: `${tubeHeight}px`,
                    backgroundColor: isActive ? palette.border : palette.bg,
                    borderColor: isHinted ? 'var(--color-sun)' : palette.border,
                    boxShadow: isActive
                      ? `0 0 0 6px ${palette.bg}`
                      : isHinted
                        ? '0 0 0 6px rgba(233, 184, 91, 0.42)'
                        : 'var(--shadow-soft)',
                  }}
                >
                  {/* Bamboo top notch */}
                  <span
                    className="w-7 sm:w-8 h-2 rounded-full opacity-50"
                    style={{ backgroundColor: '#FFFDF8' }}
                    aria-hidden="true"
                  />
                  {/* Bamboo node ring */}
                  <span
                    className="w-full h-1 rounded-full opacity-30"
                    style={{ backgroundColor: '#2F2A26' }}
                    aria-hidden="true"
                  />
                  {/* Note badge */}
                  <span
                    className="text-xs sm:text-sm font-bold"
                    style={{
                      fontFamily: 'var(--font-display)',
                      color: isActive ? '#FFFDF8' : 'var(--color-ink)',
                    }}
                  >
                    {palette.note}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Wooden crossbar base */}
        <div
          className="w-full max-w-md h-3.5 rounded-full"
          style={{ backgroundColor: '#D6C4AD' }}
          aria-hidden="true"
        />

        {/* Step progress dots for current sequence */}
        <div className="flex items-center justify-center gap-2" aria-hidden="true">
          {currentSequence.map((_, idx) => {
            const done = idx < stepIndex;
            return (
              <span
                key={idx}
                className="w-3.5 h-3.5 rounded-full transition-all"
                style={{
                  backgroundColor: done ? 'var(--color-success)' : 'var(--color-border)',
                  transform: done ? 'scale(1.15)' : 'scale(1)',
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
