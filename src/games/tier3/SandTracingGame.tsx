import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type JSX,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Eraser, Sparkles, Volume2 } from 'lucide-react';
import { NusantaraArt } from '../../components/illustrations/NusantaraArt';
import { audioManager } from '../../audio/audioManager';
import type { MiniGameProps } from '../../components/GameShell';
import type { BilingualText } from '../../types/game';

export interface TracePoint {
  x: number;
  y: number;
}

interface SandTracingPayload {
  symbol: string;
  isNumber: boolean;
  word: BilingualText;
  artKey: string;
  wordAudioKey: string;
}

type StrokePolyline = readonly TracePoint[];

/**
 * Normalized [0..1] multi-stroke vector guides for A-Z and 0-9.
 * Coordinates stay inside [0.18, 0.82] so children have generous sand margins.
 */
const SYMBOL_STROKES: Record<string, readonly StrokePolyline[]> = {
  A: [
    [{ x: 0.5, y: 0.18 }, { x: 0.24, y: 0.82 }],
    [{ x: 0.5, y: 0.18 }, { x: 0.76, y: 0.82 }],
    [{ x: 0.34, y: 0.58 }, { x: 0.66, y: 0.58 }],
  ],
  B: [
    [{ x: 0.28, y: 0.18 }, { x: 0.28, y: 0.82 }],
    [{ x: 0.28, y: 0.18 }, { x: 0.62, y: 0.18 }, { x: 0.72, y: 0.3 }, { x: 0.62, y: 0.48 }, { x: 0.28, y: 0.48 }],
    [{ x: 0.28, y: 0.48 }, { x: 0.66, y: 0.48 }, { x: 0.76, y: 0.65 }, { x: 0.64, y: 0.82 }, { x: 0.28, y: 0.82 }],
  ],
  C: [
    [{ x: 0.74, y: 0.28 }, { x: 0.58, y: 0.18 }, { x: 0.36, y: 0.22 }, { x: 0.24, y: 0.42 }, { x: 0.24, y: 0.6 }, { x: 0.36, y: 0.78 }, { x: 0.58, y: 0.82 }, { x: 0.74, y: 0.72 }],
  ],
  D: [
    [{ x: 0.28, y: 0.18 }, { x: 0.28, y: 0.82 }],
    [{ x: 0.28, y: 0.18 }, { x: 0.58, y: 0.2 }, { x: 0.74, y: 0.38 }, { x: 0.74, y: 0.62 }, { x: 0.58, y: 0.8 }, { x: 0.28, y: 0.82 }],
  ],
  E: [
    [{ x: 0.28, y: 0.18 }, { x: 0.28, y: 0.82 }],
    [{ x: 0.28, y: 0.18 }, { x: 0.72, y: 0.18 }],
    [{ x: 0.28, y: 0.5 }, { x: 0.64, y: 0.5 }],
    [{ x: 0.28, y: 0.82 }, { x: 0.72, y: 0.82 }],
  ],
  F: [
    [{ x: 0.28, y: 0.18 }, { x: 0.28, y: 0.82 }],
    [{ x: 0.28, y: 0.18 }, { x: 0.72, y: 0.18 }],
    [{ x: 0.28, y: 0.5 }, { x: 0.64, y: 0.5 }],
  ],
  G: [
    [{ x: 0.74, y: 0.28 }, { x: 0.56, y: 0.18 }, { x: 0.34, y: 0.24 }, { x: 0.24, y: 0.46 }, { x: 0.28, y: 0.72 }, { x: 0.5, y: 0.82 }, { x: 0.74, y: 0.74 }, { x: 0.74, y: 0.54 }, { x: 0.52, y: 0.54 }],
  ],
  H: [
    [{ x: 0.28, y: 0.18 }, { x: 0.28, y: 0.82 }],
    [{ x: 0.72, y: 0.18 }, { x: 0.72, y: 0.82 }],
    [{ x: 0.28, y: 0.5 }, { x: 0.72, y: 0.5 }],
  ],
  I: [
    [{ x: 0.34, y: 0.18 }, { x: 0.66, y: 0.18 }],
    [{ x: 0.5, y: 0.18 }, { x: 0.5, y: 0.82 }],
    [{ x: 0.34, y: 0.82 }, { x: 0.66, y: 0.82 }],
  ],
  J: [
    [{ x: 0.34, y: 0.18 }, { x: 0.68, y: 0.18 }],
    [{ x: 0.58, y: 0.18 }, { x: 0.58, y: 0.68 }, { x: 0.48, y: 0.82 }, { x: 0.32, y: 0.78 }, { x: 0.26, y: 0.66 }],
  ],
  K: [
    [{ x: 0.28, y: 0.18 }, { x: 0.28, y: 0.82 }],
    [{ x: 0.72, y: 0.18 }, { x: 0.28, y: 0.52 }],
    [{ x: 0.38, y: 0.45 }, { x: 0.74, y: 0.82 }],
  ],
  L: [
    [{ x: 0.3, y: 0.18 }, { x: 0.3, y: 0.82 }, { x: 0.72, y: 0.82 }],
  ],
  M: [
    [{ x: 0.22, y: 0.82 }, { x: 0.22, y: 0.18 }, { x: 0.5, y: 0.54 }, { x: 0.78, y: 0.18 }, { x: 0.78, y: 0.82 }],
  ],
  N: [
    [{ x: 0.26, y: 0.82 }, { x: 0.26, y: 0.18 }, { x: 0.74, y: 0.82 }, { x: 0.74, y: 0.18 }],
  ],
  O: [
    [{ x: 0.5, y: 0.18 }, { x: 0.72, y: 0.28 }, { x: 0.76, y: 0.5 }, { x: 0.72, y: 0.72 }, { x: 0.5, y: 0.82 }, { x: 0.28, y: 0.72 }, { x: 0.24, y: 0.5 }, { x: 0.28, y: 0.28 }, { x: 0.5, y: 0.18 }],
  ],
  P: [
    [{ x: 0.28, y: 0.18 }, { x: 0.28, y: 0.82 }],
    [{ x: 0.28, y: 0.18 }, { x: 0.62, y: 0.18 }, { x: 0.74, y: 0.32 }, { x: 0.62, y: 0.5 }, { x: 0.28, y: 0.5 }],
  ],
  Q: [
    [{ x: 0.5, y: 0.18 }, { x: 0.72, y: 0.28 }, { x: 0.76, y: 0.5 }, { x: 0.72, y: 0.72 }, { x: 0.5, y: 0.82 }, { x: 0.28, y: 0.72 }, { x: 0.24, y: 0.5 }, { x: 0.28, y: 0.28 }, { x: 0.5, y: 0.18 }],
    [{ x: 0.56, y: 0.64 }, { x: 0.8, y: 0.84 }],
  ],
  R: [
    [{ x: 0.28, y: 0.18 }, { x: 0.28, y: 0.82 }],
    [{ x: 0.28, y: 0.18 }, { x: 0.62, y: 0.18 }, { x: 0.72, y: 0.32 }, { x: 0.62, y: 0.5 }, { x: 0.28, y: 0.5 }],
    [{ x: 0.48, y: 0.5 }, { x: 0.74, y: 0.82 }],
  ],
  S: [
    [{ x: 0.72, y: 0.26 }, { x: 0.56, y: 0.18 }, { x: 0.34, y: 0.24 }, { x: 0.3, y: 0.38 }, { x: 0.5, y: 0.5 }, { x: 0.72, y: 0.6 }, { x: 0.68, y: 0.76 }, { x: 0.48, y: 0.82 }, { x: 0.28, y: 0.74 }],
  ],
  T: [
    [{ x: 0.22, y: 0.18 }, { x: 0.78, y: 0.18 }],
    [{ x: 0.5, y: 0.18 }, { x: 0.5, y: 0.82 }],
  ],
  U: [
    [{ x: 0.26, y: 0.18 }, { x: 0.26, y: 0.64 }, { x: 0.38, y: 0.8 }, { x: 0.62, y: 0.8 }, { x: 0.74, y: 0.64 }, { x: 0.74, y: 0.18 }],
  ],
  V: [
    [{ x: 0.24, y: 0.18 }, { x: 0.5, y: 0.82 }, { x: 0.76, y: 0.18 }],
  ],
  W: [
    [{ x: 0.18, y: 0.18 }, { x: 0.34, y: 0.82 }, { x: 0.5, y: 0.42 }, { x: 0.66, y: 0.82 }, { x: 0.82, y: 0.18 }],
  ],
  X: [
    [{ x: 0.24, y: 0.18 }, { x: 0.76, y: 0.82 }],
    [{ x: 0.76, y: 0.18 }, { x: 0.24, y: 0.82 }],
  ],
  Y: [
    [{ x: 0.24, y: 0.18 }, { x: 0.5, y: 0.5 }],
    [{ x: 0.76, y: 0.18 }, { x: 0.5, y: 0.5 }],
    [{ x: 0.5, y: 0.5 }, { x: 0.5, y: 0.82 }],
  ],
  Z: [
    [{ x: 0.24, y: 0.18 }, { x: 0.76, y: 0.18 }, { x: 0.24, y: 0.82 }, { x: 0.76, y: 0.82 }],
  ],
  '0': [
    [{ x: 0.5, y: 0.18 }, { x: 0.7, y: 0.3 }, { x: 0.72, y: 0.5 }, { x: 0.7, y: 0.7 }, { x: 0.5, y: 0.82 }, { x: 0.3, y: 0.7 }, { x: 0.28, y: 0.5 }, { x: 0.3, y: 0.3 }, { x: 0.5, y: 0.18 }],
  ],
  '1': [
    [{ x: 0.36, y: 0.3 }, { x: 0.52, y: 0.18 }, { x: 0.52, y: 0.82 }],
    [{ x: 0.34, y: 0.82 }, { x: 0.7, y: 0.82 }],
  ],
  '2': [
    [{ x: 0.28, y: 0.32 }, { x: 0.44, y: 0.18 }, { x: 0.66, y: 0.22 }, { x: 0.72, y: 0.38 }, { x: 0.52, y: 0.58 }, { x: 0.26, y: 0.82 }, { x: 0.74, y: 0.82 }],
  ],
  '3': [
    [{ x: 0.28, y: 0.24 }, { x: 0.54, y: 0.18 }, { x: 0.7, y: 0.32 }, { x: 0.52, y: 0.48 }, { x: 0.72, y: 0.64 }, { x: 0.56, y: 0.82 }, { x: 0.28, y: 0.76 }],
  ],
  '4': [
    [{ x: 0.62, y: 0.82 }, { x: 0.62, y: 0.18 }, { x: 0.24, y: 0.6 }, { x: 0.76, y: 0.6 }],
  ],
  '5': [
    [{ x: 0.7, y: 0.18 }, { x: 0.3, y: 0.18 }, { x: 0.28, y: 0.48 }, { x: 0.56, y: 0.46 }, { x: 0.72, y: 0.62 }, { x: 0.6, y: 0.8 }, { x: 0.3, y: 0.78 }],
  ],
  '6': [
    [{ x: 0.66, y: 0.22 }, { x: 0.44, y: 0.2 }, { x: 0.28, y: 0.44 }, { x: 0.28, y: 0.7 }, { x: 0.48, y: 0.82 }, { x: 0.7, y: 0.7 }, { x: 0.68, y: 0.52 }, { x: 0.48, y: 0.46 }, { x: 0.28, y: 0.56 }],
  ],
  '7': [
    [{ x: 0.26, y: 0.18 }, { x: 0.74, y: 0.18 }, { x: 0.42, y: 0.82 }],
  ],
  '8': [
    [{ x: 0.5, y: 0.18 }, { x: 0.68, y: 0.28 }, { x: 0.66, y: 0.42 }, { x: 0.5, y: 0.5 }, { x: 0.3, y: 0.62 }, { x: 0.32, y: 0.76 }, { x: 0.5, y: 0.82 }, { x: 0.68, y: 0.76 }, { x: 0.7, y: 0.62 }, { x: 0.5, y: 0.5 }, { x: 0.34, y: 0.42 }, { x: 0.32, y: 0.28 }, { x: 0.5, y: 0.18 }],
  ],
  '9': [
    [{ x: 0.7, y: 0.36 }, { x: 0.52, y: 0.18 }, { x: 0.32, y: 0.28 }, { x: 0.32, y: 0.46 }, { x: 0.52, y: 0.54 }, { x: 0.7, y: 0.42 }, { x: 0.66, y: 0.72 }, { x: 0.48, y: 0.82 }, { x: 0.32, y: 0.78 }],
  ],
};

const FALLBACK_STROKE: readonly StrokePolyline[] = [
  [{ x: 0.25, y: 0.5 }, { x: 0.5, y: 0.25 }, { x: 0.75, y: 0.5 }, { x: 0.5, y: 0.75 }],
];

function getStrokesForSymbol(symbol: string): readonly StrokePolyline[] {
  const key = symbol.trim().toUpperCase();
  return SYMBOL_STROKES[key] ?? FALLBACK_STROKE;
}

function samplePolyline(polyline: StrokePolyline, stepDistance = 0.085): TracePoint[] {
  if (polyline.length === 0) return [];
  const points: TracePoint[] = [polyline[0]];
  for (let i = 1; i < polyline.length; i++) {
    const prev = polyline[i - 1];
    const curr = polyline[i];
    const dist = Math.hypot(curr.x - prev.x, curr.y - prev.y);
    const steps = Math.max(1, Math.ceil(dist / stepDistance));
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      points.push({
        x: Number((prev.x + (curr.x - prev.x) * t).toFixed(4)),
        y: Number((prev.y + (curr.y - prev.y) * t).toFixed(4)),
      });
    }
  }
  return points;
}

export function getWaypointsForSymbol(symbol: string): TracePoint[] {
  const strokes = getStrokesForSymbol(symbol);
  const all: TracePoint[] = [];
  for (const stroke of strokes) {
    all.push(...samplePolyline(stroke));
  }
  return all;
}

export function computeTraceProgress(
  waypoints: TracePoint[],
  visitedIndices: Set<number>,
): number {
  if (waypoints.length === 0) return 0;
  let validCount = 0;
  for (const idx of visitedIndices) {
    if (idx >= 0 && idx < waypoints.length) {
      validCount += 1;
    }
  }
  return Math.min(1, Math.max(0, validCount / waypoints.length));
}

const COMPLETION_THRESHOLD = 0.8;
const HIT_RADIUS_NORMALIZED = 0.145;
const BOARD_SIZE = 300;

export function SandTracingGame({
  level,
  language,
  onComplete,
}: MiniGameProps): JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const payload = level.payload as unknown as SandTracingPayload;

  const strokes = useMemo(() => getStrokesForSymbol(payload.symbol), [payload.symbol]);
  const waypoints = useMemo(() => getWaypointsForSymbol(payload.symbol), [payload.symbol]);

  const [visited, setVisited] = useState<Set<number>>(() => new Set());
  const [butterflyPos, setButterflyPos] = useState<TracePoint>(
    () => waypoints[0] ?? { x: 0.5, y: 0.5 },
  );
  const [isDrawing, setIsDrawing] = useState(false);
  const [completed, setCompleted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const lastDrawPtRef = useRef<TracePoint | null>(null);
  const visitedRef = useRef<Set<number>>(new Set());
  const completedRef = useRef(false);
  const languageRef = useRef(language);
  languageRef.current = language;

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    } catch {
      // jsdom canvas context may be unavailable
    }
  }, []);

  const drawSandSegment = useCallback((from: TracePoint, to: TracePoint) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Soft outer sand ridge
      ctx.strokeStyle = 'rgba(217, 119, 87, 0.25)';
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.moveTo(from.x * canvas.width, from.y * canvas.height);
      ctx.lineTo(to.x * canvas.width, to.y * canvas.height);
      ctx.stroke();

      // Warm terracotta inner groove
      ctx.strokeStyle = '#D97757';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(from.x * canvas.width, from.y * canvas.height);
      ctx.lineTo(to.x * canvas.width, to.y * canvas.height);
      ctx.stroke();
    } catch {
      // Ignore canvas drawing errors in headless test environments
    }
  }, []);

  // Reset strictly on level.id (never on language switch)
  useEffect(() => {
    const empty = new Set<number>();
    visitedRef.current = empty;
    setVisited(empty);
    setButterflyPos(waypoints[0] ?? { x: 0.5, y: 0.5 });
    setIsDrawing(false);
    setCompleted(false);
    completedRef.current = false;
    lastDrawPtRef.current = null;
    clearCanvas();
  }, [level.id, waypoints, clearCanvas]);

  const progress = useMemo(
    () => computeTraceProgress(waypoints, visited),
    [waypoints, visited],
  );

  const finalizeIfReady = useCallback(
    (nextVisited: Set<number>) => {
      if (completedRef.current) return;
      const nextProgress = computeTraceProgress(waypoints, nextVisited);
      if (nextProgress >= COMPLETION_THRESHOLD) {
        completedRef.current = true;
        setCompleted(true);
        audioManager.playSfx('success');
        const activeLang = languageRef.current;
        void audioManager.speak({
          key: payload.wordAudioKey,
          text: `${payload.symbol}! ${payload.word[activeLang]}`,
          lang: activeLang,
        });
        onComplete();
      }
    },
    [waypoints, payload.symbol, payload.word, payload.wordAudioKey, onComplete],
  );

  const markPoint = useCallback(
    (pt: TracePoint) => {
      if (completedRef.current) return;
      const clamped: TracePoint = {
        x: Math.min(1, Math.max(0, pt.x)),
        y: Math.min(1, Math.max(0, pt.y)),
      };
      setButterflyPos(clamped);

      if (lastDrawPtRef.current) {
        drawSandSegment(lastDrawPtRef.current, clamped);
      } else {
        drawSandSegment(clamped, clamped);
      }
      lastDrawPtRef.current = clamped;

      let changed = false;
      const next = new Set(visitedRef.current);
      for (let i = 0; i < waypoints.length; i++) {
        if (next.has(i)) continue;
        const wp = waypoints[i];
        const dist = Math.hypot(wp.x - clamped.x, wp.y - clamped.y);
        if (dist <= HIT_RADIUS_NORMALIZED) {
          next.add(i);
          changed = true;
        }
      }
      if (changed) {
        visitedRef.current = next;
        setVisited(next);
        finalizeIfReady(next);
      }
    },
    [waypoints, drawSandSegment, finalizeIfReady],
  );

  const getNormalizedPoint = (e: ReactPointerEvent<HTMLDivElement>): TracePoint | null => {
    const board = boardRef.current;
    if (!board) return null;
    const rect = board.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    };
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (completedRef.current) return;
    audioManager.unlock();
    setIsDrawing(true);
    lastDrawPtRef.current = null;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if synthetic event lacks active pointerId
    }
    const pt = getNormalizedPoint(e);
    if (pt) {
      markPoint(pt);
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDrawing || completedRef.current) return;
    const pt = getNormalizedPoint(e);
    if (pt) {
      markPoint(pt);
    }
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
    lastDrawPtRef.current = null;
  };

  const handleTraceStepAssist = () => {
    if (completedRef.current) return;
    audioManager.unlock();
    audioManager.playSfx('tap');

    const next = new Set(visitedRef.current);
    const stepChunk = Math.max(2, Math.ceil(waypoints.length / 4));
    let added = 0;
    let lastPt: TracePoint | null = null;

    for (let i = 0; i < waypoints.length && added < stepChunk; i++) {
      if (!next.has(i)) {
        const wp = waypoints[i];
        if (lastPt) {
          drawSandSegment(lastPt, wp);
        } else {
          drawSandSegment(wp, wp);
        }
        lastPt = wp;
        next.add(i);
        added += 1;
      }
    }

    if (lastPt) {
      setButterflyPos(lastPt);
    }

    visitedRef.current = next;
    setVisited(next);
    finalizeIfReady(next);
  };

  const handleClear = () => {
    if (completedRef.current) return;
    audioManager.unlock();
    audioManager.playSfx('tap');
    const empty = new Set<number>();
    visitedRef.current = empty;
    setVisited(empty);
    setButterflyPos(waypoints[0] ?? { x: 0.5, y: 0.5 });
    lastDrawPtRef.current = null;
    clearCanvas();
  };

  const percent = Math.round(progress * 100);

  return (
    <div
      data-testid="sand-tracing-stage"
      data-progress={progress.toFixed(2)}
      className="w-full max-w-2xl mx-auto flex flex-col items-center gap-5 px-3 py-2"
    >
      {/* Symbol badge & progress bar */}
      <div className="w-full max-w-sm flex items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border font-bold text-base"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-ink)',
            fontFamily: 'var(--font-display)',
          }}
        >
          <span>{payload.isNumber ? (language === 'id' ? 'Angka' : 'Number') : (language === 'id' ? 'Huruf' : 'Letter')}</span>
          <span
            className="text-xl font-extrabold"
            style={{ color: 'var(--color-accent)' }}
          >
            {payload.symbol}
          </span>
        </div>

        <div className="flex-1 flex items-center gap-2">
          <div
            className="flex-1 h-3 rounded-full overflow-hidden border"
            style={{
              backgroundColor: 'var(--color-card)',
              borderColor: 'var(--color-border)',
            }}
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{
                width: `${percent}%`,
                backgroundColor: 'var(--color-success)',
              }}
            />
          </div>
          <span
            className="text-xs font-bold tabular-nums w-10 text-right"
            style={{ color: 'var(--color-ink-soft)' }}
          >
            {percent}%
          </span>
        </div>
      </div>

      {/* Warm Nusantara Sand-Board */}
      <div
        ref={boardRef}
        data-testid="sand-tracing-board"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative w-[300px] h-[300px] sm:w-[340px] sm:h-[340px] rounded-[32px] border-4 select-none touch-none overflow-hidden cursor-crosshair"
        style={{
          background:
            'radial-gradient(circle at 30% 25%, #F7EBDA 0%, #EFE0C6 65%, #E7D3B3 100%)',
          borderColor: completed ? 'var(--color-success)' : '#D8C2A2',
          boxShadow: 'inset 0 6px 18px rgba(120, 88, 52, 0.14), var(--shadow-soft)',
        }}
      >
        {/* Dotted SVG Guide */}
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          {strokes.map((stroke, idx) => {
            const pointsAttr = stroke
              .map((p) => `${(p.x * 100).toFixed(1)},${(p.y * 100).toFixed(1)}`)
              .join(' ');
            return (
              <polyline
                key={idx}
                points={pointsAttr}
                fill="none"
                stroke="#B89B74"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="2.5 4.2"
              />
            );
          })}

          {/* Waypoint beads showing traced vs remaining */}
          {waypoints.map((wp, idx) => {
            const isVisited = visited.has(idx);
            return (
              <circle
                key={idx}
                cx={wp.x * 100}
                cy={wp.y * 100}
                r={isVisited ? 2.4 : 1.7}
                fill={isVisited ? '#6B9080' : '#D97757'}
                opacity={isVisited ? 0.95 : 0.45}
              />
            );
          })}
        </svg>

        {/* HTML5 Canvas for Sand Groove */}
        <canvas
          ref={canvasRef}
          width={BOARD_SIZE}
          height={BOARD_SIZE}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Animated Butterfly Guide Following Pointer */}
        <motion.div
          aria-hidden="true"
          className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2"
          animate={{
            left: `${butterflyPos.x * 100}%`,
            top: `${butterflyPos.y * 100}%`,
            scale: prefersReducedMotion ? 1 : isDrawing ? 1.12 : 1,
          }}
          transition={
            prefersReducedMotion
              ? { duration: 0.05 }
              : { type: 'spring', stiffness: 320, damping: 24 }
          }
        >
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <ellipse cx="12" cy="14" rx="7" ry="6" fill="#E9B85B" stroke="#2F2A26" strokeWidth="1.4" />
            <ellipse cx="24" cy="14" rx="7" ry="6" fill="#E9B85B" stroke="#2F2A26" strokeWidth="1.4" />
            <ellipse cx="13" cy="22" rx="5" ry="4.5" fill="#D97757" stroke="#2F2A26" strokeWidth="1.4" />
            <ellipse cx="23" cy="22" rx="5" ry="4.5" fill="#D97757" stroke="#2F2A26" strokeWidth="1.4" />
            <rect x="16.5" y="10" width="3" height="16" rx="1.5" fill="#2F2A26" />
          </svg>
        </motion.div>
      </div>

      {/* Controls: Accessible Trace-Step Assist + Clear Brush */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          data-testid="sand-trace-step-btn"
          onClick={handleTraceStepAssist}
          disabled={completed}
          className="touch-tier-3 inline-flex items-center gap-2 px-5 py-3 rounded-full border-2 font-bold text-sm sm:text-base cursor-pointer disabled:opacity-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
          style={{
            backgroundColor: 'var(--color-accent)',
            borderColor: 'var(--color-accent)',
            color: '#FFFDF8',
          }}
        >
          <Sparkles className="w-4 h-4" />
          <span>{language === 'id' ? 'Ikuti Garis' : 'Trace Step'}</span>
        </button>

        <button
          type="button"
          data-testid="sand-trace-clear-btn"
          onClick={handleClear}
          disabled={completed}
          className="touch-tier-3 inline-flex items-center gap-2 px-4 py-3 rounded-full border-2 font-bold text-sm cursor-pointer disabled:opacity-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-ink)',
          }}
        >
          <Eraser className="w-4 h-4" />
          <span>{language === 'id' ? 'Ratakan Pasir' : 'Smooth Sand'}</span>
        </button>
      </div>

      {/* Revealed Regional Bilingual Word Card */}
      {completed && (
        <motion.div
          data-testid="sand-word-card"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="w-full max-w-sm rounded-3xl border-2 p-4 flex items-center gap-4"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-sun)',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          <NusantaraArt artKey={payload.artKey} className="w-16 h-16 shrink-0" animate />
          <div className="flex-1 min-w-0">
            <div
              className="text-xs font-bold uppercase tracking-wide"
              style={{ color: 'var(--color-success)' }}
            >
              {payload.symbol}
            </div>
            <div
              className="text-xl font-bold truncate"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--color-ink)' }}
            >
              {payload.word[language]}
            </div>
          </div>
          <button
            type="button"
            aria-label={language === 'id' ? 'Dengarkan kata' : 'Listen to word'}
            onClick={() => {
              audioManager.unlock();
              void audioManager.speak({
                key: payload.wordAudioKey,
                text: `${payload.symbol}! ${payload.word[language]}`,
                lang: language,
              });
            }}
            className="touch-tier-3 inline-flex items-center justify-center rounded-full border cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
            style={{
              backgroundColor: '#FFF9ED',
              borderColor: 'var(--color-sun)',
              color: 'var(--color-accent)',
            }}
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </motion.div>
      )}
    </div>
  );
}
