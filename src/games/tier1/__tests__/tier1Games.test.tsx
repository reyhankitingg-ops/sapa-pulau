import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider, useApp } from '../../../context/AppContext';
import { GameShell } from '../../../components/GameShell';
import { TapGreetGame } from '../TapGreetGame';
import { PeekABooGame } from '../PeekABooGame';
import { ColorBubblesGame } from '../ColorBubblesGame';
import { getLevelConfig } from '../../../engine/levelGenerator';
import { getRegionById } from '../../../data/regions';
import { audioManager } from '../../../audio/audioManager';
import {
  addChildProfile,
  completeLevel,
  createInitialAppState,
} from '../../../storage/progressLogic';
import type { AppState } from '../../../types/game';
import type { VocabItem } from '../../../data/vocabulary';

function buildTier1StateWithLevels1To4Complete(): AppState {
  let state = createInitialAppState('2026-01-01T00:00:00.000Z');
  state = addChildProfile(state, {
    id: 'child-nala',
    name: 'Nala',
    avatarId: 'orangutan',
    ageTier: '1-2',
  });
  for (const lvl of [1, 2, 3, 4]) {
    state = completeLevel(state, 'child-nala', '1-2', 1, lvl).nextState;
  }
  return state;
}

describe('Task 6: Adaptive GameShell & Age 1-2 Sensory Mini-Games', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
    vi.spyOn(audioManager, 'unlock').mockImplementation(() => {});
    vi.spyOn(audioManager, 'speak').mockResolvedValue(undefined);
    vi.spyOn(audioManager, 'playSfx').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe('TapGreetGame', () => {
    it('renders zero visible word labels on the play canvas, uses .touch-tier-1 targets, speaks on tap, and completes when all objects are greeted', async () => {
      const user = userEvent.setup();
      const level = getLevelConfig('1-2', 1, 1); // tap-greet
      expect(level.gameType).toBe('tap-greet');
      const items = level.payload.items as VocabItem[];
      const onComplete = vi.fn();

      const { container } = render(
        <TapGreetGame level={level} language="id" onComplete={onComplete} />,
      );

      // Zero visible word labels on the play canvas for ages 1-2
      expect(container.textContent?.trim()).toBe('');

      const buttons = screen.getAllByRole('button');
      expect(buttons).toHaveLength(items.length);

      for (const btn of buttons) {
        expect(btn.classList.contains('touch-tier-1')).toBe(true);
      }

      for (let i = 0; i < buttons.length; i++) {
        await user.click(buttons[i]);
        expect(audioManager.speak).toHaveBeenCalledWith(
          expect.objectContaining({
            key: `${items[i].audioKey}_cue`,
            lang: 'id',
          }),
        );
      }

      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it('Review Focus #1: preserves partial greeted progress when switching language mid-level and speaks next object in the new language', async () => {
      const user = userEvent.setup();
      const level = getLevelConfig('1-2', 1, 1); // 3 items in region 1
      const items = level.payload.items as VocabItem[];
      expect(items.length).toBeGreaterThanOrEqual(3);
      const onComplete = vi.fn();

      const { rerender } = render(
        <TapGreetGame level={level} language="id" onComplete={onComplete} />,
      );

      const initialButtons = screen.getAllByRole('button');

      // Tap first 2 objects in Indonesian
      await user.click(initialButtons[0]);
      await user.click(initialButtons[1]);
      expect(initialButtons[0]).toHaveAttribute('data-greeted', 'true');
      expect(initialButtons[1]).toHaveAttribute('data-greeted', 'true');
      expect(onComplete).not.toHaveBeenCalled();

      // Switch language to English mid-level
      rerender(<TapGreetGame level={level} language="en" onComplete={onComplete} />);

      const updatedButtons = screen.getAllByRole('button');
      // Greeted state MUST be preserved (not reset to 0)
      expect(updatedButtons[0]).toHaveAttribute('data-greeted', 'true');
      expect(updatedButtons[1]).toHaveAttribute('data-greeted', 'true');
      expect(updatedButtons[2]).toHaveAttribute('data-greeted', 'false');

      // Tap remaining object(s) in English
      for (let i = 2; i < updatedButtons.length; i++) {
        await user.click(updatedButtons[i]);
        expect(audioManager.speak).toHaveBeenLastCalledWith(
          expect.objectContaining({
            key: `${items[i].audioKey}_cue`,
            lang: 'en',
          }),
        );
      }

      expect(onComplete).toHaveBeenCalledTimes(1);
    });
  });

  describe('PeekABooGame', () => {
    it('renders wiggling hiding spots with zero visible text, reveals hidden character on tap, speaks greeting, and completes with zero failure state', async () => {
      const user = userEvent.setup();
      const level = getLevelConfig('1-2', 1, 2); // peek-a-boo
      expect(level.gameType).toBe('peek-a-boo');
      const hiders = level.payload.hiders as VocabItem[];
      const onComplete = vi.fn();

      const { container } = render(
        <PeekABooGame level={level} language="id" onComplete={onComplete} />,
      );

      expect(container.textContent?.trim()).toBe('');

      const spots = screen.getAllByRole('button');
      expect(spots).toHaveLength(hiders.length);

      for (const spot of spots) {
        expect(spot.classList.contains('touch-tier-1')).toBe(true);
        expect(spot).toHaveAttribute('data-revealed', 'false');
      }

      // Tap first spot twice — zero failure state, replays greeting warmly
      await user.click(spots[0]);
      expect(spots[0]).toHaveAttribute('data-revealed', 'true');
      await user.click(spots[0]);
      expect(onComplete).not.toHaveBeenCalled();

      // Reveal remaining hiding spots
      for (let i = 1; i < spots.length; i++) {
        await user.click(spots[i]);
        expect(spots[i]).toHaveAttribute('data-revealed', 'true');
        expect(audioManager.speak).toHaveBeenLastCalledWith(
          expect.objectContaining({
            key: `${hiders[i].audioKey}_cue`,
            lang: 'id',
          }),
        );
      }

      expect(onComplete).toHaveBeenCalledTimes(1);
    });
  });

  describe('ColorBubblesGame', () => {
    it('renders targetCount pastel bubbles with .touch-tier-1, plays pop SFX + color name speech, and calls onComplete()', async () => {
      const user = userEvent.setup();
      const level = getLevelConfig('1-2', 1, 3); // color-bubbles
      expect(level.gameType).toBe('color-bubbles');
      const targetCount = level.payload.targetCount as number;
      const colors = level.payload.colors as VocabItem[];
      const onComplete = vi.fn();

      const { container } = render(
        <ColorBubblesGame level={level} language="en" onComplete={onComplete} />,
      );

      expect(container.textContent?.trim()).toBe('');

      const bubbles = screen.getAllByRole('button');
      expect(bubbles).toHaveLength(targetCount);

      for (let i = 0; i < targetCount; i++) {
        expect(bubbles[i].classList.contains('touch-tier-1')).toBe(true);
        await user.click(bubbles[i]);
        expect(audioManager.playSfx).toHaveBeenCalledWith('pop');
        expect(audioManager.speak).toHaveBeenLastCalledWith(
          expect.objectContaining({
            key: colors[i].audioKey,
            lang: 'en',
          }),
        );
      }

      expect(onComplete).toHaveBeenCalledTimes(1);
    });
  });

  describe('GameShell', () => {
    it('uses double-tap guard on ID | EN toggle for ages 1-2 without resetting partial mini-game progress', async () => {
      const user = userEvent.setup();
      const state = buildTier1StateWithLevels1To4Complete();
      const level = getLevelConfig('1-2', 1, 1); // tap-greet (3 items)

      render(
        <AppProvider initialState={state}>
          <GameShell
            level={level}
            onExit={vi.fn()}
            onNextLevel={vi.fn()}
            onOpenStickers={vi.fn()}
          />
        </AppProvider>,
      );

      // Tap 1 item in Indonesian
      const firstItem = screen.getByTestId('tap-greet-item-0');
      await user.click(firstItem);
      expect(firstItem).toHaveAttribute('data-greeted', 'true');

      // Single tap on language toggle for 1-2 should NOT flip immediately (double-tap guard)
      const langToggle = screen.getByTestId('game-language-toggle');
      await user.click(langToggle);
      const secondItem = screen.getByTestId('tap-greet-item-1');
      await user.click(secondItem);
      expect(audioManager.speak).toHaveBeenLastCalledWith(
        expect.objectContaining({ lang: 'id' }),
      );

      // Double tap on language toggle flips to EN without resetting greeted items
      await user.click(langToggle);
      await user.click(langToggle);

      expect(firstItem).toHaveAttribute('data-greeted', 'true');
      expect(secondItem).toHaveAttribute('data-greeted', 'true');

      // Tap final item -> speaks in English
      const thirdItem = screen.getByTestId('tap-greet-item-2');
      await user.click(thirdItem);
      expect(audioManager.speak).toHaveBeenCalledWith(
        expect.objectContaining({ lang: 'en' }),
      );
    });

    it('shows celebration overlay with Pinisi sailing and showcases the newly unlocked Region Sticker after the 1600ms completion beat on completing the final level of a region', () => {
      vi.useFakeTimers();
      const state = buildTier1StateWithLevels1To4Complete();
      const finalLevel = getLevelConfig('1-2', 1, 5); // level 5 of region 1 (peek-a-boo)
      const region1 = getRegionById(1);
      const onNextLevel = vi.fn();
      const onOpenStickers = vi.fn();

      render(
        <AppProvider initialState={state}>
          <GameShell
            level={finalLevel}
            onExit={vi.fn()}
            onNextLevel={onNextLevel}
            onOpenStickers={onOpenStickers}
          />
        </AppProvider>,
      );

      // Complete all hiders in level 5 (peek-a-boo)
      const hiders = finalLevel.payload.hiders as VocabItem[];
      for (let i = 0; i < hiders.length; i++) {
        fireEvent.click(screen.getByTestId(`peek-a-boo-spot-${i}`));
      }

      // Immediately after completion, the final hider's greeting plays without being cut off
      expect(screen.queryByTestId('celebration-modal')).not.toBeInTheDocument();
      expect(audioManager.playSfx).toHaveBeenCalledWith('success');

      // Advance past the 1600ms completion beat
      act(() => {
        vi.advanceTimersByTime(1600);
      });

      // Celebration overlay appears with Pinisi boat and newly unlocked Region Sticker
      expect(screen.getByTestId('celebration-modal')).toBeInTheDocument();
      expect(screen.getByTestId('celebration-pinisi')).toBeInTheDocument();
      expect(screen.getByTestId('sticker-unlock-ceremony')).toBeInTheDocument();
      expect(screen.getByText(region1.stickerName.id)).toBeInTheDocument();
      expect(screen.getByText(region1.stickerFact.id)).toBeInTheDocument();

      // Sticker cultural fact is spoken
      expect(audioManager.speak).toHaveBeenCalledWith(
        expect.objectContaining({
          key: region1.stickerAudioKey,
          lang: 'id',
        }),
      );

      // Clicking "Lanjut" navigates to Region 2 Level 1
      fireEvent.click(screen.getByTestId('celebration-next-btn'));
      expect(onNextLevel).toHaveBeenCalledWith(2, 1);
    });

    it('keeps celebration modal and sticker unlock ceremony visible when parent re-renders with a fresh getLevelConfig() object after AppContext updates', () => {
      vi.useFakeTimers();
      const state = buildTier1StateWithLevels1To4Complete();
      const region1 = getRegionById(1);

      function ReRenderingParent() {
        // Subscribe to AppContext so completeCurrentLevel triggers a parent re-render,
        // and call getLevelConfig() on every render to produce a fresh object reference.
        const { activeProfile } = useApp();
        const freshLevel = getLevelConfig(activeProfile?.ageTier ?? '1-2', 1, 5);
        return (
          <GameShell
            level={freshLevel}
            onExit={vi.fn()}
            onNextLevel={vi.fn()}
            onOpenStickers={vi.fn()}
          />
        );
      }

      render(
        <AppProvider initialState={state}>
          <ReRenderingParent />
        </AppProvider>,
      );

      const initialLevel = getLevelConfig('1-2', 1, 5);
      const hiders = initialLevel.payload.hiders as VocabItem[];
      for (let i = 0; i < hiders.length; i++) {
        fireEvent.click(screen.getByTestId(`peek-a-boo-spot-${i}`));
      }

      act(() => {
        vi.advanceTimersByTime(1600);
      });

      // Must remain visible and completed after AppContext state update re-renders ReRenderingParent
      expect(screen.getByTestId('game-shell')).toHaveAttribute('data-completed', 'true');
      expect(screen.getByTestId('celebration-modal')).toBeInTheDocument();
      expect(screen.getByTestId('sticker-unlock-ceremony')).toBeInTheDocument();
      expect(screen.getByText(region1.stickerName.id)).toBeInTheDocument();

      // Instruction speech must NOT have re-fired on parent re-render (only once on initial mount)
      const instructionCalls = vi
        .mocked(audioManager.speak)
        .mock.calls.filter(([opts]) => opts.key === initialLevel.instructionAudioKey);
      expect(instructionCalls).toHaveLength(1);
    });

    it('Final Fix #1: keeps StoryBuilderGame reveal card visible and does not cut off its narration during the 1600ms completion beat before opening celebration-modal with a manifest praise_* key', () => {
      vi.useFakeTimers();
      let state = createInitialAppState('2026-01-01T00:00:00.000Z');
      state = addChildProfile(state, {
        id: 'child-story',
        name: 'Kirana',
        avatarId: 'cenderawasih',
        ageTier: '7-8',
      });
      const storyLevel = getLevelConfig('7-8', 1, 3); // story-builder
      expect(storyLevel.gameType).toBe('story-builder');
      const sentence = storyLevel.payload.sentence as { id: string; en: string };
      const targetWords = sentence.id
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => w.replace(/\.$/, '').trim());

      render(
        <AppProvider initialState={state}>
          <GameShell
            level={storyLevel}
            onExit={vi.fn()}
            onNextLevel={vi.fn()}
            onOpenStickers={vi.fn()}
          />
        </AppProvider>,
      );

      vi.mocked(audioManager.speak).mockClear();

      // Assemble all words in order from the scrambled pool
      const poolTiles = screen.getAllByTestId(/^story-pool-tile-/);
      const used = new Set<number>();
      for (const word of targetWords) {
        const idx = poolTiles.findIndex(
          (el, i) =>
            !used.has(i) &&
            (el.getAttribute('data-word') ?? '').toLowerCase() === word.toLowerCase(),
        );
        expect(idx).toBeGreaterThanOrEqual(0);
        used.add(idx);
        fireEvent.click(poolTiles[idx]);
      }

      // Reveal card is visible, story sentence was spoken, and celebration modal has NOT cut it off
      expect(screen.getByTestId('story-scene')).toBeInTheDocument();
      expect(screen.queryByTestId('celebration-modal')).not.toBeInTheDocument();
      expect(audioManager.speak).toHaveBeenCalledTimes(1);
      expect(audioManager.speak).toHaveBeenCalledWith(
        expect.objectContaining({
          text: sentence.id,
          lang: 'id',
        }),
      );

      // Halfway through the beat (800ms), reveal card is still unobstructed
      act(() => {
        vi.advanceTimersByTime(800);
      });
      expect(screen.getByTestId('story-scene')).toBeInTheDocument();
      expect(screen.queryByTestId('celebration-modal')).not.toBeInTheDocument();
      expect(audioManager.speak).toHaveBeenCalledTimes(1);

      // After completing the 1600ms beat, celebration modal opens and speaks manifest praise_* key
      act(() => {
        vi.advanceTimersByTime(800);
      });
      expect(screen.getByTestId('celebration-modal')).toBeInTheDocument();
      expect(audioManager.speak).toHaveBeenLastCalledWith(
        expect.objectContaining({
          key: expect.stringMatching(/^praise_(hebat|bagus|pintar)$/),
          lang: 'id',
        }),
      );
    });

    it('Final Fix #3: completing ONLY Level 5 of Region 1 while Levels 1-4 are incomplete does NOT bypass into locked Region 2 — points Next to Level 1 of Region 1', () => {
      vi.useFakeTimers();
      let state = createInitialAppState('2026-01-01T00:00:00.000Z');
      state = addChildProfile(state, {
        id: 'child-lock',
        name: 'Sora',
        avatarId: 'orangutan',
        ageTier: '1-2',
      });
      // Levels 1-4 are NOT completed, and unlockAllRegions (Mode Bebas) is false
      const level5 = getLevelConfig('1-2', 1, 5);
      const onNextLevel = vi.fn();

      render(
        <AppProvider initialState={state}>
          <GameShell
            level={level5}
            onExit={vi.fn()}
            onNextLevel={onNextLevel}
            onOpenStickers={vi.fn()}
          />
        </AppProvider>,
      );

      const hiders = level5.payload.hiders as VocabItem[];
      for (let i = 0; i < hiders.length; i++) {
        fireEvent.click(screen.getByTestId(`peek-a-boo-spot-${i}`));
      }

      act(() => {
        vi.advanceTimersByTime(1600);
      });

      expect(screen.getByTestId('celebration-modal')).toBeInTheDocument();
      // Should NOT unlock Region 1 sticker yet
      expect(screen.queryByTestId('sticker-unlock-ceremony')).not.toBeInTheDocument();

      // Clicking "Lanjut / Next" must point to first incomplete level (Region 1, Level 1), NOT locked Region 2
      fireEvent.click(screen.getByTestId('celebration-next-btn'));
      expect(onNextLevel).toHaveBeenCalledWith(1, 1);
      expect(onNextLevel).not.toHaveBeenCalledWith(2, 1);
    });
  });
});
