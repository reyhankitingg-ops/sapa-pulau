import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WarungMoneyGame } from '../WarungMoneyGame';
import {
  ClockSkyGame,
  getSkyPhase,
  isClockMatch,
  type SkyPhase,
} from '../ClockSkyGame';
import { StoryBuilderGame } from '../StoryBuilderGame';
import { GameRouter } from '../../GameRouter';
import { getLevelConfig } from '../../../engine/levelGenerator';
import { audioManager } from '../../../audio/audioManager';
import type { VocabItem } from '../../../data/vocabulary';
import type { BilingualText } from '../../../types/game';

interface WarungMoneyPayload {
  mode: 'pay' | 'change';
  items: { food: VocabItem; qty: number }[];
  totalPrice: number;
  paidAmount: number;
  expectedAmount: number;
  denominations: number[];
}

interface ClockSkyPayload {
  targetHour: number;
  targetMinute: 0 | 15 | 30 | 45;
  routine: BilingualText;
}

interface StoryBuilderPayload {
  storyId: string;
  sentence: BilingualText;
  artKey: string;
  scrambledId: string[];
  scrambledEn: string[];
}

function greedyBreakdown(amount: number, denominations: number[]): number[] {
  const sorted = [...denominations].sort((a, b) => b - a);
  const result: number[] = [];
  let remaining = amount;
  for (const denom of sorted) {
    while (remaining >= denom) {
      result.push(denom);
      remaining -= denom;
    }
  }
  return result;
}

describe('Task 9: Age 7-8 Mini-Games (warung-money, clock-sky, story-builder)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(audioManager, 'unlock').mockImplementation(() => {});
    vi.spyOn(audioManager, 'speak').mockResolvedValue(undefined);
    vi.spyOn(audioManager, 'playSfx').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('WarungMoneyGame', () => {
    it('completes in pay mode when adding Rupiah notes/coins matching expectedAmount and confirming', async () => {
      const user = userEvent.setup();
      // Region 1 level 1 -> warung-money ('pay' mode)
      const level = getLevelConfig('7-8', 1, 1);
      expect(level.gameType).toBe('warung-money');
      const payload = level.payload as unknown as WarungMoneyPayload;
      expect(payload.mode).toBe('pay');

      const onComplete = vi.fn();
      render(<WarungMoneyGame level={level} language="id" onComplete={onComplete} />);

      for (const denom of payload.denominations) {
        expect(
          screen.getByTestId(`warung-denom-${denom}`).classList.contains('touch-tier-3'),
        ).toBe(true);
      }

      const bills = greedyBreakdown(payload.expectedAmount, payload.denominations);
      for (const bill of bills) {
        await user.click(screen.getByTestId(`warung-denom-${bill}`));
      }

      expect(screen.getByTestId('warung-tray')).toHaveAttribute(
        'data-current-total',
        String(payload.expectedAmount),
      );
      expect(onComplete).not.toHaveBeenCalled();

      await user.click(screen.getByTestId('warung-confirm-btn'));
      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it('completes in change mode when placing Rupiah notes/coins matching change due and confirming', async () => {
      const user = userEvent.setup();
      // Region 5 level 4 -> warung-money ('change' mode: regionId >= 5 && levelNumber % 2 === 0)
      const level = getLevelConfig('7-8', 5, 4);
      expect(level.gameType).toBe('warung-money');
      const payload = level.payload as unknown as WarungMoneyPayload;
      expect(payload.mode).toBe('change');

      const onComplete = vi.fn();
      const { rerender } = render(
        <WarungMoneyGame level={level} language="id" onComplete={onComplete} />,
      );

      const bills = greedyBreakdown(payload.expectedAmount, payload.denominations);
      expect(bills.length).toBeGreaterThan(0);

      // Place first bill, switch language mid-level, verify tray total preserved
      await user.click(screen.getByTestId(`warung-denom-${bills[0]}`));
      rerender(<WarungMoneyGame level={level} language="en" onComplete={onComplete} />);
      expect(screen.getByTestId('warung-tray')).toHaveAttribute(
        'data-current-total',
        String(bills[0]),
      );

      for (let i = 1; i < bills.length; i++) {
        await user.click(screen.getByTestId(`warung-denom-${bills[i]}`));
      }

      await user.click(screen.getByTestId('warung-confirm-btn'));
      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it('plays gentle-nudge on overpayment and lets child tap a placed bill to remove it', async () => {
      const user = userEvent.setup();
      const level = getLevelConfig('7-8', 2, 1);
      expect(level.gameType).toBe('warung-money');
      const payload = level.payload as unknown as WarungMoneyPayload;
      const onComplete = vi.fn();

      render(<WarungMoneyGame level={level} language="id" onComplete={onComplete} />);

      // Place exact amount PLUS an extra Rp1.000 bill to overpay
      const bills = greedyBreakdown(payload.expectedAmount, payload.denominations);
      for (const bill of bills) {
        await user.click(screen.getByTestId(`warung-denom-${bill}`));
      }
      await user.click(screen.getByTestId('warung-denom-1000'));

      expect(screen.getByTestId('warung-tray')).toHaveAttribute(
        'data-current-total',
        String(payload.expectedAmount + 1000),
      );

      await user.click(screen.getByTestId('warung-confirm-btn'));
      expect(audioManager.playSfx).toHaveBeenCalledWith('gentle-nudge');
      expect(onComplete).not.toHaveBeenCalled();

      // Tap the last placed bill (the extra Rp1.000) to remove it
      const extraBillBtn = screen.getByTestId(`warung-placed-${bills.length}`);
      await user.click(extraBillBtn);

      expect(screen.getByTestId('warung-tray')).toHaveAttribute(
        'data-current-total',
        String(payload.expectedAmount),
      );

      await user.click(screen.getByTestId('warung-confirm-btn'));
      expect(onComplete).toHaveBeenCalledTimes(1);
    });
  });

  describe('ClockSkyGame', () => {
    it('getSkyPhase returns the exact expected SkyPhase across all hours 0..23', () => {
      const expectedByHour: Record<number, SkyPhase> = {
        0: 'night',
        1: 'night',
        2: 'night',
        3: 'night',
        4: 'night',
        5: 'dawn',
        6: 'dawn',
        7: 'morning',
        8: 'morning',
        9: 'morning',
        10: 'morning',
        11: 'noon',
        12: 'noon',
        13: 'noon',
        14: 'noon',
        15: 'noon',
        16: 'sunset',
        17: 'sunset',
        18: 'sunset',
        19: 'night',
        20: 'night',
        21: 'night',
        22: 'night',
        23: 'night',
      };

      for (let h = 0; h < 24; h++) {
        expect(getSkyPhase(h)).toBe(expectedByHour[h]);
      }
    });

    it('isClockMatch returns true only for exact hour and minute matches', () => {
      expect(isClockMatch(6, 30, 6, 30)).toBe(true);
      expect(isClockMatch(0, 0, 0, 0)).toBe(true);
      expect(isClockMatch(19, 45, 19, 45)).toBe(true);
      expect(isClockMatch(6, 15, 6, 30)).toBe(false);
      expect(isClockMatch(18, 30, 6, 30)).toBe(false);
    });

    it('updates live data-sky-phase as clock hands are adjusted and calls onComplete() on exact match', async () => {
      const user = userEvent.setup();
      // Region 7 level 2 -> clock-sky (supports 0/15/30/45 minutes)
      const level = getLevelConfig('7-8', 7, 2);
      expect(level.gameType).toBe('clock-sky');
      const payload = level.payload as unknown as ClockSkyPayload;
      const onComplete = vi.fn();

      render(<ClockSkyGame level={level} language="id" onComplete={onComplete} />);

      const skyWindow = screen.getByTestId('clock-sky-window');
      const hourPlus = screen.getByTestId('clock-hour-plus');
      const minPlus = screen.getByTestId('clock-min-plus');
      expect(hourPlus.classList.contains('touch-tier-3')).toBe(true);
      expect(minPlus.classList.contains('touch-tier-3')).toBe(true);

      const getCurrentTime = () => ({
        hour: Number(skyWindow.getAttribute('data-hour')),
        minute: Number(skyWindow.getAttribute('data-minute')),
      });

      // Verify initial sky phase matches initial hour
      const initial = getCurrentTime();
      expect(skyWindow).toHaveAttribute('data-sky-phase', getSkyPhase(initial.hour));
      expect(onComplete).not.toHaveBeenCalled();

      // Adjust hours to match targetHour
      for (let step = 0; step < 24; step++) {
        const cur = getCurrentTime();
        if (cur.hour === payload.targetHour) break;
        await user.click(hourPlus);
        const updated = getCurrentTime();
        expect(skyWindow).toHaveAttribute('data-sky-phase', getSkyPhase(updated.hour));
      }

      // Adjust minutes in 15-min increments to match targetMinute
      for (let step = 0; step < 4; step++) {
        const cur = getCurrentTime();
        if (cur.minute === payload.targetMinute) break;
        await user.click(minPlus);
      }

      expect(skyWindow).toHaveAttribute('data-sky-phase', getSkyPhase(payload.targetHour));
      expect(onComplete).toHaveBeenCalledTimes(1);
    });
  });

  describe('StoryBuilderGame', () => {
    it('cleanly transitions mid-level from ID to EN with zero stale Indonesian tiles, then completes in EN and speaks EN', async () => {
      const user = userEvent.setup();
      // Region 1 level 3 -> story-builder
      const level = getLevelConfig('7-8', 1, 3);
      expect(level.gameType).toBe('story-builder');
      const payload = level.payload as unknown as StoryBuilderPayload;
      const onComplete = vi.fn();

      const { rerender } = render(
        <StoryBuilderGame level={level} language="id" onComplete={onComplete} />,
      );

      // Click 1 Indonesian word tile into the sentence tray
      const firstIdPoolTile = screen.getByTestId('story-pool-tile-0');
      expect(firstIdPoolTile.classList.contains('touch-tier-3')).toBe(true);
      const placedIdWord = firstIdPoolTile.getAttribute('data-word');
      expect(placedIdWord).toBeTruthy();

      await user.click(firstIdPoolTile);

      const tray = screen.getByTestId('story-sentence-tray');
      expect(tray).toHaveAttribute('data-placed-count', '1');
      expect(within(tray).getByText(placedIdWord!)).toBeInTheDocument();

      // Mid-level language switch ID -> EN
      rerender(<StoryBuilderGame level={level} language="en" onComplete={onComplete} />);

      // Zero stale Indonesian tiles remain in the tray
      const trayAfterSwitch = screen.getByTestId('story-sentence-tray');
      expect(trayAfterSwitch).toHaveAttribute('data-placed-count', '0');
      const idOnlyWords = payload.scrambledId
        .map((w) => w.replace(/\.$/, ''))
        .filter(
          (w) =>
            !payload.scrambledEn
              .map((en) => en.replace(/\.$/, '').toLowerCase())
              .includes(w.toLowerCase()),
        );
      for (const staleWord of idOnlyWords) {
        expect(within(trayAfterSwitch).queryByText(staleWord)).not.toBeInTheDocument();
      }

      // Assemble all English tiles in exact sentence order
      const expectedEnWords = payload.sentence.en
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => w.replace(/\.$/, ''));

      const poolContainer = screen.getByTestId('story-word-pool');
      for (const word of expectedEnWords) {
        const matchingButtons = within(poolContainer)
          .getAllByRole('button')
          .filter(
            (btn) =>
              !btn.hasAttribute('disabled') &&
              btn.getAttribute('data-word') === word,
          );
        expect(matchingButtons.length).toBeGreaterThan(0);
        await user.click(matchingButtons[0]);
      }

      // Animated storybook scene revealed, audioManager.speak called with lang: 'en', and onComplete fired
      expect(screen.getByTestId('story-scene')).toBeInTheDocument();
      expect(audioManager.speak).toHaveBeenCalledWith(
        expect.objectContaining({
          lang: 'en',
          text: payload.sentence.en,
        }),
      );
      expect(onComplete).toHaveBeenCalledTimes(1);
    });
  });

  describe('GameRouter registration for tier 4', () => {
    it('routes warung-money, clock-sky, and story-builder to their implementations', () => {
      const warungLevel = getLevelConfig('7-8', 1, 1);
      const { unmount: unmount1 } = render(
        <GameRouter level={warungLevel} language="id" onComplete={vi.fn()} />,
      );
      expect(screen.getByTestId('warung-money-stage')).toBeInTheDocument();
      unmount1();

      const clockLevel = getLevelConfig('7-8', 1, 2);
      const { unmount: unmount2 } = render(
        <GameRouter level={clockLevel} language="id" onComplete={vi.fn()} />,
      );
      expect(screen.getByTestId('clock-sky-stage')).toBeInTheDocument();
      unmount2();

      const storyLevel = getLevelConfig('7-8', 1, 3);
      const { unmount: unmount3 } = render(
        <GameRouter level={storyLevel} language="id" onComplete={vi.fn()} />,
      );
      expect(screen.getByTestId('story-builder-stage')).toBeInTheDocument();
      unmount3();
    });
  });
});
