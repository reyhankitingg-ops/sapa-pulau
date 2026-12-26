import { useCallback, useEffect, useMemo, useRef, useState, type JSX } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw, Volume2 } from 'lucide-react';
import { NusantaraArt } from '../../components/illustrations/NusantaraArt';
import { audioManager } from '../../audio/audioManager';
import type { MiniGameProps } from '../../components/GameShell';
import type { BilingualText, Language } from '../../types/game';

interface StoryBuilderPayload {
  storyId: string;
  sentence: BilingualText;
  artKey: string;
  scrambledId: string[];
  scrambledEn: string[];
}

function normalizeWord(word: string): string {
  return word.replace(/\.$/, '').trim();
}

export function StoryBuilderGame({
  level,
  language,
  onComplete,
}: MiniGameProps): JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const payload = level.payload as unknown as StoryBuilderPayload;
  const { sentence, artKey, scrambledId, scrambledEn } = payload;
  const isId = language === 'id';

  // Pair placed pool indices with the language they belong to so switching ID <-> EN
  // mid-level never renders stale tokens from the previous language even for a single frame.
  const [trayState, setTrayState] = useState<{ lang: Language; indices: number[] }>({
    lang: language,
    indices: [],
  });
  const [nudged, setNudged] = useState(false);
  const [completed, setCompleted] = useState(false);

  const completedRef = useRef(false);
  const timersRef = useRef<Set<number>>(new Set());
  const languageRef = useRef<Language>(language);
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

  const targetWords = useMemo(
    () =>
      sentence[language]
        .split(/\s+/)
        .filter(Boolean)
        .map(normalizeWord),
    [sentence, language],
  );

  const poolWords = useMemo(
    () => (language === 'id' ? scrambledId : scrambledEn).map(normalizeWord),
    [language, scrambledId, scrambledEn],
  );

  // Full reset on level.id change
  useEffect(() => {
    clearAllTimers();
    setTrayState({ lang: languageRef.current, indices: [] });
    setNudged(false);
    setCompleted(false);
    completedRef.current = false;
  }, [level.id, clearAllTimers]);

  // Cleanly reset placed tray when language switches mid-level (before completion)
  useEffect(() => {
    if (!completedRef.current) {
      setTrayState((prev) =>
        prev.lang === language ? prev : { lang: language, indices: [] },
      );
      setNudged(false);
    }
  }, [language]);

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  const placedIndices = trayState.lang === language ? trayState.indices : [];
  const placedSet = useMemo(() => new Set(placedIndices), [placedIndices]);

  const handlePickPoolTile = (poolIndex: number) => {
    if (completedRef.current || placedSet.has(poolIndex)) return;
    audioManager.unlock();

    const nextIndices = [...placedIndices, poolIndex];
    setTrayState({ lang: language, indices: nextIndices });

    if (nextIndices.length === targetWords.length) {
      const assembled = nextIndices.map((idx) => (poolWords[idx] ?? '').toLowerCase());
      const expected = targetWords.map((w) => w.toLowerCase());
      const isMatch = assembled.every((w, i) => w === expected[i]);

      if (isMatch) {
        completedRef.current = true;
        setCompleted(true);
        setNudged(false);
        audioManager.playSfx('success');
        const activeLang = languageRef.current;
        void audioManager.speak({
          text: sentence[activeLang],
          lang: activeLang,
        });
        onComplete();
      } else {
        audioManager.playSfx('gentle-nudge');
        setNudged(true);
        scheduleTimer(() => {
          setNudged(false);
        }, 480);
      }
    } else {
      audioManager.playSfx('tap');
    }
  };

  const handleRemovePlaced = (position: number) => {
    if (completedRef.current) return;
    audioManager.unlock();
    audioManager.playSfx('tap');
    setTrayState({
      lang: language,
      indices: placedIndices.filter((_, i) => i !== position),
    });
    setNudged(false);
  };

  const handleClear = () => {
    if (completedRef.current || placedIndices.length === 0) return;
    audioManager.unlock();
    audioManager.playSfx('tap');
    setTrayState({ lang: language, indices: [] });
    setNudged(false);
  };

  return (
    <div
      data-testid="story-builder-stage"
      className="w-full max-w-3xl mx-auto flex flex-col items-center gap-5 px-3 py-2"
    >
      {/* Animated Storybook Scene (compact preview while building, full lively scene when complete) */}
      {completed ? (
        <motion.div
          data-testid="story-scene"
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18 }}
          className="w-full rounded-[32px] border-2 p-6 text-center space-y-4"
          style={{
            backgroundColor: '#FFF9ED',
            borderColor: 'var(--color-success)',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          <div className="flex justify-center">
            <motion.div
              animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <NusantaraArt artKey={artKey} className="w-28 h-28" animate />
            </motion.div>
          </div>
          <p
            className="text-lg sm:text-xl font-bold leading-relaxed"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--color-ink)' }}
          >
            {sentence[language]}
          </p>
          <button
            type="button"
            onClick={() => {
              audioManager.unlock();
              void audioManager.speak({
                text: sentence[language],
                lang: language,
              });
            }}
            className="touch-tier-3 inline-flex items-center gap-2 px-4 py-2 rounded-full border-2 text-sm font-bold cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
            style={{
              backgroundColor: 'var(--color-card)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-accent)',
            }}
          >
            <Volume2 className="w-4 h-4" />
            <span>{isId ? 'Dengar Cerita' : 'Listen to Story'}</span>
          </button>
        </motion.div>
      ) : (
        <div
          className="w-full rounded-[28px] border-2 p-4 flex items-center gap-4"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          <div
            className="shrink-0 w-16 h-16 rounded-2xl flex items-center justify-center border"
            style={{ backgroundColor: 'var(--color-bg)', borderColor: 'var(--color-border)' }}
          >
            <NusantaraArt artKey={artKey} className="w-14 h-14" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--color-ink-soft)' }}>
              {isId ? 'Cerita Nusantara' : 'Nusantara Folk Tale'}
            </span>
            <p className="text-sm font-semibold" style={{ color: 'var(--color-ink)' }}>
              {isId
                ? `Susun ${targetWords.length} kata menjadi kalimat cerita yang utuh.`
                : `Arrange all ${targetWords.length} words to complete the story sentence.`}
            </p>
          </div>
        </div>
      )}

      {/* Sentence Assembly Tray */}
      <motion.div
        data-testid="story-sentence-tray"
        data-placed-count={String(placedIndices.length)}
        animate={nudged && !prefersReducedMotion ? { x: [0, -8, 8, -4, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
        className="w-full rounded-[28px] border-2 p-4 space-y-3"
        style={{
          backgroundColor: 'var(--color-card)',
          borderColor: completed
            ? 'var(--color-success)'
            : nudged
              ? 'var(--color-accent)'
              : 'var(--color-border)',
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs sm:text-sm font-bold" style={{ color: 'var(--color-ink-soft)' }}>
            {isId ? 'Kalimat Ceritamu' : 'Your Story Sentence'}
          </span>
          <span className="text-xs font-bold" style={{ color: 'var(--color-ink-soft)' }}>
            {placedIndices.length} / {targetWords.length}
          </span>
        </div>

        <div
          className="min-h-[76px] rounded-2xl border-2 border-dashed p-3 flex flex-wrap items-center gap-2"
          style={{
            backgroundColor: 'var(--color-bg)',
            borderColor: 'var(--color-border)',
          }}
        >
          {placedIndices.length === 0 ? (
            <span className="text-sm font-medium mx-auto" style={{ color: 'var(--color-ink-soft)' }}>
              {isId
                ? 'Ketuk kata-kata di bawah untuk menyusun cerita...'
                : 'Tap the word tiles below to build the sentence...'}
            </span>
          ) : (
            placedIndices.map((poolIdx, pos) => {
              const word = poolWords[poolIdx] ?? '';
              return (
                <button
                  key={`${language}-${poolIdx}-${pos}`}
                  type="button"
                  data-testid={`story-placed-${pos}`}
                  data-word={word}
                  disabled={completed}
                  onClick={() => handleRemovePlaced(pos)}
                  aria-label={
                    isId ? `Kembalikan kata ${word}` : `Remove word ${word}`
                  }
                  className="touch-tier-3 inline-flex items-center justify-center px-4 py-2 rounded-2xl border-2 text-base font-bold cursor-pointer transition-transform active:scale-95 disabled:opacity-80 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
                  style={{
                    backgroundColor: completed ? '#E8F3EE' : '#FFF9ED',
                    borderColor: completed ? 'var(--color-success)' : 'var(--color-sun)',
                    color: 'var(--color-ink)',
                    fontFamily: 'var(--font-display)',
                  }}
                >
                  {word}
                </button>
              );
            })
          )}
        </div>

        {nudged && (
          <p className="text-sm font-semibold text-center" style={{ color: 'var(--color-accent)' }}>
            {isId
              ? 'Urutan katanya hampir tepat — ketuk kata di kotak untuk memindahkannya.'
              : 'Almost there — tap a placed word to move it back and try a new order.'}
          </p>
        )}
      </motion.div>

      {/* Scrambled Word Tile Pool */}
      <div
        data-testid="story-word-pool"
        className="w-full flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
      >
        {poolWords.map((word, idx) => {
          const isPlaced = placedSet.has(idx);
          return (
            <motion.button
              key={`${language}-pool-${idx}`}
              type="button"
              data-testid={`story-pool-tile-${idx}`}
              data-word={word}
              disabled={isPlaced || completed}
              onClick={() => handlePickPoolTile(idx)}
              whileHover={prefersReducedMotion || isPlaced ? undefined : { scale: 1.04 }}
              whileTap={prefersReducedMotion || isPlaced ? undefined : { scale: 0.96 }}
              className="touch-tier-3 inline-flex items-center justify-center px-4 py-2.5 rounded-2xl border-2 text-base font-bold cursor-pointer disabled:opacity-35 disabled:cursor-default focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
              style={{
                backgroundColor: 'var(--color-card)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-ink)',
                fontFamily: 'var(--font-display)',
                boxShadow: isPlaced ? undefined : 'var(--shadow-soft)',
              }}
            >
              {word}
            </motion.button>
          );
        })}
      </div>

      {/* Clear Tray Button */}
      {!completed && (
        <button
          type="button"
          data-testid="story-clear-btn"
          disabled={placedIndices.length === 0}
          onClick={handleClear}
          className="touch-tier-3 inline-flex items-center gap-2 px-4 py-2.5 rounded-full border-2 text-sm font-bold cursor-pointer disabled:opacity-45 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-ink)',
          }}
        >
          <RotateCcw className="w-4 h-4" />
          <span>{isId ? 'Susun Ulang' : 'Reset Words'}</span>
        </button>
      )}
    </div>
  );
}
