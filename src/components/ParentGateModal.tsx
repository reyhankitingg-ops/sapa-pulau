import { useCallback, useEffect, useRef, useState, type FormEvent, type JSX } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { audioManager } from '../audio/audioManager';
import type { Language } from '../types/game';

const HOLD_DURATION_MS = 3000;
const HOLD_TICK_MS = 50;

const MULTIPLICATION_PAIRS: readonly [number, number][] = [
  [6, 7],
  [7, 8],
  [6, 8],
  [7, 9],
  [8, 9],
  [6, 9],
];

function pickQuestion(): { a: number; b: number; answer: number } {
  const idx = Math.floor(Math.random() * MULTIPLICATION_PAIRS.length);
  const [a, b] = MULTIPLICATION_PAIRS[idx] ?? [7, 6];
  return { a, b, answer: a * b };
}

export function ParentGateModal({
  open,
  language,
  onPass,
  onCancel,
}: {
  open: boolean;
  language: Language;
  onPass: () => void;
  onCancel: () => void;
}): JSX.Element | null {
  const isId = language === 'id';
  const [question, setQuestion] = useState(() => pickQuestion());
  const [inputValue, setInputValue] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [holdProgress, setHoldProgress] = useState(0);

  const holdIntervalRef = useRef<number | null>(null);
  const holdElapsedRef = useRef<number>(0);
  const passedRef = useRef<boolean>(false);

  const clearHoldTimer = useCallback(() => {
    if (holdIntervalRef.current !== null) {
      window.clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    holdElapsedRef.current = 0;
    setHoldProgress(0);
  }, []);

  useEffect(() => {
    if (open) {
      passedRef.current = false;
      setQuestion(pickQuestion());
      setInputValue('');
      setErrorMessage(null);
      clearHoldTimer();
    } else {
      clearHoldTimer();
    }
    return () => {
      clearHoldTimer();
    };
  }, [open, clearHoldTimer]);

  if (!open) {
    return null;
  }

  const triggerPass = () => {
    if (passedRef.current) return;
    passedRef.current = true;
    clearHoldTimer();
    audioManager.playSfx('success');
    onPass();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numeric = Number(inputValue.trim());
    if (!Number.isFinite(numeric) || numeric !== question.answer) {
      audioManager.playSfx('gentle-nudge');
      setErrorMessage(
        isId
          ? 'Jawaban belum tepat, coba lagi ya.'
          : 'Not quite right, please try again.',
      );
      return;
    }
    setErrorMessage(null);
    triggerPass();
  };

  const startHold = () => {
    clearHoldTimer();
    holdElapsedRef.current = 0;
    holdIntervalRef.current = window.setInterval(() => {
      holdElapsedRef.current += HOLD_TICK_MS;
      const pct = Math.min(100, Math.round((holdElapsedRef.current / HOLD_DURATION_MS) * 100));
      setHoldProgress(pct);
      if (holdElapsedRef.current >= HOLD_DURATION_MS) {
        triggerPass();
      }
    }, HOLD_TICK_MS);
  };

  const cancelHold = () => {
    clearHoldTimer();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="parent-gate-title"
      data-testid="parent-gate-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(47, 42, 38, 0.48)', backdropFilter: 'blur(4px)' }}
    >
      <div
        className="w-full max-w-md rounded-3xl p-6 sm:p-7 border space-y-5 relative"
        style={{
          backgroundColor: 'var(--color-card)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-soft)',
          color: 'var(--color-ink)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'rgba(217, 119, 87, 0.14)', color: 'var(--color-accent)' }}
            >
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="parent-gate-title"
                className="text-xl font-bold"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {isId ? 'Gerbang Orang Tua' : 'Parent Gate'}
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--color-ink-soft)' }}>
                {isId
                  ? 'Khusus Ayah, Bunda, atau pendamping dewasa.'
                  : 'For parents and adult caregivers only.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              clearHoldTimer();
              onCancel();
            }}
            aria-label={isId ? 'Tutup gerbang orang tua' : 'Close parent gate'}
            className="p-2 rounded-full border cursor-pointer"
            style={{
              borderColor: 'var(--color-border)',
              backgroundColor: 'var(--color-bg)',
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Option 1: Gentle Adult Multiplication */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div
            className="rounded-2xl p-4 border text-center"
            style={{
              backgroundColor: 'var(--color-bg)',
              borderColor: 'var(--color-border)',
            }}
          >
            <p className="text-xs font-semibold mb-1" style={{ color: 'var(--color-ink-soft)' }}>
              {isId ? 'Jawab perkalian berikut untuk masuk:' : 'Solve this multiplication to enter:'}
            </p>
            <p
              data-testid="parent-gate-question"
              className="text-2xl font-bold tracking-wide"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {question.a} × {question.b} = ?
            </p>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              inputMode="numeric"
              data-testid="parent-gate-input"
              aria-label={isId ? 'Jawaban perkalian' : 'Multiplication answer'}
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder={isId ? 'Tulis jawaban...' : 'Enter answer...'}
              className="flex-1 rounded-2xl px-4 py-3 text-base border outline-none"
              style={{
                backgroundColor: 'var(--color-bg)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-ink)',
              }}
            />
            <button
              type="submit"
              className="px-5 py-3 rounded-2xl text-sm font-bold cursor-pointer transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--color-accent)',
                color: '#FFFDF8',
                fontFamily: 'var(--font-display)',
              }}
            >
              {isId ? 'Masuk' : 'Enter'}
            </button>
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="text-xs font-semibold px-3.5 py-2 rounded-xl"
              style={{
                backgroundColor: 'rgba(217, 119, 87, 0.14)',
                color: 'var(--color-accent)',
              }}
            >
              {errorMessage}
            </p>
          )}
        </form>

        <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--color-ink-soft)' }}>
          <div className="h-px flex-1" style={{ backgroundColor: 'var(--color-border)' }} />
          <span>{isId ? 'atau' : 'or'}</span>
          <div className="h-px flex-1" style={{ backgroundColor: 'var(--color-border)' }} />
        </div>

        {/* Option 2: Hold 3 Seconds Button */}
        <div className="space-y-2">
          <button
            type="button"
            data-testid="parent-gate-hold-btn"
            onPointerDown={startHold}
            onPointerUp={cancelHold}
            onPointerLeave={cancelHold}
            onPointerCancel={cancelHold}
            className="relative w-full overflow-hidden rounded-2xl py-3.5 px-4 border-2 text-sm font-bold flex items-center justify-center gap-2 select-none cursor-pointer"
            style={{
              backgroundColor: 'var(--color-bg)',
              borderColor: 'var(--color-success)',
              color: 'var(--color-ink)',
              fontFamily: 'var(--font-display)',
            }}
          >
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 transition-[width] duration-75"
              style={{
                width: `${holdProgress}%`,
                backgroundColor: 'rgba(107, 144, 128, 0.28)',
              }}
            />
            <ShieldCheck className="w-4 h-4 relative z-10" style={{ color: 'var(--color-success)' }} />
            <span className="relative z-10">
              {holdProgress > 0
                ? isId
                  ? `Menahan... ${holdProgress}%`
                  : `Holding... ${holdProgress}%`
                : isId
                  ? 'Tahan 3 Detik untuk Masuk'
                  : 'Hold for 3 Seconds to Enter'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
