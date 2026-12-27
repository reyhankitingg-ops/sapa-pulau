import { useEffect, useMemo, useState, type JSX } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Lightbulb, RotateCcw, Sparkles, Star, Undo2 } from 'lucide-react';
import { audioManager } from '../../audio/audioManager';
import { NusantaraBackdrop } from '../../components/NusantaraBackdrop';
import type { Language } from '../../types/game';
import { JUICE_META, type JuiceFlavor, type WaterSortLevelSpec } from './waterSortLevels';

function isTubeSolved(tube: JuiceFlavor[], capacity: number): boolean {
  if (tube.length === 0) return true;
  if (tube.length !== capacity) return false;
  return tube.every((c) => c === tube[0]);
}

function canPour(from: JuiceFlavor[], to: JuiceFlavor[], capacity: number): boolean {
  if (from.length === 0 || to.length >= capacity) return false;
  if (to.length === 0) return true;
  return from[from.length - 1] === to[to.length - 1];
}

function findSmartPourHint(
  tubes: JuiceFlavor[][],
  capacity: number
): { from: number; to: number } | null {
  // Prioritize completing or stacking onto a same-color non-empty tube, else move mixed top to empty tube
  for (let i = 0; i < tubes.length; i++) {
    if (tubes[i].length === 0 || isTubeSolved(tubes[i], capacity)) continue;
    for (let j = 0; j < tubes.length; j++) {
      if (i === j || tubes[j].length === 0) continue;
      if (canPour(tubes[i], tubes[j], capacity)) {
        return { from: i, to: j };
      }
    }
  }
  for (let i = 0; i < tubes.length; i++) {
    if (tubes[i].length === 0) continue;
    // Don't suggest moving an already-uniform tube into an empty tube
    if (tubes[i].every((c) => c === tubes[i][0])) continue;
    for (let j = 0; j < tubes.length; j++) {
      if (i !== j && tubes[j].length === 0) {
        return { from: i, to: j };
      }
    }
  }
  return null;
}

export function WaterSortPuzzle({
  level,
  language,
  onExit,
  onNext,
  onComplete,
}: {
  level: WaterSortLevelSpec;
  language: Language;
  onExit: () => void;
  onNext?: () => void;
  onComplete: (starsEarned: number) => void;
}): JSX.Element {
  const isId = language === 'id';
  const [tubes, setTubes] = useState<JuiceFlavor[][]>(() => level.tubes.map((t) => [...t]));
  const [history, setHistory] = useState<JuiceFlavor[][][]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [pouringPair, setPouringPair] = useState<{ from: number; to: number; flavor: JuiceFlavor } | null>(null);
  const [won, setWon] = useState(false);
  const [hintStage, setHintStage] = useState<0 | 1 | 2>(0);
  const [stuckNudge, setStuckNudge] = useState(false);

  useEffect(() => {
    setTubes(level.tubes.map((t) => [...t]));
    setHistory([]);
    setSelectedIdx(null);
    setPouringPair(null);
    setWon(false);
    setHintStage(0);
    setStuckNudge(false);
  }, [level.id]);

  useEffect(() => {
    if (won || hintStage > 0) {
      setStuckNudge(false);
      return;
    }
    const timer = window.setTimeout(() => setStuckNudge(true), 18000);
    return () => window.clearTimeout(timer);
  }, [won, hintStage, history.length, level.id]);

  const hintMove = useMemo(() => {
    if (hintStage === 0 || won) return null;
    return findSmartPourHint(tubes, level.capacity);
  }, [tubes, level.capacity, hintStage, won]);

  const handleTubeTap = (idx: number) => {
    if (won || pouringPair) return;
    audioManager.unlock();

    if (selectedIdx === null) {
      if (tubes[idx].length === 0) {
        audioManager.playSfx('gentle-nudge');
        return;
      }
      audioManager.playSfx('tap');
      setSelectedIdx(idx);
      return;
    }

    if (selectedIdx === idx) {
      audioManager.playSfx('tap');
      setSelectedIdx(null);
      return;
    }

    const fromTube = tubes[selectedIdx];
    const toTube = tubes[idx];

    if (!canPour(fromTube, toTube, level.capacity)) {
      audioManager.playSfx('gentle-nudge');
      setSelectedIdx(tubes[idx].length > 0 ? idx : null);
      return;
    }

    // Pour all contiguous matching top segments that fit!
    const topColor = fromTube[fromTube.length - 1];
    let count = 0;
    for (let k = fromTube.length - 1; k >= 0; k--) {
      if (fromTube[k] === topColor && toTube.length + count < level.capacity) {
        count++;
      } else {
        break;
      }
    }

    const snapshot = tubes.map((t) => [...t]);
    const nextTubes = tubes.map((t) => [...t]);
    for (let c = 0; c < count; c++) {
      nextTubes[selectedIdx].pop();
      nextTubes[idx].push(topColor);
    }

    setPouringPair({ from: selectedIdx, to: idx, flavor: topColor });
    setSelectedIdx(null);
    audioManager.playSfx('pop');

    window.setTimeout(() => {
      setHistory((prev) => [...prev, snapshot]);
      setTubes(nextTubes);
      setPouringPair(null);

      if (nextTubes.every((t) => isTubeSolved(t, level.capacity))) {
        setWon(true);
        audioManager.playSfx('celebrate');
        window.setTimeout(() => onComplete(3), 700);
      }
    }, 260);
  };

  const handleUndo = () => {
    if (history.length === 0 || won) return;
    audioManager.playSfx('tap');
    setTubes(history[history.length - 1]);
    setHistory((prev) => prev.slice(0, -1));
    setSelectedIdx(null);
  };

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col overflow-hidden select-none">
      <NusantaraBackdrop scene={level.scene} />

      {/* Top HUD */}
      <header className="relative z-20 w-full max-w-2xl mx-auto px-3 pt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            audioManager.playSfx('tap');
            onExit();
          }}
          className="btn-toy-cloud w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer shrink-0"
          aria-label={isId ? 'Kembali' : 'Back'}
        >
          <Home className="w-6 h-6 text-[#FF6E42]" />
        </button>

        <div className="min-w-0 flex-1 max-w-[210px] sm:max-w-xs px-3 py-1.5 rounded-full bg-white/95 shadow-md border-2 border-white text-center">
          <div className="text-xs sm:text-sm font-bold text-[#1F2E3D] truncate" style={{ fontFamily: 'var(--font-display)' }}>
            🥤 {level.title[language]}
          </div>
          <div className="text-[11px] font-bold text-[#198457]">
            {isId ? 'Pisahkan tiap rasa ke gelasnya!' : 'Sort each flavor into its own glass!'}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={history.length === 0}
            onClick={handleUndo}
            className="btn-toy-cloud w-11 h-11 rounded-2xl flex items-center justify-center cursor-pointer disabled:opacity-45"
            aria-label={isId ? 'Urungkan' : 'Undo'}
          >
            <Undo2 className="w-5 h-5 text-[#4F657A]" />
          </button>
          <motion.button
            type="button"
            animate={stuckNudge && hintStage === 0 ? { scale: [1, 1.14, 1], rotate: [0, -8, 8, 0] } : undefined}
            transition={{ duration: 1.1, repeat: Infinity }}
            onClick={() => {
              audioManager.playSfx('tap');
              setStuckNudge(false);
              const next: 0 | 1 | 2 = hintStage === 0 ? 1 : hintStage === 1 ? 2 : 0;
              setHintStage(next);
              if (next === 1) void audioManager.speak({ text: level.hint[language], lang: language });
            }}
            className="btn-toy-sun w-11 h-11 rounded-2xl flex items-center justify-center cursor-pointer relative"
            aria-label={isId ? 'Petunjuk' : 'Hint'}
          >
            <Lightbulb className="w-5 h-5" />
            {stuckNudge && hintStage === 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#FF6E42] border-2 border-white" />
            )}
          </motion.button>
          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('tap');
              setTubes(level.tubes.map((t) => [...t]));
              setHistory([]);
              setSelectedIdx(null);
              setWon(false);
            }}
            className="btn-toy-cloud w-11 h-11 rounded-2xl flex items-center justify-center cursor-pointer"
            aria-label={isId ? 'Ulangi' : 'Restart'}
          >
            <RotateCcw className="w-5 h-5 text-[#18A4BC]" />
          </button>
        </div>
      </header>

      {/* Hint Card */}
      <AnimatePresence>
        {hintStage > 0 && !won && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="relative z-20 mx-auto mt-2 max-w-md w-[92%] px-4 py-2.5 rounded-3xl bg-[#FFF7CC] border-3 border-white shadow-lg text-center"
          >
            <p className="text-xs sm:text-sm font-bold text-[#2B2108]">
              💡 {hintStage === 1 ? level.hint[language] : level.solution[language]}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wooden Warung Jus Counter + Animated Tumblers */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-4">
        <div
          data-testid="water-sort-board"
          className="w-full max-w-xl rounded-[34px] p-5 sm:p-7 bg-white/88 backdrop-blur-md border-4 border-white shadow-2xl"
        >
          <div className="flex flex-wrap items-end justify-center gap-4 sm:gap-6 min-h-[210px]">
            {tubes.map((tube, idx) => {
              const isSelected = selectedIdx === idx;
              const isPouringFrom = pouringPair?.from === idx;
              const isPouringTo = pouringPair?.to === idx;
              const solvedTube = tube.length === level.capacity && isTubeSolved(tube, level.capacity);
              const isHintFrom = hintMove?.from === idx;
              const isHintTo = hintMove?.to === idx;

              return (
                <motion.button
                  key={idx}
                  type="button"
                  onClick={() => handleTubeTap(idx)}
                  animate={{
                    y: isSelected ? -18 : isPouringFrom ? -24 : 0,
                    rotate: isPouringFrom
                      ? pouringPair.to > idx
                        ? 26
                        : -26
                      : 0,
                    scale: isPouringTo ? 1.05 : 1,
                  }}
                  transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                  className="relative flex flex-col items-center cursor-pointer group"
                  aria-label={`${isId ? 'Gelas' : 'Glass'} ${idx + 1}`}
                >
                  {/* Hint badge above tube */}
                  {(isHintFrom || isHintTo) && (
                    <span
                      className="mb-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold shadow"
                      style={{
                        backgroundColor: isHintFrom ? '#FFCA3A' : '#2CB67D',
                        color: isHintFrom ? '#2B2108' : '#FFFFFF',
                      }}
                    >
                      {isHintFrom ? (isId ? 'AMBIL' : 'FROM') : isId ? 'TUANG' : 'TO'}
                    </span>
                  )}

                  {/* Solved Sparkle Crown */}
                  {solvedTube && (
                    <span className="mb-1 text-base animate-bounce">✨</span>
                  )}

                  {/* Glass Rim */}
                  <div className="w-16 sm:w-18 h-2.5 rounded-full bg-white border-2 border-[#B6DCEB] shadow-sm z-10" />

                  {/* Glass Body holding layered tropical juices */}
                  <div
                    className={`relative w-14 sm:w-16 h-38 sm:h-44 -mt-1 rounded-b-[28px] border-3 overflow-hidden flex flex-col-reverse p-1 gap-0.5 transition-shadow ${
                      isSelected
                        ? 'border-[#FF6E42] shadow-[0_0_20px_rgba(255,110,66,0.45)]'
                        : isHintFrom
                          ? 'border-[#FFCA3A] ring-4 ring-[#FFE066]'
                          : isHintTo
                            ? 'border-[#2CB67D] ring-4 ring-[#8BF2B4]'
                            : 'border-[#B6DCEB]'
                    }`}
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.72)',
                      boxShadow: 'inset 3px 0 8px rgba(255,255,255,0.85), 0 8px 16px rgba(14,73,94,0.12)',
                    }}
                  >
                    {tube.map((flavor, layerIdx) => {
                      const meta = JUICE_META[flavor];
                      return (
                        <motion.div
                          key={`${idx}-${layerIdx}-${flavor}`}
                          initial={{ scaleY: 0.2, opacity: 0.6 }}
                          animate={{ scaleY: 1, opacity: 1 }}
                          style={{
                            height: `${100 / level.capacity}%`,
                            background: `linear-gradient(180deg, ${meta.light} 0%, ${meta.color} 45%, ${meta.color} 100%)`,
                          }}
                          className="w-full rounded-lg relative flex items-center justify-center overflow-hidden"
                        >
                          {/* Liquid gloss & fruit icon on top layer */}
                          <span className="absolute top-0.5 left-1.5 w-2 h-2 rounded-full bg-white/45" />
                          {layerIdx === tube.length - 1 && (
                            <span className="text-xs drop-shadow-sm">{meta.emoji}</span>
                          )}
                        </motion.div>
                      );
                    })}

                    {/* Vertical glass shine streak */}
                    <div className="pointer-events-none absolute top-2 bottom-3 left-1.5 w-1.5 rounded-full bg-white/45" />
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Wooden coaster tray bar */}
          <div className="mt-4 h-3.5 w-full rounded-full bg-gradient-to-r from-[#8C4D22] via-[#B86E35] to-[#8C4D22] shadow-md" />
        </div>
      </main>

      {/* Win Modal */}
      <AnimatePresence>
        {won && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-40 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(18, 62, 82, 0.56)', backdropFilter: 'blur(6px)' }}
          >
            <motion.div
              initial={{ scale: 0.78, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-sm rounded-[34px] bg-white p-7 text-center shadow-2xl border-4 border-[#FFE066] space-y-4"
            >
              <div className="flex items-center justify-center gap-2">
                {[0, 1, 2].map((i) => (
                  <Star key={i} className="w-10 h-10" fill="#FFCA3A" color="#D99B00" />
                ))}
              </div>
              <h2 className="text-3xl font-bold text-[#1F2E3D]" style={{ fontFamily: 'var(--font-display)' }}>
                {isId ? 'Jus Nusantara Segar!' : 'Fresh Sorted Juices!'}
              </h2>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setTubes(level.tubes.map((t) => [...t]));
                    setHistory([]);
                    setWon(false);
                  }}
                  className="btn-toy-sun flex-1 py-3.5 rounded-2xl text-base font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>{isId ? 'Ulangi' : 'Replay'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => (onNext ?? onExit)()}
                  className="btn-toy-mint flex-1 py-3.5 rounded-2xl text-base font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>{isId ? 'Lanjut!' : 'Next!'}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
