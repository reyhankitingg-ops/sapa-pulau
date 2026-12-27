import type { AgeTier, BilingualText, RegionId } from '../types/game';
import { getRegionById } from '../data/regions';
import { getSceneForRegion } from '../components/NusantaraBackdrop';
import { CUT_THE_ROPE_LEVELS, type CutTheRopeLevelSpec } from '../games/physics/cutTheRopeLevels';
import { IQ_PUZZLE_LEVELS, type IqPuzzleSpec } from '../games/iq/iqPuzzleLevels';
import { PULL_THE_PIN_LEVELS, type PullThePinLevelSpec } from '../games/puzzles/pullThePinLevels';
import { SLIDE_BOAT_LEVELS, type SlideBoatLevelSpec } from '../games/puzzles/slideBoatLevels';
import { DRAW_BRIDGE_LEVELS, type DrawBridgeLevelSpec } from '../games/puzzles/drawBridgeLevels';
import { WATER_SORT_LEVELS, type WaterSortLevelSpec } from '../games/puzzles/waterSortLevels';
import { SOKOBAN_LEVELS, type SokobanLevelSpec } from '../games/puzzles/sokobanLevels';
import { UNTANGLE_LEVELS, type UntangleLevelSpec } from '../games/puzzles/untangleLevels';
import { BABY_SOUND_LEVELS, type BabySoundLevelSpec } from '../games/puzzles/babySoundLevels';
import { WORKSHEET_LEVELS, type WorksheetLevelSpec } from '../games/puzzles/worksheetLevels';
import type { CanvasNusantaraTheme } from '../games/puzzles/nusantaraCanvasArt';

export type PuzzleMechanicKind =
  | 'baby-sound'
  | 'worksheet'
  | 'cut-the-rope'
  | 'pull-the-pin'
  | 'slide-boat'
  | 'draw-bridge'
  | 'water-sort'
  | 'sokoban'
  | 'untangle'
  | 'iq-puzzle';

export interface PuzzleLaunchTarget {
  kind: PuzzleMechanicKind;
  id: string;
  regionId?: RegionId;
  levelNumber?: number;
}

export interface FeaturedPuzzleCard {
  target: PuzzleLaunchTarget;
  kind: PuzzleMechanicKind;
  emoji: string;
  badge: BilingualText;
  title: BilingualText;
  subtitle: BilingualText;
  gradient: string;
  buttonText: BilingualText;
}

export const MECHANIC_META: Record<
  PuzzleMechanicKind,
  {
    emoji: string;
    label: BilingualText;
    gradient: string;
  }
> = {
  'baby-sound': {
    emoji: '🔊',
    label: { id: 'Suara & Musik', en: 'Sounds & Music' },
    gradient: 'linear-gradient(145deg, #FF9F43 0%, #EE5A24 100%)',
  },
  worksheet: {
    emoji: '📝',
    label: { id: 'Lembar Kerja', en: 'Worksheet' },
    gradient: 'linear-gradient(145deg, #26C281 0%, #168E5C 100%)',
  },
  'cut-the-rope': {
    emoji: '✂️',
    label: { id: 'Potong Tali', en: 'Cut the Rope' },
    gradient: 'linear-gradient(145deg, #FF8E53 0%, #E84B3C 100%)',
  },
  'pull-the-pin': {
    emoji: '📌',
    label: { id: 'Tarik Pasak', en: 'Pull the Pin' },
    gradient: 'linear-gradient(145deg, #F5A623 0%, #D96B16 100%)',
  },
  'slide-boat': {
    emoji: '⛵',
    label: { id: 'Geser Perahu', en: 'Harbor Slide' },
    gradient: 'linear-gradient(145deg, #1EB8D4 0%, #0E7994 100%)',
  },
  'draw-bridge': {
    emoji: '✏️',
    label: { id: 'Gambar Jembatan', en: 'Draw Bridge' },
    gradient: 'linear-gradient(145deg, #43C67A 0%, #1F8A52 100%)',
  },
  'water-sort': {
    emoji: '🥤',
    label: { id: 'Tuang Jus', en: 'Juice Sort' },
    gradient: 'linear-gradient(145deg, #EC5B8A 0%, #C22C62 100%)',
  },
  sokoban: {
    emoji: '📦',
    label: { id: 'Dorong Peti', en: 'Push Chest' },
    gradient: 'linear-gradient(145deg, #B87B3B 0%, #7C4A19 100%)',
  },
  untangle: {
    emoji: '🪢',
    label: { id: 'Urai Tali', en: 'Untangle Kites' },
    gradient: 'linear-gradient(145deg, #36B8B8 0%, #1C7C8C 100%)',
  },
  'iq-puzzle': {
    emoji: '🧠',
    label: { id: 'Teka-teki Pulau', en: 'Island Riddle' },
    gradient: 'linear-gradient(145deg, #8B6DF8 0%, #5643CC 100%)',
  },
};

function getCanvasThemeForRegion(regionId: RegionId): CanvasNusantaraTheme {
  const map: Record<RegionId, CanvasNusantaraTheme> = {
    1: 'jungle',
    2: 'sunset',
    3: 'temple',
    4: 'temple',
    5: 'beach',
    6: 'sunset',
    7: 'jungle',
    8: 'beach',
    9: 'beach',
    10: 'jungle',
  };
  return map[regionId];
}

function mirrorCutTheRope(spec: CutTheRopeLevelSpec): CutTheRopeLevelSpec {
  const mx = (x: number) => Number((1 - x).toFixed(3));
  return {
    ...spec,
    fruitStart: { x: mx(spec.fruitStart.x), y: spec.fruitStart.y },
    characterPos: { x: mx(spec.characterPos.x), y: spec.characterPos.y },
    ropes: spec.ropes.map((r) => ({ ...r, anchorX: mx(r.anchorX) })),
    stars: spec.stars.map((s) => ({ x: mx(s.x), y: s.y })),
    bubbles: spec.bubbles?.map((b) => ({ ...b, x: mx(b.x) })),
    blowers: spec.blowers?.map((bl) => ({
      ...bl,
      x: mx(bl.x),
      dir: bl.dir === 'left' ? 'right' : bl.dir === 'right' ? 'left' : 'up',
    })),
    ramps: spec.ramps?.map((rm) => ({
      x1: mx(rm.x1),
      y1: rm.y1,
      x2: mx(rm.x2),
      y2: rm.y2,
    })),
    spikes: spec.spikes?.map((sp) => ({ ...sp, x: mx(sp.x) })),
  };
}

function mirrorPullThePin(spec: PullThePinLevelSpec): PullThePinLevelSpec {
  const mx = (x: number) => Number((1 - x).toFixed(3));
  return {
    ...spec,
    walls: spec.walls.map((w) => ({ x1: mx(w.x1), y1: w.y1, x2: mx(w.x2), y2: w.y2 })),
    pins: spec.pins.map((p) => ({
      ...p,
      x1: mx(p.x1),
      y1: p.y1,
      x2: mx(p.x2),
      y2: p.y2,
    })),
    balls: spec.balls.map((b) => ({ ...b, x: mx(b.x) })),
    goalPos: { x: mx(spec.goalPos.x), y: spec.goalPos.y },
  };
}

function mirrorDrawBridge(spec: DrawBridgeLevelSpec): DrawBridgeLevelSpec {
  const mx = (x: number) => Number((1 - x).toFixed(3));
  return {
    ...spec,
    fruitStart: { x: mx(spec.fruitStart.x), y: spec.fruitStart.y },
    goalPos: { x: mx(spec.goalPos.x), y: spec.goalPos.y },
    platforms: spec.platforms.map((p) => ({ x1: mx(p.x1), y1: p.y1, x2: mx(p.x2), y2: p.y2 })),
    spikes: spec.spikes?.map((sp) => ({ ...sp, x: mx(sp.x) })),
    guideStroke: spec.guideStroke.map((pt) => ({ x: mx(pt.x), y: pt.y })),
  };
}

function pickByTier<T extends { ageTier: AgeTier }>(
  list: readonly T[],
  ageTier: AgeTier,
  indexOffset = 0
): T {
  const exact = list.filter((item) => item.ageTier === ageTier);
  if (exact.length > 0) {
    return exact[indexOffset % exact.length];
  }
  const tierOrder: AgeTier[] = ['1-2', '3-4', '5-6', '7-8', '9-10'];
  const targetIdx = tierOrder.indexOf(ageTier);
  let best = list[0];
  let bestDist = 99;
  for (const item of list) {
    const dist = Math.abs(tierOrder.indexOf(item.ageTier) - targetIdx);
    if (dist < bestDist) {
      bestDist = dist;
      best = item;
    }
  }
  return best;
}

/** Curated diverse 2D puzzle lineup displayed directly on the Hub for each Age Tier */
export function getFeaturedPuzzlesForTier(ageTier: AgeTier): FeaturedPuzzleCard[] {
  // Ages 1-2 (Babies/Toddlers): ONLY gentle sound play (animals, cars, forest) + Wake the Sun!
  // NO Cut the Rope, pins, blocks, or complex puzzles!
  if (ageTier === '1-2') {
    const cards: FeaturedPuzzleCard[] = BABY_SOUND_LEVELS.map((bs) => ({
      target: { kind: 'baby-sound', id: bs.id },
      kind: 'baby-sound',
      emoji: bs.category === 'vehicles' ? '🚗' : '🐱',
      badge: bs.category === 'vehicles' ? { id: 'Suara Mobil', en: 'Car Sounds' } : { id: 'Suara Hewan', en: 'Animal Sounds' },
      title: bs.title,
      subtitle: bs.subtitle,
      gradient: bs.category === 'vehicles'
        ? 'linear-gradient(145deg, #29B6F6 0%, #0B7DB3 100%)'
        : 'linear-gradient(145deg, #FF9F43 0%, #EE5A24 100%)',
      buttonText: { id: 'Dengar Suara!', en: 'Play Sounds!' },
    }));
    const sun = IQ_PUZZLE_LEVELS.find((p) => p.id === 'iq-1-2-sun') ?? IQ_PUZZLE_LEVELS[0];
    cards.push({
      target: { kind: 'iq-puzzle', id: sun.id },
      kind: 'iq-puzzle',
      emoji: '☀️',
      badge: { id: 'Main Ceria', en: 'Gentle Play' },
      title: sun.title,
      subtitle: sun.question,
      gradient: 'linear-gradient(145deg, #FFD43B 0%, #F08C00 100%)',
      buttonText: { id: 'Main Yuk!', en: 'Let’s Play!' },
    });
    return cards;
  }

  const cards: FeaturedPuzzleCard[] = [];

  // Interactive Worksheet highlights (counting, food match, shadow match, maze) for ages 3-10!
  const wsMatch = pickByTier(
    WORKSHEET_LEVELS.filter((w) => w.kind === 'food-match' || w.kind === 'shadow-match'),
    ageTier,
    0
  );
  cards.push({
    target: { kind: 'worksheet', id: wsMatch.id },
    kind: 'worksheet',
    emoji: wsMatch.kind === 'food-match' ? '🥕' : '🌑',
    badge: MECHANIC_META.worksheet.label,
    title: wsMatch.title,
    subtitle: wsMatch.prompt,
    gradient: MECHANIC_META.worksheet.gradient,
    buttonText: { id: 'Kerjakan!', en: 'Start Sheet!' },
  });

  const wsCountOrMaze = pickByTier(
    WORKSHEET_LEVELS.filter((w) => w.kind === 'count' || w.kind === 'maze'),
    ageTier,
    0
  );
  cards.push({
    target: { kind: 'worksheet', id: wsCountOrMaze.id },
    kind: 'worksheet',
    emoji: wsCountOrMaze.kind === 'count' ? '🔢' : '🧭',
    badge: wsCountOrMaze.kind === 'count' ? { id: 'Menghitung', en: 'Counting' } : { id: 'Cari Jalan', en: 'Maze' },
    title: wsCountOrMaze.title,
    subtitle: wsCountOrMaze.prompt,
    gradient: 'linear-gradient(145deg, #20B2AA 0%, #117A74 100%)',
    buttonText: { id: 'Main Yuk!', en: 'Play Sheet!' },
  });

  const ctr = pickByTier(CUT_THE_ROPE_LEVELS, ageTier, 0);
  cards.push({
    target: { kind: 'cut-the-rope', id: ctr.id },
    kind: 'cut-the-rope',
    emoji: MECHANIC_META['cut-the-rope'].emoji,
    badge: MECHANIC_META['cut-the-rope'].label,
    title: ctr.title,
    subtitle: ctr.hint,
    gradient: MECHANIC_META['cut-the-rope'].gradient,
    buttonText: { id: 'Main Sekarang!', en: 'Play Now!' },
  });

  const pin = pickByTier(PULL_THE_PIN_LEVELS, ageTier, 0);
  cards.push({
    target: { kind: 'pull-the-pin', id: pin.id },
    kind: 'pull-the-pin',
    emoji: MECHANIC_META['pull-the-pin'].emoji,
    badge: MECHANIC_META['pull-the-pin'].label,
    title: pin.title,
    subtitle: pin.hint,
    gradient: MECHANIC_META['pull-the-pin'].gradient,
    buttonText: { id: 'Tarik Pasak!', en: 'Pull Pin!' },
  });

  const boat = pickByTier(SLIDE_BOAT_LEVELS, ageTier, 0);
  cards.push({
    target: { kind: 'slide-boat', id: boat.id },
    kind: 'slide-boat',
    emoji: MECHANIC_META['slide-boat'].emoji,
    badge: MECHANIC_META['slide-boat'].label,
    title: boat.title,
    subtitle: boat.hint,
    gradient: MECHANIC_META['slide-boat'].gradient,
    buttonText: { id: 'Geser Perahu!', en: 'Slide Boats!' },
  });

  const bridge = pickByTier(DRAW_BRIDGE_LEVELS, ageTier, 0);
  cards.push({
    target: { kind: 'draw-bridge', id: bridge.id },
    kind: 'draw-bridge',
    emoji: MECHANIC_META['draw-bridge'].emoji,
    badge: MECHANIC_META['draw-bridge'].label,
    title: bridge.title,
    subtitle: bridge.hint,
    gradient: MECHANIC_META['draw-bridge'].gradient,
    buttonText: { id: 'Gambar Bambu!', en: 'Draw Bridge!' },
  });

  const juice = pickByTier(WATER_SORT_LEVELS, ageTier, 0);
  cards.push({
    target: { kind: 'water-sort', id: juice.id },
    kind: 'water-sort',
    emoji: MECHANIC_META['water-sort'].emoji,
    badge: MECHANIC_META['water-sort'].label,
    title: juice.title,
    subtitle: juice.hint,
    gradient: MECHANIC_META['water-sort'].gradient,
    buttonText: { id: 'Tuang Jus!', en: 'Sort Juice!' },
  });

  const soko = pickByTier(SOKOBAN_LEVELS, ageTier, 0);
  cards.push({
    target: { kind: 'sokoban', id: soko.id },
    kind: 'sokoban',
    emoji: MECHANIC_META.sokoban.emoji,
    badge: MECHANIC_META.sokoban.label,
    title: soko.title,
    subtitle: soko.hint,
    gradient: MECHANIC_META.sokoban.gradient,
    buttonText: { id: 'Dorong Peti!', en: 'Push Chest!' },
  });

  const untangle = pickByTier(UNTANGLE_LEVELS, ageTier, 0);
  cards.push({
    target: { kind: 'untangle', id: untangle.id },
    kind: 'untangle',
    emoji: MECHANIC_META.untangle.emoji,
    badge: MECHANIC_META.untangle.label,
    title: untangle.title,
    subtitle: untangle.hint,
    gradient: MECHANIC_META.untangle.gradient,
    buttonText: { id: 'Urai Tali!', en: 'Untangle!' },
  });

  const iq = pickByTier(IQ_PUZZLE_LEVELS, ageTier, 0);
  cards.push({
    target: { kind: 'iq-puzzle', id: iq.id },
    kind: 'iq-puzzle',
    emoji: MECHANIC_META['iq-puzzle'].emoji,
    badge: MECHANIC_META['iq-puzzle'].label,
    title: iq.title,
    subtitle: iq.question,
    gradient: MECHANIC_META['iq-puzzle'].gradient,
    buttonText: { id: 'Pecahkan IQ!', en: 'Solve Riddle!' },
  });

  return cards;
}

/**
 * Rotational mechanic schedule across each Nusantara Island's 5 levels (ages 1-4)
 * or 10 levels (ages 5-10) so NO two consecutive levels ever repeat the same mechanic!
 */
const ISLAND_SCHEDULE_PRESCHOOL: readonly PuzzleMechanicKind[] = [
  'worksheet',
  'cut-the-rope',
  'worksheet',
  'slide-boat',
  'pull-the-pin',
];

const ISLAND_SCHEDULE_OLDER: readonly PuzzleMechanicKind[] = [
  'cut-the-rope',
  'worksheet',
  'pull-the-pin',
  'slide-boat',
  'water-sort',
  'worksheet',
  'sokoban',
  'untangle',
  'cut-the-rope',
  'pull-the-pin',
];

export function getMechanicForIslandLevel(
  ageTier: AgeTier,
  regionId: RegionId,
  levelNumber: number
): PuzzleMechanicKind {
  if (ageTier === '1-2') {
    return (levelNumber + regionId) % 2 === 0 ? 'baby-sound' : 'iq-puzzle';
  }
  const schedule =
    ageTier === '3-4' ? ISLAND_SCHEDULE_PRESCHOOL : ISLAND_SCHEDULE_OLDER;
  // Offset subtly per island so every island starts fresh!
  const idx = (levelNumber - 1 + (regionId - 1)) % schedule.length;
  return schedule[idx];
}

export type ResolvedPuzzleSpec =
  | { kind: 'baby-sound'; spec: BabySoundLevelSpec }
  | { kind: 'worksheet'; spec: WorksheetLevelSpec }
  | { kind: 'cut-the-rope'; spec: CutTheRopeLevelSpec }
  | { kind: 'pull-the-pin'; spec: PullThePinLevelSpec }
  | { kind: 'slide-boat'; spec: SlideBoatLevelSpec }
  | { kind: 'draw-bridge'; spec: DrawBridgeLevelSpec }
  | { kind: 'water-sort'; spec: WaterSortLevelSpec }
  | { kind: 'sokoban'; spec: SokobanLevelSpec }
  | { kind: 'untangle'; spec: UntangleLevelSpec }
  | { kind: 'iq-puzzle'; spec: IqPuzzleSpec };

/**
 * Resolves any of the 50 levels (ages 1-4) or 100 levels (ages 5-10) across all
 * 10 Nusantara Islands into a fully playable, region-themed 2D animated puzzle!
 */
export function resolveIslandLevelPuzzle(
  ageTier: AgeTier,
  regionId: RegionId,
  levelNumber: number
): ResolvedPuzzleSpec {
  const region = getRegionById(regionId);
  const scene = getSceneForRegion(regionId);
  const canvasTheme = getCanvasThemeForRegion(regionId);
  const kind = getMechanicForIslandLevel(ageTier, regionId, levelNumber);
  // Count how many times this mechanic already appeared inside this island (0 = 1st time, 1 = 2nd time)
  // so Lv 9 & Lv 10 NEVER duplicate Lv 1 or Lv 3!
  let occurrenceInIsland = 0;
  for (let prev = 1; prev < levelNumber; prev++) {
    if (getMechanicForIslandLevel(ageTier, regionId, prev) === kind) {
      occurrenceInIsland++;
    }
  }
  const variantOffset = regionId - 1 + occurrenceInIsland;
  const shouldMirror = (regionId + occurrenceInIsland) % 2 === 1;
  const fruits: readonly ('pisang' | 'mangga' | 'klepon')[] = ['pisang', 'mangga', 'klepon'];
  const fruitType = fruits[(regionId + levelNumber) % fruits.length];

  const tagTitle = (base: BilingualText): BilingualText => ({
    id: `${region.name.id} · Lv ${levelNumber}: ${base.id}`,
    en: `${region.name.en} · Lv ${levelNumber}: ${base.en}`,
  });

  switch (kind) {
    case 'baby-sound': {
      const base = BABY_SOUND_LEVELS[(regionId - 1 + occurrenceInIsland) % BABY_SOUND_LEVELS.length];
      return {
        kind,
        spec: {
          ...base,
          id: `${ageTier}-r${regionId}-l${levelNumber}-${base.id}`,
          title: tagTitle(base.title),
        },
      };
    }
    case 'worksheet': {
      const base = pickByTier(WORKSHEET_LEVELS, ageTier, variantOffset);
      return {
        kind,
        spec: {
          ...base,
          id: `${ageTier}-r${regionId}-l${levelNumber}-${base.id}`,
          scene,
          title: tagTitle(base.title),
        },
      };
    }
    case 'cut-the-rope': {
      // Pick distinct tier level for 1st vs 2nd occurrence; vary across full tier pool!
      const tierPool = CUT_THE_ROPE_LEVELS.filter((l) => l.ageTier === ageTier);
      const base =
        tierPool.length > 1
          ? tierPool[(regionId - 1 + occurrenceInIsland) % tierPool.length]
          : pickByTier(CUT_THE_ROPE_LEVELS, ageTier, variantOffset);
      const varied = occurrenceInIsland > 0 && tierPool.length <= 1 ? mirrorCutTheRope(base) : base;
      return {
        kind,
        spec: {
          ...varied,
          id: `${ageTier}-r${regionId}-l${levelNumber}-${base.id}`,
          theme: canvasTheme,
          fruitType,
          title: tagTitle(base.title),
        },
      };
    }
    case 'pull-the-pin': {
      const base = pickByTier(PULL_THE_PIN_LEVELS, ageTier, variantOffset);
      // Mirror horizontally on alternating occurrences so durian/fruit switch sides cleanly!
      const varied = shouldMirror ? mirrorPullThePin(base) : base;
      return {
        kind,
        spec: {
          ...varied,
          id: `${ageTier}-r${regionId}-l${levelNumber}-${base.id}${shouldMirror ? '-m' : ''}`,
          theme: canvasTheme,
          title: tagTitle(base.title),
        },
      };
    }
    case 'slide-boat': {
      const base = pickByTier(SLIDE_BOAT_LEVELS, ageTier, variantOffset);
      return {
        kind,
        spec: {
          ...base,
          id: `${ageTier}-r${regionId}-l${levelNumber}-${base.id}`,
          scene,
          title: tagTitle(base.title),
        },
      };
    }
    case 'draw-bridge': {
      const base = pickByTier(DRAW_BRIDGE_LEVELS, ageTier, variantOffset);
      const varied = shouldMirror ? mirrorDrawBridge(base) : base;
      return {
        kind,
        spec: {
          ...varied,
          id: `${ageTier}-r${regionId}-l${levelNumber}-${base.id}${shouldMirror ? '-m' : ''}`,
          theme: canvasTheme,
          fruitType,
          title: tagTitle(base.title),
        },
      };
    }
    case 'water-sort': {
      const base = pickByTier(WATER_SORT_LEVELS, ageTier, variantOffset);
      return {
        kind,
        spec: {
          ...base,
          id: `${ageTier}-r${regionId}-l${levelNumber}-${base.id}`,
          scene,
          title: tagTitle(base.title),
        },
      };
    }
    case 'sokoban': {
      const base = pickByTier(SOKOBAN_LEVELS, ageTier, variantOffset);
      return {
        kind,
        spec: {
          ...base,
          id: `${ageTier}-r${regionId}-l${levelNumber}-${base.id}`,
          scene,
          title: tagTitle(base.title),
        },
      };
    }
    case 'untangle': {
      const base = pickByTier(UNTANGLE_LEVELS, ageTier, variantOffset);
      return {
        kind,
        spec: {
          ...base,
          id: `${ageTier}-r${regionId}-l${levelNumber}-${base.id}`,
          scene,
          title: tagTitle(base.title),
        },
      };
    }
    case 'iq-puzzle': {
      const base = pickByTier(IQ_PUZZLE_LEVELS, ageTier, variantOffset);
      return {
        kind,
        spec: {
          ...base,
          id: `${ageTier}-r${regionId}-l${levelNumber}-${base.id}`,
          title: tagTitle(base.title),
        },
      };
    }
  }
}

export function resolvePuzzleTarget(target: PuzzleLaunchTarget): ResolvedPuzzleSpec | null {
  switch (target.kind) {
    case 'baby-sound': {
      const spec = BABY_SOUND_LEVELS.find((l) => l.id === target.id);
      return spec ? { kind: 'baby-sound', spec } : null;
    }
    case 'worksheet': {
      const spec = WORKSHEET_LEVELS.find((l) => l.id === target.id);
      return spec ? { kind: 'worksheet', spec } : null;
    }
    case 'cut-the-rope': {
      const spec = CUT_THE_ROPE_LEVELS.find((l) => l.id === target.id);
      return spec ? { kind: 'cut-the-rope', spec } : null;
    }
    case 'pull-the-pin': {
      const spec = PULL_THE_PIN_LEVELS.find((l) => l.id === target.id);
      return spec ? { kind: 'pull-the-pin', spec } : null;
    }
    case 'slide-boat': {
      const spec = SLIDE_BOAT_LEVELS.find((l) => l.id === target.id);
      return spec ? { kind: 'slide-boat', spec } : null;
    }
    case 'draw-bridge': {
      const spec = DRAW_BRIDGE_LEVELS.find((l) => l.id === target.id);
      return spec ? { kind: 'draw-bridge', spec } : null;
    }
    case 'water-sort': {
      const spec = WATER_SORT_LEVELS.find((l) => l.id === target.id);
      return spec ? { kind: 'water-sort', spec } : null;
    }
    case 'sokoban': {
      const spec = SOKOBAN_LEVELS.find((l) => l.id === target.id);
      return spec ? { kind: 'sokoban', spec } : null;
    }
    case 'untangle': {
      const spec = UNTANGLE_LEVELS.find((l) => l.id === target.id);
      return spec ? { kind: 'untangle', spec } : null;
    }
    case 'iq-puzzle': {
      const spec = IQ_PUZZLE_LEVELS.find((l) => l.id === target.id);
      return spec ? { kind: 'iq-puzzle', spec } : null;
    }
  }
}
