import { useCallback, useEffect, useRef, useState, type JSX } from 'react';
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
  Undo2,
} from 'lucide-react';
import { audioManager } from '../../audio/audioManager';
import { NusantaraBackdrop } from '../../components/NusantaraBackdrop';
import type { Language } from '../../types/game';
import type { SokobanLevelSpec } from './sokobanLevels';

interface Pos {
  r: number;
  c: number;
}

interface ParsedBoard {
  rows: number;
  cols: number;
  walls: Set<string>;
  targets: Pos[];
  player: Pos;
  boxes: Pos[];
}

function parseSokoban(grid: string[]): ParsedBoard {
  const rows = grid.length;
  const cols = Math.max(...grid.map((r) => r.length));
  const walls = new Set<string>();
  const targets: Pos[] = [];
  const boxes: Pos[] = [];
  let player: Pos = { r: 1, c: 1 };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const ch = grid[r][c];
      if (ch === '#') walls.add(`${r},${c}`);
      else if (ch === '.') targets.push({ r, c });
      else if (ch === '@') player = { r, c };
      else if (ch === '$') boxes.push({ r, c });
      else if (ch === '*') {
        targets.push({ r, c });
        boxes.push({ r, c });
      }
    }
  }
  return { rows, cols, walls, targets, player, boxes };
}

export function SokobanCandiPuzzle({
  level,
  language,
  onExit,
  onNext,
  onComplete,
}: {
  level: SokobanLevelSpec;
  language: Language;
  onExit: () => void;
  onNext?: () => void;
  onComplete: (starsEarned: number) => void;
}): JSX.Element {
  const isId = language === 'id';
  const parsed = parseSokoban(level.grid);

  const [player, setPlayer] = useState<Pos>(parsed.player);
  const [boxes, setBoxes] = useState<Pos[]>(parsed.boxes);
  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const [history, setHistory] = useState<{ player: Pos; boxes: Pos[] }[]>([]);
  const [won, setWon] = useState(false);
  const [hintStage, setHintStage] = useState<0 | 1 | 2>(0);
  const [stuckNudge, setStuckNudge] = useState(false);

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const fresh = parseSokoban(level.grid);
    setPlayer(fresh.player);
    setBoxes(fresh.boxes);
    setHistory([]);
    setWon(false);
    setHintStage(0);
    setStuckNudge(false);
  }, [level.id, level.grid]);

  useEffect(() => {
    if (won || hintStage > 0) {
      setStuckNudge(false);
      return;
    }
    const timer = window.setTimeout(() => setStuckNudge(true), 18000);
    return () => window.clearTimeout(timer);
  }, [won, hintStage, history.length, level.id]);

  const move = useCallback(
    (dr: number, dc: number) => {
      if (won) return;
      audioManager.unlock();
      if (dc < 0) setFacing('left');
      if (dc > 0) setFacing('right');

      const nr = player.r + dr;
      const nc = player.c + dc;
      if (parsed.walls.has(`${nr},${nc}`)) {
        audioManager.playSfx('gentle-nudge');
        return;
      }

      const boxIdx = boxes.findIndex((b) => b.r === nr && b.c === nc);
      let nextBoxes = boxes;

      if (boxIdx !== -1) {
        const bnr = nr + dr;
        const bnc = nc + dc;
        if (
          parsed.walls.has(`${bnr},${bnc}`) ||
          boxes.some((b) => b.r === bnr && b.c === bnc)
        ) {
          audioManager.playSfx('gentle-nudge');
          return;
        }
        nextBoxes = boxes.map((b, i) => (i === boxIdx ? { r: bnr, c: bnc } : b));
        audioManager.playSfx('pop');
      } else {
        audioManager.playSfx('tap');
      }

      setHistory((prev) => [...prev, { player, boxes }]);
      setPlayer({ r: nr, c: nc });
      setBoxes(nextBoxes);

      // Check win: every target has a chest!
      const allSolved = parsed.targets.every((t) =>
        nextBoxes.some((b) => b.r === t.r && b.c === t.c)
      );
      if (allSolved) {
        setWon(true);
        audioManager.playSfx('celebrate');
        window.setTimeout(() => onComplete(3), 700);
      }
    },
    [won, player, boxes, parsed.walls, parsed.targets, onComplete]
  );

  // Keyboard arrow / WASD support
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w') {
        e.preventDefault();
        move(-1, 0);
      } else if (e.key === 'ArrowDown' || e.key === 's') {
        e.preventDefault();
        move(1, 0);
      } else if (e.key === 'ArrowLeft' || e.key === 'a') {
        e.preventDefault();
        move(0, -1);
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        e.preventDefault();
        move(0, 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move]);

  const handleUndo = () => {
    if (history.length === 0 || won) return;
    audioManager.playSfx('tap');
    const prev = history[history.length - 1];
    setPlayer(prev.player);
    setBoxes(prev.boxes);
    setHistory((h) => h.slice(0, -1));
  };

  const resetBoard = () => {
    audioManager.playSfx('tap');
    const fresh = parseSokoban(level.grid);
    setPlayer(fresh.player);
    setBoxes(fresh.boxes);
    setHistory([]);
    setWon(false);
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
            📦 {level.title[language]}
          </div>
          <div className="text-[11px] font-bold text-[#8C5320]">
            {isId ? `Langkah: ${history.length}` : `Steps: ${history.length}`}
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
              if (next === 2) void audioManager.speak({ text: level.solution[language], lang: language });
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
            onClick={resetBoard}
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
              {hintStage === 1 ? `💡 ${level.hint[language]}` : `🔑 ${level.solution[language]}`}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Temple Courtyard Grid + Tactile D-Pad */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-3 gap-4">
        <div
          data-testid="sokoban-board"
          onPointerDown={(e) => {
            swipeStartRef.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={(e) => {
            if (!swipeStartRef.current) return;
            const dx = e.clientX - swipeStartRef.current.x;
            const dy = e.clientY - swipeStartRef.current.y;
            swipeStartRef.current = null;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
            if (Math.abs(dx) > Math.abs(dy)) move(0, dx > 0 ? 1 : -1);
            else move(dy > 0 ? 1 : -1, 0);
          }}
          className="p-3 rounded-[30px] bg-[#6E5947] border-4 border-[#F5C84C] shadow-2xl touch-none"
        >
          <div
            className="grid gap-1"
            style={{
              gridTemplateColumns: `repeat(${parsed.cols}, minmax(40px, 52px))`,
              gridTemplateRows: `repeat(${parsed.rows}, minmax(40px, 52px))`,
            }}
          >
            {Array.from({ length: parsed.rows * parsed.cols }).map((_, idx) => {
              const r = Math.floor(idx / parsed.cols);
              const c = idx % parsed.cols;
              const isWall = parsed.walls.has(`${r},${c}`);
              const isTarget = parsed.targets.some((t) => t.r === r && t.c === c);
              const isPlayer = player.r === r && player.c === c;
              const isBox = boxes.some((b) => b.r === r && b.c === c);
              const isAdj = Math.abs(player.r - r) + Math.abs(player.c - c) === 1;

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => {
                    if (isAdj) move(r - player.r, c - player.c);
                  }}
                  className="relative w-full h-full rounded-xl flex items-center justify-center transition-colors cursor-pointer"
                  style={{
                    background: isWall
                      ? 'linear-gradient(145deg, #8F8275 0%, #5F544B 100%)'
                      : isTarget
                        ? 'radial-gradient(circle, #FFF3B0 0%, #F5CE58 100%)'
                        : '#EEDDC2',
                    boxShadow: isWall
                      ? 'inset 0 2px 0 rgba(255,255,255,0.28), 0 2px 4px rgba(0,0,0,0.3)'
                      : 'inset 0 2px 4px rgba(120,86,48,0.18)',
                  }}
                >
                  {isWall && <span className="text-lg opacity-50">🧱</span>}
                  {!isWall && isTarget && !isBox && !isPlayer && (
                    <span className="text-2xl animate-pulse">🪷</span>
                  )}
                  {isBox && (
                    <motion.div
                      layout
                      className={`w-[86%] h-[86%] rounded-xl border-2 flex items-center justify-center text-2xl shadow-md ${
                        isTarget
                          ? 'bg-gradient-to-br from-[#38C97E] to-[#1D8F56] border-[#FFE066] ring-2 ring-[#FFE066]'
                          : 'bg-gradient-to-br from-[#D9822B] to-[#9E5213] border-[#F5C84C]'
                      }`}
                    >
                      {isTarget ? '✨' : '📦'}
                    </motion.div>
                  )}
                  {isPlayer && (
                    <motion.div
                      layout
                      className="text-3xl drop-shadow"
                      style={{ transform: facing === 'left' ? 'scaleX(-1)' : 'scaleX(1)' }}
                    >
                      🦌
                    </motion.div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Crisp Tactile Toy D-Pad for Mobile & Kids */}
        <div className="grid grid-cols-3 gap-2 w-44">
          <div />
          <button
            type="button"
            onClick={() => move(-1, 0)}
            className="btn-toy-cloud h-12 rounded-2xl flex items-center justify-center cursor-pointer"
            aria-label={isId ? 'Atas' : 'Up'}
          >
            <ChevronUp className="w-7 h-7 text-[#1F2E3D]" />
          </button>
          <div />
          <button
            type="button"
            onClick={() => move(0, -1)}
            className="btn-toy-cloud h-12 rounded-2xl flex items-center justify-center cursor-pointer"
            aria-label={isId ? 'Kiri' : 'Left'}
          >
            <ChevronLeft className="w-7 h-7 text-[#1F2E3D]" />
          </button>
          <button
            type="button"
            onClick={() => move(1, 0)}
            className="btn-toy-cloud h-12 rounded-2xl flex items-center justify-center cursor-pointer"
            aria-label={isId ? 'Bawah' : 'Down'}
          >
            <ChevronDown className="w-7 h-7 text-[#1F2E3D]" />
          </button>
          <button
            type="button"
            onClick={() => move(0, 1)}
            className="btn-toy-cloud h-12 rounded-2xl flex items-center justify-center cursor-pointer"
            aria-label={isId ? 'Kanan' : 'Right'}
          >
            <ChevronRight className="w-7 h-7 text-[#1F2E3D]" />
          </button>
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
                {isId ? 'Semua Peti Terkunci!' : 'All Chests Placed!'}
              </h2>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={resetBoard}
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
