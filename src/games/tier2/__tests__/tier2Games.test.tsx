import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FeedAnimalGame } from '../FeedAnimalGame';
import { WoodenShapesGame } from '../WoodenShapesGame';
import { AngklungRhythmGame } from '../AngklungRhythmGame';
import { isPagePointInViewportRect, pagePointToViewport } from '../dragGeometry';
import { GameRouter } from '../../GameRouter';
import { getLevelConfig } from '../../../engine/levelGenerator';
import { audioManager } from '../../../audio/audioManager';
import type { VocabItem } from '../../../data/vocabulary';
import type { BilingualText } from '../../../types/game';

interface FeedPayload {
  animal: VocabItem;
  favoriteFood: VocabItem;
  distractors: VocabItem[];
  targetCount: number;
}

interface WoodenSlot {
  id: string;
  shape: 'circle' | 'triangle' | 'square' | 'trapezoid' | 'semicircle';
  colorHex: string;
}

interface WoodenShapesPayload {
  landmarkName: BilingualText;
  landmarkArtKey: string;
  slots: WoodenSlot[];
}

interface AngklungPayload {
  tubeCount: number;
  sequences: number[][];
}

describe('Task 7: Age 3-4 Mini-Games (feed-animal, wooden-shapes, angklung-rhythm)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(audioManager, 'unlock').mockImplementation(() => {});
    vi.spyOn(audioManager, 'speak').mockResolvedValue(undefined);
    vi.spyOn(audioManager, 'playSfx').mockImplementation(() => {});
    vi.spyOn(audioManager, 'playAngklung').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe('FeedAnimalGame', () => {
    it('feeds targetCount favorite foods, speaks counting words (Satu..Lima), nudges distractors without losing progress, and calls onComplete()', async () => {
      const user = userEvent.setup();
      // Region 5 level 1 -> feed-animal with targetCount = ceil(5/2) = 3
      const level = getLevelConfig('3-4', 5, 1);
      expect(level.gameType).toBe('feed-animal');
      const payload = level.payload as unknown as FeedPayload;
      expect(payload.targetCount).toBe(3);
      const onComplete = vi.fn();

      render(<FeedAnimalGame level={level} language="id" onComplete={onComplete} />);

      const favButton = screen.getByTestId(`feed-food-${payload.favoriteFood.id}`);
      const distractorButton = screen.getByTestId(`feed-food-${payload.distractors[0].id}`);
      const animalTarget = screen.getByTestId('feed-animal-target');

      expect(favButton.classList.contains('touch-tier-2')).toBe(true);
      expect(distractorButton.classList.contains('touch-tier-2')).toBe(true);
      expect(animalTarget.classList.contains('touch-tier-2')).toBe(true);

      // Feed first favorite food -> speaks "Satu"
      await user.click(favButton);
      expect(audioManager.speak).toHaveBeenLastCalledWith(
        expect.objectContaining({
          lang: 'id',
          text: expect.stringContaining('Satu'),
        }),
      );
      expect(onComplete).not.toHaveBeenCalled();

      // Tap distractor food -> plays gentle-nudge without losing progress
      await user.click(distractorButton);
      expect(audioManager.playSfx).toHaveBeenCalledWith('gentle-nudge');
      expect(onComplete).not.toHaveBeenCalled();

      // Feed second favorite food -> speaks "Dua" (progress preserved!)
      await user.click(favButton);
      expect(audioManager.speak).toHaveBeenLastCalledWith(
        expect.objectContaining({
          lang: 'id',
          text: expect.stringContaining('Dua'),
        }),
      );
      expect(onComplete).not.toHaveBeenCalled();

      // Feed third favorite food -> speaks "Tiga" and completes
      await user.click(favButton);
      expect(audioManager.speak).toHaveBeenLastCalledWith(
        expect.objectContaining({
          lang: 'id',
          text: expect.stringContaining('Tiga'),
        }),
      );
      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it('preserves partial fed progress when switching language mid-level and speaks English counting words', async () => {
      const user = userEvent.setup();
      // Region 5 level 1 -> targetCount = 3
      const level = getLevelConfig('3-4', 5, 1);
      const payload = level.payload as unknown as FeedPayload;
      const onComplete = vi.fn();

      const { rerender } = render(
        <FeedAnimalGame level={level} language="id" onComplete={onComplete} />,
      );

      const favButton = screen.getByTestId(`feed-food-${payload.favoriteFood.id}`);
      await user.click(favButton);
      expect(audioManager.speak).toHaveBeenLastCalledWith(
        expect.objectContaining({
          lang: 'id',
          text: expect.stringContaining('Satu'),
        }),
      );

      // Switch to English mid-level
      rerender(<FeedAnimalGame level={level} language="en" onComplete={onComplete} />);

      await user.click(favButton);
      expect(audioManager.speak).toHaveBeenLastCalledWith(
        expect.objectContaining({
          lang: 'en',
          text: expect.stringContaining('Two'),
        }),
      );

      await user.click(favButton);
      expect(audioManager.speak).toHaveBeenLastCalledWith(
        expect.objectContaining({
          lang: 'en',
          text: expect.stringContaining('Three'),
        }),
      );
      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it('reveals a visual hint (data-hint="true") on the favorite food after > 6000ms idle', () => {
      vi.useFakeTimers();
      const level = getLevelConfig('3-4', 3, 1);
      const payload = level.payload as unknown as FeedPayload;

      render(<FeedAnimalGame level={level} language="id" onComplete={vi.fn()} />);

      const favButton = screen.getByTestId(`feed-food-${payload.favoriteFood.id}`);
      const distractorButton = screen.getByTestId(`feed-food-${payload.distractors[0].id}`);

      expect(favButton).toHaveAttribute('data-hint', 'false');
      expect(distractorButton).toHaveAttribute('data-hint', 'false');

      act(() => {
        vi.advanceTimersByTime(6100);
      });

      expect(favButton).toHaveAttribute('data-hint', 'true');
      expect(distractorButton).toHaveAttribute('data-hint', 'false');
    });
  });

  describe('WoodenShapesGame', () => {
    it('places all matching wooden geometry pieces into landmark slots, gently nudges mismatches without penalty, and calls onComplete()', async () => {
      const user = userEvent.setup();
      // Region 1 level 2 -> wooden-shapes (3 slots)
      const level = getLevelConfig('3-4', 1, 2);
      expect(level.gameType).toBe('wooden-shapes');
      const payload = level.payload as unknown as WoodenShapesPayload;
      expect(payload.slots.length).toBeGreaterThanOrEqual(3);
      const onComplete = vi.fn();

      render(<WoodenShapesGame level={level} language="id" onComplete={onComplete} />);

      // Verify .touch-tier-2 ergonomics
      for (const slot of payload.slots) {
        expect(
          screen.getByTestId(`shape-slot-${slot.id}`).classList.contains('touch-tier-2'),
        ).toBe(true);
        expect(
          screen.getByTestId(`shape-piece-${slot.id}`).classList.contains('touch-tier-2'),
        ).toBe(true);
      }

      // First place slot 0 correctly
      await user.click(screen.getByTestId(`shape-piece-${payload.slots[0].id}`));
      await user.click(screen.getByTestId(`shape-slot-${payload.slots[0].id}`));
      expect(screen.getByTestId(`shape-slot-${payload.slots[0].id}`)).toHaveAttribute(
        'data-filled',
        'true',
      );
      expect(onComplete).not.toHaveBeenCalled();

      // Attempt mismatched placement: piece for slot 1 into slot 2 (distinct shapes in pool)
      await user.click(screen.getByTestId(`shape-piece-${payload.slots[1].id}`));
      await user.click(screen.getByTestId(`shape-slot-${payload.slots[2].id}`));
      expect(audioManager.playSfx).toHaveBeenCalledWith('gentle-nudge');
      // Slot 0 remains filled (zero penalty)
      expect(screen.getByTestId(`shape-slot-${payload.slots[0].id}`)).toHaveAttribute(
        'data-filled',
        'true',
      );
      expect(screen.getByTestId(`shape-slot-${payload.slots[2].id}`)).toHaveAttribute(
        'data-filled',
        'false',
      );

      // Place remaining slots correctly
      for (let i = 1; i < payload.slots.length; i++) {
        await user.click(screen.getByTestId(`shape-piece-${payload.slots[i].id}`));
        await user.click(screen.getByTestId(`shape-slot-${payload.slots[i].id}`));
        expect(screen.getByTestId(`shape-slot-${payload.slots[i].id}`)).toHaveAttribute(
          'data-filled',
          'true',
        );
      }

      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it('reveals visual hint (data-hint="true") on next matching piece and slot after > 6000ms idle', () => {
      vi.useFakeTimers();
      const level = getLevelConfig('3-4', 1, 2);
      const payload = level.payload as unknown as WoodenShapesPayload;

      render(<WoodenShapesGame level={level} language="en" onComplete={vi.fn()} />);

      const firstSlot = screen.getByTestId(`shape-slot-${payload.slots[0].id}`);
      const firstPiece = screen.getByTestId(`shape-piece-${payload.slots[0].id}`);

      expect(firstSlot).toHaveAttribute('data-hint', 'false');
      expect(firstPiece).toHaveAttribute('data-hint', 'false');

      act(() => {
        vi.advanceTimersByTime(6100);
      });

      expect(firstSlot).toHaveAttribute('data-hint', 'true');
      expect(firstPiece).toHaveAttribute('data-hint', 'true');
    });
  });

  describe('AngklungRhythmGame', () => {
    it('plays angklung notes when tapping the sequence across all rounds and calls onComplete()', async () => {
      const user = userEvent.setup();
      // Region 1 level 3 -> angklung-rhythm
      const level = getLevelConfig('3-4', 1, 3);
      expect(level.gameType).toBe('angklung-rhythm');
      const payload = level.payload as unknown as AngklungPayload;
      expect(payload.sequences.length).toBeGreaterThanOrEqual(2);
      const onComplete = vi.fn();

      render(<AngklungRhythmGame level={level} language="id" onComplete={onComplete} />);

      for (let i = 0; i < payload.tubeCount; i++) {
        expect(screen.getByTestId(`angklung-tube-${i}`).classList.contains('touch-tier-2')).toBe(
          true,
        );
      }

      for (let r = 0; r < payload.sequences.length; r++) {
        const seq = payload.sequences[r];
        for (const noteIndex of seq) {
          await user.click(screen.getByTestId(`angklung-tube-${noteIndex}`));
          expect(audioManager.playAngklung).toHaveBeenLastCalledWith(noteIndex);
        }
      }

      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it('gently nudges and replays the current sequence on a wrong tube without losing completed rounds, and shows idle hint after > 6000ms', () => {
      vi.useFakeTimers();
      const level = getLevelConfig('3-4', 1, 3);
      const payload = level.payload as unknown as AngklungPayload;
      const onComplete = vi.fn();

      render(<AngklungRhythmGame level={level} language="en" onComplete={onComplete} />);

      // Finish initial demo playback
      act(() => {
        vi.advanceTimersByTime(3000);
      });

      // Complete round 0
      for (const noteIndex of payload.sequences[0]) {
        fireEvent.click(screen.getByTestId(`angklung-tube-${noteIndex}`));
      }
      expect(onComplete).not.toHaveBeenCalled();

      // Advance past round transition demo
      act(() => {
        vi.advanceTimersByTime(3000);
      });

      vi.mocked(audioManager.playAngklung).mockClear();

      // Tap a wrong tube for round 1 step 0
      const expectedFirst = payload.sequences[1][0];
      const wrongTube = (expectedFirst + 1) % payload.tubeCount;
      fireEvent.click(screen.getByTestId(`angklung-tube-${wrongTube}`));

      expect(audioManager.playSfx).toHaveBeenCalledWith('gentle-nudge');

      // Advance timers so the gentle replay of round 1 plays
      vi.mocked(audioManager.playAngklung).mockClear();
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      for (const noteIndex of payload.sequences[1]) {
        expect(audioManager.playAngklung).toHaveBeenCalledWith(noteIndex);
      }

      // Advance > 6000ms idle to trigger visual hint on expected next tube
      act(() => {
        vi.advanceTimersByTime(6200);
      });
      expect(screen.getByTestId(`angklung-tube-${expectedFirst}`)).toHaveAttribute(
        'data-hint',
        'true',
      );

      // Now complete round 1 correctly -> finishes entire level (round 0 was NOT lost)
      for (const noteIndex of payload.sequences[1]) {
        fireEvent.click(screen.getByTestId(`angklung-tube-${noteIndex}`));
      }
      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it('Final Fix #6: renders 5-tube Region 6-10 angklung rack responsively inside overflow-x-auto without fixed 74px inline width', () => {
      const level = getLevelConfig('3-4', 8, 3); // Region 8 -> 5 tubes
      const payload = level.payload as unknown as AngklungPayload;
      expect(payload.tubeCount).toBe(5);

      render(<AngklungRhythmGame level={level} language="id" onComplete={vi.fn()} />);

      const row = screen.getByTestId('angklung-tubes-row');
      expect(row.className).toContain('overflow-x-auto');

      for (let i = 0; i < 5; i++) {
        const tube = screen.getByTestId(`angklung-tube-${i}`);
        expect(tube.classList.contains('touch-tier-2')).toBe(true);
        expect(tube.className).toContain('flex-1');
        expect(tube.className).toContain('min-h-[120px]');
        expect(tube.style.width).toBe('');
      }
    });
  });

  describe('GameRouter registration for tier 2', () => {
    it('routes feed-animal, wooden-shapes, and angklung-rhythm to their implementations', () => {
      const feedLevel = getLevelConfig('3-4', 1, 1);
      const { unmount: unmount1 } = render(
        <GameRouter level={feedLevel} language="id" onComplete={vi.fn()} />,
      );
      expect(screen.getByTestId('feed-animal-stage')).toBeInTheDocument();
      unmount1();

      const shapesLevel = getLevelConfig('3-4', 1, 2);
      const { unmount: unmount2 } = render(
        <GameRouter level={shapesLevel} language="id" onComplete={vi.fn()} />,
      );
      expect(screen.getByTestId('wooden-shapes-stage')).toBeInTheDocument();
      unmount2();

      const angklungLevel = getLevelConfig('3-4', 1, 3);
      const { unmount: unmount3 } = render(
        <GameRouter level={angklungLevel} language="id" onComplete={vi.fn()} />,
      );
      expect(screen.getByTestId('angklung-rhythm-stage')).toBeInTheDocument();
      unmount3();
    });
  });

  describe('dragGeometry viewport scroll conversion', () => {
    it('converts page-space PanInfo points to viewport coordinates so drops succeed when scrollY > 0', () => {
      const viewportRect = { left: 120, right: 320, top: 100, bottom: 260 };
      const scrollX = 24;
      const scrollY = 400;

      // Drop visually centered at viewport (220, 180) while page is scrolled by (24, 400)
      const pageDrop = { x: 220 + scrollX, y: 180 + scrollY };
      expect(pagePointToViewport(pageDrop, scrollX, scrollY)).toEqual({ x: 220, y: 180 });
      expect(isPagePointInViewportRect(pageDrop, viewportRect, 40, scrollX, scrollY)).toBe(true);

      // A raw unshifted viewport-valued page point (220, 180) when scrollY = 400 is actually above the viewport (-220) and must NOT hit
      expect(
        isPagePointInViewportRect({ x: 220, y: 180 }, viewportRect, 40, scrollX, scrollY),
      ).toBe(false);
    });
  });
});
