import { useEffect, useRef, useState, type JSX } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Lightbulb, Play, RotateCcw, Sparkles, Star } from 'lucide-react';
import { audioManager } from '../../audio/audioManager';
import type { Language } from '../../types/game';
import type { DrawBridgeLevelSpec } from './drawBridgeLevels';
import {
  drawBabyOrangutan,
  drawDetailedFruit,
  drawNusantaraCanvasBackdrop,
} from './nusantaraCanvasArt';

interface Pt {
  x: number;
  y: number;
}

export function DrawBridgeCanvas({
  level,
  language,
  onExit,
  onNext,
  onComplete,
}: {
  level: DrawBridgeLevelSpec;
  language: Language;
  onExit: () => void;
  onNext?: () => void;
  onComplete: (starsEarned: number) => void;
}): JSX.Element {
  const isId = language === 'id';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'drawing' | 'rolling' | 'won'>('drawing');
  const [inkPct, setInkPct] = useState(100);
  const [hintStage, setHintStage] = useState<0 | 1 | 2>(0);
  const [stuckNudge, setStuckNudge] = useState(false);
  const [failCount, setFailCount] = useState(0);
  const [resetCounter, setResetCounter] = useState(0);

  const phaseRef = useRef<'drawing' | 'rolling' | 'won'>('drawing');
  phaseRef.current = phase;
  const hintStageRef = useRef<0 | 1 | 2>(0);
  hintStageRef.current = hintStage;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const launchTriggerRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setPhase('drawing');
    setInkPct(100);
  }, [level.id, resetCounter]);

  useEffect(() => {
    setHintStage(0);
    setStuckNudge(false);
    setFailCount(0);
  }, [level.id]);

  useEffect(() => {
    if (phase === 'won' || hintStage > 0) {
      setStuckNudge(false);
      return;
    }
    if (failCount >= 2) {
      setStuckNudge(true);
      return;
    }
    const t = window.setTimeout(() => setStuckNudge(true), 16000);
    return () => window.clearTimeout(t);
  }, [phase, hintStage, failCount, level.id]);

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

    const safeTop = Math.max(102, H * 0.13);
    const safeBottom = Math.max(54, H * 0.07);
    const playH = Math.max(240, H - safeTop - safeBottom);
    const toY = (ny: number) => safeTop + ny * playH;

    const fruitR = Math.max(19, Math.min(25, Math.min(W, playH) * 0.048));
    const fruit = {
      x: level.fruitStart.x * W,
      y: toY(level.fruitStart.y),
      vx: 0,
      vy: 0,
      active: true,
    };

    const goal = {
      x: level.goalPos.x * W,
      y: toY(level.goalPos.y),
      chewTimer: 0,
      sadTimer: 0,
      blinkTimer: 2.0,
    };

    const platforms = level.platforms.map((p) => ({
      x1: p.x1 * W,
      y1: toY(p.y1),
      x2: p.x2 * W,
      y2: toY(p.y2),
    }));

    const spikes = (level.spikes ?? []).map((sp) => ({
      x: sp.x * W,
      y: toY(sp.y),
      r: (sp.r ?? 0.05) * Math.min(W, playH),
    }));

    const strokes: Pt[][] = [];
    let currentStroke: Pt[] | null = null;
    let usedInkPx = 0;
    const maxInkPx = level.maxInk * Math.max(W, H * 0.7);
    let failTimer: number | null = null;

    const launchFruit = () => {
      if (phaseRef.current !== 'drawing') return;
      audioManager.playSfx('pop');
      setPhase('rolling');
      phaseRef.current = 'rolling';
    };
    launchTriggerRef.current = launchFruit;

    const getXY = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (phaseRef.current !== 'drawing') return;
      audioManager.unlock();
      if (usedInkPx >= maxInkPx) return;
      const pt = getXY(e);
      currentStroke = [pt];
      strokes.push(currentStroke);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!currentStroke || phaseRef.current !== 'drawing') return;
      const pt = getXY(e);
      const last = currentStroke[currentStroke.length - 1];
      const seg = Math.hypot(pt.x - last.x, pt.y - last.y);
      if (seg < 6) return;
      if (usedInkPx + seg > maxInkPx) {
        currentStroke = null;
        return;
      }
      currentStroke.push(pt);
      usedInkPx += seg;
      setInkPct(Math.max(0, Math.round(((maxInkPx - usedInkPx) / maxInkPx) * 100)));
    };

    const handlePointerUp = () => {
      if (!currentStroke) return;
      const drawnLen = currentStroke.length;
      currentStroke = null;
      // Auto-launch smoothly right after drawing a real bamboo bridge!
      if (drawnLen >= 4 && phaseRef.current === 'drawing') {
        launchFruit();
      }
    };

    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    const collideSegment = (x1: number, y1: number, x2: number, y2: number, thick: number) => {
      const abx = x2 - x1;
      const aby = y2 - y1;
      const lenSq = abx * abx + aby * aby || 1;
      const t = Math.max(0, Math.min(1, ((fruit.x - x1) * abx + (fruit.y - y1) * aby) / lenSq));
      const cx = x1 + abx * t;
      const cy = y1 + aby * t;
      const dx = fruit.x - cx;
      const dy = fruit.y - cy;
      const dist = Math.hypot(dx, dy);
      const minDist = fruitR + thick;
      if (dist < minDist) {
        const nx = dist > 0.001 ? dx / dist : 0;
        const ny = dist > 0.001 ? dy / dist : -1;
        fruit.x = cx + nx * minDist;
        fruit.y = cy + ny * minDist;
        const vn = fruit.vx * nx + fruit.vy * ny;
        if (vn < 0) {
          // Smooth bamboo roll (minimal bounce + controlled speed so it lands accurately!)
          fruit.vx -= 1.08 * vn * nx;
          fruit.vy -= 1.08 * vn * ny;
          fruit.vx = Math.max(-4.6, Math.min(4.6, fruit.vx * 0.99));
        }
      }
    };

    let animId = 0;
    let time = 0;
    let stagnantTicks = 0;

    const triggerFail = () => {
      if (!fruit.active) return;
      fruit.active = false;
      goal.sadTimer = 1.2;
      audioManager.playSfx('gentle-nudge');
      setFailCount((c) => c + 1);
      failTimer = window.setTimeout(() => setResetCounter((c) => c + 1), 850);
    };

    const render = () => {
      animId = window.requestAnimationFrame(render);
      time += 0.016;
      goal.blinkTimer -= 0.016;
      if (goal.blinkTimer < 0) goal.blinkTimer = 2.4 + Math.random() * 2;
      if (goal.chewTimer > 0) goal.chewTimer -= 0.016;
      if (goal.sadTimer > 0) goal.sadTimer -= 0.016;

      if (phaseRef.current === 'rolling' && fruit.active) {
        for (let sub = 0; sub < 4; sub++) {
          fruit.vy += 0.11;
          fruit.x += fruit.vx;
          fruit.y += fruit.vy;
          if (fruit.y < safeTop + fruitR) {
            fruit.y = safeTop + fruitR;
            if (fruit.vy < 0) fruit.vy *= -0.35;
          }

          // Collide with fixed wooden platforms
          for (const p of platforms) {
            collideSegment(p.x1, p.y1, p.x2, p.y2, 8);
          }

          // Collide with player's hand-drawn bamboo strokes!
          for (const stroke of strokes) {
            for (let i = 0; i < stroke.length - 1; i++) {
              collideSegment(stroke[i].x, stroke[i].y, stroke[i + 1].x, stroke[i + 1].y, 7);
            }
          }
        }

        // Check spiky durians
        for (const sp of spikes) {
          if (Math.hypot(fruit.x - sp.x, fruit.y - sp.y) < fruitR + sp.r * 0.85) {
            triggerFail();
            break;
          }
        }

        // Check goal Orangutan!
        if (fruit.active && Math.hypot(fruit.x - goal.x, fruit.y - goal.y) < fruitR + 44) {
          fruit.active = false;
          goal.chewTimer = 2.0;
          audioManager.playSfx('celebrate');
          setPhase('won');
          phaseRef.current = 'won';
          onCompleteRef.current(inkPct > 45 ? 3 : inkPct > 20 ? 2 : 1);
        }

        // Fell off screen or got completely stuck in a dip
        if (fruit.active && (fruit.y > H + 60 || fruit.x < -60 || fruit.x > W + 60)) {
          triggerFail();
        } else if (fruit.active && Math.hypot(fruit.vx, fruit.vy) < 0.18) {
          stagnantTicks++;
          if (stagnantTicks > 130) {
            triggerFail();
          }
        } else {
          stagnantTicks = 0;
        }
      }

      // === DRAW FRAME ===
      drawNusantaraCanvasBackdrop(ctx, W, H, level.theme, time);

      // Fixed wooden cliff platforms
      for (const p of platforms) {
        const ang = Math.atan2(p.y2 - p.y1, p.x2 - p.x1);
        const len = Math.hypot(p.x2 - p.x1, p.y2 - p.y1);
        ctx.save();
        ctx.translate(p.x1, p.y1);
        ctx.rotate(ang);
        ctx.fillStyle = '#7A471A';
        ctx.strokeStyle = '#47270A';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-6, -8, len + 12, 16, 8);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#D99E4E';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(4, -3);
        ctx.lineTo(len - 4, -3);
        ctx.stroke();
        ctx.restore();
      }

      // Spiky Durians
      for (const sp of spikes) {
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.rotate(time * 0.7);
        ctx.fillStyle = '#738C28';
        ctx.strokeStyle = '#3F4F11';
        ctx.lineWidth = 3;
        ctx.beginPath();
        const teeth = 12;
        for (let i = 0; i < teeth * 2; i++) {
          const rad = i % 2 === 0 ? sp.r * 1.15 : sp.r * 0.74;
          const a = (i * Math.PI) / teeth;
          ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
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

      // Blueprint dotted bamboo guide when Hint is open!
      if (hintStageRef.current > 0 && phaseRef.current === 'drawing' && level.guideStroke.length >= 2) {
        ctx.save();
        ctx.strokeStyle = '#FFFDF5';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.setLineDash([12, 12]);
        ctx.lineDashOffset = -time * 32;
        ctx.beginPath();
        ctx.moveTo(level.guideStroke[0].x * W, toY(level.guideStroke[0].y));
        for (let i = 1; i < level.guideStroke.length; i++) {
          ctx.lineTo(level.guideStroke[i].x * W, toY(level.guideStroke[i].y));
        }
        ctx.stroke();
        ctx.restore();
      }

      // Draw Player's Hand-Drawn Textured Bamboo Strokes!
      for (const stroke of strokes) {
        if (stroke.length < 2) continue;
        // Dark bamboo outline
        ctx.strokeStyle = '#3F6320';
        ctx.lineWidth = 17;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(stroke[0].x, stroke[0].y);
        for (let i = 1; i < stroke.length; i++) ctx.lineTo(stroke[i].x, stroke[i].y);
        ctx.stroke();

        // Bright golden-green bamboo stalk fill
        ctx.strokeStyle = '#7EC850';
        ctx.lineWidth = 11;
        ctx.stroke();

        // Bamboo highlight rib
        ctx.strokeStyle = '#D9F99D';
        ctx.lineWidth = 3.5;
        ctx.setLineDash([16, 10]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Bamboo Dispenser Basket holding fruit before drop
      ctx.save();
      ctx.translate(level.fruitStart.x * W, toY(level.fruitStart.y));
      ctx.strokeStyle = '#8C5320';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -14, fruitR + 8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.restore();

      // Baby Orangutan
      drawBabyOrangutan(ctx, goal.x, goal.y, fruit.x, fruit.y, {
        excited: fruit.active && Math.hypot(fruit.x - goal.x, fruit.y - goal.y) < 165,
        chewTimer: goal.chewTimer,
        sadTimer: goal.sadTimer,
        blinkTimer: goal.blinkTimer,
        time,
      });

      // Rolling Tropical Fruit
      if (fruit.active) {
        const hoverY = phaseRef.current === 'drawing' ? Math.sin(time * 4) * 3 : 0;
        drawDetailedFruit(ctx, fruit.x, fruit.y + hoverY, fruitR, level.fruitType, false);
      }
    };

    render();

    return () => {
      window.cancelAnimationFrame(animId);
      if (failTimer !== null) window.clearTimeout(failTimer);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [level, resetCounter]);

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden select-none bg-[#3EB8F0]">
      <canvas
        ref={canvasRef}
        data-testid="draw-bridge-canvas"
        className="w-full h-full block touch-none cursor-crosshair"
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

        {/* Bamboo Ink Meter + Title */}
        <div className="flex flex-col items-center gap-1">
          <div className="px-4 py-1 rounded-full bg-white/95 shadow-md border-2 border-white text-xs sm:text-sm font-bold text-[#1F2E3D]" style={{ fontFamily: 'var(--font-display)' }}>
            ✏️ {level.title[language]}
          </div>
          <div className="w-36 h-3 rounded-full bg-white/85 border border-white overflow-hidden shadow-inner">
            <div
              className="h-full transition-all duration-150 rounded-full"
              style={{ width: `${inkPct}%`, backgroundColor: '#56B847' }}
            />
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

      {/* Hint Card */}
      <AnimatePresence>
        {hintStage > 0 && phase !== 'won' && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-22 left-1/2 -translate-x-1/2 z-20 max-w-md w-[92%] px-4 py-3 rounded-3xl bg-[#FFF7CC] border-3 border-white shadow-xl text-center space-y-1.5"
          >
            <div className="text-xs sm:text-sm font-bold text-[#2B2108]">
              {hintStage === 1 ? `💡 ${level.hint[language]}` : `🔑 ${level.solution[language]}`}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Gesture Guide & Optional Drop Trigger */}
      {phase === 'drawing' && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          <div className="px-4 py-1.5 rounded-full bg-white/90 text-xs font-bold text-[#1F2E3D] shadow-sm whitespace-nowrap">
            🎋 {isId ? 'Gambar jembatan bambu pakai jari!' : 'Draw a bamboo bridge with your finger!'}
          </div>
          {inkPct < 100 && (
            <button
              type="button"
              onClick={() => launchTriggerRef.current?.()}
              className="btn-toy-mint px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isId ? 'Jalan!' : 'Go!'}</span>
            </button>
          )}
        </div>
      )}

      {/* Win Modal */}
      <AnimatePresence>
        {phase === 'won' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-40 flex items-center justify-center p-4"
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
                {isId ? 'Jembatan Bambu Keren!' : 'Awesome Bamboo Bridge!'}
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
