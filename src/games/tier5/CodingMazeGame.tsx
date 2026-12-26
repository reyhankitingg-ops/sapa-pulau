import { useEffect, useRef, useState, type JSX } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUp,
  CornerUpLeft,
  CornerUpRight,
  Flag,
  Play,
  Repeat,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { MiniGameProps } from '../../components/GameShell';
import { audioManager } from '../../audio/audioManager';

export type MazeDir = 'N' | 'E' | 'S' | 'W';

export type MazeCommand =
  | { type: 'forward' }
  | { type: 'turn-left' }
  | { type: 'turn-right' }
  | { type: 'repeat'; times: number; action: 'forward' | 'turn-left' | 'turn-right' };

export interface MazeStep {
  r: number;
  c: number;
  dir: MazeDir;
  bumped?: boolean;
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
const DIR_ROTATION_DEG: Record<MazeDir, number> = {
  N: 0,
  E: 90,
  S: 180,
  W: 270,
};

export function simulateMazeProgram(
  gridSize: number,
  start: { r: number; c: number; dir: MazeDir },
  goal: { r: number; c: number },
  obstacles: { r: number; c: number }[],
  commands: MazeCommand[],
): { steps: MazeStep[]; reachedGoal: boolean; hitObstacle: boolean } {
  const blocked = new Set(obstacles.map((o) => `${o.r},${o.c}`));
  const steps: MazeStep[] = [{ r: start.r, c: start.c, dir: start.dir }];
  let cur: { r: number; c: number; dir: MazeDir } = {
    r: start.r,
    c: start.c,
    dir: start.dir,
  };

  if (cur.r === goal.r && cur.c === goal.c) {
    return { steps, reachedGoal: true, hitObstacle: false };
  }

  const atomicActions: ('forward' | 'turn-left' | 'turn-right')[] = [];
  for (const cmd of commands) {
    if (cmd.type === 'repeat') {
      const count = Math.max(0, Math.floor(cmd.times));
      for (let i = 0; i < count; i++) {
        atomicActions.push(cmd.action);
      }
    } else {
      atomicActions.push(cmd.type);
    }
  }

  for (const action of atomicActions) {
    if (action === 'turn-left') {
      const idx = DIR_ORDER.indexOf(cur.dir);
      cur = { ...cur, dir: DIR_ORDER[(idx + 3) % 4] };
      steps.push({ r: cur.r, c: cur.c, dir: cur.dir });
    } else if (action === 'turn-right') {
      const idx = DIR_ORDER.indexOf(cur.dir);
      cur = { ...cur, dir: DIR_ORDER[(idx + 1) % 4] };
      steps.push({ r: cur.r, c: cur.c, dir: cur.dir });
    } else {
      const [dr, dc] = DIR_DELTA[cur.dir];
      const nr = cur.r + dr;
      const nc = cur.c + dc;
      if (
        nr < 0 ||
        nr >= gridSize ||
        nc < 0 ||
        nc >= gridSize ||
        blocked.has(`${nr},${nc}`)
      ) {
        steps.push({ r: cur.r, c: cur.c, dir: cur.dir, bumped: true });
        return { steps, reachedGoal: false, hitObstacle: true };
      }
      cur = { r: nr, c: nc, dir: cur.dir };
      steps.push({ r: cur.r, c: cur.c, dir: cur.dir });
      if (cur.r === goal.r && cur.c === goal.c) {
        return { steps, reachedGoal: true, hitObstacle: false };
      }
    }
  }

  return {
    steps,
    reachedGoal: cur.r === goal.r && cur.c === goal.c,
    hitObstacle: false,
  };
}

function formatCommandLabel(cmd: MazeCommand, isId: boolean): string {
  if (cmd.type === 'forward') return isId ? 'Maju' : 'Forward';
  if (cmd.type === 'turn-left') return isId ? 'Belok Kiri' : 'Turn Left';
  if (cmd.type === 'turn-right') return isId ? 'Belok Kanan' : 'Turn Right';
  const actionText =
    cmd.action === 'forward'
      ? isId
        ? 'Maju'
        : 'Forward'
      : cmd.action === 'turn-left'
        ? isId
          ? 'Kiri'
          : 'Left'
        : isId
          ? 'Kanan'
          : 'Right';
  return isId ? `Ulangi ×${cmd.times} ${actionText}` : `Repeat ×${cmd.times} ${actionText}`;
}

export function CodingMazeGame({
  level,
  language,
  onComplete,
}: MiniGameProps): JSX.Element {
  const payload = level.payload as unknown as CodingMazePayload;
  const prefersReducedMotion = useReducedMotion();
  const isId = language === 'id';

  const [commands, setCommands] = useState<MazeCommand[]>([]);
  const [boat, setBoat] = useState<MazeStep>({
    r: payload.start.r,
    c: payload.start.c,
    dir: payload.start.dir,
  });
  const [isRunning, setIsRunning] = useState(false);
  const [feedback, setFeedback] = useState<'none' | 'obstacle' | 'short' | 'success'>('none');

  const completedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  // Reset strictly on level.id so mid-level ID | EN switching preserves queued commands
  useEffect(() => {
    clearAllTimers();
    const p = level.payload as unknown as CodingMazePayload;
    setCommands([]);
    setBoat({ r: p.start.r, c: p.start.c, dir: p.start.dir });
    setIsRunning(false);
    setFeedback('none');
    completedRef.current = false;
  }, [level.id]);

  // Clean up all timers on unmount
  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, []);

  const obstacleSet = new Set(payload.obstacles.map((o) => `${o.r},${o.c}`));

  const handleAddCommand = (cmd: MazeCommand) => {
    if (isRunning || completedRef.current) return;
    if (commands.length >= payload.maxCommands) {
      audioManager.playSfx('gentle-nudge');
      return;
    }
    audioManager.unlock();
    audioManager.playSfx('tap');
    setFeedback('none');
    setCommands((prev) => [...prev, cmd]);
  };

  const handleRemoveCommand = (idx: number) => {
    if (isRunning || completedRef.current) return;
    audioManager.unlock();
    audioManager.playSfx('tap');
    setFeedback('none');
    setCommands((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleResetBoat = () => {
    clearAllTimers();
    audioManager.unlock();
    audioManager.playSfx('tap');
    setIsRunning(false);
    setFeedback('none');
    setBoat({ r: payload.start.r, c: payload.start.c, dir: payload.start.dir });
  };

  const handleClearProgram = () => {
    if (completedRef.current) return;
    clearAllTimers();
    audioManager.unlock();
    audioManager.playSfx('tap');
    setIsRunning(false);
    setFeedback('none');
    setCommands([]);
    setBoat({ r: payload.start.r, c: payload.start.c, dir: payload.start.dir });
  };

  const handleRun = () => {
    if (isRunning || completedRef.current) return;
    audioManager.unlock();

    if (commands.length === 0) {
      audioManager.playSfx('gentle-nudge');
      setFeedback('short');
      return;
    }

    clearAllTimers();
    setIsRunning(true);
    setFeedback('none');
    setBoat({ r: payload.start.r, c: payload.start.c, dir: payload.start.dir });

    const result = simulateMazeProgram(
      payload.gridSize,
      payload.start,
      payload.goal,
      payload.obstacles,
      commands,
    );

    const stepMs = prefersReducedMotion ? 40 : 160;

    result.steps.forEach((step, idx) => {
      if (idx === 0) return;
      const timerId = window.setTimeout(() => {
        setBoat(step);
        if (step.bumped) {
          audioManager.playSfx('gentle-nudge');
        } else {
          audioManager.playSfx('sail');
        }
      }, idx * stepMs);
      timersRef.current.push(timerId);
    });

    const finishTimerId = window.setTimeout(() => {
      setIsRunning(false);
      if (result.reachedGoal) {
        completedRef.current = true;
        setFeedback('success');
        audioManager.playSfx('celebrate');
        onComplete();
      } else if (result.hitObstacle) {
        setFeedback('obstacle');
        audioManager.playSfx('gentle-nudge');
      } else {
        setFeedback('short');
        audioManager.playSfx('gentle-nudge');
      }
    }, Math.max(1, result.steps.length) * stepMs);
    timersRef.current.push(finishTimerId);
  };

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col items-center gap-4 px-2">
      <div className="w-full grid grid-cols-1 md:grid-cols-[auto_1fr] gap-4 items-start">
        {/* Sea Grid */}
        <div
          className="rounded-3xl p-4 border mx-auto"
          style={{
            backgroundColor: '#EAF3F7',
            borderColor: '#C4DCE7',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          <div
            data-testid="maze-grid"
            className="grid gap-1.5"
            style={{
              gridTemplateColumns: `repeat(${payload.gridSize}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: payload.gridSize * payload.gridSize }, (_, idx) => {
              const r = Math.floor(idx / payload.gridSize);
              const c = idx % payload.gridSize;
              const isGoal = r === payload.goal.r && c === payload.goal.c;
              const isObstacle = obstacleSet.has(`${r},${c}`);
              const isBoat = r === boat.r && c === boat.c;

              return (
                <div
                  key={`${r}-${c}`}
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border flex items-center justify-center relative"
                  style={{
                    backgroundColor: isGoal
                      ? '#E4F0EA'
                      : isObstacle
                        ? '#D8C7B4'
                        : '#FFFDF8',
                    borderColor: isGoal ? '#6B9080' : '#C4DCE7',
                  }}
                >
                  {isObstacle && (
                    <span
                      data-testid={`maze-obstacle-${r}-${c}`}
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{ backgroundColor: '#A98A6A', color: '#FFFDF8' }}
                      aria-label={isId ? 'Karang' : 'Reef'}
                    >
                      ▲
                    </span>
                  )}

                  {isGoal && !isBoat && (
                    <div
                      data-testid="maze-goal"
                      className="flex flex-col items-center justify-center"
                      aria-label={isId ? 'Pelabuhan Tujuan' : 'Destination Harbor'}
                    >
                      <Flag className="w-6 h-6" style={{ color: '#6B9080' }} />
                    </div>
                  )}

                  {isBoat && (
                    <motion.div
                      data-testid="maze-boat"
                      data-row={String(boat.r)}
                      data-col={String(boat.c)}
                      data-dir={boat.dir}
                      animate={{
                        rotate: DIR_ROTATION_DEG[boat.dir],
                        scale: boat.bumped && !prefersReducedMotion ? [1, 0.88, 1] : 1,
                      }}
                      transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.14 }}
                      className="w-9 h-9 rounded-full flex items-center justify-center shadow-sm"
                      style={{
                        backgroundColor: boat.bumped ? '#E9B85B' : '#D97757',
                        color: '#FFFDF8',
                      }}
                      aria-label={
                        isId
                          ? `Perahu menghadap ${boat.dir}`
                          : `Boat facing ${boat.dir}`
                      }
                    >
                      <ArrowUp className="w-5 h-5 stroke-[2.75]" aria-hidden="true" />
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Coding Controls + Program Queue */}
        <div
          className="rounded-3xl p-4 sm:p-5 border flex flex-col gap-3.5"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          {/* Command Palette */}
          <div className="space-y-2">
            <p
              className="text-xs sm:text-sm font-bold"
              style={{ color: 'var(--color-ink-soft)' }}
            >
              {isId ? 'Blok Perintah:' : 'Command Blocks:'}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="maze-cmd-forward"
                disabled={isRunning}
                onClick={() => handleAddCommand({ type: 'forward' })}
                className="touch-tier-3 px-3.5 py-2 rounded-2xl border font-bold text-sm flex items-center gap-1.5 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E9B85B]"
                style={{
                  backgroundColor: '#E4F0EA',
                  borderColor: '#6B9080',
                  color: '#2F4D40',
                }}
              >
                <ArrowUp className="w-4 h-4" aria-hidden="true" />
                <span>{isId ? 'Maju' : 'Forward'}</span>
              </button>

              <button
                type="button"
                data-testid="maze-cmd-turn-left"
                disabled={isRunning}
                onClick={() => handleAddCommand({ type: 'turn-left' })}
                className="touch-tier-3 px-3.5 py-2 rounded-2xl border font-bold text-sm flex items-center gap-1.5 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E9B85B]"
                style={{
                  backgroundColor: '#EAF3F7',
                  borderColor: '#7BA7BC',
                  color: '#2F5C73',
                }}
              >
                <CornerUpLeft className="w-4 h-4" aria-hidden="true" />
                <span>{isId ? 'Belok Kiri' : 'Turn Left'}</span>
              </button>

              <button
                type="button"
                data-testid="maze-cmd-turn-right"
                disabled={isRunning}
                onClick={() => handleAddCommand({ type: 'turn-right' })}
                className="touch-tier-3 px-3.5 py-2 rounded-2xl border font-bold text-sm flex items-center gap-1.5 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E9B85B]"
                style={{
                  backgroundColor: '#EAF3F7',
                  borderColor: '#7BA7BC',
                  color: '#2F5C73',
                }}
              >
                <CornerUpRight className="w-4 h-4" aria-hidden="true" />
                <span>{isId ? 'Belok Kanan' : 'Turn Right'}</span>
              </button>

              {payload.allowRepeat && (
                <>
                  <button
                    type="button"
                    data-testid="maze-cmd-repeat-2"
                    disabled={isRunning}
                    onClick={() =>
                      handleAddCommand({ type: 'repeat', times: 2, action: 'forward' })
                    }
                    className="touch-tier-3 px-3.5 py-2 rounded-2xl border font-bold text-sm flex items-center gap-1.5 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E9B85B]"
                    style={{
                      backgroundColor: '#FDF3D7',
                      borderColor: '#E9B85B',
                      color: '#7A5610',
                    }}
                  >
                    <Repeat className="w-4 h-4" aria-hidden="true" />
                    <span>{isId ? 'Ulangi ×2 Maju' : 'Repeat ×2 Forward'}</span>
                  </button>

                  <button
                    type="button"
                    data-testid="maze-cmd-repeat-3"
                    disabled={isRunning}
                    onClick={() =>
                      handleAddCommand({ type: 'repeat', times: 3, action: 'forward' })
                    }
                    className="touch-tier-3 px-3.5 py-2 rounded-2xl border font-bold text-sm flex items-center gap-1.5 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E9B85B]"
                    style={{
                      backgroundColor: '#FDF3D7',
                      borderColor: '#E9B85B',
                      color: '#7A5610',
                    }}
                  >
                    <Repeat className="w-4 h-4" aria-hidden="true" />
                    <span>{isId ? 'Ulangi ×3 Maju' : 'Repeat ×3 Forward'}</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Program Queue */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span
                className="text-xs sm:text-sm font-bold"
                style={{ color: 'var(--color-ink-soft)' }}
              >
                {isId ? 'Urutan Langkah:' : 'Program Queue:'}
              </span>
              <span
                className="text-xs font-bold tabular-nums"
                style={{ color: 'var(--color-ink-soft)' }}
              >
                {commands.length}/{payload.maxCommands}
              </span>
            </div>

            <div
              data-testid="maze-program"
              data-command-count={String(commands.length)}
              className="min-h-[68px] rounded-2xl p-2.5 border border-dashed flex flex-wrap gap-1.5 content-start"
              style={{
                backgroundColor: '#FAF6EE',
                borderColor: 'var(--color-border)',
              }}
            >
              {commands.length === 0 ? (
                <span className="text-xs italic p-1" style={{ color: 'var(--color-ink-soft)' }}>
                  {isId
                    ? 'Ketuk blok perintah di atas untuk menyusun rute perahu.'
                    : 'Tap command blocks above to build your boat’s route.'}
                </span>
              ) : (
                commands.map((cmd, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isRunning}
                    onClick={() => handleRemoveCommand(idx)}
                    title={isId ? 'Ketuk untuk hapus' : 'Tap to remove'}
                    className="px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E9B85B]"
                    style={{
                      backgroundColor: '#FFFDF8',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-ink)',
                    }}
                  >
                    {idx + 1}. {formatCommandLabel(cmd, isId)}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Run / Reset / Clear Buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              data-testid="maze-run-btn"
              disabled={isRunning}
              onClick={handleRun}
              className="touch-tier-3 flex-1 min-w-[130px] px-4 py-2.5 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-transform active:scale-[0.98] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E9B85B]"
              style={{
                fontFamily: 'var(--font-display)',
                backgroundColor: '#D97757',
                color: '#FFFDF8',
              }}
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>{isId ? 'Jalan!' : 'Run!'}</span>
            </button>

            <button
              type="button"
              data-testid="maze-reset-btn"
              onClick={handleResetBoat}
              className="touch-tier-3 px-3.5 py-2.5 rounded-2xl border font-bold text-sm flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E9B85B]"
              style={{
                backgroundColor: '#FAF6EE',
                borderColor: 'var(--color-border)',
                color: 'var(--color-ink)',
              }}
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{isId ? 'Ulangi' : 'Reset'}</span>
            </button>

            <button
              type="button"
              data-testid="maze-clear-btn"
              disabled={isRunning}
              onClick={handleClearProgram}
              className="touch-tier-3 px-3.5 py-2.5 rounded-2xl border font-bold text-sm flex items-center gap-1.5 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E9B85B]"
              style={{
                backgroundColor: '#FAF6EE',
                borderColor: 'var(--color-border)',
                color: 'var(--color-ink)',
              }}
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>{isId ? 'Hapus' : 'Clear'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Gentle Feedback */}
      <div className="min-h-[28px] text-center" aria-live="polite">
        {feedback === 'obstacle' && (
          <p
            data-testid="maze-feedback"
            className="text-sm font-semibold px-4 py-1 rounded-full inline-block"
            style={{ backgroundColor: '#FDF3D7', color: '#7A5610' }}
          >
            {isId
              ? 'Ups, ada karang di depan! Ayo ubah sedikit langkah perahumu.'
              : 'Oops, a reef is ahead! Let’s adjust your boat’s steps.'}
          </p>
        )}
        {feedback === 'short' && (
          <p
            data-testid="maze-feedback"
            className="text-sm font-semibold px-4 py-1 rounded-full inline-block"
            style={{ backgroundColor: '#FDF3D7', color: '#7A5610' }}
          >
            {isId
              ? 'Hampir sampai pelabuhan! Coba tambahkan langkah lagi.'
              : 'Almost at the harbor! Try adding a few more steps.'}
          </p>
        )}
        {feedback === 'success' && (
          <p
            data-testid="maze-feedback"
            className="text-sm font-semibold px-4 py-1 rounded-full inline-block"
            style={{ backgroundColor: '#E4F0EA', color: '#355A4A' }}
          >
            {isId
              ? 'Hebat! Perahu Pinisi tiba di pelabuhan tujuan!'
              : 'Awesome! Your Pinisi boat arrived safely at the harbor!'}
          </p>
        )}
      </div>
    </div>
  );
}
