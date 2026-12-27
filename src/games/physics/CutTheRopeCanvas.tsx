import { useEffect, useRef, useState, type JSX } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Lightbulb, RotateCcw, Sparkles, Star } from 'lucide-react';
import { audioManager } from '../../audio/audioManager';
import type { Language } from '../../types/game';
import type { CutTheRopeLevelSpec } from './cutTheRopeLevels';
import {
  drawAnimatedAirBlower,
  drawBabyOrangutan,
  drawDetailedFruit,
  drawNusantaraCanvasBackdrop,
} from '../puzzles/nusantaraCanvasArt';

interface VerletNode {
  x: number;
  y: number;
  oldX: number;
  oldY: number;
  pinned?: boolean;
}

interface SimRope {
  nodes: VerletNode[];
  segLen: number;
  cut: boolean;
  fade: number;
  anchorX: number;
  anchorY: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface SlashPoint {
  x: number;
  y: number;
  life: number;
}

function segmentsIntersect(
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

export function CutTheRopeCanvas({
  level,
  language,
  onExit,
  onNext,
  onComplete,
}: {
  level: CutTheRopeLevelSpec;
  language: Language;
  onExit: () => void;
  onNext?: () => void;
  onComplete: (starsEarned: number) => void;
}): JSX.Element {
  const isId = language === 'id';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [starsCollected, setStarsCollected] = useState(0);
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
    setStarsCollected(0);
    setOutcome('playing');
  }, [level.id, resetCounter]);

  useEffect(() => {
    setHintStage(0);
    setStuckNudge(false);
    setFailCount(0);
  }, [level.id]);

  // Auto-detect when player is stuck (18s playing or 2+ misses) and pulse the Hint button
  useEffect(() => {
    if (outcome !== 'playing' || hintStage > 0) {
      setStuckNudge(false);
      return;
    }
    if (failCount >= 2) {
      setStuckNudge(true);
      return;
    }
    const timer = window.setTimeout(() => setStuckNudge(true), 18000);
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

    // Playfield safe area strictly BELOW the top HUD buttons (Home / Stars / Hint / Restart)
    // and ABOVE the bottom gesture pill so balls/bubbles NEVER cover buttons on portrait phones!
    const safeTop = Math.max(106, H * 0.14);
    const safeBottom = Math.max(52, H * 0.07);
    const playH = Math.max(240, H - safeTop - safeBottom);
    const toY = (ny: number) => safeTop + ny * playH;

    // Fruit physics state
    const fruitR = Math.max(20, Math.min(27, Math.min(W, playH) * 0.052));
    const fruit = {
      x: level.fruitStart.x * W,
      y: toY(level.fruitStart.y),
      oldX: level.fruitStart.x * W,
      oldY: toY(level.fruitStart.y),
      inBubble: false,
      eaten: false,
      failed: false,
    };

    const charPos = {
      x: level.characterPos.x * W,
      y: toY(level.characterPos.y),
      chewTimer: 0,
      sadTimer: 0,
      blinkTimer: 2.2,
    };

    // Build Verlet ropes
    const SEGMENTS = 10;
    const ropes: SimRope[] = level.ropes.map((r) => {
      const ax = r.anchorX * W;
      const ay = toY(r.anchorY);
      const totalLen = r.length * playH;
      const segLen = Math.max(8, totalLen / SEGMENTS);
      const nodes: VerletNode[] = [];
      for (let i = 0; i <= SEGMENTS; i++) {
        const t = i / SEGMENTS;
        const nx = ax + (fruit.x - ax) * t;
        const ny = ay + (fruit.y - ay) * t;
        nodes.push({ x: nx, y: ny, oldX: nx, oldY: ny, pinned: i === 0 });
      }
      return { nodes, segLen, cut: false, fade: 1, anchorX: ax, anchorY: ay };
    });

    const stars = level.stars.map((s) => ({
      x: s.x * W,
      y: toY(s.y),
      collected: false,
      pulse: Math.random() * Math.PI * 2,
    }));

    const bubbles = (level.bubbles ?? []).map((b) => ({
      x: b.x * W,
      y: toY(b.y),
      r: (b.radius ?? 0.08) * Math.min(W, playH),
      active: true,
    }));

    const blowers = (level.blowers ?? []).map((bl) => ({
      x: bl.x * W,
      y: toY(bl.y),
      dir: bl.dir,
      puffTimer: 0,
    }));

    const ramps = (level.ramps ?? []).map((rm) => ({
      x1: rm.x1 * W,
      y1: toY(rm.y1),
      x2: rm.x2 * W,
      y2: toY(rm.y2),
    }));

    const spikes = (level.spikes ?? []).map((sp) => ({
      x: sp.x * W,
      y: toY(sp.y),
      r: (sp.radius ?? 0.05) * Math.min(W, playH),
    }));

    const particles: Particle[] = [];
    const slashTrail: SlashPoint[] = [];

    const spawnBurst = (x: number, y: number, color: string, count = 16) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 2.2 + Math.random() * 5.2;
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.5,
          color,
          size: 4 + Math.random() * 5,
          life: 1,
          maxLife: 0.65 + Math.random() * 0.4,
        });
      }
    };

    // Pointer slicing & interactive bubble/blower taps
    let pointerDown = false;
    let lastPx = 0;
    let lastPy = 0;

    const getCanvasXY = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (fruit.eaten || fruit.failed) return;
      audioManager.unlock();
      const { x, y } = getCanvasXY(e);
      pointerDown = true;
      lastPx = x;
      lastPy = y;

      // 1. Check tapping active bubble around fruit -> POP!
      if (fruit.inBubble && Math.hypot(x - fruit.x, y - fruit.y) < fruitR * 2.2) {
        fruit.inBubble = false;
        audioManager.playSfx('pop');
        spawnBurst(fruit.x, fruit.y, '#B2F5FF', 18);
        return;
      }

      // 2. Check tapping a bamboo air blower -> PUFF WIND!
      for (const bl of blowers) {
        if (Math.hypot(x - bl.x, y - bl.y) < 48) {
          bl.puffTimer = 0.55;
          audioManager.playSfx('sail');
          const blowPower = Math.max(9.5, W * 0.022);
          const pushX = bl.dir === 'right' ? blowPower : bl.dir === 'left' ? -blowPower : 0;
          const pushY = bl.dir === 'up' ? -blowPower : -1.2;
          fruit.oldX -= pushX;
          fruit.oldY -= pushY;
          for (let i = 0; i < 12; i++) {
            particles.push({
              x: bl.x + (bl.dir === 'right' ? 28 : -28),
              y: bl.y + (Math.random() - 0.5) * 28,
              vx: bl.dir === 'right' ? 7 + Math.random() * 5 : bl.dir === 'left' ? -(7 + Math.random() * 5) : (Math.random() - 0.5) * 3,
              vy: bl.dir === 'up' ? -(7 + Math.random() * 4) : (Math.random() - 0.5) * 2,
              color: '#FFFFFF',
              size: 5 + Math.random() * 4,
              life: 1,
              maxLife: 0.45,
            });
          }
          return;
        }
      }

      slashTrail.push({ x, y, life: 1 });
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!pointerDown || fruit.eaten || fruit.failed) return;
      const { x, y } = getCanvasXY(e);
      slashTrail.push({ x, y, life: 1 });

      // Check rope slicing between (lastPx, lastPy) -> (x, y)
      for (const rope of ropes) {
        if (rope.cut) continue;
        for (let i = 0; i < rope.nodes.length - 1; i++) {
          const a = rope.nodes[i];
          const b = rope.nodes[i + 1];
          if (segmentsIntersect(lastPx, lastPy, x, y, a.x, a.y, b.x, b.y)) {
            rope.cut = true;
            audioManager.playSfx('tap');
            spawnBurst((a.x + b.x) / 2, (a.y + b.y) / 2, '#FFF2B2', 10);
            break;
          }
        }
      }

      lastPx = x;
      lastPy = y;
    };

    const handlePointerUp = () => {
      pointerDown = false;
    };

    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    let animId = 0;
    let time = 0;
    let failResetTimer: number | null = null;

    const stepPhysics = () => {
      if (fruit.eaten || fruit.failed) return;

      const gravity = fruit.inBubble ? -0.22 : 0.48;
      const damping = fruit.inBubble ? 0.96 : 0.992;

      const vx = (fruit.x - fruit.oldX) * damping;
      const vy = (fruit.y - fruit.oldY) * damping;
      fruit.oldX = fruit.x;
      fruit.oldY = fruit.y;
      fruit.x += vx;
      fruit.y += vy + gravity;

      // Soft wall bounds so fruit stays inside screen horizontally
      if (fruit.x < fruitR + 8) {
        fruit.x = fruitR + 8;
        fruit.oldX = fruit.x + vx * 0.5;
      } else if (fruit.x > W - fruitR - 8) {
        fruit.x = W - fruitR - 8;
        fruit.oldX = fruit.x + vx * 0.5;
      }

      // Universal top ceiling strictly below top HUD bamboo frame (both bubble & bounce!)
      const minCeilingY = safeTop + (fruit.inBubble ? fruitR * 1.65 : fruitR + 8);
      if (fruit.y < minCeilingY) {
        fruit.y = minCeilingY;
        fruit.oldY = fruit.inBubble ? fruit.y : fruit.y + vy * 0.45;
      }

      // Update ropes & solve constraints
      for (const rope of ropes) {
        if (rope.cut) {
          rope.fade = Math.max(0, rope.fade - 0.045);
          for (let i = 1; i < rope.nodes.length; i++) {
            const n = rope.nodes[i];
            n.y += 4;
          }
          continue;
        }
        // Verlet step for interior nodes
        for (let i = 1; i < rope.nodes.length - 1; i++) {
          const n = rope.nodes[i];
          const nvx = (n.x - n.oldX) * 0.985;
          const nvy = (n.y - n.oldY) * 0.985;
          n.oldX = n.x;
          n.oldY = n.y;
          n.x += nvx;
          n.y += nvy + 0.35;
        }
      }

      // Constraint iterations (tight, silky Cut-the-Rope swing!)
      for (let iter = 0; iter < 12; iter++) {
        for (const rope of ropes) {
          if (rope.cut) continue;
          const lastIdx = rope.nodes.length - 1;
          rope.nodes[0].x = rope.anchorX;
          rope.nodes[0].y = rope.anchorY;
          rope.nodes[lastIdx].x = fruit.x;
          rope.nodes[lastIdx].y = fruit.y;

          for (let i = 0; i < lastIdx; i++) {
            const a = rope.nodes[i];
            const b = rope.nodes[i + 1];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy) || 0.001;
            const diff = (dist - rope.segLen) / dist;

            if (i === 0) {
              b.x -= dx * diff;
              b.y -= dy * diff;
            } else if (i + 1 === lastIdx) {
              // Pull both rope node and fruit realistically!
              a.x += dx * diff * 0.25;
              a.y += dy * diff * 0.25;
              fruit.x -= dx * diff * 0.75;
              fruit.y -= dy * diff * 0.75;
              b.x = fruit.x;
              b.y = fruit.y;
            } else {
              a.x += dx * diff * 0.5;
              a.y += dy * diff * 0.5;
              b.x -= dx * diff * 0.5;
              b.y -= dy * diff * 0.5;
            }
          }
        }
      }

      // Bouncy wooden ramp collisions
      for (const rm of ramps) {
        const abx = rm.x2 - rm.x1;
        const aby = rm.y2 - rm.y1;
        const lenSq = abx * abx + aby * aby || 1;
        const t = Math.max(0, Math.min(1, ((fruit.x - rm.x1) * abx + (fruit.y - rm.y1) * aby) / lenSq));
        const cx = rm.x1 + abx * t;
        const cy = rm.y1 + aby * t;
        const dx = fruit.x - cx;
        const dy = fruit.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < fruitR + 8) {
          const nx = dx / (dist || 1);
          const ny = dy / (dist || 1);
          fruit.x = cx + nx * (fruitR + 9);
          fruit.y = cy + ny * (fruitR + 9);
          const curVx = fruit.x - fruit.oldX;
          const curVy = fruit.y - fruit.oldY;
          const dot = curVx * nx + curVy * ny;
          if (dot < 0) {
            const bounce = 1.35;
            fruit.oldX = fruit.x - (curVx - bounce * dot * nx);
            fruit.oldY = fruit.y - (curVy - bounce * dot * ny);
            audioManager.playSfx('pop');
            spawnBurst(cx, cy, '#FFE066', 8);
          }
        }
      }

      // Catch floating bubbles
      for (const b of bubbles) {
        if (!b.active) continue;
        if (Math.hypot(fruit.x - b.x, fruit.y - b.y) < b.r + fruitR * 0.6) {
          b.active = false;
          fruit.inBubble = true;
          audioManager.playSfx('pop');
          spawnBurst(b.x, b.y, '#99F0FF', 10);
        }
      }

      // Collect golden stars
      let earned = 0;
      for (const st of stars) {
        if (!st.collected && Math.hypot(fruit.x - st.x, fruit.y - st.y) < fruitR + 24) {
          st.collected = true;
          audioManager.playSfx('success');
          spawnBurst(st.x, st.y, '#FFCA3A', 16);
        }
        if (st.collected) earned += 1;
      }
      setStarsCollected((prev) => (prev !== earned ? earned : prev));

      // Check spiky durian hazard
      for (const sp of spikes) {
        if (Math.hypot(fruit.x - sp.x, fruit.y - sp.y) < fruitR + sp.r * 0.85) {
          fruit.failed = true;
          charPos.sadTimer = 1;
          audioManager.playSfx('gentle-nudge');
          spawnBurst(fruit.x, fruit.y, '#FF6E42', 20);
          setFailCount((c) => c + 1);
          failResetTimer = window.setTimeout(() => setResetCounter((c) => c + 1), 850);
          return;
        }
      }

      // Check feeding Baby Orangutan -> WIN!
      if (Math.hypot(fruit.x - charPos.x, fruit.y - charPos.y) < fruitR + 42) {
        fruit.eaten = true;
        charPos.chewTimer = 2.0;
        audioManager.playSfx('celebrate');
        spawnBurst(charPos.x, charPos.y - 12, '#FFCA3A', 26);
        spawnBurst(charPos.x, charPos.y - 12, '#FF6E42', 18);
        setOutcome('won');
        onCompleteRef.current(Math.max(1, earned));
        return;
      }

      // Fell off bottom -> gentle quick auto-retry!
      if (fruit.y > H + 70) {
        fruit.failed = true;
        charPos.sadTimer = 1;
        audioManager.playSfx('gentle-nudge');
        setFailCount((c) => c + 1);
        failResetTimer = window.setTimeout(() => setResetCounter((c) => c + 1), 700);
      }
    };

    const drawStar = (x: number, y: number, r: number, rot: number, fill: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a1 = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const a2 = a1 + Math.PI / 5;
        ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
        ctx.lineTo(Math.cos(a2) * (r * 0.46), Math.sin(a2) * (r * 0.46));
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      ctx.restore();
    };

    const drawOrangutan = () => {
      const distToFruit = Math.hypot(fruit.x - charPos.x, fruit.y - charPos.y);
      const excited = !fruit.eaten && !fruit.failed && distToFruit < 155;
      drawBabyOrangutan(ctx, charPos.x, charPos.y, fruit.x, fruit.y, {
        excited,
        chewTimer: charPos.chewTimer,
        sadTimer: charPos.sadTimer,
        blinkTimer: charPos.blinkTimer,
        time,
      });
    };

    const drawFruit = () => {
      if (fruit.eaten || fruit.failed) return;
      drawDetailedFruit(ctx, fruit.x, fruit.y, fruitR, level.fruitType, fruit.inBubble);
    };

    const render = () => {
      animId = window.requestAnimationFrame(render);
      time += 0.016;
      charPos.blinkTimer -= 0.016;
      if (charPos.blinkTimer < 0) charPos.blinkTimer = 2.6 + Math.random() * 2.5;
      if (charPos.chewTimer > 0) charPos.chewTimer -= 0.016;
      if (charPos.sadTimer > 0) charPos.sadTimer -= 0.016;

      stepPhysics();

      // Rich animated Nusantara cultural backdrop (Rumah Gadang, Borobudur, Pura Bali, Batik Mega Mendung)
      drawNusantaraCanvasBackdrop(ctx, W, H, level.theme, time);

      // Subtle bamboo ceiling frame separating the top HUD from the playfield
      ctx.save();
      const topBeamGrad = ctx.createLinearGradient(0, safeTop - 10, 0, safeTop + 2);
      topBeamGrad.addColorStop(0, '#B97E34');
      topBeamGrad.addColorStop(1, '#754614');
      ctx.fillStyle = topBeamGrad;
      ctx.fillRect(0, safeTop - 10, W, 10);
      ctx.fillStyle = 'rgba(255, 224, 102, 0.55)';
      ctx.fillRect(0, safeTop - 10, W, 2.5);
      ctx.restore();

      // Draw carved bamboo bouncy ramps with golden lashing bands
      for (const rm of ramps) {
        const angle = Math.atan2(rm.y2 - rm.y1, rm.x2 - rm.x1);
        const len = Math.hypot(rm.x2 - rm.x1, rm.y2 - rm.y1);
        ctx.save();
        ctx.translate(rm.x1, rm.y1);
        ctx.rotate(angle);
        // Bamboo plank shadow
        ctx.fillStyle = 'rgba(31,46,61,0.22)';
        ctx.beginPath();
        ctx.roundRect(-2, -4, len + 4, 22, 10);
        ctx.fill();
        // Main bamboo body
        const bGrad = ctx.createLinearGradient(0, -10, 0, 10);
        bGrad.addColorStop(0, '#D9A74A');
        bGrad.addColorStop(0.5, '#A86D26');
        bGrad.addColorStop(1, '#754614');
        ctx.fillStyle = bGrad;
        ctx.strokeStyle = '#522E0B';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-6, -10, len + 12, 20, 10);
        ctx.fill();
        ctx.stroke();
        // Bamboo joints & golden bounce strip
        ctx.strokeStyle = '#FFE066';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(4, -5);
        ctx.lineTo(len - 4, -5);
        ctx.stroke();
        ctx.strokeStyle = '#5C330E';
        ctx.lineWidth = 3;
        for (let sx = len * 0.25; sx < len; sx += len * 0.25) {
          ctx.beginPath();
          ctx.moveTo(sx, -10);
          ctx.lineTo(sx, 10);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw spiky durian hazards
      for (const sp of spikes) {
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.rotate(time * 0.5);
        ctx.fillStyle = '#738C28';
        ctx.strokeStyle = '#435412';
        ctx.lineWidth = 3;
        ctx.beginPath();
        const teeth = 12;
        for (let i = 0; i < teeth * 2; i++) {
          const r = i % 2 === 0 ? sp.r * 1.15 : sp.r * 0.72;
          const a = (i * Math.PI) / teeth;
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Little grumpy durian eyes so kids know to avoid it!
        ctx.fillStyle = '#FFFDF8';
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

      // Draw floating waiting bubbles
      for (const b of bubbles) {
        if (!b.active) continue;
        const by = b.y + Math.sin(time * 2.5 + b.x) * 4;
        ctx.fillStyle = 'rgba(160, 240, 255, 0.35)';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(b.x, by, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Draw realistic animated accordion bellows air blowers!
      for (const bl of blowers) {
        if (bl.puffTimer > 0) bl.puffTimer = Math.max(0, bl.puffTimer - 0.016);
        const puffProgress = Math.min(1, bl.puffTimer / 0.55);
        drawAnimatedAirBlower(ctx, bl.x, bl.y, bl.dir, puffProgress, time);
      }

      // Draw collectible spinning stars
      for (const st of stars) {
        if (st.collected) continue;
        const pulse = 1 + Math.sin(time * 4 + st.pulse) * 0.1;
        drawStar(st.x, st.y, 20 * pulse, Math.sin(time * 2 + st.pulse) * 0.18, '#FFCA3A');
      }

      // Draw Verlet ropes & wooden pins
      for (const rope of ropes) {
        if (rope.fade <= 0) continue;
        ctx.save();
        ctx.globalAlpha = rope.fade;
        ctx.strokeStyle = '#8C5320';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(rope.nodes[0].x, rope.nodes[0].y);
        for (let i = 1; i < rope.nodes.length; i++) {
          ctx.lineTo(rope.nodes[i].x, rope.nodes[i].y);
        }
        ctx.stroke();

        ctx.strokeStyle = '#E6B67A';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 6]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Anchor wooden peg
        ctx.fillStyle = '#FF6E42';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(rope.anchorX, rope.anchorY, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      drawOrangutan();
      drawFruit();

      // Visual Scissor-Cut Guide when Hint is active and target rope is still uncut!
      if (hintStageRef.current > 0 && !fruit.eaten && !fruit.failed) {
        const targetIdx = level.firstCutRopeIndex ?? 0;
        const targetRope =
          ropes[targetIdx] && !ropes[targetIdx].cut
            ? ropes[targetIdx]
            : ropes.find((r) => !r.cut);
        if (targetRope) {
          const midNode = targetRope.nodes[Math.floor(targetRope.nodes.length / 2)];
          const pulse = Math.sin(time * 6) * 8;
          ctx.save();
          ctx.strokeStyle = '#FFFDF5';
          ctx.lineWidth = 4;
          ctx.setLineDash([7, 6]);
          ctx.beginPath();
          ctx.moveTo(midNode.x - 36 + pulse * 0.4, midNode.y - 10);
          ctx.lineTo(midNode.x + 36 + pulse * 0.4, midNode.y + 10);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = '24px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('✂️', midNode.x - 42 + pulse * 0.5, midNode.y - 12);
          ctx.restore();
        }
      }

      // Draw glowing finger-slash blade trail
      for (let i = slashTrail.length - 1; i >= 0; i--) {
        slashTrail[i].life -= 0.08;
        if (slashTrail[i].life <= 0) slashTrail.splice(i, 1);
      }
      if (slashTrail.length > 1) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(slashTrail[0].x, slashTrail[0].y);
        for (let i = 1; i < slashTrail.length; i++) {
          ctx.lineTo(slashTrail[i].x, slashTrail[i].y);
        }
        ctx.stroke();
      }

      // Update & draw sparkle particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.life -= 0.016 / p.maxLife;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    render();

    return () => {
      window.cancelAnimationFrame(animId);
      if (failResetTimer !== null) window.clearTimeout(failResetTimer);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [level, resetCounter]);

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden select-none bg-[#5CD1FF]">
      <canvas
        ref={canvasRef}
        data-testid="cut-the-rope-canvas"
        className="w-full h-full block touch-none cursor-crosshair"
      />

      {/* Top Vibrant Toy HUD */}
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

        {/* Star Meter + Level Title */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/95 shadow-md border-2 border-white">
            {[0, 1, 2].map((i) => (
              <Star
                key={i}
                className="w-6 h-6 transition-transform"
                fill={i < starsCollected ? '#FFCA3A' : '#E2EEF4'}
                color={i < starsCollected ? '#D99B00' : '#B5CBD8'}
              />
            ))}
          </div>
          <span
            className="text-xs sm:text-sm font-bold text-[#1F2E3D] px-3 py-0.5 rounded-full bg-white/85 shadow-sm"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {level.title[language]}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2 relative">
          <AnimatePresence>
            {stuckNudge && hintStage === 0 && outcome === 'playing' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, x: 8 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="hidden sm:block px-3 py-1 rounded-full bg-[#FFE066] text-[#2B2108] text-xs font-bold shadow-md border-2 border-white whitespace-nowrap"
              >
                {isId ? 'Bingung? Ketuk 💡' : 'Stuck? Tap 💡'}
              </motion.div>
            )}
          </AnimatePresence>
          <motion.button
            type="button"
            animate={
              stuckNudge && hintStage === 0 && outcome === 'playing'
                ? { scale: [1, 1.14, 1], rotate: [0, -8, 8, 0] }
                : undefined
            }
            transition={{ duration: 1.1, repeat: Infinity }}
            onClick={() => {
              audioManager.playSfx('tap');
              setStuckNudge(false);
              const nextStage: 0 | 1 | 2 = hintStage === 0 ? 1 : hintStage === 1 ? 2 : 0;
              setHintStage(nextStage);
              if (nextStage === 1) {
                void audioManager.speak({ text: level.hint[language], lang: language });
              } else if (nextStage === 2 && level.solution) {
                void audioManager.speak({ text: level.solution[language], lang: language });
              }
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

      {/* 2-Stage Progressive Hint Card */}
      <AnimatePresence>
        {hintStage > 0 && outcome === 'playing' && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-24 left-1/2 -translate-x-1/2 z-20 max-w-md w-[92%] px-4 py-3 rounded-3xl bg-[#FFF7CC] border-3 border-white shadow-xl text-center space-y-2"
          >
            <div className="text-sm font-bold text-[#2B2108]">
              {hintStage === 1
                ? `💡 ${level.hint[language]}`
                : `🔑 ${(level.solution ?? level.hint)[language]}`}
            </div>
            <div className="flex items-center justify-center gap-2">
              {hintStage === 1 && level.solution && (
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('tap');
                    setHintStage(2);
                    void audioManager.speak({ text: level.solution![language], lang: language });
                  }}
                  className="px-3 py-1 rounded-full text-xs font-bold bg-[#FF6E42] text-white shadow-sm cursor-pointer"
                >
                  {isId ? 'Masih stuck? Lihat Solusi →' : 'Still stuck? Show Solution →'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setHintStage(0)}
                className="px-3 py-1 rounded-full text-xs font-bold bg-white text-[#4F657A] shadow-sm cursor-pointer"
              >
                {isId ? 'Tutup' : 'Close'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Gesture Tip */}
      {outcome === 'playing' && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-white/85 text-xs font-bold text-[#1F2E3D] shadow-sm whitespace-nowrap">
          ✂️ {isId ? 'Usap tali untuk memotong!' : 'Swipe ropes to slice!'}
        </div>
      )}

      {/* Win Celebration Modal */}
      <AnimatePresence>
        {outcome === 'won' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-40 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(20, 68, 86, 0.55)', backdropFilter: 'blur(6px)' }}
          >
            <motion.div
              initial={{ scale: 0.75, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-sm rounded-[34px] bg-white p-7 text-center shadow-2xl border-4 border-[#FFE066] space-y-4"
            >
              <div className="flex items-center justify-center gap-2">
                {[0, 1, 2].map((i) => (
                  <Star
                    key={i}
                    className="w-11 h-11"
                    fill={i < Math.max(1, starsCollected) ? '#FFCA3A' : '#E2EEF4'}
                    color={i < Math.max(1, starsCollected) ? '#D99B00' : '#B5CBD8'}
                  />
                ))}
              </div>
              <h2
                className="text-3xl font-bold text-[#1F2E3D]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {isId ? 'Nyam! Pintar Sekali!' : 'Yummy! Brilliant!'}
              </h2>
              <p className="text-sm font-semibold text-[#4F657A]">
                {isId
                  ? 'Bayi Orangutan senang sekali! Kamu berhasil menyuapinya dengan cerdas.'
                  : 'Baby Orangutan is so happy! You fed them so cleverly.'}
              </p>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('tap');
                    setResetCounter((c) => c + 1);
                  }}
                  className="btn-toy-sun flex-1 py-3.5 rounded-2xl text-base font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>{isId ? 'Ulangi' : 'Replay'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('tap');
                    (onNext ?? onExit)();
                  }}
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
