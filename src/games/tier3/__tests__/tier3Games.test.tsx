import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  SandTracingGame,
  getWaypointsForSymbol,
  computeTraceProgress,
  type TracePoint,
} from '../SandTracingGame';
import { FruitBalanceGame, computeScaleTilt } from '../FruitBalanceGame';
import { PatternTrainGame } from '../PatternTrainGame';
import { GameRouter } from '../../GameRouter';
import { getLevelConfig } from '../../../engine/levelGenerator';
import { audioManager } from '../../../audio/audioManager';
import type { VocabItem } from '../../../data/vocabulary';
import type { BilingualText } from '../../../types/game';

interface SandTracingPayload {
  symbol: string;
  isNumber: boolean;
  word: BilingualText;
  artKey: string;
  wordAudioKey: string;
}

interface FruitBalancePayload {
  leftParts: [number, number];
  targetTotal: number;
  fruit: VocabItem;
  options: number[];
}

interface PatternTrainPayload {
  patternType: 'ABAB' | 'AABB' | 'ABC' | 'ABBA';
  sequence: (string | null)[];
  missingIndices: number[];
  expectedIds: string[];
  choices: VocabItem[];
}

describe('Task 8: Age 5-6 Mini-Games (sand-tracing, fruit-balance, pattern-train)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    vi.spyOn(audioManager, 'unlock').mockImplementation(() => {});
    vi.spyOn(audioManager, 'speak').mockResolvedValue(undefined);
    vi.spyOn(audioManager, 'playSfx').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('SandTracingGame', () => {
    it('returns non-empty normalized waypoints for every character A-Z and 0-9', () => {
      const chars = [
        ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
        ...'0123456789'.split(''),
      ];
      expect(chars).toHaveLength(36);

      for (const ch of chars) {
        const waypoints = getWaypointsForSymbol(ch);
        expect(waypoints.length).toBeGreaterThanOrEqual(4);
        for (const pt of waypoints) {
          expect(pt.x).toBeGreaterThanOrEqual(0);
          expect(pt.x).toBeLessThanOrEqual(1);
          expect(pt.y).toBeGreaterThanOrEqual(0);
          expect(pt.y).toBeLessThanOrEqual(1);
        }
      }
    });

    it('computes trace progress ratio accurately in [0, 1]', () => {
      const waypoints: TracePoint[] = [
        { x: 0.2, y: 0.2 },
        { x: 0.4, y: 0.4 },
        { x: 0.6, y: 0.6 },
        { x: 0.8, y: 0.8 },
        { x: 0.8, y: 0.2 },
      ];

      expect(computeTraceProgress([], new Set())).toBe(0);
      expect(computeTraceProgress(waypoints, new Set())).toBe(0);
      expect(computeTraceProgress(waypoints, new Set([0, 1]))).toBeCloseTo(0.4, 5);
      expect(computeTraceProgress(waypoints, new Set([0, 1, 2, 3]))).toBeCloseTo(0.8, 5);
      expect(computeTraceProgress(waypoints, new Set([0, 1, 2, 3, 4]))).toBe(1);
    });

    it('completes when >= 80% of waypoints are traced via accessible trace-step button, reveals bilingual word card, speaks, and calls onComplete()', async () => {
      const user = userEvent.setup();
      // Region 1 level 1 -> sand-tracing ('A')
      const level = getLevelConfig('5-6', 1, 1);
      expect(level.gameType).toBe('sand-tracing');
      const payload = level.payload as unknown as SandTracingPayload;
      const onComplete = vi.fn();

      const { rerender } = render(
        <SandTracingGame level={level} language="id" onComplete={onComplete} />,
      );

      const stepBtn = screen.getByTestId('sand-trace-step-btn');
      const clearBtn = screen.getByTestId('sand-trace-clear-btn');
      expect(stepBtn.classList.contains('touch-tier-3')).toBe(true);
      expect(clearBtn.classList.contains('touch-tier-3')).toBe(true);

      // Step once, then switch language mid-level to ensure progress is preserved
      await user.click(stepBtn);
      expect(onComplete).not.toHaveBeenCalled();

      rerender(<SandTracingGame level={level} language="en" onComplete={onComplete} />);
      const progressAfterSwitch = Number(
        screen.getByTestId('sand-tracing-stage').getAttribute('data-progress'),
      );
      expect(progressAfterSwitch).toBeGreaterThan(0);

      // Continue stepping until complete (>= 80% progress)
      for (let i = 0; i < 12 && onComplete.mock.calls.length === 0; i++) {
        await user.click(stepBtn);
      }

      expect(onComplete).toHaveBeenCalledTimes(1);
      const wordCard = screen.getByTestId('sand-word-card');
      expect(wordCard).toHaveTextContent(payload.word.en);
      expect(audioManager.speak).toHaveBeenCalledWith(
        expect.objectContaining({
          key: payload.wordAudioKey,
          lang: 'en',
          text: expect.stringContaining(payload.word.en),
        }),
      );

      // Switching back to Indonesian updates the revealed word card immediately
      rerender(<SandTracingGame level={level} language="id" onComplete={onComplete} />);
      expect(screen.getByTestId('sand-word-card')).toHaveTextContent(payload.word.id);
    });

    it('completes via pointer stroke along the symbol waypoints on the sand board', () => {
      const level = getLevelConfig('5-6', 1, 4);
      expect(level.gameType).toBe('sand-tracing');
      const payload = level.payload as unknown as SandTracingPayload;
      const waypoints = getWaypointsForSymbol(payload.symbol);
      const onComplete = vi.fn();

      render(<SandTracingGame level={level} language="id" onComplete={onComplete} />);

      const board = screen.getByTestId('sand-tracing-board');
      vi.spyOn(board, 'getBoundingClientRect').mockReturnValue({
        left: 0,
        top: 0,
        width: 300,
        height: 300,
        right: 300,
        bottom: 300,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      });

      const first = waypoints[0];
      fireEvent.pointerDown(board, {
        clientX: first.x * 300,
        clientY: first.y * 300,
        pointerId: 1,
      });

      for (const pt of waypoints) {
        fireEvent.pointerMove(board, {
          clientX: pt.x * 300,
          clientY: pt.y * 300,
          pointerId: 1,
        });
      }

      fireEvent.pointerUp(board, { pointerId: 1 });

      expect(onComplete).toHaveBeenCalledTimes(1);
      expect(screen.getByTestId('sand-word-card')).toHaveTextContent(payload.word.id);
      expect(audioManager.speak).toHaveBeenCalledWith(
        expect.objectContaining({
          key: payload.wordAudioKey,
          lang: 'id',
        }),
      );
    });
  });

  describe('FruitBalanceGame', () => {
    it('computes scale tilt clamped to [-18, 18]: negative when left > right, 0 when equal, positive when right > left', () => {
      expect(computeScaleTilt(5, 0)).toBeLessThan(0);
      expect(computeScaleTilt(5, 0)).toBeGreaterThanOrEqual(-18);
      expect(computeScaleTilt(20, 0)).toBe(-18);

      expect(computeScaleTilt(5, 5)).toBe(0);
      expect(Object.is(computeScaleTilt(5, 5), -0)).toBe(false);

      expect(computeScaleTilt(3, 5)).toBeGreaterThan(0);
      expect(computeScaleTilt(3, 5)).toBeLessThanOrEqual(18);
      expect(computeScaleTilt(0, 20)).toBe(18);
    });

    it('adds fruits on the right side until total equals targetTotal, balances the wooden scale, and calls onComplete()', async () => {
      const user = userEvent.setup();
      // Region 2 level 2 -> fruit-balance
      const level = getLevelConfig('5-6', 2, 2);
      expect(level.gameType).toBe('fruit-balance');
      const payload = level.payload as unknown as FruitBalancePayload;
      const onComplete = vi.fn();

      const { rerender } = render(
        <FruitBalanceGame level={level} language="id" onComplete={onComplete} />,
      );

      const scale = screen.getByTestId('fruit-balance-scale');
      const addOneBtn = screen.getByTestId('balance-add-one');
      expect(addOneBtn.classList.contains('touch-tier-3')).toBe(true);
      expect(Number(scale.getAttribute('data-tilt'))).toBeLessThan(0);

      // Add first fruit, switch language mid-level, verify progress preserved
      await user.click(addOneBtn);
      rerender(<FruitBalanceGame level={level} language="en" onComplete={onComplete} />);
      expect(scale.getAttribute('data-right-weight')).toBe('1');

      // Add remaining fruits until targetTotal
      for (let i = 1; i < payload.targetTotal; i++) {
        expect(onComplete).not.toHaveBeenCalled();
        await user.click(addOneBtn);
      }

      expect(scale.getAttribute('data-right-weight')).toBe(String(payload.targetTotal));
      expect(scale.getAttribute('data-tilt')).toBe('0');
      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it('gently nudges wrong weight options without failing and completes when choosing targetTotal option', async () => {
      const user = userEvent.setup();
      const level = getLevelConfig('5-6', 4, 2);
      expect(level.gameType).toBe('fruit-balance');
      const payload = level.payload as unknown as FruitBalancePayload;
      const onComplete = vi.fn();

      render(<FruitBalanceGame level={level} language="id" onComplete={onComplete} />);

      const wrongOption = payload.options.find((o) => o !== payload.targetTotal)!;
      const wrongBtn = screen.getByTestId(`balance-option-${wrongOption}`);
      const rightBtn = screen.getByTestId(`balance-option-${payload.targetTotal}`);
      expect(wrongBtn.classList.contains('touch-tier-3')).toBe(true);
      expect(rightBtn.classList.contains('touch-tier-3')).toBe(true);

      await user.click(wrongBtn);
      expect(audioManager.playSfx).toHaveBeenCalledWith('gentle-nudge');
      expect(onComplete).not.toHaveBeenCalled();

      await user.click(rightBtn);
      expect(screen.getByTestId('fruit-balance-scale').getAttribute('data-tilt')).toBe('0');
      expect(onComplete).toHaveBeenCalledTimes(1);
    });
  });

  describe('PatternTrainGame', () => {
    it('places expected motif tiles into all missing carriage slots, nudges wrong choices without resetting placed slots, and calls onComplete()', async () => {
      const user = userEvent.setup();
      // Region 6 level 3 -> pattern-train with 2 missing slots (ABC)
      const level = getLevelConfig('5-6', 6, 3);
      expect(level.gameType).toBe('pattern-train');
      const payload = level.payload as unknown as PatternTrainPayload;
      expect(payload.missingIndices.length).toBe(2);
      const onComplete = vi.fn();

      const { rerender } = render(
        <PatternTrainGame level={level} language="id" onComplete={onComplete} />,
      );

      for (const choice of payload.choices) {
        expect(
          screen.getByTestId(`pattern-choice-${choice.id}`).classList.contains('touch-tier-3'),
        ).toBe(true);
      }

      // Place first missing slot correctly
      const firstExpected = payload.expectedIds[0];
      await user.click(screen.getByTestId(`pattern-choice-${firstExpected}`));
      expect(
        screen.getByTestId(`train-slot-${payload.missingIndices[0]}`),
      ).toHaveAttribute('data-filled', 'true');
      expect(onComplete).not.toHaveBeenCalled();

      // Switch language mid-level -> first placed slot stays filled
      rerender(<PatternTrainGame level={level} language="en" onComplete={onComplete} />);
      expect(
        screen.getByTestId(`train-slot-${payload.missingIndices[0]}`),
      ).toHaveAttribute('data-filled', 'true');

      // Pick a wrong choice for the second missing slot
      const secondExpected = payload.expectedIds[1];
      const wrongChoice = payload.choices.find((c) => c.id !== secondExpected)!;
      await user.click(screen.getByTestId(`pattern-choice-${wrongChoice.id}`));

      expect(audioManager.playSfx).toHaveBeenCalledWith('gentle-nudge');
      // First slot remains filled (not reset) and second slot remains unfilled
      expect(
        screen.getByTestId(`train-slot-${payload.missingIndices[0]}`),
      ).toHaveAttribute('data-filled', 'true');
      expect(
        screen.getByTestId(`train-slot-${payload.missingIndices[1]}`),
      ).toHaveAttribute('data-filled', 'false');
      expect(onComplete).not.toHaveBeenCalled();

      // Now place the correct tile for the second missing slot
      await user.click(screen.getByTestId(`pattern-choice-${secondExpected}`));
      expect(
        screen.getByTestId(`train-slot-${payload.missingIndices[1]}`),
      ).toHaveAttribute('data-filled', 'true');
      expect(onComplete).toHaveBeenCalledTimes(1);
    });
  });

  describe('GameRouter registration for tier 3', () => {
    it('routes sand-tracing, fruit-balance, and pattern-train to their implementations', () => {
      const sandLevel = getLevelConfig('5-6', 1, 1);
      const { unmount: unmount1 } = render(
        <GameRouter level={sandLevel} language="id" onComplete={vi.fn()} />,
      );
      expect(screen.getByTestId('sand-tracing-stage')).toBeInTheDocument();
      unmount1();

      const balanceLevel = getLevelConfig('5-6', 1, 2);
      const { unmount: unmount2 } = render(
        <GameRouter level={balanceLevel} language="id" onComplete={vi.fn()} />,
      );
      expect(screen.getByTestId('fruit-balance-stage')).toBeInTheDocument();
      unmount2();

      const trainLevel = getLevelConfig('5-6', 1, 3);
      const { unmount: unmount3 } = render(
        <GameRouter level={trainLevel} language="id" onComplete={vi.fn()} />,
      );
      expect(screen.getByTestId('pattern-train-stage')).toBeInTheDocument();
      unmount3();
    });
  });
});
