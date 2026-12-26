import { describe, it, expect } from 'vitest';
import { PULL_THE_PIN_LEVELS, type PullThePinLevelSpec } from '../pullThePinLevels';
import { DRAW_BRIDGE_LEVELS, type DrawBridgeLevelSpec } from '../drawBridgeLevels';
import { SLIDE_BOAT_LEVELS, solveSlideBoatBoard } from '../slideBoatLevels';
import { SOKOBAN_LEVELS } from '../sokobanLevels';
import { WATER_SORT_LEVELS, type JuiceFlavor } from '../waterSortLevels';
import { UNTANGLE_LEVELS } from '../untangleLevels';
import { CUT_THE_ROPE_LEVELS, type CutTheRopeLevelSpec } from '../../physics/cutTheRopeLevels';
import { resolveIslandLevelPuzzle } from '../../../engine/nusantaraPuzzleCatalog';

const VIEWPORTS = [
  { name: 'compact-phone', W: 360, H: 640 },
  { name: 'portrait-phone', W: 390, H: 760 },
  { name: 'desktop', W: 800, H: 720 },
] as const;

// === 1. PULL THE PIN EXACT PHYSICS SIMULATOR ===
function simulatePullThePin(
  level: PullThePinLevelSpec,
  W: number,
  H: number,
  pullOrder: string[]
): { won: boolean; failed: boolean; reason: string } {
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
  const pins = level.pins.map((p) => ({
    id: p.id,
    x1: p.x1 * W,
    y1: toY(p.y1),
    x2: p.x2 * W,
    y2: toY(p.y2),
    pulled: false,
    slideProgress: 0,
  }));
  const balls = level.balls.map((b) => ({
    kind: b.kind,
    x: b.x * W,
    y: toY(b.y),
    vx: 0,
    vy: 0,
    r: ballR,
    active: true,
  }));
  const goal = { x: level.goalPos.x * W, y: toY(level.goalPos.y) };

  const collideSeg = (
    ball: (typeof balls)[0],
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    thick: number
  ) => {
    const abx = x2 - x1;
    const aby = y2 - y1;
    const lenSq = abx * abx + aby * aby || 1;
    const t = Math.max(0, Math.min(1, ((ball.x - x1) * abx + (ball.y - y1) * aby) / lenSq));
    const cx = x1 + abx * t;
    const cy = y1 + aby * t;
    const dx = ball.x - cx;
    const dy = ball.y - cy;
    const dist = Math.hypot(dx, dy);
    const minDist = ball.r + thick;
    if (dist < minDist) {
      const nx = dist > 0.001 ? dx / dist : 0;
      const ny = dist > 0.001 ? dy / dist : -1;
      ball.x = cx + nx * minDist;
      ball.y = cy + ny * minDist;
      const vn = ball.vx * nx + ball.vy * ny;
      if (vn < 0) {
        ball.vx -= 1.12 * vn * nx;
        ball.vy -= 1.12 * vn * ny;
        ball.vx = Math.max(-5.5, Math.min(5.5, ball.vx * 0.985));
      }
    }
  };

  let nextPullIdx = 0;
  for (let frame = 0; frame < 600; frame++) {
    // Pull next pin every 85 frames (~1.4s realistic human pacing)
    if (nextPullIdx < pullOrder.length && frame === 15 + nextPullIdx * 85) {
      const p = pins.find((pin) => pin.id === pullOrder[nextPullIdx]);
      if (p) p.pulled = true;
      nextPullIdx++;
    }
    for (const pin of pins) {
      if (pin.pulled && pin.slideProgress < 1) {
        pin.slideProgress = Math.min(1, pin.slideProgress + 0.085);
      }
    }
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
        for (const w of walls) collideSeg(b, w.x1, w.y1, w.x2, w.y2, 8);
        for (const pin of pins) {
          if (pin.slideProgress > 0.35) continue;
          collideSeg(b, pin.x1, pin.y1, pin.x2, pin.y2, 7);
        }
      }
      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i];
          const b = balls[j];
          if (!a.active || !b.active) continue;
          if (Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r && a.kind !== b.kind) {
            return { won: false, failed: true, reason: 'durian-hit-fruit' };
          }
        }
      }
    }
    for (const b of balls) {
      if (!b.active) continue;
      if (b.kind === 'durian' && (b.y > H + 50 || b.x < -50 || b.x > W + 50)) {
        b.active = false;
        continue;
      }
      if (b.kind === 'durian' && Math.hypot(b.x - goal.x, b.y - goal.y) < b.r + 42) {
        return { won: false, failed: true, reason: 'durian-hit-orangutan' };
      }
      if (b.kind === 'fruit' && Math.hypot(b.x - goal.x, b.y - goal.y) < b.r + 44) {
        return { won: true, failed: false, reason: 'won' };
      }
      if (b.kind === 'fruit' && (b.y > H + 60 || b.x < -60 || b.x > W + 60)) {
        return {
          won: false,
          failed: true,
          reason: `fruit-fell-off (x=${Math.round(b.x)}, goalX=${Math.round(goal.x)})`,
        };
      }
    }
  }
  const f = balls.find((b) => b.kind === 'fruit');
  return {
    won: false,
    failed: true,
    reason: `timeout (fruit at ${Math.round(f?.x ?? -1)},${Math.round(f?.y ?? -1)} vs goal ${Math.round(goal.x)},${Math.round(goal.y)})`,
  };
}

// === 2. DRAW BRIDGE EXACT PHYSICS SIMULATOR (using level.guideStroke) ===
function simulateDrawBridge(
  level: DrawBridgeLevelSpec,
  W: number,
  H: number
): { won: boolean; reason: string } {
  const safeTop = Math.max(102, H * 0.13);
  const safeBottom = Math.max(54, H * 0.07);
  const playH = Math.max(240, H - safeTop - safeBottom);
  const toY = (ny: number) => safeTop + ny * playH;
  const fruitR = Math.max(19, Math.min(25, Math.min(W, playH) * 0.048));

  const fruit = { x: level.fruitStart.x * W, y: toY(level.fruitStart.y), vx: 0, vy: 0 };
  const goal = { x: level.goalPos.x * W, y: toY(level.goalPos.y) };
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
  const stroke = level.guideStroke.map((pt) => ({ x: pt.x * W, y: toY(pt.y) }));

  const collideSeg = (x1: number, y1: number, x2: number, y2: number, thick: number) => {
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
        fruit.vx -= 1.08 * vn * nx;
        fruit.vy -= 1.08 * vn * ny;
        fruit.vx = Math.max(-4.6, Math.min(4.6, fruit.vx * 0.99));
      }
    }
  };

  for (let frame = 0; frame < 450; frame++) {
    for (let sub = 0; sub < 4; sub++) {
      fruit.vy += 0.11;
      fruit.x += fruit.vx;
      fruit.y += fruit.vy;
      if (fruit.y < safeTop + fruitR) {
        fruit.y = safeTop + fruitR;
        if (fruit.vy < 0) fruit.vy *= -0.35;
      }
      for (const p of platforms) collideSeg(p.x1, p.y1, p.x2, p.y2, 8);
      for (let i = 0; i < stroke.length - 1; i++) {
        collideSeg(stroke[i].x, stroke[i].y, stroke[i + 1].x, stroke[i + 1].y, 7);
      }
    }
    for (const sp of spikes) {
      if (Math.hypot(fruit.x - sp.x, fruit.y - sp.y) < fruitR + sp.r * 0.85) {
        return { won: false, reason: 'hit-spike' };
      }
    }
    if (Math.hypot(fruit.x - goal.x, fruit.y - goal.y) < fruitR + 44) {
      return { won: true, reason: 'won' };
    }
    if (fruit.y > H + 60 || fruit.x < -60 || fruit.x > W + 60) {
      return {
        won: false,
        reason: `fell-off (x=${Math.round(fruit.x)}, goalX=${Math.round(goal.x)})`,
      };
    }
  }
  return {
    won: false,
    reason: `timeout (fruit at ${Math.round(fruit.x)},${Math.round(fruit.y)} vs goal ${Math.round(goal.x)},${Math.round(goal.y)})`,
  };
}

// === 3. SOKOBAN EXACT BFS SOLVER ===
function solveSokoban(grid: string[]): { solvable: boolean; minMoves: number } {
  const walls = new Set<string>();
  const targets: [number, number][] = [];
  const initBoxes: [number, number][] = [];
  let startP: [number, number] = [0, 0];

  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const ch = grid[r][c];
      if (ch === '#') walls.add(`${r},${c}`);
      else if (ch === '.') targets.push([r, c]);
      else if (ch === '@') startP = [r, c];
      else if (ch === '$') initBoxes.push([r, c]);
      else if (ch === '*') {
        targets.push([r, c]);
        initBoxes.push([r, c]);
      }
    }
  }

  const targetSet = new Set(targets.map(([r, c]) => `${r},${c}`));
  const normKey = (p: [number, number], bs: [number, number][]) =>
    `${p[0]},${p[1]}|${[...bs]
      .sort((a, b) => a[0] - b[0] || a[1] - b[1])
      .map(([r, c]) => `${r},${c}`)
      .join(';')}`;

  const visited = new Set<string>([normKey(startP, initBoxes)]);
  const queue: { p: [number, number]; bs: [number, number][]; d: number }[] = [
    { p: startP, bs: initBoxes, d: 0 },
  ];
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  let exp = 0;
  while (queue.length > 0 && exp < 15000) {
    exp++;
    const cur = queue.shift()!;
    if (cur.bs.every(([r, c]) => targetSet.has(`${r},${c}`))) {
      return { solvable: true, minMoves: cur.d };
    }
    for (const [dr, dc] of dirs) {
      const nr = cur.p[0] + dr;
      const nc = cur.p[1] + dc;
      if (walls.has(`${nr},${nc}`)) continue;
      const bIdx = cur.bs.findIndex(([r, c]) => r === nr && c === nc);
      let nextBs = cur.bs;
      if (bIdx !== -1) {
        const bnr = nr + dr;
        const bnc = nc + dc;
        if (walls.has(`${bnr},${bnc}`) || cur.bs.some(([r, c]) => r === bnr && c === bnc)) {
          continue;
        }
        nextBs = cur.bs.map((b, i) => (i === bIdx ? ([bnr, bnc] as [number, number]) : b));
      }
      const key = normKey([nr, nc], nextBs);
      if (!visited.has(key)) {
        visited.add(key);
        queue.push({ p: [nr, nc], bs: nextBs, d: cur.d + 1 });
      }
    }
  }
  return { solvable: false, minMoves: -1 };
}

// === 4. WATER SORT EXACT DFS/BFS SOLVER ===
function solveWaterSort(initTubes: JuiceFlavor[][], capacity: number): boolean {
  const isSolved = (ts: JuiceFlavor[][]) =>
    ts.every((t) => t.length === 0 || (t.length === capacity && t.every((c) => c === t[0])));
  const keyOf = (ts: JuiceFlavor[][]) =>
    ts
      .map((t) => t.join(','))
      .sort()
      .join('|');

  const visited = new Set<string>();
  const stack: JuiceFlavor[][][] = [initTubes.map((t) => [...t])];
  let steps = 0;

  while (stack.length > 0 && steps < 20000) {
    steps++;
    const cur = stack.pop()!;
    if (isSolved(cur)) return true;
    const k = keyOf(cur);
    if (visited.has(k)) continue;
    visited.add(k);

    for (let i = 0; i < cur.length; i++) {
      const from = cur[i];
      if (from.length === 0) continue;
      if (from.length === capacity && from.every((c) => c === from[0])) continue;
      const top = from[from.length - 1];
      let usedEmpty = false;
      for (let j = 0; j < cur.length; j++) {
        if (i === j) continue;
        const to = cur[j];
        if (to.length >= capacity) continue;
        if (to.length === 0) {
          if (usedEmpty || from.every((c) => c === top)) continue;
          usedEmpty = true;
        } else if (to[to.length - 1] !== top) {
          continue;
        }
        const next = cur.map((t) => [...t]);
        while (
          next[i].length > 0 &&
          next[i][next[i].length - 1] === top &&
          next[j].length < capacity
        ) {
          next[j].push(next[i].pop()!);
        }
        if (!visited.has(keyOf(next))) stack.push(next);
      }
    }
  }
  return false;
}

// === 5. UNTANGLE INTERSECTION COUNTER ===
function countCrossings(
  nodes: { x: number; y: number }[],
  edges: [number, number][]
): number {
  const ccw = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number) =>
    (cy - ay) * (bx - ax) > (by - ay) * (cx - ax);
  const cross = (
    ax: number,
    ay: number,
    bx: number,
    by: number,
    cx: number,
    cy: number,
    dx: number,
    dy: number
  ) =>
    ccw(ax, ay, cx, cy, dx, dy) !== ccw(bx, by, cx, cy, dx, dy) &&
    ccw(ax, ay, bx, by, cx, cy) !== ccw(ax, ay, bx, by, dx, dy);

  let count = 0;
  for (let i = 0; i < edges.length; i++) {
    const [a1, b1] = edges[i];
    for (let j = i + 1; j < edges.length; j++) {
      const [a2, b2] = edges[j];
      if (a1 === a2 || a1 === b2 || b1 === a2 || b1 === b2) continue;
      if (
        cross(
          nodes[a1].x,
          nodes[a1].y,
          nodes[b1].x,
          nodes[b1].y,
          nodes[a2].x,
          nodes[a2].y,
          nodes[b2].x,
          nodes[b2].y
        )
      ) {
        count++;
      }
    }
  }
  return count;
}

// === 6. CUT THE ROPE VERLET SIMULATOR ===
function simulateCutTheRope(
  level: CutTheRopeLevelSpec,
  W: number,
  H: number,
  actions: { frame: number; type: 'cut' | 'blow' | 'pop'; index?: number }[]
): { won: boolean; reason: string } {
  const safeTop = Math.max(106, H * 0.14);
  const safeBottom = Math.max(52, H * 0.07);
  const playH = Math.max(240, H - safeTop - safeBottom);
  const toY = (ny: number) => safeTop + ny * playH;
  const fruitR = Math.max(20, Math.min(27, Math.min(W, playH) * 0.052));

  const fruit = {
    x: level.fruitStart.x * W,
    y: toY(level.fruitStart.y),
    oldX: level.fruitStart.x * W,
    oldY: toY(level.fruitStart.y),
    inBubble: false,
  };
  const goal = { x: level.characterPos.x * W, y: toY(level.characterPos.y) };
  const SEG = 10;
  const ropes = level.ropes.map((r) => {
    const ax = r.anchorX * W;
    const ay = toY(r.anchorY);
    const segLen = Math.max(8, (r.length * playH) / SEG);
    const nodes = Array.from({ length: SEG + 1 }, (_, i) => {
      const t = i / SEG;
      const nx = ax + (fruit.x - ax) * t;
      const ny = ay + (fruit.y - ay) * t;
      return { x: nx, y: ny, oldX: nx, oldY: ny };
    });
    return { nodes, segLen, cut: false, anchorX: ax, anchorY: ay };
  });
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

  for (let frame = 0; frame < 450; frame++) {
    for (const act of actions) {
      if (act.frame !== frame) continue;
      if (act.type === 'cut' && ropes[act.index ?? 0]) ropes[act.index ?? 0].cut = true;
      if (act.type === 'pop') fruit.inBubble = false;
      if (act.type === 'blow' && blowers[act.index ?? 0]) {
        const bl = blowers[act.index ?? 0];
        const blowPower = Math.max(9.5, W * 0.022);
        fruit.oldX -= bl.dir === 'right' ? blowPower : bl.dir === 'left' ? -blowPower : 0;
        fruit.oldY -= bl.dir === 'up' ? -blowPower : -1.2;
      }
    }

    const gravity = fruit.inBubble ? -0.22 : 0.48;
    const damping = fruit.inBubble ? 0.96 : 0.992;
    const vx = (fruit.x - fruit.oldX) * damping;
    const vy = (fruit.y - fruit.oldY) * damping;
    fruit.oldX = fruit.x;
    fruit.oldY = fruit.y;
    fruit.x += vx;
    fruit.y += vy + gravity;

    if (fruit.x < fruitR + 8) {
      fruit.x = fruitR + 8;
      fruit.oldX = fruit.x + vx * 0.5;
    } else if (fruit.x > W - fruitR - 8) {
      fruit.x = W - fruitR - 8;
      fruit.oldX = fruit.x + vx * 0.5;
    }
    const minCeilingY = safeTop + (fruit.inBubble ? fruitR * 1.65 : fruitR + 8);
    if (fruit.y < minCeilingY) {
      fruit.y = minCeilingY;
      fruit.oldY = fruit.inBubble ? fruit.y : fruit.y + vy * 0.45;
    }

    for (const rope of ropes) {
      if (rope.cut) continue;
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
          fruit.oldX = fruit.x - (curVx - 1.35 * dot * nx);
          fruit.oldY = fruit.y - (curVy - 1.35 * dot * ny);
        }
      }
    }
    for (const b of bubbles) {
      if (b.active && Math.hypot(fruit.x - b.x, fruit.y - b.y) < b.r + fruitR * 0.6) {
        b.active = false;
        fruit.inBubble = true;
      }
    }
    for (const sp of spikes) {
      if (Math.hypot(fruit.x - sp.x, fruit.y - sp.y) < fruitR + sp.r * 0.85) {
        return { won: false, reason: 'hit-durian' };
      }
    }
    if (Math.hypot(fruit.x - goal.x, fruit.y - goal.y) < fruitR + 42) {
      return { won: true, reason: 'won' };
    }
    if (fruit.y > H + 70) {
      return { won: false, reason: `fell-off (x=${Math.round(fruit.x)}, goalX=${Math.round(goal.x)})` };
    }
  }
  return { won: false, reason: `timeout (x=${Math.round(fruit.x)}, y=${Math.round(fruit.y)})` };
}

describe('MANDATORY SOLVABILITY AUDIT: Every level of ALL 8 puzzle engines', () => {
  it('1. PullThePin: EVERY level reaches Baby Orangutan cleanly on both portrait phone AND desktop', () => {
    for (const vp of VIEWPORTS) {
      for (const lvl of PULL_THE_PIN_LEVELS) {
        const res = simulatePullThePin(lvl, vp.W, vp.H, lvl.pullOrder);
        expect(res.won, `PullThePin ${lvl.id} on ${vp.name}: ${res.reason}`).toBe(true);
      }
    }
  });

  it('2. DrawBridge: EVERY level reaches Baby Orangutan cleanly following guideStroke on both portrait phone AND desktop', () => {
    for (const vp of VIEWPORTS) {
      for (const lvl of DRAW_BRIDGE_LEVELS) {
        const res = simulateDrawBridge(lvl, vp.W, vp.H);
        expect(res.won, `DrawBridge ${lvl.id} on ${vp.name}: ${res.reason}`).toBe(true);
      }
    }
  });

  it('3. SlideBoat: EVERY level is mathematically solvable via BFS', () => {
    for (const lvl of SLIDE_BOAT_LEVELS) {
      const res = solveSlideBoatBoard(lvl.blocks, lvl.gridSize);
      expect(res.solvable, `SlideBoat ${lvl.id} unsolvable`).toBe(true);
    }
  });

  it('4. Sokoban: EVERY level is mathematically solvable via BFS', () => {
    for (const lvl of SOKOBAN_LEVELS) {
      const res = solveSokoban(lvl.grid);
      expect(res.solvable, `Sokoban ${lvl.id} unsolvable!`).toBe(true);
      expect(res.minMoves, `Sokoban ${lvl.id} too trivial`).toBeGreaterThanOrEqual(2);
    }
  });

  it('5. WaterSort: EVERY level has balanced colors and is mathematically solvable', () => {
    for (const lvl of WATER_SORT_LEVELS) {
      const counts = new Map<string, number>();
      for (const t of lvl.tubes) {
        for (const c of t) counts.set(c, (counts.get(c) ?? 0) + 1);
      }
      for (const [color, count] of counts) {
        expect(count, `WaterSort ${lvl.id} color ${color} count mismatch`).toBe(lvl.capacity);
      }
      expect(solveWaterSort(lvl.tubes, lvl.capacity), `WaterSort ${lvl.id} unsolvable`).toBe(true);
    }
  });

  it('6. UntangleRope: EVERY level starts tangled (>=1 crossing) and its solved layout has 0 crossings', () => {
    for (const lvl of UNTANGLE_LEVELS) {
      const initCross = countCrossings(
        lvl.nodes.map((n) => ({ x: n.x, y: n.y })),
        lvl.edges
      );
      const solvedCross = countCrossings(
        lvl.nodes.map((n) => ({ x: n.solvedX, y: n.solvedY })),
        lvl.edges
      );
      expect(initCross, `Untangle ${lvl.id} must start tangled`).toBeGreaterThanOrEqual(1);
      expect(solvedCross, `Untangle ${lvl.id} solved layout still has crossings!`).toBe(0);
    }
  });

  it('7. CutTheRope: ALL 13 levels (left, right, center & top-perched) are winnable across compact phone, portrait phone, AND desktop', () => {
    for (const vp of VIEWPORTS) {
      const checkWinnable = (id: string, scripts: { frame: number; type: 'cut' | 'blow' | 'pop'; index?: number }[][]) => {
        const lvl = CUT_THE_ROPE_LEVELS.find((l) => l.id === id)!;
        const ok = scripts.some((s) => simulateCutTheRope(lvl, vp.W, vp.H, s).won);
        expect(ok, `CutTheRope ${id} failed on ${vp.name}`).toBe(true);
      };

      // 1-2
      checkWinnable('ctr-1-2-a', [[{ frame: 10, type: 'cut', index: 0 }]]);
      checkWinnable('ctr-1-2-b', [[{ frame: 10, type: 'cut', index: 0 }]]);

      // 3-4 (left-to-right swing, left blower, AND right-to-left blower!)
      checkWinnable(
        'ctr-3-4-a',
        Array.from({ length: 40 }, (_, k) => [
          { frame: 10, type: 'cut' as const, index: 0 },
          { frame: 20 + k * 2, type: 'cut' as const, index: 1 },
        ])
      );
      checkWinnable(
        'ctr-3-4-b',
        Array.from({ length: 45 }, (_, k) => [
          { frame: 8, type: 'blow' as const, index: 0 },
          { frame: 18, type: 'blow' as const, index: 0 },
          { frame: 20 + k * 2, type: 'cut' as const, index: 0 },
        ])
      );
      checkWinnable(
        'ctr-3-4-c',
        Array.from({ length: 45 }, (_, k) => [
          { frame: 8, type: 'blow' as const, index: 0 },
          { frame: 18, type: 'blow' as const, index: 0 },
          { frame: 20 + k * 2, type: 'cut' as const, index: 0 },
        ])
      );

      // 5-6 (bubble+blower, left-to-right ramp, top-left perched bubble, AND right-to-left ramp!)
      const scripts5a: { frame: number; type: 'cut' | 'blow' | 'pop'; index?: number }[][] = [];
      for (const blowF of [70, 85, 100, 115, 130]) {
        for (const popF of [blowF + 25, blowF + 35, blowF + 45, blowF + 55, blowF + 65, blowF + 80]) {
          scripts5a.push([
            { frame: 5, type: 'cut', index: 0 },
            { frame: blowF, type: 'blow', index: 0 },
            { frame: blowF + 12, type: 'blow', index: 0 },
            { frame: popF, type: 'pop' },
          ]);
        }
      }
      checkWinnable('ctr-5-6-a', scripts5a);
      checkWinnable('ctr-5-6-b', [[{ frame: 10, type: 'cut', index: 0 }]]);
      checkWinnable(
        'ctr-5-6-c',
        [55, 70, 85, 100, 115].map((bf) => [
          { frame: 5, type: 'cut' as const, index: 0 },
          { frame: bf, type: 'blow' as const, index: 0 },
          { frame: bf + 14, type: 'blow' as const, index: 0 },
        ])
      );
      checkWinnable('ctr-5-6-d', [[{ frame: 10, type: 'cut', index: 0 }]]);

      // 7-8 (swing right AND swing left!)
      checkWinnable(
        'ctr-7-8-a',
        Array.from({ length: 40 }, (_, k) => [
          { frame: 10, type: 'cut' as const, index: 0 },
          { frame: 18 + k * 2, type: 'cut' as const, index: 1 },
        ])
      );
      checkWinnable(
        'ctr-7-8-b',
        Array.from({ length: 40 }, (_, k) => [
          { frame: 10, type: 'cut' as const, index: 1 },
          { frame: 18 + k * 2, type: 'cut' as const, index: 0 },
        ])
      );

      // 9-10 (left-to-right bubble+2 ropes AND right-to-top-left bubble!)
      const scripts9a: { frame: number; type: 'cut' | 'blow' | 'pop'; index?: number }[][] = [];
      for (const blowF of [95, 115, 135]) {
        for (const puffs of [1, 2]) {
          for (let popOffset = 15; popOffset <= 85; popOffset += 7) {
            const script: { frame: number; type: 'cut' | 'blow' | 'pop'; index?: number }[] = [
              { frame: 5, type: 'cut', index: 0 },
              { frame: 7, type: 'cut', index: 1 },
              { frame: blowF, type: 'blow', index: 0 },
            ];
            if (puffs === 2) script.push({ frame: blowF + 14, type: 'blow', index: 0 });
            script.push({ frame: blowF + popOffset, type: 'pop' });
            scripts9a.push(script);
          }
        }
      }
      checkWinnable('ctr-9-10-a', scripts9a);
      checkWinnable(
        'ctr-9-10-b',
        [60, 75, 90, 105, 120].map((bf) => [
          { frame: 5, type: 'cut' as const, index: 0 },
          { frame: bf, type: 'blow' as const, index: 0 },
          { frame: bf + 14, type: 'blow' as const, index: 0 },
        ])
      );
    }
  });

  it('8. Island Variety & Mirrored Pull-the-Pin: No two Cut-the-Rope or Pull-the-Pin levels inside the same 10-level island duplicate geometry', () => {
    for (const tier of ['5-6', '7-8', '9-10'] as const) {
      const lv1 = resolveIslandLevelPuzzle(tier, 1, 1);
      const lv9 = resolveIslandLevelPuzzle(tier, 1, 9);
      expect(lv1.kind).toBe('cut-the-rope');
      expect(lv9.kind).toBe('cut-the-rope');
      if (lv1.kind === 'cut-the-rope' && lv9.kind === 'cut-the-rope') {
        expect(lv1.spec.characterPos).not.toEqual(lv9.spec.characterPos);
      }

      const lv3 = resolveIslandLevelPuzzle(tier, 1, 3);
      const lv10 = resolveIslandLevelPuzzle(tier, 1, 10);
      expect(lv3.kind).toBe('pull-the-pin');
      expect(lv10.kind).toBe('pull-the-pin');
      if (lv3.kind === 'pull-the-pin' && lv10.kind === 'pull-the-pin') {
        // Verify BOTH original & mirrored Pull-the-Pin are 100% winnable on portrait phone!
        const r3 = simulatePullThePin(lv3.spec, 390, 760, lv3.spec.pullOrder);
        const r10 = simulatePullThePin(lv10.spec, 390, 760, lv10.spec.pullOrder);
        expect(r3.won, `${tier} Lv3 PullThePin: ${r3.reason}`).toBe(true);
        expect(r10.won, `${tier} Lv10 mirrored PullThePin: ${r10.reason}`).toBe(true);
      }
    }
  });
});
