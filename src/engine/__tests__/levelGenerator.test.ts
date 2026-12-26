import { describe, expect, it } from 'vitest';
import type { AgeTier, RegionId } from '../../types/game';
import { REGIONS, getRegionById } from '../../data/regions';
import {
  VOCAB_ITEMS,
  LETTERS_AZ,
  FOLK_STORIES,
  EXPEDITION_CHALLENGES,
} from '../../data/vocabulary';
import {
  getLevelsPerRegion,
  getTotalLevelsForTier,
  getMiniGamesForTier,
  generateRegionLevels,
  getLevelConfig,
} from '../levelGenerator';

const ALL_REGION_IDS: RegionId[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const ALL_AGE_TIERS: AgeTier[] = ['1-2', '3-4', '5-6', '7-8', '9-10'];

function isMazeSolvable(
  gridSize: number,
  start: { r: number; c: number },
  goal: { r: number; c: number },
  obstacles: { r: number; c: number }[],
): boolean {
  const blocked = new Set(obstacles.map((o) => `${o.r},${o.c}`));
  if (blocked.has(`${start.r},${start.c}`) || blocked.has(`${goal.r},${goal.c}`)) {
    return false;
  }
  const visited = new Set<string>([`${start.r},${start.c}`]);
  const queue: { r: number; c: number }[] = [{ r: start.r, c: start.c }];
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.r === goal.r && cur.c === goal.c) {
      return true;
    }
    for (const [dr, dc] of dirs) {
      const nr = cur.r + dr;
      const nc = cur.c + dc;
      const key = `${nr},${nc}`;
      if (
        nr >= 0 &&
        nr < gridSize &&
        nc >= 0 &&
        nc < gridSize &&
        !blocked.has(key) &&
        !visited.has(key)
      ) {
        visited.add(key);
        queue.push({ r: nr, c: nc });
      }
    }
  }
  return false;
}

describe('Nusantara 10 Regions Catalog', () => {
  it('defines exactly 10 ordered regions from west to east with bilingual metadata', () => {
    expect(REGIONS).toHaveLength(10);
    expect(REGIONS.map((r) => r.id)).toEqual(ALL_REGION_IDS);

    for (const region of REGIONS) {
      expect(region.slug.trim().length).toBeGreaterThan(0);
      expect(region.name.id.trim().length).toBeGreaterThan(0);
      expect(region.name.en.trim().length).toBeGreaterThan(0);
      expect(region.stickerName.id.trim().length).toBeGreaterThan(0);
      expect(region.stickerName.en.trim().length).toBeGreaterThan(0);
      expect(region.stickerFact.id.trim().length).toBeGreaterThan(0);
      expect(region.stickerFact.en.trim().length).toBeGreaterThan(0);
      expect(region.stickerAudioKey.trim().length).toBeGreaterThan(0);
      expect(region.landmark.id.trim().length).toBeGreaterThan(0);
      expect(region.landmark.en.trim().length).toBeGreaterThan(0);
      expect(region.instrument.id.trim().length).toBeGreaterThan(0);
      expect(region.instrument.en.trim().length).toBeGreaterThan(0);
      expect(region.fauna.length).toBeGreaterThan(0);
      expect(region.foods.length).toBeGreaterThan(0);
      expect(region.accentColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(getRegionById(region.id)).toEqual(region);
    }

    // West-to-east check: Aceh/Sumut (Region 1) is west of Papua (Region 10)
    expect(getRegionById(1).mapPos.x).toBeLessThan(getRegionById(10).mapPos.x);
    expect(getRegionById(1).name.id).toContain('Aceh');
    expect(getRegionById(10).name.id).toContain('Papua');
  });
});

describe('Bilingual Curriculum & Vocabulary Bank', () => {
  it('includes all 26 letters A-Z with bilingual words and keys', () => {
    expect(LETTERS_AZ).toHaveLength(26);
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    expect(LETTERS_AZ.map((l) => l.char)).toEqual(alphabet);

    for (const entry of LETTERS_AZ) {
      expect(entry.word.id.trim().length).toBeGreaterThan(0);
      expect(entry.word.en.trim().length).toBeGreaterThan(0);
      expect(entry.artKey.trim().length).toBeGreaterThan(0);
      expect(entry.audioKey.trim().length).toBeGreaterThan(0);
    }
  });

  it('provides bilingual vocab items across all 5 categories with sound cues', () => {
    expect(VOCAB_ITEMS.length).toBeGreaterThanOrEqual(35);
    const categories = new Set(VOCAB_ITEMS.map((v) => v.category));
    expect(categories).toEqual(new Set(['animal', 'fruit', 'culture', 'color', 'food']));

    for (const item of VOCAB_ITEMS) {
      expect(item.label.id.trim().length).toBeGreaterThan(0);
      expect(item.label.en.trim().length).toBeGreaterThan(0);
      expect(item.soundCue.id.trim().length).toBeGreaterThan(0);
      expect(item.soundCue.en.trim().length).toBeGreaterThan(0);
      expect(item.audioKey.trim().length).toBeGreaterThan(0);
      expect(item.artKey.trim().length).toBeGreaterThan(0);
      expect(item.regionIds.length).toBeGreaterThan(0);
    }
  });

  it('covers all 10 regions in FOLK_STORIES with bilingual sentences', () => {
    expect(FOLK_STORIES.length).toBeGreaterThanOrEqual(10);
    const coveredRegions = new Set(FOLK_STORIES.map((s) => s.regionId));
    for (const regionId of ALL_REGION_IDS) {
      expect(coveredRegions.has(regionId)).toBe(true);
    }
    for (const story of FOLK_STORIES) {
      expect(story.sentence.id.trim().length).toBeGreaterThan(0);
      expect(story.sentence.en.trim().length).toBeGreaterThan(0);
      expect(story.artKey.trim().length).toBeGreaterThan(0);
    }
  });

  it('provides at least 30 EXPEDITION_CHALLENGES covering all 10 regions with valid answers', () => {
    expect(EXPEDITION_CHALLENGES.length).toBeGreaterThanOrEqual(30);
    for (const regionId of ALL_REGION_IDS) {
      const regionChallenges = EXPEDITION_CHALLENGES.filter((c) => c.regionId === regionId);
      expect(regionChallenges.length).toBeGreaterThanOrEqual(3);
    }
    for (const challenge of EXPEDITION_CHALLENGES) {
      expect(challenge.prompt.id.trim().length).toBeGreaterThan(0);
      expect(challenge.prompt.en.trim().length).toBeGreaterThan(0);
      expect(challenge.choices.length).toBeGreaterThanOrEqual(3);
      const choiceIds = challenge.choices.map((c) => c.id);
      expect(choiceIds).toContain(challenge.answerId);
      for (const choice of challenge.choices) {
        expect(choice.label.id.trim().length).toBeGreaterThan(0);
        expect(choice.label.en.trim().length).toBeGreaterThan(0);
        expect(choice.artKey.trim().length).toBeGreaterThan(0);
      }
    }
  });
});

describe('Deterministic 50/100-Level Generator', () => {
  it('returns 5 levels/region (50 total) for ages 1-4 and 10 levels/region (100 total) for ages 5-10', () => {
    expect(getLevelsPerRegion('1-2')).toBe(5);
    expect(getLevelsPerRegion('3-4')).toBe(5);
    expect(getLevelsPerRegion('5-6')).toBe(10);
    expect(getLevelsPerRegion('7-8')).toBe(10);
    expect(getLevelsPerRegion('9-10')).toBe(10);

    expect(getTotalLevelsForTier('1-2')).toBe(50);
    expect(getTotalLevelsForTier('3-4')).toBe(50);
    expect(getTotalLevelsForTier('5-6')).toBe(100);
    expect(getTotalLevelsForTier('7-8')).toBe(100);
    expect(getTotalLevelsForTier('9-10')).toBe(100);

    for (const tier of ALL_AGE_TIERS) {
      const totalGenerated = ALL_REGION_IDS.reduce(
        (sum, regionId) => sum + generateRegionLevels(tier, regionId).length,
        0,
      );
      expect(totalGenerated).toBe(getTotalLevelsForTier(tier));
    }
  });

  it('maps each age tier to its exact 3 mini-games and covers all 3 in every region', () => {
    expect(getMiniGamesForTier('1-2')).toEqual(['tap-greet', 'peek-a-boo', 'color-bubbles']);
    expect(getMiniGamesForTier('3-4')).toEqual(['feed-animal', 'wooden-shapes', 'angklung-rhythm']);
    expect(getMiniGamesForTier('5-6')).toEqual(['sand-tracing', 'fruit-balance', 'pattern-train']);
    expect(getMiniGamesForTier('7-8')).toEqual(['warung-money', 'clock-sky', 'story-builder']);
    expect(getMiniGamesForTier('9-10')).toEqual([
      'fraction-martabak',
      'island-expedition',
      'coding-maze',
    ]);

    for (const tier of ALL_AGE_TIERS) {
      const expectedGames = new Set(getMiniGamesForTier(tier));
      for (const regionId of ALL_REGION_IDS) {
        const levels = generateRegionLevels(tier, regionId);
        const presentGames = new Set(levels.map((l) => l.gameType));
        expect(presentGames).toEqual(expectedGames);
      }
    }
  });

  it('is strictly deterministic across repeated calls', () => {
    for (const tier of ALL_AGE_TIERS) {
      const first = generateRegionLevels(tier, 4);
      const second = generateRegionLevels(tier, 4);
      expect(second).toEqual(first);

      const single = getLevelConfig(tier, 4, 2);
      expect(single).toEqual(first[1]);
    }
  });

  it('increases difficulty monotonically from Region 1 to Region 10', () => {
    for (const tier of ALL_AGE_TIERS) {
      let prevRegionAvg = -1;
      for (const regionId of ALL_REGION_IDS) {
        const levels = generateRegionLevels(tier, regionId);
        const avg = levels.reduce((sum, l) => sum + l.difficulty, 0) / levels.length;
        expect(avg).toBeGreaterThan(prevRegionAvg);
        prevRegionAvg = avg;

        // Also non-decreasing within a region
        for (let i = 1; i < levels.length; i++) {
          expect(levels[i].difficulty).toBeGreaterThanOrEqual(levels[i - 1].difficulty);
        }
      }
    }
  });

  it('guarantees every generated coding-maze level across all 10 regions is solvable via BFS', () => {
    let mazeCount = 0;
    for (const regionId of ALL_REGION_IDS) {
      const levels = generateRegionLevels('9-10', regionId);
      for (const level of levels) {
        if (level.gameType !== 'coding-maze') continue;
        mazeCount++;
        const payload = level.payload as {
          gridSize: 4 | 5 | 6;
          start: { r: number; c: number; dir: 'N' | 'E' | 'S' | 'W' };
          goal: { r: number; c: number };
          obstacles: { r: number; c: number }[];
          allowRepeat: boolean;
          maxCommands: number;
          parCommands: number;
        };

        expect([4, 5, 6]).toContain(payload.gridSize);
        expect(payload.maxCommands).toBeGreaterThanOrEqual(payload.parCommands);
        expect(payload.parCommands).toBeGreaterThan(0);
        expect(
          isMazeSolvable(payload.gridSize, payload.start, payload.goal, payload.obstacles),
        ).toBe(true);
      }
    }
    expect(mazeCount).toBe(30); // 3 coding-maze levels per region across 10 regions
  });

  it('produces well-formed bilingual titles, instructions, and payloads for all 15 game types', () => {
    for (const tier of ALL_AGE_TIERS) {
      for (const regionId of ALL_REGION_IDS) {
        const levels = generateRegionLevels(tier, regionId);
        for (const level of levels) {
          expect(level.id).toBe(`${tier}-r${regionId}-l${level.levelNumber}`);
          expect(level.title.id.trim().length).toBeGreaterThan(0);
          expect(level.title.en.trim().length).toBeGreaterThan(0);
          expect(level.instruction.id.trim().length).toBeGreaterThan(0);
          expect(level.instruction.en.trim().length).toBeGreaterThan(0);
          expect(level.instructionAudioKey.trim().length).toBeGreaterThan(0);
          expect(level.payload).toBeTruthy();
        }
      }
    }
  });

  it('cycles through all A-Z letters and 0-9 digits in sand-tracing across 100 levels', () => {
    const symbols = new Set<string>();
    for (const regionId of ALL_REGION_IDS) {
      for (const level of generateRegionLevels('5-6', regionId)) {
        if (level.gameType === 'sand-tracing') {
          const payload = level.payload as { symbol: string; isNumber: boolean };
          symbols.add(payload.symbol);
        }
      }
    }
    for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') {
      expect(symbols.has(ch)).toBe(true);
    }
  });

  it('deterministically shuffles island-expedition choices without mutating EXPEDITION_CHALLENGES', () => {
    const originalOrders = new Map(
      EXPEDITION_CHALLENGES.map((c) => [c.id, c.choices.map((ch) => ch.id)]),
    );
    const answerIndices = new Set<number>();

    for (const regionId of ALL_REGION_IDS) {
      for (const level of generateRegionLevels('9-10', regionId)) {
        if (level.gameType !== 'island-expedition') continue;
        const payload = level.payload as {
          harbors: {
            id: string;
            challenge: (typeof EXPEDITION_CHALLENGES)[number];
          }[];
        };
        expect(payload.harbors).toHaveLength(3);
        for (const harbor of payload.harbors) {
          const { challenge } = harbor;
          const idx = challenge.choices.findIndex((ch) => ch.id === challenge.answerId);
          expect(idx).toBeGreaterThanOrEqual(0);
          answerIndices.add(idx);

          const originalIds = originalOrders.get(challenge.id)!;
          expect(new Set(challenge.choices.map((ch) => ch.id))).toEqual(new Set(originalIds));
        }
      }
    }

    // Answer must not always sit at index 0
    expect(answerIndices.size).toBeGreaterThan(1);
    expect(answerIndices.has(1) || answerIndices.has(2)).toBe(true);

    // Original constant must remain unmutated
    for (const challenge of EXPEDITION_CHALLENGES) {
      expect(challenge.choices.map((ch) => ch.id)).toEqual(originalOrders.get(challenge.id));
    }
  });
});
