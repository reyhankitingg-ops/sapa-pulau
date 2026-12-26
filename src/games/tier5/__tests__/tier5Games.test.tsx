import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  FractionMartabakGame,
  evaluateFractionOrder,
  type FractionOrder,
  type MartabakTopping,
} from '../FractionMartabakGame';
import {
  IslandExpeditionGame,
  type ExpeditionChallenge,
} from '../IslandExpeditionGame';
import {
  CodingMazeGame,
  simulateMazeProgram,
  type MazeCommand,
  type MazeDir,
} from '../CodingMazeGame';
import { GameRouter } from '../../GameRouter';
import { getLevelConfig } from '../../../engine/levelGenerator';
import { audioManager } from '../../../audio/audioManager';

interface FractionMartabakPayload {
  targetSlices: 2 | 3 | 4 | 6 | 8;
  allowEquivalent: boolean;
  orders: FractionOrder[];
}

interface IslandExpeditionPayload {
  harbors: {
    id: string;
    challenge: ExpeditionChallenge;
  }[];
}

interface CodingMazePayload {
  gridSize: 4 | 5 | 6;
  start: { r: number; c: number; dir: MazeDir };
  goal: { r: number; c: number };
  obstacles: { r: number; c: number }[];
  allowRepeat: boolean;
  maxCommands: number;
  parCommands: number;
}

const DIR_ORDER: readonly MazeDir[] = ['N', 'E', 'S', 'W'];
const DIR_DELTA: Record<MazeDir, readonly [number, number]> = {
  N: [-1, 0],
  E: [0, 1],
  S: [1, 0],
  W: [0, -1],
};

function findShortestAtomicPath(
  gridSize: number,
  start: { r: number; c: number; dir: MazeDir },
  goal: { r: number; c: number },
  obstacles: { r: number; c: number }[],
): ('forward' | 'turn-left' | 'turn-right')[] {
  const blocked = new Set(obstacles.map((o) => `${o.r},${o.c}`));
  const visited = new Set<string>([`${start.r},${start.c},${start.dir}`]);
  const queue: {
    r: number;
    c: number;
    dir: MazeDir;
    path: ('forward' | 'turn-left' | 'turn-right')[];
  }[] = [{ r: start.r, c: start.c, dir: start.dir, path: [] }];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.r === goal.r && cur.c === goal.c) {
      return cur.path;
    }

    const [dr, dc] = DIR_DELTA[cur.dir];
    const nr = cur.r + dr;
    const nc = cur.c + dc;
    if (
      nr >= 0 &&
      nr < gridSize &&
      nc >= 0 &&
      nc < gridSize &&
      !blocked.has(`${nr},${nc}`)
    ) {
      const fKey = `${nr},${nc},${cur.dir}`;
      if (!visited.has(fKey)) {
        visited.add(fKey);
        queue.push({ r: nr, c: nc, dir: cur.dir, path: [...cur.path, 'forward'] });
      }
    }

    const dirIdx = DIR_ORDER.indexOf(cur.dir);
    const leftDir = DIR_ORDER[(dirIdx + 3) % 4];
    const leftKey = `${cur.r},${cur.c},${leftDir}`;
    if (!visited.has(leftKey)) {
      visited.add(leftKey);
      queue.push({ r: cur.r, c: cur.c, dir: leftDir, path: [...cur.path, 'turn-left'] });
    }

    const rightDir = DIR_ORDER[(dirIdx + 1) % 4];
    const rightKey = `${cur.r},${cur.c},${rightDir}`;
    if (!visited.has(rightKey)) {
      visited.add(rightKey);
      queue.push({ r: cur.r, c: cur.c, dir: rightDir, path: [...cur.path, 'turn-right'] });
    }
  }

  throw new Error('No path found for test maze');
}

describe('Task 10: Age 9-10 Mini-Games (fraction-martabak, island-expedition, coding-maze)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(audioManager, 'unlock').mockImplementation(() => {});
    vi.spyOn(audioManager, 'speak').mockResolvedValue(undefined);
    vi.spyOn(audioManager, 'playSfx').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('evaluateFractionOrder (pure logic)', () => {
    it('accepts exact 3/4 cokelat (sliceCount=4, 3 cokelat slices)', () => {
      const slices: (MartabakTopping | null)[] = ['cokelat', 'cokelat', 'cokelat', null];
      const orders: FractionOrder[] = [{ topping: 'cokelat', numerator: 3, denominator: 4 }];
      expect(evaluateFractionOrder(4, slices, orders, false)).toBe(true);
      expect(evaluateFractionOrder(4, slices, orders, true)).toBe(true);
    });

    it('accepts equivalent 2/4 for 1/2 when allowEquivalent=true and rejects when allowEquivalent=false', () => {
      const slices: (MartabakTopping | null)[] = ['cokelat', 'cokelat', null, null];
      const orders: FractionOrder[] = [{ topping: 'cokelat', numerator: 1, denominator: 2 }];
      expect(evaluateFractionOrder(4, slices, orders, true)).toBe(true);
      expect(evaluateFractionOrder(4, slices, orders, false)).toBe(false);
    });

    it('handles multi-topping orders (2/6 keju + 1/6 kacang)', () => {
      const slices: (MartabakTopping | null)[] = [
        'keju',
        'keju',
        'kacang',
        null,
        null,
        null,
      ];
      const orders: FractionOrder[] = [
        { topping: 'keju', numerator: 2, denominator: 6 },
        { topping: 'kacang', numerator: 1, denominator: 6 },
      ];
      expect(evaluateFractionOrder(6, slices, orders, false)).toBe(true);
      expect(evaluateFractionOrder(6, slices, orders, true)).toBe(true);

      // Missing one keju slice should fail
      const wrongSlices: (MartabakTopping | null)[] = [
        'keju',
        null,
        'kacang',
        null,
        null,
        null,
      ];
      expect(evaluateFractionOrder(6, wrongSlices, orders, false)).toBe(false);
    });
  });

  describe('FractionMartabakGame (DOM)', () => {
    it('slices pan, paints slices for multi-topping order, preserves state on language switch, and calls onComplete on serve', async () => {
      const user = userEvent.setup();
      // Region 3 level 1 -> fraction-martabak (targetSlices = 4, 2 toppings)
      const level = getLevelConfig('9-10', 3, 1);
      expect(level.gameType).toBe('fraction-martabak');
      const payload = level.payload as unknown as FractionMartabakPayload;

      const onComplete = vi.fn();
      const { rerender } = render(
        <FractionMartabakGame level={level} language="id" onComplete={onComplete} />,
      );

      // Select targetSlices
      const sliceBtn = screen.getByTestId(`martabak-slice-${payload.targetSlices}`);
      expect(sliceBtn.classList.contains('touch-tier-3')).toBe(true);
      await user.click(sliceBtn);

      // Wrong serve before painting should gently nudge and not complete
      await user.click(screen.getByTestId('martabak-serve-btn'));
      expect(onComplete).not.toHaveBeenCalled();
      expect(audioManager.playSfx).toHaveBeenCalledWith('gentle-nudge');

      // Paint required slices for each order
      let wedgeCursor = 0;
      for (let oi = 0; oi < payload.orders.length; oi++) {
        const order = payload.orders[oi];
        const needed = (order.numerator * payload.targetSlices) / order.denominator;
        await user.click(screen.getByTestId(`martabak-brush-${order.topping}`));
        for (let k = 0; k < needed; k++) {
          await user.click(screen.getByTestId(`martabak-wedge-${wedgeCursor}`));
          wedgeCursor += 1;
        }
        if (oi === 0) {
          // Switch language mid-level and ensure slices/toppings remain intact
          rerender(
            <FractionMartabakGame level={level} language="en" onComplete={onComplete} />,
          );
          expect(screen.getByTestId('martabak-wedge-0')).toHaveAttribute(
            'data-topping',
            order.topping,
          );
        }
      }

      await user.click(screen.getByTestId('martabak-serve-btn'));
      expect(onComplete).toHaveBeenCalledTimes(1);
    });
  });

  describe('IslandExpeditionGame (DOM)', () => {
    it('moves the Pinisi boat across all harbors and calls onComplete when all challenges are solved; wrong choice nudges without losing solved harbors', async () => {
      const user = userEvent.setup();
      // Region 1 level 2 -> island-expedition
      const level = getLevelConfig('9-10', 1, 2);
      expect(level.gameType).toBe('island-expedition');
      const payload = level.payload as unknown as IslandExpeditionPayload;
      expect(payload.harbors.length).toBe(3);

      const onComplete = vi.fn();
      const { rerender } = render(
        <IslandExpeditionGame level={level} language="id" onComplete={onComplete} />,
      );

      // Initially at harbor 0
      expect(screen.getByTestId('expedition-boat')).toHaveAttribute('data-harbor-index', '0');

      // Solve harbor 0
      const firstAnswer = payload.harbors[0].challenge.answerId;
      const firstChoiceBtn = screen.getByTestId(`expedition-choice-${firstAnswer}`);
      expect(firstChoiceBtn.classList.contains('touch-tier-3')).toBe(true);
      await user.click(firstChoiceBtn);

      expect(screen.getByTestId('expedition-harbor-0')).toHaveAttribute('data-solved', 'true');
      expect(screen.getByTestId('expedition-boat')).toHaveAttribute('data-harbor-index', '1');

      // Switch language mid-expedition: solved harbor 0 and boat index 1 must persist
      rerender(<IslandExpeditionGame level={level} language="en" onComplete={onComplete} />);
      expect(screen.getByTestId('expedition-harbor-0')).toHaveAttribute('data-solved', 'true');
      expect(screen.getByTestId('expedition-boat')).toHaveAttribute('data-harbor-index', '1');

      // Click a wrong choice on harbor 1 -> gentle nudge, harbor 0 stays solved, boat stays at 1
      const wrongChoice = payload.harbors[1].challenge.choices.find(
        (c) => c.id !== payload.harbors[1].challenge.answerId,
      )!;
      await user.click(screen.getByTestId(`expedition-choice-${wrongChoice.id}`));
      expect(audioManager.playSfx).toHaveBeenCalledWith('gentle-nudge');
      expect(screen.getByTestId('expedition-harbor-0')).toHaveAttribute('data-solved', 'true');
      expect(screen.getByTestId('expedition-boat')).toHaveAttribute('data-harbor-index', '1');
      expect(onComplete).not.toHaveBeenCalled();

      // Solve harbor 1 and harbor 2
      await user.click(
        screen.getByTestId(`expedition-choice-${payload.harbors[1].challenge.answerId}`),
      );
      expect(screen.getByTestId('expedition-boat')).toHaveAttribute('data-harbor-index', '2');

      await user.click(
        screen.getByTestId(`expedition-choice-${payload.harbors[2].challenge.answerId}`),
      );
      expect(screen.getByTestId('expedition-harbor-2')).toHaveAttribute('data-solved', 'true');
      expect(onComplete).toHaveBeenCalledTimes(1);
    });
  });

  describe('simulateMazeProgram (pure logic)', () => {
    it('executes forward, turn-left, turn-right, and repeat blocks accurately to reach goal', () => {
      const commands: MazeCommand[] = [
        { type: 'repeat', times: 3, action: 'forward' },
        { type: 'turn-left' },
        { type: 'repeat', times: 2, action: 'forward' },
        { type: 'turn-right' },
        { type: 'turn-left' },
        { type: 'forward' },
      ];
      const result = simulateMazeProgram(
        4,
        { r: 3, c: 0, dir: 'E' },
        { r: 0, c: 3 },
        [{ r: 1, c: 1 }],
        commands,
      );
      expect(result.reachedGoal).toBe(true);
      expect(result.hitObstacle).toBe(false);
      const last = result.steps[result.steps.length - 1];
      expect(last).toEqual({ r: 0, c: 3, dir: 'N' });
    });

    it('stops gently on obstacles without crashing', () => {
      const commands: MazeCommand[] = [
        { type: 'forward' },
        { type: 'forward' },
        { type: 'forward' },
      ];
      const result = simulateMazeProgram(
        4,
        { r: 3, c: 0, dir: 'E' },
        { r: 0, c: 3 },
        [{ r: 3, c: 2 }],
        commands,
      );
      expect(result.reachedGoal).toBe(false);
      expect(result.hitObstacle).toBe(true);
      const last = result.steps[result.steps.length - 1];
      expect(last).toEqual({ r: 3, c: 1, dir: 'E', bumped: true });
    });

    it('stops gently on out-of-bounds without crashing', () => {
      const commands: MazeCommand[] = [
        { type: 'turn-right' }, // facing S at bottom row r=3
        { type: 'forward' },
      ];
      const result = simulateMazeProgram(
        4,
        { r: 3, c: 0, dir: 'E' },
        { r: 0, c: 3 },
        [],
        commands,
      );
      expect(result.reachedGoal).toBe(false);
      expect(result.hitObstacle).toBe(true);
      const last = result.steps[result.steps.length - 1];
      expect(last).toEqual({ r: 3, c: 0, dir: 'S', bumped: true });
    });
  });

  describe('CodingMazeGame (DOM)', () => {
    it('queues commands, preserves queue on language switch, animates on Run/Jalan, and calls onComplete', async () => {
      const user = userEvent.setup();
      // Region 1 level 3 -> coding-maze
      const level = getLevelConfig('9-10', 1, 3);
      expect(level.gameType).toBe('coding-maze');
      const payload = level.payload as unknown as CodingMazePayload;

      const path = findShortestAtomicPath(
        payload.gridSize,
        payload.start,
        payload.goal,
        payload.obstacles,
      );
      expect(path.length).toBeLessThanOrEqual(payload.maxCommands);

      const onComplete = vi.fn();
      const { rerender } = render(
        <CodingMazeGame level={level} language="id" onComplete={onComplete} />,
      );

      expect(screen.getByTestId('maze-cmd-forward').classList.contains('touch-tier-3')).toBe(
        true,
      );

      // Queue first command, switch language, verify queue preserved
      await user.click(screen.getByTestId(`maze-cmd-${path[0]}`));
      rerender(<CodingMazeGame level={level} language="en" onComplete={onComplete} />);
      expect(screen.getByTestId('maze-program')).toHaveAttribute('data-command-count', '1');

      // Queue remaining commands
      for (let i = 1; i < path.length; i++) {
        await user.click(screen.getByTestId(`maze-cmd-${path[i]}`));
      }
      expect(screen.getByTestId('maze-program')).toHaveAttribute(
        'data-command-count',
        String(path.length),
      );

      await user.click(screen.getByTestId('maze-run-btn'));

      await waitFor(
        () => {
          expect(onComplete).toHaveBeenCalledTimes(1);
        },
        { timeout: 5000 },
      );
    });
  });

  describe('GameRouter tier-5 integration', () => {
    it('routes fraction-martabak, island-expedition, and coding-maze to their real components', () => {
      const onComplete = vi.fn();
      const l1 = getLevelConfig('9-10', 1, 1);
      const l2 = getLevelConfig('9-10', 1, 2);
      const l3 = getLevelConfig('9-10', 1, 3);

      const { rerender } = render(
        <GameRouter level={l1} language="id" onComplete={onComplete} />,
      );
      expect(screen.getByTestId('martabak-serve-btn')).toBeInTheDocument();

      rerender(<GameRouter level={l2} language="id" onComplete={onComplete} />);
      expect(screen.getByTestId('expedition-boat')).toBeInTheDocument();

      rerender(<GameRouter level={l3} language="id" onComplete={onComplete} />);
      expect(screen.getByTestId('maze-run-btn')).toBeInTheDocument();
    });
  });
});
