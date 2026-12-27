import { useEffect, useMemo, useRef, useState, type JSX } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Lightbulb, RotateCcw, Sparkles, Star } from 'lucide-react';
import { audioManager } from '../../audio/audioManager';
import { NusantaraBackdrop } from '../../components/NusantaraBackdrop';
import type { Language } from '../../types/game';
import {
  solveSlideBoatBoard,
  type BoatBlockSpec,
  type SlideBoatLevelSpec,
} from './slideBoatLevels';

interface BlockState extends BoatBlockSpec {}

/**
 * Detailed Top-Down 2D Illustrated Nusantara Vessel SVG!
 * Draws real pointed wooden boats, billowing Pinisi sails, lashed bamboo rafts,
 * and wooden spice cargo barges instead of generic pill rectangles.
 */
function TopDownVesselArt({
  block,
}: {
  block: BlockState;
}): JSX.Element {
  const isV = block.orientation === 'v';
  // Draw natively in horizontal coordinate space (length * 100 × 100),
  // then rotate 90° cleanly for vertical boats so proportions stay sharp!
  const L = block.length * 100;
  const H = 100;
  const vbW = isV ? H : L;
  const vbH = isV ? L : H;

  const innerContent = (() => {
    if (block.kind === 'pinisi') {
      // Iconic Red & Gold Perahu Pinisi pointing RIGHT toward SEA!
      return (
        <g>
          {/* Soft turquoise water wake / foam shadow */}
          <path
            d={`M14 50 Q28 16 ${L - 44} 16 Q${L - 8} 32 ${L - 4} 50 Q${L - 8} 68 ${L - 44} 84 Q28 84 14 50 Z`}
            fill="rgba(255, 255, 255, 0.34)"
          />
          {/* Bowsprit spar pointing toward SEA */}
          <line x1={L - 22} y1="50" x2={L - 2} y2="50" stroke="#FFE066" strokeWidth="5" strokeLinecap="round" />
          {/* Wooden Pointed Hull */}
          <path
            d={`M18 50 Q30 19 ${L - 52} 19 Q${L - 18} 31 ${L - 10} 50 Q${L - 18} 69 ${L - 52} 81 Q30 81 18 50 Z`}
            fill="#C81D25"
            stroke="#FFE066"
            strokeWidth="4.5"
          />
          {/* Carved Teak Deck Interior */}
          <path
            d={`M28 50 Q38 28 ${L - 56} 28 Q${L - 28} 36 ${L - 22} 50 Q${L - 28} 64 ${L - 56} 72 Q38 72 28 50 Z`}
            fill="#8F4A22"
          />
          {/* Deck wooden planks */}
          <g stroke="#663213" strokeWidth="2" opacity="0.65">
            <line x1="56" y1="30" x2="56" y2="70" />
            <line x1="88" y1="28" x2="88" y2="72" />
            <line x1="120" y1="29" x2="120" y2="71" />
            <line x1="148" y1="33" x2="148" y2="67" />
          </g>
          {/* Billowing Cream Pinisi Sails (seen from top-down!) */}
          <path
            d="M52 20 Q82 50 52 80 Q68 50 52 20 Z"
            fill="#FFFDF5"
            stroke="#D6B578"
            strokeWidth="2.5"
          />
          <path
            d="M104 16 Q142 50 104 84 Q124 50 104 16 Z"
            fill="#FFF9E6"
            stroke="#D6B578"
            strokeWidth="2.5"
          />
          {/* Wooden Masts + Gold Finials */}
          <circle cx="58" cy="50" r="6" fill="#FFE066" stroke="#7A4415" strokeWidth="2.5" />
          <circle cx="114" cy="50" r="7" fill="#FFE066" stroke="#7A4415" strokeWidth="2.5" />
          {/* Tiny Merah-Putih Indonesian Pennant */}
          <rect x="26" y="42" width="18" height="7" rx="1.5" fill="#E63946" />
          <rect x="26" y="49" width="18" height="7" rx="1.5" fill="#FFFFFF" />
        </g>
      );
    }

    if (block.kind === 'rakit') {
      // Real Lashed Nusantara Bamboo Raft (Rakit Bambu) with Rattan Ties & Spice Basket!
      const poles = [22, 36, 50, 64, 78];
      return (
        <g>
          {/* Water ripple under raft */}
          <rect x="6" y="13" width={L - 12} height="74" rx="14" fill="rgba(255,255,255,0.24)" />
          {/* 5 Individual Bamboo Stalks with node rings */}
          {poles.map((py, idx) => (
            <g key={py}>
              <rect
                x="10"
                y={py - 6.5}
                width={L - 20}
                height="13"
                rx="6.5"
                fill={idx % 2 === 0 ? '#D4A843' : '#BE8D2E'}
                stroke="#6E4712"
                strokeWidth="2.2"
              />
              {/* Bamboo gloss highlight */}
              <line
                x1="18"
                y1={py - 2.5}
                x2={L - 18}
                y2={py - 2.5}
                stroke="#F7E39C"
                strokeWidth="2"
                opacity="0.7"
              />
              {/* Bamboo segments/nodes */}
              {Array.from({ length: block.length + 1 }).map((_, k) => {
                const nx = 44 + k * 64;
                if (nx > L - 24) return null;
                return (
                  <line
                    key={k}
                    x1={nx}
                    y1={py - 6}
                    x2={nx}
                    y2={py + 6}
                    stroke="#6E4712"
                    strokeWidth="2.4"
                  />
                );
              })}
            </g>
          ))}
          {/* Cross-beams lashed with dark rattan rope */}
          {[36, L - 36].map((bx) => (
            <g key={bx}>
              <rect
                x={bx - 5}
                y="14"
                width="10"
                height="72"
                rx="4"
                fill="#7D491D"
                stroke="#45240A"
                strokeWidth="2"
              />
              <line x1={bx - 7} y1="22" x2={bx + 7} y2="28" stroke="#F4D37E" strokeWidth="2.5" />
              <line x1={bx - 7} y1="72" x2={bx + 7} y2="78" stroke="#F4D37E" strokeWidth="2.5" />
            </g>
          ))}
          {/* Woven Rattan Cargo Basket on center of raft */}
          <circle cx={L / 2} cy="50" r="17" fill="#A65E2E" stroke="#FFE066" strokeWidth="3" />
          <circle cx={L / 2} cy="50" r="10" fill="#52B75B" />
          <circle cx={L / 2 - 4} cy="47" r="4" fill="#FFCA3A" />
          <circle cx={L / 2 + 4} cy="53" r="4" fill="#FF8C42" />
        </g>
      );
    }

    if (block.kind === 'peti') {
      // Wooden Nusantara Cargo Barge carrying carved spice crates & rope lashings!
      const crateCount = block.length;
      return (
        <g>
          {/* Water foam aura */}
          <path
            d={`M8 50 Q16 14 42 14 L${L - 42} 14 Q${L - 16} 14 ${L - 8} 50 Q${L - 16} 86 ${L - 42} 86 L42 86 Q16 86 8 50 Z`}
            fill="rgba(255,255,255,0.26)"
          />
          {/* Barge Hull */}
          <path
            d={`M12 50 Q20 18 44 18 L${L - 44} 18 Q${L - 20} 18 ${L - 12} 50 Q${L - 20} 82 ${L - 44} 82 L44 82 Q20 82 12 50 Z`}
            fill="#6E3E1E"
            stroke="#F2C864"
            strokeWidth="3.5"
          />
          {/* Inner Cargo Hold */}
          <rect
            x="30"
            y="25"
            width={L - 60}
            height="50"
            rx="8"
            fill="#4B2811"
          />
          {/* Stacked Carved Wooden Spice Crates */}
          {Array.from({ length: crateCount }).map((_, idx) => {
            const cw = (L - 76) / crateCount - 6;
            const cx = 38 + idx * ((L - 76) / crateCount) + 3;
            return (
              <g key={idx}>
                <rect
                  x={cx}
                  y="30"
                  width={cw}
                  height="40"
                  rx="6"
                  fill={block.color}
                  stroke="#FFF3CC"
                  strokeWidth="2.5"
                />
                {/* Cross wooden crate braces */}
                <line x1={cx + 5} y1="35" x2={cx + cw - 5} y2="65" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" />
                <line x1={cx + cw - 5} y1="35" x2={cx + 5} y2="65" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" />
              </g>
            );
          })}
        </g>
      );
    }

    // Default: 'klotok' — Traditional Pointed Wooden River Boat with Batik Canopy Roof!
    return (
      <g>
        {/* Water wake halo */}
        <path
          d={`M6 50 Q24 14 54 16 L${L - 54} 16 Q${L - 24} 14 ${L - 6} 50 Q${L - 24} 86 ${L - 54} 84 L54 84 Q24 86 6 50 Z`}
          fill="rgba(255,255,255,0.28)"
        />
        {/* Tapered Double-Ended Wooden Hull */}
        <path
          d={`M10 50 Q26 18 54 20 L${L - 54} 20 Q${L - 26} 18 ${L - 10} 50 Q${L - 26} 82 ${L - 54} 80 L54 80 Q26 82 10 50 Z`}
          fill="#8C4E23"
          stroke="#FFF5DC"
          strokeWidth="3.5"
        />
        {/* Wooden Deck Seats */}
        <rect x="34" y="28" width="12" height="44" rx="4" fill="#C48647" />
        <rect x={L - 46} y="28" width="12" height="44" rx="4" fill="#C48647" />
        {/* Colorful Patterned Nusantara Awning / Roof Canopy */}
        <rect
          x="52"
          y="24"
          width={L - 104}
          height="52"
          rx="10"
          fill={block.color}
          stroke="#FFE8A3"
          strokeWidth="3"
        />
        {/* Canopy roof ribs & Batik diamond motif */}
        <line x1="56" y1="50" x2={L - 56} y2="50" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" />
        <polygon
          points={`${L / 2},33 ${L / 2 + 12},50 ${L / 2},67 ${L / 2 - 12},50`}
          fill="#FFE066"
          opacity="0.85"
        />
      </g>
    );
  })();

  return (
    <svg
      viewBox={`0 0 ${vbW} ${vbH}`}
      className="w-full h-full drop-shadow-[0_4px_6px_rgba(7,46,64,0.38)] pointer-events-none"
      preserveAspectRatio="none"
    >
      {isV ? (
        <g transform={`translate(${H}, 0) rotate(90)`}>{innerContent}</g>
      ) : (
        innerContent
      )}
    </svg>
  );
}

export function SlideBoatPuzzle({
  level,
  language,
  onExit,
  onNext,
  onComplete,
}: {
  level: SlideBoatLevelSpec;
  language: Language;
  onExit: () => void;
  onNext?: () => void;
  onComplete: (starsEarned: number) => void;
}): JSX.Element {
  const isId = language === 'id';
  const [blocks, setBlocks] = useState<BlockState[]>(() => level.blocks.map((b) => ({ ...b })));
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);
  const [hintStage, setHintStage] = useState<0 | 1 | 2>(0);
  const [stuckNudge, setStuckNudge] = useState(false);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origRow: number;
    origCol: number;
    minDelta: number;
    maxDelta: number;
  } | null>(null);
  const [dragOffsetPx, setDragOffsetPx] = useState<{ id: string; x: number; y: number } | null>(null);

  useEffect(() => {
    setBlocks(level.blocks.map((b) => ({ ...b })));
    setMoves(0);
    setWon(false);
    setHintStage(0);
    setStuckNudge(false);
  }, [level.id]);

  useEffect(() => {
    if (won || hintStage > 0) {
      setStuckNudge(false);
      return;
    }
    const timer = window.setTimeout(() => setStuckNudge(true), 16000);
    return () => window.clearTimeout(timer);
  }, [won, hintStage, level.id, moves]);

  const optimalHint = useMemo(() => {
    if (hintStage === 0 || won) return null;
    return solveSlideBoatBoard(blocks, level.gridSize).nextMove;
  }, [blocks, level.gridSize, hintStage, won]);

  const getSlideBounds = (target: BlockState, currentBlocks: BlockState[]) => {
    const occ = Array.from({ length: level.gridSize }, () => Array<boolean>(level.gridSize).fill(false));
    for (const b of currentBlocks) {
      if (b.id === target.id) continue;
      for (let k = 0; k < b.length; k++) {
        const r = b.orientation === 'v' ? b.row + k : b.row;
        const c = b.orientation === 'h' ? b.col + k : b.col;
        if (r >= 0 && r < level.gridSize && c >= 0 && c < level.gridSize) occ[r][c] = true;
      }
    }
    let minDelta = 0;
    let maxDelta = 0;
    if (target.orientation === 'h') {
      while (target.col + minDelta - 1 >= 0 && !occ[target.row][target.col + minDelta - 1]) {
        minDelta -= 1;
      }
      while (
        target.col + target.length + maxDelta < level.gridSize &&
        !occ[target.row][target.col + target.length + maxDelta]
      ) {
        maxDelta += 1;
      }
    } else {
      while (target.row + minDelta - 1 >= 0 && !occ[target.row + minDelta - 1][target.col]) {
        minDelta -= 1;
      }
      while (
        target.row + target.length + maxDelta < level.gridSize &&
        !occ[target.row + target.length + maxDelta][target.col]
      ) {
        maxDelta += 1;
      }
    }
    return { minDelta, maxDelta };
  };

  const commitMove = (id: string, deltaCells: number) => {
    if (deltaCells === 0 || won) return;
    audioManager.playSfx('sail');
    setMoves((m) => m + 1);
    setBlocks((prev) => {
      const next = prev.map((b) =>
        b.id === id
          ? {
              ...b,
              row: b.orientation === 'v' ? b.row + deltaCells : b.row,
              col: b.orientation === 'h' ? b.col + deltaCells : b.col,
            }
          : b
      );
      const pinisi = next.find((b) => b.id === 'pinisi');
      if (pinisi && pinisi.col + pinisi.length >= level.gridSize) {
        setWon(true);
        audioManager.playSfx('celebrate');
        window.setTimeout(() => onComplete(moves < 10 ? 3 : moves < 16 ? 2 : 1), 650);
      }
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent, block: BlockState) => {
    if (won) return;
    audioManager.unlock();
    const { minDelta, maxDelta } = getSlideBounds(block, blocks);
    dragRef.current = {
      id: block.id,
      startX: e.clientX,
      startY: e.clientY,
      origRow: block.row,
      origCol: block.col,
      minDelta,
      maxDelta,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent, block: BlockState) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== block.id || !boardRef.current) return;
    const cellSize = boardRef.current.clientWidth / level.gridSize;
    if (block.orientation === 'h') {
      const raw = e.clientX - drag.startX;
      const clamped = Math.max(drag.minDelta * cellSize, Math.min(drag.maxDelta * cellSize, raw));
      setDragOffsetPx({ id: block.id, x: clamped, y: 0 });
    } else {
      const raw = e.clientY - drag.startY;
      const clamped = Math.max(drag.minDelta * cellSize, Math.min(drag.maxDelta * cellSize, raw));
      setDragOffsetPx({ id: block.id, x: 0, y: clamped });
    }
  };

  const handlePointerUp = (e: React.PointerEvent, block: BlockState) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== block.id || !boardRef.current) return;
    const cellSize = boardRef.current.clientWidth / level.gridSize;
    const deltaPx = block.orientation === 'h' ? e.clientX - drag.startX : e.clientY - drag.startY;
    let deltaCells = Math.round(deltaPx / cellSize);

    // Friendly tap-to-nudge if user simply tapped without dragging!
    if (Math.abs(deltaPx) < 10) {
      if (drag.maxDelta > 0) deltaCells = 1;
      else if (drag.minDelta < 0) deltaCells = -1;
    } else {
      deltaCells = Math.max(drag.minDelta, Math.min(drag.maxDelta, deltaCells));
    }

    dragRef.current = null;
    setDragOffsetPx(null);
    commitMove(block.id, deltaCells);
  };

  const cellPct = 100 / level.gridSize;

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col overflow-hidden select-none">
      <NusantaraBackdrop scene={level.scene} />

      {/* Top HUD — shrink-0 on all square buttons so they NEVER squish on portrait phones! */}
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

        <div className="min-w-0 flex-1 max-w-[230px] sm:max-w-xs px-3.5 py-1.5 rounded-full bg-white/95 shadow-md border-2 border-white text-center">
          <div
            className="text-xs sm:text-sm font-bold text-[#1F2E3D] truncate"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            ⛵ {level.title[language]}
          </div>
          <div className="text-[11px] font-bold text-[#0E7994]">
            {isId ? `Langkah: ${moves}` : `Moves: ${moves}`}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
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
            className="btn-toy-sun w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer relative shrink-0"
            aria-label={isId ? 'Petunjuk' : 'Hint'}
          >
            <Lightbulb className="w-6 h-6" />
            {stuckNudge && hintStage === 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#FF6E42] border-2 border-white" />
            )}
          </motion.button>
          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('tap');
              setBlocks(level.blocks.map((b) => ({ ...b })));
              setMoves(0);
              setWon(false);
            }}
            className="btn-toy-cloud w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer shrink-0"
            aria-label={isId ? 'Ulangi' : 'Restart'}
          >
            <RotateCcw className="w-5 h-5 text-[#18A4BC]" />
          </button>
        </div>
      </header>

      {/* Hint Banner */}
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

      {/* Main Wooden Pier Nusantara Harbor Board */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-4">
        <div
          className="relative p-3.5 sm:p-4 rounded-[34px] shadow-2xl border-4 border-[#5C3114]"
          style={{
            background:
              'repeating-linear-gradient(90deg, #9C5B2B 0px, #9C5B2B 18px, #854A20 18px, #854A20 20px)',
          }}
        >
          {/* Corner Wooden Mooring Bollards */}
          <span className="pointer-events-none absolute top-1.5 left-1.5 w-3.5 h-3.5 rounded-full bg-[#F5C84C] border-2 border-[#5C3114]" />
          <span className="pointer-events-none absolute top-1.5 right-1.5 w-3.5 h-3.5 rounded-full bg-[#F5C84C] border-2 border-[#5C3114]" />
          <span className="pointer-events-none absolute bottom-1.5 left-1.5 w-3.5 h-3.5 rounded-full bg-[#F5C84C] border-2 border-[#5C3114]" />
          <span className="pointer-events-none absolute bottom-1.5 right-1.5 w-3.5 h-3.5 rounded-full bg-[#F5C84C] border-2 border-[#5C3114]" />

          {/* Open Water Channel Cutout through Right Wooden Pier Wall for Exit! */}
          <div
            className="pointer-events-none absolute right-0 z-10 w-5 flex items-center justify-end"
            style={{
              top: `calc(14px + ${level.exitRow * cellPct}% - ${(level.exitRow * 28) / level.gridSize}px)`,
              height: `calc(${cellPct}% - ${28 / level.gridSize}px)`,
              background: 'linear-gradient(90deg, #1697BB 0%, #2EC4DF 100%)',
              borderTop: '3px solid #F5C84C',
              borderBottom: '3px solid #F5C84C',
            }}
          />
          <div
            className="pointer-events-none absolute -right-5 z-20 flex items-center justify-center px-2 py-1 rounded-r-2xl bg-[#FFE066] border-3 border-white shadow-lg text-[11px] font-extrabold text-[#2B2108]"
            style={{
              top: `calc(14px + ${(level.exitRow + 0.5) * cellPct}% - 15px - ${(level.exitRow * 28) / level.gridSize}px)`,
            }}
          >
            {isId ? 'LAUT ➔' : 'SEA ➔'}
          </div>

          <div
            ref={boardRef}
            data-testid="slide-boat-board"
            className="relative w-[304px] h-[304px] sm:w-[372px] sm:h-[372px] rounded-2xl overflow-hidden touch-none"
            style={{
              background:
                'radial-gradient(circle at 28% 24%, #35CDE6 0%, #1599BD 58%, #0E6E90 100%)',
              boxShadow: 'inset 0 6px 18px rgba(4, 38, 56, 0.4)',
            }}
          >
            {/* Subtle water grid channels */}
            <div
              className="absolute inset-0 grid pointer-events-none"
              style={{
                gridTemplateColumns: `repeat(${level.gridSize}, 1fr)`,
                gridTemplateRows: `repeat(${level.gridSize}, 1fr)`,
              }}
            >
              {Array.from({ length: level.gridSize * level.gridSize }).map((_, idx) => (
                <div key={idx} className="border border-white/12" />
              ))}
            </div>

            {/* Exit channel buoys shimmer */}
            <div
              className="absolute inset-x-0 pointer-events-none bg-[#FFE066]/12 border-y border-dashed border-[#FFE066]/50"
              style={{
                top: `${level.exitRow * cellPct}%`,
                height: `${cellPct}%`,
              }}
            />

            {/* Real Top-Down Illustrated Boats, Rafts & Cargo Barges! */}
            {blocks.map((block) => {
              const isPinisi = block.id === 'pinisi';
              const isDragging = dragOffsetPx?.id === block.id;
              const isHintBlock = optimalHint?.blockId === block.id;
              const widthPct = block.orientation === 'h' ? block.length * cellPct : cellPct;
              const heightPct = block.orientation === 'v' ? block.length * cellPct : cellPct;

              const hintArrow =
                isHintBlock && optimalHint
                  ? block.orientation === 'h'
                    ? optimalHint.delta > 0
                      ? '➔'
                      : '⬅'
                    : optimalHint.delta > 0
                      ? '⬇'
                      : '⬆'
                  : null;

              return (
                <div
                  key={block.id}
                  role="button"
                  tabIndex={0}
                  aria-label={isPinisi ? 'Perahu Pinisi' : `Perahu ${block.label}`}
                  onPointerDown={(e) => handlePointerDown(e, block)}
                  onPointerMove={(e) => handlePointerMove(e, block)}
                  onPointerUp={(e) => handlePointerUp(e, block)}
                  className="absolute p-0.5 cursor-grab active:cursor-grabbing select-none"
                  style={{
                    left: `${block.col * cellPct}%`,
                    top: `${block.row * cellPct}%`,
                    width: `${widthPct}%`,
                    height: `${heightPct}%`,
                    transform: isDragging
                      ? `translate(${dragOffsetPx.x}px, ${dragOffsetPx.y}px)`
                      : 'translate(0px, 0px)',
                    transition: isDragging ? 'none' : 'left 170ms ease, top 170ms ease',
                    zIndex: isDragging ? 30 : isPinisi ? 15 : 10,
                  }}
                >
                  <div
                    className={`relative w-full h-full flex items-center justify-center ${
                      isHintBlock ? 'drop-shadow-[0_0_10px_#FFE066]' : ''
                    }`}
                  >
                    <TopDownVesselArt block={block} />

                    {/* Live BFS Optimal Hint Arrow Badge */}
                    {hintArrow && (
                      <motion.span
                        animate={{ scale: [1, 1.25, 1] }}
                        transition={{ duration: 0.75, repeat: Infinity }}
                        className="absolute inset-0 flex items-center justify-center pointer-events-none"
                      >
                        <span className="w-10 h-10 rounded-full bg-[#FFE066] text-[#2B2108] border-3 border-white shadow-xl flex items-center justify-center text-xl font-extrabold">
                          {hintArrow}
                        </span>
                      </motion.span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-4 px-4 py-1.5 rounded-full bg-white/92 text-xs sm:text-sm font-bold text-[#1F2E3D] shadow-md text-center">
          ⛵ {isId ? 'Geser perahu & rakit supaya Perahu Pinisi merah bisa berlayar ke LAUT!' : 'Slide boats & rafts so the red Pinisi can sail out to SEA!'}
        </div>
      </main>

      {/* Win Modal */}
      <AnimatePresence>
        {won && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-40 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(14, 62, 82, 0.56)', backdropFilter: 'blur(6px)' }}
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
                {isId ? 'Perahu Pinisi Berlayar!' : 'Pinisi Set Sail!'}
              </h2>
              <p className="text-sm font-semibold text-[#4F657A]">
                {isId ? `Selesai dalam ${moves} langkah cerdas!` : `Solved in ${moves} clever moves!`}
              </p>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setBlocks(level.blocks.map((b) => ({ ...b })));
                    setMoves(0);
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
