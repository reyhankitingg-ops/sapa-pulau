import { useCallback, useEffect, useRef, useState, type JSX } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';
import { NusantaraArt } from '../../components/illustrations/NusantaraArt';
import { audioManager } from '../../audio/audioManager';
import type { MiniGameProps } from '../../components/GameShell';
import type { VocabItem } from '../../data/vocabulary';

interface FruitBalancePayload {
  leftParts: [number, number];
  targetTotal: number;
  fruit: VocabItem;
  options: number[];
}

const MAX_TILT_DEG = 18;
const TILT_PER_UNIT = 4.5;

/**
 * Returns wooden scale beam tilt in degrees clamped to [-18, 18]:
 * negative when left > right, 0 when equal, positive when right > left.
 */
export function computeScaleTilt(leftWeight: number, rightWeight: number): number {
  const diff = rightWeight - leftWeight;
  if (diff === 0) return 0;
  return Math.max(-MAX_TILT_DEG, Math.min(MAX_TILT_DEG, diff * TILT_PER_UNIT));
}

export function FruitBalanceGame({
  level,
  language,
  onComplete,
}: MiniGameProps): JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const payload = level.payload as unknown as FruitBalancePayload;
  const { leftParts, targetTotal, fruit, options } = payload;

  const [rightWeight, setRightWeight] = useState(0);
  const [nudgedValue, setNudgedValue] = useState<number | null>(null);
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

  // Reset strictly on level.id (never on language switch)
  useEffect(() => {
    clearAllTimers();
    setRightWeight(0);
    setNudgedValue(null);
    setCompleted(false);
    completedRef.current = false;
  }, [level.id, clearAllTimers]);

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  const tilt = computeScaleTilt(targetTotal, rightWeight);
  const maxRightFruits = Math.max(12, targetTotal + 3);

  const applyRightWeight = useCallback(
    (nextWeight: number, isOptionPick: boolean) => {
      if (completedRef.current) return;
      audioManager.unlock();
      const clamped = Math.max(0, Math.min(maxRightFruits, nextWeight));
      setRightWeight(clamped);

      if (clamped === targetTotal) {
        completedRef.current = true;
        setCompleted(true);
        audioManager.playSfx('success');
        const activeLang = languageRef.current;
        void audioManager.speak({
          key: `number_${clamped}`,
          text:
            activeLang === 'id'
              ? `${clamped} ${fruit.label.id}! Seimbang!`
              : `${clamped} ${fruit.label.en}! Balanced!`,
          lang: activeLang,
        });
        onComplete();
        return;
      }

      if (isOptionPick || clamped > targetTotal) {
        audioManager.playSfx('gentle-nudge');
        if (isOptionPick) {
          setNudgedValue(clamped);
          scheduleTimer(() => {
            setNudgedValue((prev) => (prev === clamped ? null : prev));
          }, 480);
        }
      } else {
        audioManager.playSfx('tap');
      }
    },
    [maxRightFruits, targetTotal, fruit.label.en, fruit.label.id, onComplete, scheduleTimer],
  );

  const statusText = completed
    ? language === 'id'
      ? 'Seimbang sempurna!'
      : 'Perfectly balanced!'
    : rightWeight === 0
      ? language === 'id'
        ? 'Tambahkan buah di kanan agar seimbang'
        : 'Add fruits on the right to balance'
      : rightWeight < targetTotal
        ? language === 'id'
          ? 'Masih ringan — tambah sedikit lagi'
          : 'Still a bit light — add a few more'
        : language === 'id'
          ? 'Sedikit terlalu berat — kurangi pelan-pelan'
          : 'A little too heavy — take one off gently';

  return (
    <div
      data-testid="fruit-balance-stage"
      className="w-full max-w-2xl mx-auto flex flex-col items-center gap-5 px-3 py-2"
    >
      {/* Visual Addition Equation Card */}
      <div
        className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full border-2 text-lg sm:text-xl font-bold"
        style={{
          backgroundColor: 'var(--color-card)',
          borderColor: completed ? 'var(--color-success)' : 'var(--color-border)',
          fontFamily: 'var(--font-display)',
          color: 'var(--color-ink)',
        }}
      >
        <NusantaraArt artKey={fruit.artKey} className="w-8 h-8" />
        <span>
          {leftParts[0]} + {leftParts[1]} ={' '}
          <span style={{ color: completed ? 'var(--color-success)' : 'var(--color-accent)' }}>
            {rightWeight > 0 ? rightWeight : '?'}
          </span>
        </span>
      </div>

      {/* Animated SVG Wooden Market Balance Scale */}
      <div
        data-testid="fruit-balance-scale"
        data-tilt={String(tilt)}
        data-right-weight={String(rightWeight)}
        className="w-full max-w-lg rounded-[32px] border-2 p-4 sm:p-6 flex flex-col items-center gap-3"
        style={{
          backgroundColor: 'var(--color-card)',
          borderColor: completed ? 'var(--color-success)' : 'var(--color-border)',
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        <div className="relative w-full h-52 sm:h-56 flex items-center justify-center">
          {/* Wooden Fulcrum Base SVG */}
          <svg
            viewBox="0 0 360 200"
            className="w-full h-full overflow-visible"
            aria-label={
              language === 'id'
                ? `Timbangan buah, kiri ${targetTotal}, kanan ${rightWeight}`
                : `Fruit balance scale, left ${targetTotal}, right ${rightWeight}`
            }
          >
            {/* Base pedestal */}
            <rect x="120" y="176" width="120" height="16" rx="8" fill="#8C6239" />
            <rect x="172" y="64" width="16" height="116" rx="6" fill="#A47548" />
            <circle cx="180" cy="64" r="10" fill="#E9B85B" stroke="#7A5230" strokeWidth="3" />

            {/* Tilting Beam + Pans */}
            <motion.g
              style={{ transformOrigin: '180px 64px' }}
              animate={{ rotate: tilt }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.05 }
                  : { type: 'spring', stiffness: 140, damping: 16 }
              }
            >
              {/* Wooden Beam */}
              <rect x="44" y="58" width="272" height="12" rx="6" fill="#B5835A" stroke="#7A5230" strokeWidth="2" />
              <circle cx="62" cy="64" r="4" fill="#FFFDF8" />
              <circle cx="298" cy="64" r="4" fill="#FFFDF8" />

              {/* Left Ropes & Pan */}
              <line x1="62" y1="68" x2="36" y2="132" stroke="#9C7A54" strokeWidth="2.5" />
              <line x1="62" y1="68" x2="88" y2="132" stroke="#9C7A54" strokeWidth="2.5" />
              <path d="M 22 132 Q 62 152 102 132 Z" fill="#D8B384" stroke="#8C6239" strokeWidth="2.5" />
              <text
                x="62"
                y="156"
                textAnchor="middle"
                fill="#2F2A26"
                fontSize="13"
                fontWeight="700"
              >
                {leftParts[0]} + {leftParts[1]}
              </text>

              {/* Right Ropes & Pan */}
              <line x1="298" y1="68" x2="272" y2="132" stroke="#9C7A54" strokeWidth="2.5" />
              <line x1="298" y1="68" x2="324" y2="132" stroke="#9C7A54" strokeWidth="2.5" />
              <path
                d="M 258 132 Q 298 152 338 132 Z"
                fill={completed ? '#B7D3C6' : '#D8B384'}
                stroke={completed ? '#6B9080' : '#8C6239'}
                strokeWidth="2.5"
              />
              <text
                x="298"
                y="156"
                textAnchor="middle"
                fill="#2F2A26"
                fontSize="13"
                fontWeight="700"
              >
                {rightWeight}
              </text>
            </motion.g>
          </svg>

          {/* Left Pan Fruit Cluster Overlay */}
          <div
            aria-hidden="true"
            className="absolute left-4 sm:left-8 top-14 w-24 flex flex-wrap items-center justify-center gap-0.5 pointer-events-none"
          >
            {Array.from({ length: targetTotal }, (_, idx) => (
              <NusantaraArt key={idx} artKey={fruit.artKey} className="w-7 h-7" />
            ))}
          </div>

          {/* Right Pan Fruit Cluster Overlay */}
          <div
            aria-hidden="true"
            className="absolute right-4 sm:right-8 top-14 w-24 flex flex-wrap items-center justify-center gap-0.5 pointer-events-none"
          >
            {Array.from({ length: rightWeight }, (_, idx) => (
              <NusantaraArt key={idx} artKey={fruit.artKey} className="w-7 h-7" />
            ))}
          </div>
        </div>

        <p
          className="text-sm font-semibold text-center"
          style={{ color: completed ? 'var(--color-success)' : 'var(--color-ink-soft)' }}
        >
          {statusText}
        </p>
      </div>

      {/* Incremental +1 / -1 Fruit Controls */}
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          data-testid="balance-remove-one"
          onClick={() => applyRightWeight(rightWeight - 1, false)}
          disabled={completed || rightWeight <= 0}
          aria-label={language === 'id' ? `Kurangi 1 ${fruit.label.id}` : `Remove 1 ${fruit.label.en}`}
          className="touch-tier-3 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border-2 font-bold text-sm cursor-pointer disabled:opacity-45 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-ink)',
          }}
        >
          <Minus className="w-4 h-4" />
          <span>1 {fruit.label[language]}</span>
        </button>

        <button
          type="button"
          data-testid="balance-add-one"
          onClick={() => applyRightWeight(rightWeight + 1, false)}
          disabled={completed}
          aria-label={language === 'id' ? `Tambah 1 ${fruit.label.id}` : `Add 1 ${fruit.label.en}`}
          className="touch-tier-3 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border-2 font-bold text-sm cursor-pointer disabled:opacity-45 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
          style={{
            backgroundColor: 'var(--color-accent)',
            borderColor: 'var(--color-accent)',
            color: '#FFFDF8',
          }}
        >
          <Plus className="w-4 h-4" />
          <span>1 {fruit.label[language]}</span>
        </button>
      </div>

      {/* Quick Fruit Basket Weight Options */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {options.map((opt) => {
          const isNudged = nudgedValue === opt;
          const isSelected = rightWeight === opt;
          return (
            <motion.button
              key={opt}
              type="button"
              data-testid={`balance-option-${opt}`}
              disabled={completed}
              onClick={() => applyRightWeight(opt, true)}
              animate={
                isNudged && !prefersReducedMotion
                  ? { x: [0, -7, 7, -4, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.4, ease: 'easeInOut' }}
              className="touch-tier-3 inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-2xl border-2 font-bold text-lg cursor-pointer disabled:opacity-60 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
              style={{
                backgroundColor:
                  completed && isSelected
                    ? '#E8F3EE'
                    : isSelected
                      ? '#FFF9ED'
                      : 'var(--color-card)',
                borderColor:
                  completed && isSelected
                    ? 'var(--color-success)'
                    : isNudged
                      ? 'var(--color-accent)'
                      : 'var(--color-border)',
                color: 'var(--color-ink)',
                fontFamily: 'var(--font-display)',
                minWidth: '64px',
              }}
            >
              <span>{opt}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
