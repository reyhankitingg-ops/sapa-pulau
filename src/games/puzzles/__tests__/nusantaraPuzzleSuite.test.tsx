import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  getFeaturedPuzzlesForTier,
  getMechanicForIslandLevel,
  resolveIslandLevelPuzzle,
} from '../../../engine/nusantaraPuzzleCatalog';
import { getLevelsPerRegion } from '../../../engine/levelGenerator';
import { SlideBoatPuzzle } from '../SlideBoatPuzzle';
import { SLIDE_BOAT_LEVELS, solveSlideBoatBoard } from '../slideBoatLevels';
import { WaterSortPuzzle } from '../WaterSortPuzzle';
import { WATER_SORT_LEVELS } from '../waterSortLevels';
import { SokobanCandiPuzzle } from '../SokobanCandiPuzzle';
import { SOKOBAN_LEVELS } from '../sokobanLevels';
import { UntangleRopePuzzle } from '../UntangleRopePuzzle';
import { UNTANGLE_LEVELS } from '../untangleLevels';
import { PullThePinCanvas } from '../PullThePinCanvas';
import { PULL_THE_PIN_LEVELS } from '../pullThePinLevels';
import { DrawBridgeCanvas } from '../DrawBridgeCanvas';
import { DRAW_BRIDGE_LEVELS } from '../drawBridgeLevels';
import { NusantaraBackdrop } from '../../../components/NusantaraBackdrop';
import type { AgeTier, RegionId } from '../../../types/game';

describe('Sapa Pulau 8-Mechanic 2D Puzzle Suite & 50/100 Level Coverage', () => {
  it('resolves all 50 levels (ages 1-4) and 100 levels (ages 5-10) across all 10 islands with zero consecutive duplicate mechanics', () => {
    const tiers: AgeTier[] = ['1-2', '3-4', '5-6', '7-8', '9-10'];
    for (const tier of tiers) {
      const levelsPerRegion = getLevelsPerRegion(tier);
      let count = 0;
      for (let r = 1 as RegionId; r <= 10; r = (r + 1) as RegionId) {
        let prevMech: string | null = null;
        for (let lvl = 1; lvl <= levelsPerRegion; lvl++) {
          const mech = getMechanicForIslandLevel(tier, r, lvl);
          expect(mech).not.toBe(prevMech);
          prevMech = mech;

          const resolved = resolveIslandLevelPuzzle(tier, r, lvl);
          expect(resolved.kind).toBe(mech);
          expect(resolved.spec.title.id.length).toBeGreaterThan(3);
          expect(resolved.spec.title.en.length).toBeGreaterThan(3);
          count++;
        }
      }
      expect(count).toBe(tier === '1-2' || tier === '3-4' ? 50 : 100);
    }
  });

  it('provides diverse featured puzzle modes for every age tier (5 for 1-2, 8 for 3-10)', () => {
    expect(getFeaturedPuzzlesForTier('1-2')).toHaveLength(5);
    expect(getFeaturedPuzzlesForTier('3-4')).toHaveLength(8);
    expect(getFeaturedPuzzlesForTier('5-6')).toHaveLength(8);
    expect(getFeaturedPuzzlesForTier('7-8')).toHaveLength(8);
    expect(getFeaturedPuzzlesForTier('9-10')).toHaveLength(8);
  });

  it('guarantees every SlideBoat level has zero overlaps, stays in bounds, and is mathematically solvable via BFS', () => {
    for (const lvl of SLIDE_BOAT_LEVELS) {
      const seen = new Set<string>();
      for (const b of lvl.blocks) {
        for (let k = 0; k < b.length; k++) {
          const r = b.orientation === 'v' ? b.row + k : b.row;
          const c = b.orientation === 'h' ? b.col + k : b.col;
          expect(r).toBeGreaterThanOrEqual(0);
          expect(r).toBeLessThan(lvl.gridSize);
          expect(c).toBeGreaterThanOrEqual(0);
          expect(c).toBeLessThan(lvl.gridSize);
          const cellKey = `${r},${c}`;
          expect(seen.has(cellKey)).toBe(false);
          seen.add(cellKey);
        }
      }
      const res = solveSlideBoatBoard(lvl.blocks, lvl.gridSize);
      expect(res.solvable, `SlideBoat level ${lvl.id} must be solvable!`).toBe(true);
      expect(res.minMoves).toBeGreaterThanOrEqual(2);
    }
  });

  it('renders NusantaraBackdrop cleanly with Batik Kawung patterns across scenes', () => {
    const { container } = render(<NusantaraBackdrop scene="rumah-gadang" />);
    expect(container.querySelector('pattern[id="kawung-rumah-gadang"]')).toBeInTheDocument();
  });

  it('renders SlideBoatPuzzle, WaterSortPuzzle, SokobanCandiPuzzle, UntangleRopePuzzle, PullThePinCanvas, and DrawBridgeCanvas cleanly', async () => {
    const user = userEvent.setup();
    const onExit = vi.fn();
    const onComplete = vi.fn();

    // 1. SlideBoatPuzzle
    const r1 = render(
      <SlideBoatPuzzle
        level={SLIDE_BOAT_LEVELS[0]}
        language="id"
        onExit={onExit}
        onComplete={onComplete}
      />
    );
    expect(screen.getByTestId('slide-boat-board')).toBeInTheDocument();
    await user.click(screen.getByLabelText('Petunjuk'));
    r1.unmount();

    // 2. WaterSortPuzzle
    const r2 = render(
      <WaterSortPuzzle
        level={WATER_SORT_LEVELS[0]}
        language="id"
        onExit={onExit}
        onComplete={onComplete}
      />
    );
    expect(screen.getByTestId('water-sort-board')).toBeInTheDocument();
    await user.click(screen.getByLabelText('Gelas 1'));
    r2.unmount();

    // 3. SokobanCandiPuzzle
    const r3 = render(
      <SokobanCandiPuzzle
        level={SOKOBAN_LEVELS[0]}
        language="id"
        onExit={onExit}
        onComplete={onComplete}
      />
    );
    expect(screen.getByTestId('sokoban-board')).toBeInTheDocument();
    await user.click(screen.getByLabelText('Kanan'));
    r3.unmount();

    // 4. UntangleRopePuzzle
    const r4 = render(
      <UntangleRopePuzzle
        level={UNTANGLE_LEVELS[0]}
        language="id"
        onExit={onExit}
        onComplete={onComplete}
      />
    );
    expect(screen.getByTestId('untangle-board')).toBeInTheDocument();
    r4.unmount();

    // 5. PullThePinCanvas
    const r5 = render(
      <PullThePinCanvas
        level={PULL_THE_PIN_LEVELS[0]}
        language="id"
        onExit={onExit}
        onComplete={onComplete}
      />
    );
    expect(screen.getByTestId('pull-the-pin-canvas')).toBeInTheDocument();
    r5.unmount();

    // 6. DrawBridgeCanvas
    const r6 = render(
      <DrawBridgeCanvas
        level={DRAW_BRIDGE_LEVELS[0]}
        language="id"
        onExit={onExit}
        onComplete={onComplete}
      />
    );
    expect(screen.getByTestId('draw-bridge-canvas')).toBeInTheDocument();
    r6.unmount();
  });
});
