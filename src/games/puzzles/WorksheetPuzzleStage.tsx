import { useMemo, useState, type JSX } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Home,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import { audioManager } from '../../audio/audioManager';
import { NusantaraBackdrop } from '../../components/NusantaraBackdrop';
import type { Language } from '../../types/game';
import type { WorksheetLevelSpec } from './worksheetLevels';

function CountWorksheet({
  level,
  isId,
  onWin,
}: {
  level: WorksheetLevelSpec;
  isId: boolean;
  onWin: () => void;
}): JSX.Element {
  const total = level.countTarget ?? 5;
  const options = level.countOptions ?? [total - 1, total, total + 1, total + 2];
  const [counted, setCounted] = useState<number[]>([]);
  const [wrongNum, setWrongNum] = useState<number | null>(null);

  const toggleItem = (idx: number) => {
    audioManager.unlock();
    if (counted.includes(idx)) return;
    const next = [...counted, idx];
    setCounted(next);
    audioManager.playSfx('pop');
    const wordsId = ['Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh'];
    const wordsEn = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
    const word = isId ? wordsId[next.length - 1] : wordsEn[next.length - 1];
    if (word) {
      void audioManager.speak({
        key: `number_${next.length}`,
        text: word,
        lang: isId ? 'id' : 'en',
      });
    }
  };

  const pickAnswer = (num: number) => {
    audioManager.unlock();
    if (num === total) {
      audioManager.playSfx('celebrate');
      onWin();
    } else {
      audioManager.playSfx('gentle-nudge');
      setWrongNum(num);
      window.setTimeout(() => setWrongNum(null), 600);
    }
  };

  return (
    <div className="w-full max-w-lg rounded-[32px] bg-white/95 border-4 border-white shadow-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-center gap-3 p-4 rounded-3xl bg-[#F3FAFF] border-2 border-[#CFE7F5]">
        {Array.from({ length: total }).map((_, idx) => {
          const order = counted.indexOf(idx);
          const isCounted = order !== -1;
          return (
            <motion.button
              key={idx}
              type="button"
              whileTap={{ scale: 0.88 }}
              onClick={() => toggleItem(idx)}
              className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-2xl border-3 flex items-center justify-center text-4xl cursor-pointer shadow-sm transition-colors"
              style={{
                backgroundColor: isCounted ? '#DCF9EB' : '#FFFFFF',
                borderColor: isCounted ? '#2CB67D' : '#DCECF5',
              }}
            >
              <span>{level.countEmoji ?? '🍌'}</span>
              {isCounted && (
                <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#2CB67D] text-white text-xs font-extrabold flex items-center justify-center border-2 border-white">
                  {order + 1}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="text-center text-sm font-bold text-[#1F2E3D]">
        {isId
          ? `Berapa jumlah ${level.countItemName?.id ?? 'bendanya'}?`
          : `How many ${level.countItemName?.en ?? 'items'}?`}
      </div>

      <div className="grid grid-cols-4 gap-3">
        {options.map((num) => (
          <motion.button
            key={num}
            type="button"
            animate={wrongNum === num ? { x: [-6, 6, -4, 4, 0] } : undefined}
            whileTap={{ scale: 0.92 }}
            onClick={() => pickAnswer(num)}
            className={`py-4 rounded-2xl text-2xl font-extrabold cursor-pointer ${
              wrongNum === num ? 'bg-[#FFE1DC] text-[#C81D25] border-2 border-[#E63946]' : 'btn-toy-sun'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {num}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

function MatchWorksheet({
  level,
  language,
  onWin,
}: {
  level: WorksheetLevelSpec;
  language: Language;
  onWin: () => void;
}): JSX.Element {
  const isShadow = level.kind === 'shadow-match';
  const pairs = level.pairs ?? [];
  const shuffledRight = useMemo(() => {
    const arr = [...pairs];
    if (arr.length >= 2) {
      const first = arr.shift()!;
      arr.push(first);
    }
    return arr;
  }, [level.id, pairs]);

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongRight, setWrongRight] = useState<string | null>(null);

  const handleLeft = (id: string) => {
    if (matchedIds.includes(id)) return;
    audioManager.unlock();
    audioManager.playSfx('tap');
    setSelectedLeft(id);
  };

  const handleRight = (id: string) => {
    if (matchedIds.includes(id)) return;
    audioManager.unlock();
    if (!selectedLeft) {
      audioManager.playSfx('gentle-nudge');
      return;
    }
    if (selectedLeft === id) {
      audioManager.playSfx('success');
      const next = [...matchedIds, id];
      setMatchedIds(next);
      setSelectedLeft(null);
      if (next.length >= pairs.length) {
        window.setTimeout(() => {
          audioManager.playSfx('celebrate');
          onWin();
        }, 450);
      }
    } else {
      audioManager.playSfx('gentle-nudge');
      setWrongRight(id);
      window.setTimeout(() => setWrongRight(null), 500);
    }
  };

  return (
    <div className="w-full max-w-lg rounded-[32px] bg-white/95 border-4 border-white shadow-2xl p-4 sm:p-6">
      <div className="grid grid-cols-2 gap-4 sm:gap-8">
        {/* Left Column */}
        <div className="space-y-3">
          {pairs.map((p) => {
            const matched = matchedIds.includes(p.id);
            const selected = selectedLeft === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleLeft(p.id)}
                className="w-full p-3 rounded-2xl border-3 flex items-center gap-2.5 cursor-pointer transition-transform active:scale-95"
                style={{
                  backgroundColor: matched ? '#DCF9EB' : selected ? '#FFF5CC' : '#F3FAFF',
                  borderColor: matched ? '#2CB67D' : selected ? '#FFCA3A' : '#CFE7F5',
                }}
              >
                <span className="text-3xl sm:text-4xl">{p.leftEmoji}</span>
                <span className="text-xs sm:text-sm font-bold text-[#1F2E3D] truncate">
                  {p.leftLabel[language]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Column */}
        <div className="space-y-3">
          {shuffledRight.map((p) => {
            const matched = matchedIds.includes(p.id);
            const wrong = wrongRight === p.id;
            return (
              <motion.button
                key={p.id}
                type="button"
                animate={wrong ? { x: [-5, 5, -3, 3, 0] } : undefined}
                onClick={() => handleRight(p.id)}
                className="w-full p-3 rounded-2xl border-3 flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95"
                style={{
                  backgroundColor: matched ? '#DCF9EB' : wrong ? '#FFE1DC' : '#F3FAFF',
                  borderColor: matched ? '#2CB67D' : wrong ? '#E63946' : '#CFE7F5',
                }}
              >
                <span
                  className="text-3xl sm:text-4xl"
                  style={isShadow && !matched ? { filter: 'brightness(0) opacity(0.82)' } : undefined}
                >
                  {p.rightEmoji}
                </span>
                {(!isShadow || matched) && (
                  <span className="text-xs sm:text-sm font-bold text-[#1F2E3D] truncate">
                    {isShadow ? p.leftLabel[language] : p.rightLabel[language]}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function MazeWorksheet({
  level,
  isId,
  onWin,
}: {
  level: WorksheetLevelSpec;
  isId: boolean;
  onWin: () => void;
}): JSX.Element {
  const grid = level.mazeGrid ?? ['S   G'];
  const rows = grid.length;
  const cols = Math.max(...grid.map((r) => r.length));

  const startPos = useMemo(() => {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === 'S') return { r, c };
      }
    }
    return { r: 0, c: 0 };
  }, [grid, rows]);

  const [pos, setPos] = useState(startPos);

  const move = (dr: number, dc: number) => {
    audioManager.unlock();
    const nr = pos.r + dr;
    const nc = pos.c + dc;
    if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) return;
    const ch = grid[nr]?.[nc] ?? '#';
    if (ch === '#') {
      audioManager.playSfx('gentle-nudge');
      return;
    }
    audioManager.playSfx('pop');
    setPos({ r: nr, c: nc });
    if (ch === 'G') {
      audioManager.playSfx('celebrate');
      window.setTimeout(onWin, 350);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="p-3 rounded-[28px] bg-[#6E5947] border-4 border-[#F5C84C] shadow-2xl">
        <div
          className="grid gap-1"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(44px, 54px))`,
            gridTemplateRows: `repeat(${rows}, minmax(44px, 54px))`,
          }}
        >
          {Array.from({ length: rows * cols }).map((_, idx) => {
            const r = Math.floor(idx / cols);
            const c = idx % cols;
            const ch = grid[r]?.[c] ?? '#';
            const isWall = ch === '#';
            const isGoal = ch === 'G';
            const isHere = pos.r === r && pos.c === c;
            const isAdj = Math.abs(pos.r - r) + Math.abs(pos.c - c) === 1;

            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => {
                  if (isAdj) move(r - pos.r, c - pos.c);
                }}
                className="w-full h-full rounded-xl flex items-center justify-center text-2xl sm:text-3xl cursor-pointer"
                style={{
                  backgroundColor: isWall ? '#4C7A4E' : isGoal ? '#FFF3B0' : '#F6E8C8',
                }}
              >
                {isWall ? '🌳' : isHere ? level.mazeHero ?? '🦧' : isGoal ? level.mazeGoal ?? '🍌' : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tactile D-Pad */}
      <div className="grid grid-cols-3 gap-2 w-44">
        <div />
        <button type="button" onClick={() => move(-1, 0)} className="btn-toy-cloud h-12 rounded-2xl flex items-center justify-center cursor-pointer" aria-label={isId ? 'Atas' : 'Up'}>
          <ChevronUp className="w-7 h-7" />
        </button>
        <div />
        <button type="button" onClick={() => move(0, -1)} className="btn-toy-cloud h-12 rounded-2xl flex items-center justify-center cursor-pointer" aria-label={isId ? 'Kiri' : 'Left'}>
          <ChevronLeft className="w-7 h-7" />
        </button>
        <button type="button" onClick={() => move(1, 0)} className="btn-toy-cloud h-12 rounded-2xl flex items-center justify-center cursor-pointer" aria-label={isId ? 'Bawah' : 'Down'}>
          <ChevronDown className="w-7 h-7" />
        </button>
        <button type="button" onClick={() => move(0, 1)} className="btn-toy-cloud h-12 rounded-2xl flex items-center justify-center cursor-pointer" aria-label={isId ? 'Kanan' : 'Right'}>
          <ChevronRight className="w-7 h-7" />
        </button>
      </div>
    </div>
  );
}

export function WorksheetPuzzleStage({
  level,
  language,
  onExit,
  onNext,
  onComplete,
}: {
  level: WorksheetLevelSpec;
  language: Language;
  onExit: () => void;
  onNext?: () => void;
  onComplete: (starsEarned: number) => void;
}): JSX.Element {
  const isId = language === 'id';
  const [showHint, setShowHint] = useState(false);
  const [won, setWon] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const handleWin = () => {
    setWon(true);
    onComplete(3);
  };

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col overflow-x-hidden overflow-y-auto select-none">
      <NusantaraBackdrop scene={level.scene} className="fixed inset-0 w-full h-full pointer-events-none" />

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

        <div className="min-w-0 flex-1 max-w-xs px-3.5 py-1.5 rounded-full bg-white/95 shadow-md border-2 border-white text-center">
          <div className="text-xs sm:text-sm font-bold text-[#1F2E3D] truncate" style={{ fontFamily: 'var(--font-display)' }}>
            📝 {level.title[language]}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('tap');
              setShowHint((h) => !h);
              void audioManager.speak({ text: level.hint[language], lang: language });
            }}
            className="btn-toy-sun w-11 h-11 rounded-2xl flex items-center justify-center cursor-pointer"
            aria-label={isId ? 'Petunjuk' : 'Hint'}
          >
            <Lightbulb className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('tap');
              setWon(false);
              setResetKey((k) => k + 1);
            }}
            className="btn-toy-cloud w-11 h-11 rounded-2xl flex items-center justify-center cursor-pointer"
            aria-label={isId ? 'Ulangi' : 'Restart'}
          >
            <RotateCcw className="w-5 h-5 text-[#18A4BC]" />
          </button>
        </div>
      </header>

      <div className="relative z-10 w-full max-w-lg mx-auto px-4 mt-3 text-center space-y-2">
        <div className="px-4 py-2 rounded-2xl bg-white/92 shadow font-bold text-xs sm:text-sm text-[#1F2E3D]">
          {level.prompt[language]}
        </div>
        {showHint && (
          <div className="px-4 py-2 rounded-2xl bg-[#FFF7CC] border-2 border-white shadow text-xs font-bold text-[#2B2108]">
            💡 {level.hint[language]}
          </div>
        )}
      </div>

      <main className="relative z-10 flex-1 flex items-center justify-center p-4">
        {level.kind === 'count' && (
          <CountWorksheet key={resetKey} level={level} isId={isId} onWin={handleWin} />
        )}
        {(level.kind === 'food-match' || level.kind === 'shadow-match') && (
          <MatchWorksheet key={resetKey} level={level} language={language} onWin={handleWin} />
        )}
        {level.kind === 'maze' && (
          <MazeWorksheet key={resetKey} level={level} isId={isId} onWin={handleWin} />
        )}
      </main>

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
                {isId ? 'Lembar Kerja Selesai!' : 'Worksheet Complete!'}
              </h2>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setWon(false);
                    setResetKey((k) => k + 1);
                  }}
                  className="btn-toy-sun flex-1 py-3.5 rounded-2xl text-base font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>{isId ? 'Ulangi' : 'Replay'}</span>
                </button>
                <button
                  type="button"
                  onClick={onNext ?? onExit}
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
