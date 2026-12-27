import { useEffect, useMemo, useRef, useState, type JSX } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Lightbulb, RotateCcw, Sparkles, Star } from 'lucide-react';
import { audioManager } from '../../audio/audioManager';
import { NusantaraBackdrop } from '../../components/NusantaraBackdrop';
import type { Language } from '../../types/game';
import type { UntangleLevelSpec } from './untangleLevels';

interface LiveNode {
  id: number;
  x: number;
  y: number;
  solvedX: number;
  solvedY: number;
  emoji: string;
  color: string;
}

function segmentsCross(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  dx: number,
  dy: number
): boolean {
  const ccw = (p1x: number, p1y: number, p2x: number, p2y: number, p3x: number, p3y: number) =>
    (p3y - p1y) * (p2x - p1x) > (p2y - p1y) * (p3x - p1x);
  return (
    ccw(ax, ay, cx, cy, dx, dy) !== ccw(bx, by, cx, cy, dx, dy) &&
    ccw(ax, ay, bx, by, cx, cy) !== ccw(ax, ay, bx, by, dx, dy)
  );
}

export function UntangleRopePuzzle({
  level,
  language,
  onExit,
  onNext,
  onComplete,
}: {
  level: UntangleLevelSpec;
  language: Language;
  onExit: () => void;
  onNext?: () => void;
  onComplete: (starsEarned: number) => void;
}): JSX.Element {
  const isId = language === 'id';
  const [nodes, setNodes] = useState<LiveNode[]>(() => level.nodes.map((n) => ({ ...n })));
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [won, setWon] = useState(false);
  const [hintStage, setHintStage] = useState<0 | 1 | 2>(0);
  const [stuckNudge, setStuckNudge] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    setNodes(level.nodes.map((n) => ({ ...n })));
    setDraggingId(null);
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
  }, [won, hintStage, level.id]);

  const crossedEdgeSet = useMemo(() => {
    const crossed = new Set<number>();
    for (let i = 0; i < level.edges.length; i++) {
      const [a1, b1] = level.edges[i];
      const na1 = nodes[a1];
      const nb1 = nodes[b1];
      if (!na1 || !nb1) continue;
      for (let j = i + 1; j < level.edges.length; j++) {
        const [a2, b2] = level.edges[j];
        if (a1 === a2 || a1 === b2 || b1 === a2 || b1 === b2) continue;
        const na2 = nodes[a2];
        const nb2 = nodes[b2];
        if (!na2 || !nb2) continue;
        if (segmentsCross(na1.x, na1.y, nb1.x, nb1.y, na2.x, na2.y, nb2.x, nb2.y)) {
          crossed.add(i);
          crossed.add(j);
        }
      }
    }
    return crossed;
  }, [nodes, level.edges]);

  const toSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(8, Math.min(92, ((clientY - rect.top) / rect.height) * 100));
    return { x, y };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (draggingId === null || won) return;
    const pt = toSvgCoords(e.clientX, e.clientY);
    if (!pt) return;
    setNodes((prev) =>
      prev.map((n) => (n.id === draggingId ? { ...n, x: pt.x, y: pt.y } : n))
    );
  };

  const handlePointerUp = () => {
    if (draggingId === null) return;
    setDraggingId(null);
    audioManager.playSfx('pop');

    // Check if zero crossings!
    if (crossedEdgeSet.size === 0 && !won) {
      setWon(true);
      audioManager.playSfx('celebrate');
      window.setTimeout(() => onComplete(3), 750);
    }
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
            🪢 {level.title[language]}
          </div>
          <div
            className="text-[11px] font-bold"
            style={{ color: crossedEdgeSet.size === 0 ? '#198457' : '#D64B22' }}
          >
            {crossedEdgeSet.size === 0
              ? isId
                ? 'Semua tali bebas!'
                : 'All strings untangled!'
              : isId
                ? `${crossedEdgeSet.size} tali masih kusut`
                : `${crossedEdgeSet.size} crossed strings`}
          </div>
        </div>

        <div className="flex items-center gap-2">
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
            className="btn-toy-sun w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer relative"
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
              setNodes(level.nodes.map((n) => ({ ...n })));
              setWon(false);
            }}
            className="btn-toy-cloud w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer"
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

      {/* Woven Rattan Courtyard Interactive Rope Stage */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-4">
        <div className="p-3 sm:p-4 rounded-[34px] bg-[#9E5B24] border-4 border-[#F5C84C] shadow-2xl">
          <svg
            ref={svgRef}
            data-testid="untangle-board"
            viewBox="0 0 100 100"
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="w-[300px] h-[300px] sm:w-[370px] sm:h-[370px] rounded-2xl touch-none"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, #FFF8E6 0%, #F4E0B5 70%, #E3C388 100%)',
            }}
          >
            {/* Subtle Batik ring lines */}
            <circle cx="50" cy="50" r="36" fill="none" stroke="#D9B16C" strokeWidth="0.6" strokeDasharray="2 2" />
            <circle cx="50" cy="50" r="20" fill="none" stroke="#D9B16C" strokeWidth="0.5" strokeDasharray="2 2" />

            {/* Solved Target Ghost Guides when Hint Stage 2 is active */}
            {hintStage === 2 &&
              nodes.map((n) => (
                <g key={`ghost-${n.id}`} opacity="0.65">
                  <circle
                    cx={n.solvedX}
                    cy={n.solvedY}
                    r="5.5"
                    fill="#FFE066"
                    stroke="#D49200"
                    strokeWidth="0.9"
                    strokeDasharray="1.8 1.2"
                  />
                  <line
                    x1={n.x}
                    y1={n.y}
                    x2={n.solvedX}
                    y2={n.solvedY}
                    stroke="#D49200"
                    strokeWidth="0.7"
                    strokeDasharray="1.5 1.5"
                  />
                </g>
              ))}

            {/* Kite Strings: Coral-Red when tangled, Sparkling Emerald when untangled! */}
            {level.edges.map(([u, v], idx) => {
              const nu = nodes[u];
              const nv = nodes[v];
              if (!nu || !nv) return null;
              const isCrossed = crossedEdgeSet.has(idx);
              return (
                <g key={`edge-${idx}`}>
                  <line
                    x1={nu.x}
                    y1={nu.y}
                    x2={nv.x}
                    y2={nv.y}
                    stroke={isCrossed ? '#E63946' : '#2CB67D'}
                    strokeWidth={isCrossed ? '2.2' : '2.4'}
                    strokeLinecap="round"
                  />
                  <line
                    x1={nu.x}
                    y1={nu.y}
                    x2={nv.x}
                    y2={nv.y}
                    stroke={isCrossed ? '#FFADAD' : '#A7F3D0'}
                    strokeWidth="0.7"
                    strokeDasharray="2 2"
                    strokeLinecap="round"
                  />
                </g>
              );
            })}

            {/* Draggable Carved Wooden Kite Pegs */}
            {nodes.map((n) => {
              const isDragging = draggingId === n.id;
              return (
                <g
                  key={n.id}
                  onPointerDown={(e) => {
                    if (won) return;
                    audioManager.unlock();
                    audioManager.playSfx('tap');
                    (e.currentTarget as Element).setPointerCapture(e.pointerId);
                    setDraggingId(n.id);
                  }}
                  style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
                >
                  <circle
                    cx={n.x}
                    cy={n.y + 1}
                    r={isDragging ? 7.8 : 6.8}
                    fill="rgba(31,46,61,0.22)"
                  />
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={isDragging ? 7.5 : 6.4}
                    fill={n.color}
                    stroke="#FFFFFF"
                    strokeWidth="1.4"
                  />
                  <text
                    x={n.x}
                    y={n.y + 2.2}
                    textAnchor="middle"
                    fontSize="6.5"
                    style={{ pointerEvents: 'none' }}
                  >
                    {n.emoji}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="mt-4 px-4 py-1.5 rounded-full bg-white/90 text-xs sm:text-sm font-bold text-[#1F2E3D] shadow-md">
          🪢 {isId ? 'Geser patok layangan sampai semua tali berwarna HIJAU!' : 'Drag kite pegs until every rope turns GREEN!'}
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
                {isId ? 'Tali Layangan Rapi!' : 'Strings All Untangled!'}
              </h2>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setNodes(level.nodes.map((n) => ({ ...n })));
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
