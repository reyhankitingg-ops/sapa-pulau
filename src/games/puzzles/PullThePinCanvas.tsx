import { useEffect, useRef, useState, type JSX } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Lightbulb, RotateCcw, Sparkles, Star } from 'lucide-react';
import { audioManager } from '../../audio/audioManager';
import type { Language } from '../../types/game';
import type { PullThePinLevelSpec } from './pullThePinLevels';
import {
  drawBabyOrangutan,
  drawDetailedFruit,
  drawNusantaraCanvasBackdrop,
} from './nusantaraCanvasArt';

interface SimBall {
  kind: 'fruit' | 'durian';
  fruitType: 'pisang' | 'mangga' | 'klepon';
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  active: boolean;
}

interface SimPin {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  handleEnd: 'start' | 'end';
  color: string;
  label: string;
  pulled: boolean;
  slideProgress: number; // 0 = inserted, 1 = fully pulled out
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
}

function collideCircleSegment(
  ball: SimBall,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number
): boolean {
  const abx = x2 - x1;
  const aby = y2 - y1;
  const lenSq = abx * abx + aby * aby || 1;
  const t = Math.max(0, Math.min(1, ((ball.x - x1) * abx + (ball.y - y1) * aby) / lenSq));
  const cx = x1 + abx * t;
  const cy = y1 + aby * t;
  const dx = ball.x - cx;
  const dy = ball.y - cy;
  const dist = Math.hypot(dx, dy);
  const minDist = ball.r + thickness;

  if (dist < minDist) {
    const nx = dist > 0.001 ? dx / dist : 0;
    const ny = dist > 0.001 ? dy / dist : -1;
    ball.x = cx + nx * minDist;
    ball.y = cy + ny * minDist;
    const vn = ball.vx * nx + ball.vy * ny;
    if (vn < 0) {
      // Natural gentle bamboo rolling (low bounce so fruit stays predictable!)
      ball.vx -= 1.12 * vn * nx;
      ball.vy -= 1.12 * vn * ny;
      ball.vx = Math.max(-5.5, Math.min(5.5, ball.vx * 0.985));
    }
    return true;
  }
  return false;
}

export function PullThePinCanvas({
  level,
  language,
  onExit,
  onNext,
  onComplete,
}: {
  level: PullThePinLevelSpec;
  language: Language;
  onExit: () => void;
  onNext?: () => void;
  onComplete: (starsEarned: number) => void;
}): JSX.Element {
  const isId = language === 'id';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hintStage, setHintStage] = useState<0 | 1 | 2>(0);
  const [stuckNudge, setStuckNudge] = useState(false);
  const [failCount, setFailCount] = useState(0);
  const [outcome, setOutcome] = useState<'playing' | 'won'>('playing');
  const [resetCounter, setResetCounter] = useState(0);

  const hintStageRef = useRef<0 | 1 | 2>(0);
  hintStageRef.current = hintStage;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    setOutcome('playing');
  }, [level.id, resetCounter]);

  useEffect(() => {
    setHintStage(0);
    setStuckNudge(false);
    setFailCount(0);
  }, [level.id]);

  useEffect(() => {
    if (outcome !== 'playing' || hintStage > 0) {
      setStuckNudge(false);
      return;
    }
    if (failCount >= 2) {
      setStuckNudge(true);
      return;
    }
    const timer = window.setTimeout(() => setStuckNudge(true), 16000);
    return () => window.clearTimeout(timer);
  }, [outcome, hintStage, failCount, level.id]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = canvas.clientWidth || 420;
    let H = canvas.clientHeight || 720;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      W = canvas.clientWidth || window.innerWidth;
      H = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const safeTop = Math.max(94, H * 0.12);
    const safeBottom = Math.max(52, H * 0.07);
    const playH = Math.max(240, H - safeTop - safeBottom);
    const toY = (ny: number) => safeTop + ny * playH;

    const ballR = Math.max(19, Math.min(25, Math.min(W, playH) * 0.048));
    const walls = level.walls.map((w) => ({
      x1: w.x1 * W,
      y1: toY(w.y1),
      x2: w.x2 * W,
      y2: toY(w.y2),
    }));

    const pins: SimPin[] = level.pins.map((p) => ({
      id: p.id,
      x1: p.x1 * W,
      y1: toY(p.y1),
      x2: p.x2 * W,
      y2: toY(p.y2),
      handleEnd: p.handleEnd,
      color: p.color,
      label: p.label,
      pulled: false,
      slideProgress: 0,
    }));

    const balls: SimBall[] = level.balls.map((b) => ({
      kind: b.kind,
      fruitType: b.fruitType ?? 'pisang',
      x: b.x * W,
      y: toY(b.y),
      vx: 0,
      vy: 0,
      r: ballR,
      active: true,
    }));

    const goal = {
      x: level.goalPos.x * W,
      y: toY(level.goalPos.y),
      chewTimer: 0,
      sadTimer: 0,
      blinkTimer: 2.0,
    };

    const sparks: Spark[] = [];
    const burst = (x: number, y: number, color: string, count = 14) => {
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 2 + Math.random() * 4.5;
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 1.2,
          color,
          size: 4 + Math.random() * 4,
          life: 1,
        });
      }
    };

    let finished = false;
    let failTimer: number | null = null;

    const triggerFail = (fx: number, fy: number) => {
      if (finished) return;
      finished = true;
      goal.sadTimer = 1.2;
      audioManager.playSfx('gentle-nudge');
      burst(fx, fy, '#FF6E42', 18);
      setFailCount((c) => c + 1);
      failTimer = window.setTimeout(() => setResetCounter((c) => c + 1), 950);
    };

    const getXY = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (finished) return;
      audioManager.unlock();
      const { x, y } = getXY(e);

      // Check clicking either a pin's golden ring handle OR anywhere along the pin shaft!
      for (const pin of pins) {
        if (pin.pulled) continue;
        const hx = pin.handleEnd === 'start' ? pin.x1 : pin.x2;
        const hy = pin.handleEnd === 'start' ? pin.y1 : pin.y2;
        const abx = pin.x2 - pin.x1;
        const aby = pin.y2 - pin.y1;
        const lenSq = abx * abx + aby * aby || 1;
        const t = Math.max(0, Math.min(1, ((x - pin.x1) * abx + (y - pin.y1) * aby) / lenSq));
        const px = pin.x1 + abx * t;
        const py = pin.y1 + aby * t;

        if (Math.hypot(x - hx, y - hy) < 42 || Math.hypot(x - px, y - py) < 28) {
          pin.pulled = true;
          audioManager.playSfx('pop');
          burst(hx, hy, pin.color, 12);
          return;
        }
      }
    };

    canvas.addEventListener('pointerdown', handlePointerDown);

    let animId = 0;
    let time = 0;

    const render = () => {
      animId = window.requestAnimationFrame(render);
      time += 0.016;
      goal.blinkTimer -= 0.016;
      if (goal.blinkTimer < 0) goal.blinkTimer = 2.4 + Math.random() * 2;
      if (goal.chewTimer > 0) goal.chewTimer -= 0.016;
      if (goal.sadTimer > 0) goal.sadTimer -= 0.016;

      // Animate sliding pulled pins smoothly out of the bamboo frame
      for (const pin of pins) {
        if (pin.pulled && pin.slideProgress < 1) {
          pin.slideProgress = Math.min(1, pin.slideProgress + 0.085);
        }
      }

      // Physics step (sub-stepped 3× for rock-solid bamboo chute collisions)
      if (!finished) {
        for (let sub = 0; sub < 3; sub++) {
          for (const b of balls) {
            if (!b.active) continue;
            b.vy += 0.14;
            b.x += b.vx;
            b.y += b.vy;
            if (b.y < safeTop + b.r) {
              b.y = safeTop + b.r;
              if (b.vy < 0) b.vy *= -0.35;
            }

            for (const w of walls) {
              collideCircleSegment(b, w.x1, w.y1, w.x2, w.y2, 8);
            }
            for (const pin of pins) {
              if (pin.slideProgress > 0.35) continue;
              collideCircleSegment(b, pin.x1, pin.y1, pin.x2, pin.y2, 7);
            }
          }

          // Ball-to-ball collision (durian hitting fruit triggers gentle retry!)
          for (let i = 0; i < balls.length; i++) {
            for (let j = i + 1; j < balls.length; j++) {
              const a = balls[i];
              const b = balls[j];
              if (!a.active || !b.active) continue;
              const d = Math.hypot(a.x - b.x, a.y - b.y);
              if (d < a.r + b.r) {
                if (a.kind !== b.kind) {
                  triggerFail((a.x + b.x) / 2, (a.y + b.y) / 2);
                }
              }
            }
          }
        }

        // Check goals & bounds
        for (const b of balls) {
          if (!b.active) continue;

          // Durian safely dropped off screen -> mark cleared!
          if (b.kind === 'durian' && (b.y > H + 50 || b.x < -50 || b.x > W + 50)) {
            b.active = false;
            audioManager.playSfx('success');
            continue;
          }

          // Durian hits Orangutan -> gentle retry!
          if (b.kind === 'durian' && Math.hypot(b.x - goal.x, b.y - goal.y) < b.r + 42) {
            triggerFail(b.x, b.y);
            break;
          }

          // Fruit hits Orangutan -> WIN!!
          if (b.kind === 'fruit' && Math.hypot(b.x - goal.x, b.y - goal.y) < b.r + 44) {
            b.active = false;
            finished = true;
            goal.chewTimer = 2.0;
            audioManager.playSfx('celebrate');
            burst(goal.x, goal.y - 10, '#FFCA3A', 28);
            burst(goal.x, goal.y - 10, '#2CB67D', 18);
            setOutcome('won');
            onCompleteRef.current(failCount === 0 ? 3 : failCount === 1 ? 2 : 1);
            break;
          }

          // Fruit fell off bottom -> gentle retry
          if (b.kind === 'fruit' && (b.y > H + 60 || b.x < -60 || b.x > W + 60)) {
            triggerFail(Math.max(40, Math.min(W - 40, b.x)), H - 40);
            break;
          }
        }
      }

      // === DRAW FRAME ===
      drawNusantaraCanvasBackdrop(ctx, W, H, level.theme, time);

      // Carved bamboo walls
      for (const w of walls) {
        const angle = Math.atan2(w.y2 - w.y1, w.x2 - w.x1);
        const len = Math.hypot(w.x2 - w.x1, w.y2 - w.y1);
        ctx.save();
        ctx.translate(w.x1, w.y1);
        ctx.rotate(angle);
        ctx.fillStyle = '#754618';
        ctx.strokeStyle = '#47270A';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-7, -8, len + 14, 16, 8);
        ctx.fill();
        ctx.stroke();
        // Highlight grain
        ctx.strokeStyle = '#C98A42';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(4, -3);
        ctx.lineTo(len - 4, -3);
        ctx.stroke();
        ctx.restore();
      }

      // Find next recommended pin for visual Hint highlight
      const nextHintPinId =
        hintStageRef.current > 0
          ? level.pullOrder.find((id) => !pins.find((p) => p.id === id)?.pulled)
          : undefined;

      // Ornate sliding Pull-Pins with Brass Ring Handles
      for (const pin of pins) {
        if (pin.slideProgress >= 1) continue;
        const dirX = pin.handleEnd === 'end' ? pin.x2 - pin.x1 : pin.x1 - pin.x2;
        const dirY = pin.handleEnd === 'end' ? pin.y2 - pin.y1 : pin.y1 - pin.y2;
        const dist = Math.hypot(dirX, dirY) || 1;
        const ux = dirX / dist;
        const uy = dirY / dist;
        const slideOffset = pin.slideProgress * (dist + 64);

        const sx1 = pin.x1 + ux * slideOffset;
        const sy1 = pin.y1 + uy * slideOffset;
        const sx2 = pin.x2 + ux * slideOffset;
        const sy2 = pin.y2 + uy * slideOffset;
        const hx = pin.handleEnd === 'start' ? sx1 : sx2;
        const hy = pin.handleEnd === 'start' ? sy1 : sy2;

        ctx.save();
        ctx.globalAlpha = 1 - pin.slideProgress * 0.85;

        // Pin metallic/bamboo shaft
        ctx.strokeStyle = '#47270A';
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx1, sy1);
        ctx.lineTo(sx2, sy2);
        ctx.stroke();

        ctx.strokeStyle = pin.color;
        ctx.lineWidth = 8.5;
        ctx.beginPath();
        ctx.moveTo(sx1, sy1);
        ctx.lineTo(sx2, sy2);
        ctx.stroke();

        // Pulsing Ring Handle!
        const isHintTarget = pin.id === nextHintPinId;
        const ringPulse = isHintTarget ? 1 + Math.sin(time * 9) * 0.16 : 1 + Math.sin(time * 3.5) * 0.04;
        ctx.save();
        ctx.translate(hx + ux * 14, hy + uy * 14);
        ctx.scale(ringPulse, ringPulse);

        if (isHintTarget) {
          ctx.fillStyle = 'rgba(255, 224, 102, 0.5)';
          ctx.beginPath();
          ctx.arc(0, 0, 28, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = pin.color;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#1F2E3D';
        ctx.font = 'bold 14px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pin.label, 0, 1);
        ctx.restore();

        ctx.restore();
      }

      // Draw Baby Orangutan waiting below
      const fruitBall = balls.find((b) => b.kind === 'fruit' && b.active);
      drawBabyOrangutan(
        ctx,
        goal.x,
        goal.y,
        fruitBall?.x ?? goal.x,
        fruitBall?.y ?? goal.y - 80,
        {
          excited: Boolean(fruitBall && Math.hypot(fruitBall.x - goal.x, fruitBall.y - goal.y) < 160),
          chewTimer: goal.chewTimer,
          sadTimer: goal.sadTimer,
          blinkTimer: goal.blinkTimer,
          time,
        }
      );

      // Draw Fruits & Spiky Durians
      for (const b of balls) {
        if (!b.active) continue;
        if (b.kind === 'fruit') {
          drawDetailedFruit(ctx, b.x, b.y, b.r, b.fruitType, false);
        } else {
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(time * 1.4);
          ctx.fillStyle = '#738C28';
          ctx.strokeStyle = '#3F4F11';
          ctx.lineWidth = 3;
          ctx.beginPath();
          const teeth = 12;
          for (let i = 0; i < teeth * 2; i++) {
            const rad = i % 2 === 0 ? b.r * 1.18 : b.r * 0.74;
            const a = (i * Math.PI) / teeth;
            ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Grumpy durian eyes
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(-6, -2, 4, 0, Math.PI * 2);
          ctx.arc(6, -2, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#1F2E3D';
          ctx.beginPath();
          ctx.arc(-6, -2, 2, 0, Math.PI * 2);
          ctx.arc(6, -2, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Draw sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.14;
        s.life -= 0.025;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    render();

    return () => {
      window.cancelAnimationFrame(animId);
      if (failTimer !== null) window.clearTimeout(failTimer);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [level, resetCounter]);

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden select-none bg-[#3EB8F0]">
      <canvas
        ref={canvasRef}
        data-testid="pull-the-pin-canvas"
        className="w-full h-full block touch-none cursor-pointer"
      />

      {/* Top HUD */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2 max-w-2xl mx-auto">
        <button
          type="button"
          onClick={() => {
            audioManager.playSfx('tap');
            onExit();
          }}
          className="pointer-events-auto btn-toy-cloud w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer"
          aria-label={isId ? 'Kembali' : 'Back'}
        >
          <Home className="w-6 h-6 text-[#FF6E42]" />
        </button>

        <div className="px-4 py-1.5 rounded-full bg-white/95 shadow-md border-2 border-white text-center">
          <div className="text-xs sm:text-sm font-bold text-[#1F2E3D]" style={{ fontFamily: 'var(--font-display)' }}>
            📌 {level.title[language]}
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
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
              setResetCounter((c) => c + 1);
            }}
            className="btn-toy-cloud w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer"
            aria-label={isId ? 'Ulangi' : 'Restart'}
          >
            <RotateCcw className="w-5 h-5 text-[#18A4BC]" />
          </button>
        </div>
      </div>

      {/* 2-Stage Hint Banner */}
      <AnimatePresence>
        {hintStage > 0 && outcome === 'playing' && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-20 left-1/2 -translate-x-1/2 z-20 max-w-md w-[92%] px-4 py-3 rounded-3xl bg-[#FFF7CC] border-3 border-white shadow-xl text-center space-y-2"
          >
            <div className="text-sm font-bold text-[#2B2108]">
              {hintStage === 1 ? `💡 ${level.hint[language]}` : `🔑 ${level.solution[language]}`}
            </div>
            <div className="flex items-center justify-center gap-2">
              {hintStage === 1 && (
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('tap');
                    setHintStage(2);
                    void audioManager.speak({ text: level.solution[language], lang: language });
                  }}
                  className="px-3 py-1 rounded-full text-xs font-bold bg-[#FF6E42] text-white cursor-pointer"
                >
                  {isId ? 'Masih bingung? Lihat Solusi →' : 'Still stuck? Show Solution →'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setHintStage(0)}
                className="px-3 py-1 rounded-full text-xs font-bold bg-white text-[#4F657A] cursor-pointer"
              >
                {isId ? 'Tutup' : 'Close'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {outcome === 'playing' && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-white/90 text-xs font-bold text-[#1F2E3D] shadow-sm whitespace-nowrap">
          📌 {isId ? 'Ketuk cincin pasak dengan urutan yang tepat!' : 'Tap pin rings in the right order!'}
        </div>
      )}

      {/* Win Celebration */}
      <AnimatePresence>
        {outcome === 'won' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-40 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(18, 62, 82, 0.56)', backdropFilter: 'blur(6px)' }}
          >
            <motion.div
              initial={{ scale: 0.75, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-sm rounded-[34px] bg-white p-7 text-center shadow-2xl border-4 border-[#FFE066] space-y-4"
            >
              <div className="flex items-center justify-center gap-2">
                {[0, 1, 2].map((i) => (
                  <Star key={i} className="w-10 h-10" fill="#FFCA3A" color="#D99B00" />
                ))}
              </div>
              <h2 className="text-3xl font-bold text-[#1F2E3D]" style={{ fontFamily: 'var(--font-display)' }}>
                {isId ? 'Pasak Tepat Sasaran!' : 'Clever Pin Pull!'}
              </h2>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setResetCounter((c) => c + 1)}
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
