import type {
  AgeTier,
  BilingualText,
  LevelConfig,
  MiniGameType,
  RegionId,
} from '../types/game';
import { getRegionById } from '../data/regions';
import {
  EXPEDITION_CHALLENGES,
  FOLK_STORIES,
  LETTERS_AZ,
  VOCAB_ITEMS,
  type VocabItem,
} from '../data/vocabulary';

const TIER_MINI_GAMES: Record<AgeTier, readonly [MiniGameType, MiniGameType, MiniGameType]> = {
  '1-2': ['tap-greet', 'peek-a-boo', 'color-bubbles'],
  '3-4': ['feed-animal', 'wooden-shapes', 'angklung-rhythm'],
  '5-6': ['sand-tracing', 'fruit-balance', 'pattern-train'],
  '7-8': ['warung-money', 'clock-sky', 'story-builder'],
  '9-10': ['fraction-martabak', 'island-expedition', 'coding-maze'],
};

const TIER_SEED_OFFSET: Record<AgeTier, number> = {
  '1-2': 101,
  '3-4': 211,
  '5-6': 307,
  '7-8': 401,
  '9-10': 503,
};

const DIGITS_0_9: readonly {
  char: string;
  word: BilingualText;
  artKey: string;
  audioKey: string;
}[] = [
  { char: '0', word: { id: 'Nol', en: 'Zero' }, artKey: 'fruit_kelapa', audioKey: 'number_0' },
  { char: '1', word: { id: 'Satu', en: 'One' }, artKey: 'animal_orangutan', audioKey: 'number_1' },
  { char: '2', word: { id: 'Dua', en: 'Two' }, artKey: 'animal_jalak_bali', audioKey: 'number_2' },
  { char: '3', word: { id: 'Tiga', en: 'Three' }, artKey: 'fruit_mangga', audioKey: 'number_3' },
  { char: '4', word: { id: 'Empat', en: 'Four' }, artKey: 'culture_angklung', audioKey: 'number_4' },
  { char: '5', word: { id: 'Lima', en: 'Five' }, artKey: 'fruit_pisang', audioKey: 'number_5' },
  { char: '6', word: { id: 'Enam', en: 'Six' }, artKey: 'fruit_rambutan', audioKey: 'number_6' },
  { char: '7', word: { id: 'Tujuh', en: 'Seven' }, artKey: 'culture_pinisi', audioKey: 'number_7' },
  { char: '8', word: { id: 'Delapan', en: 'Eight' }, artKey: 'food_klepon', audioKey: 'number_8' },
  { char: '9', word: { id: 'Sembilan', en: 'Nine' }, artKey: 'animal_cenderawasih', audioKey: 'number_9' },
];

const CLOCK_ROUTINES: readonly {
  hour: number;
  minute: 0 | 15 | 30 | 45;
  routine: BilingualText;
}[] = [
  { hour: 6, minute: 0, routine: { id: 'Bangun pagi menyambut matahari', en: 'Wake up to greet the morning sun' } },
  { hour: 6, minute: 30, routine: { id: 'Sarapan hangat bersama keluarga', en: 'Eat a warm breakfast with family' } },
  { hour: 7, minute: 0, routine: { id: 'Berangkat belajar dengan riang', en: 'Head out to learn happily' } },
  { hour: 8, minute: 15, routine: { id: 'Membaca buku cerita Nusantara', en: 'Read a Nusantara storybook' } },
  { hour: 9, minute: 30, routine: { id: 'Beristirahat dan makan buah segar', en: 'Take a break with fresh tropical fruit' } },
  { hour: 10, minute: 45, routine: { id: 'Bermain musik angklung bersama', en: 'Play bamboo angklung together' } },
  { hour: 12, minute: 0, routine: { id: 'Makan siang di meja makan', en: 'Enjoy lunch together' } },
  { hour: 13, minute: 30, routine: { id: 'Tidur siang sebentar supaya segar', en: 'Take a calm afternoon rest' } },
  { hour: 15, minute: 15, routine: { id: 'Menyiram tanaman di halaman', en: 'Water the plants in the garden' } },
  { hour: 16, minute: 30, routine: { id: 'Bermain sore di taman teduh', en: 'Play in the shady afternoon park' } },
  { hour: 18, minute: 0, routine: { id: 'Makan malam hangat bersama', en: 'Share a cozy family dinner' } },
  { hour: 19, minute: 45, routine: { id: 'Mendengarkan dongeng sebelum tidur', en: 'Listen to a gentle bedtime tale' } },
  { hour: 20, minute: 30, routine: { id: 'Waktunya tidur nyenyak di bawah bintang', en: 'Time for peaceful sleep under the stars' } },
];

const SHAPE_POOL: readonly ('circle' | 'triangle' | 'square' | 'trapezoid' | 'semicircle')[] = [
  'square',
  'triangle',
  'trapezoid',
  'circle',
  'semicircle',
];

const LANDMARK_ART_BY_REGION: Record<RegionId, string> = {
  1: 'landmark_toba',
  2: 'culture_rumah_gadang',
  3: 'landmark_monas',
  4: 'landmark_borobudur',
  5: 'culture_penjor',
  6: 'landmark_kelimutu',
  7: 'culture_klotok',
  8: 'culture_pinisi',
  9: 'culture_tifa',
  10: 'culture_honai',
};

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeSeed(ageTier: AgeTier, regionId: RegionId, levelNumber: number): number {
  return (
    TIER_SEED_OFFSET[ageTier] * 10007 +
    regionId * 997 +
    levelNumber * 131 +
    42
  ) >>> 0;
}

function shuffleDeterministic<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function pickBiasedVocab(
  category: VocabItem['category'] | readonly VocabItem['category'][],
  regionId: RegionId,
  count: number,
  rng: () => number,
): VocabItem[] {
  const cats = Array.isArray(category) ? category : [category];
  const matching = VOCAB_ITEMS.filter((v) => cats.includes(v.category));
  const local = shuffleDeterministic(
    matching.filter((v) => v.regionIds.includes(regionId)),
    rng,
  );
  const others = shuffleDeterministic(
    matching.filter((v) => !v.regionIds.includes(regionId)),
    rng,
  );
  const combined = [...local, ...others];
  return combined.slice(0, Math.min(count, combined.length));
}

export function getLevelsPerRegion(ageTier: AgeTier): 5 | 10 {
  return ageTier === '1-2' || ageTier === '3-4' ? 5 : 10;
}

export function getTotalLevelsForTier(ageTier: AgeTier): 50 | 100 {
  return getLevelsPerRegion(ageTier) === 5 ? 50 : 100;
}

export function getMiniGamesForTier(
  ageTier: AgeTier,
): readonly [MiniGameType, MiniGameType, MiniGameType] {
  return TIER_MINI_GAMES[ageTier];
}

function buildTapGreetPayload(regionId: RegionId, levelNumber: number, rng: () => number) {
  const count = regionId <= 3 ? 3 : regionId <= 7 ? 4 : 5;
  const items = pickBiasedVocab(['animal', 'culture', 'fruit'], regionId, count, rng);
  // Rotate slightly per level so repeated games in a region feel fresh
  const shift = levelNumber % items.length;
  return {
    items: [...items.slice(shift), ...items.slice(0, shift)],
  };
}

function buildPeekABooPayload(regionId: RegionId, rng: () => number) {
  const count = regionId <= 5 ? 3 : 4;
  const hiders = pickBiasedVocab(['animal', 'fruit'], regionId, count, rng);
  return { hiders };
}

function buildColorBubblesPayload(regionId: RegionId, rng: () => number) {
  const allColors = VOCAB_ITEMS.filter((v) => v.category === 'color');
  const targetCount = regionId <= 5 ? 5 : 6;
  const colors = shuffleDeterministic(allColors, rng).slice(0, targetCount);
  return { targetCount, colors };
}

function buildFeedAnimalPayload(regionId: RegionId, levelNumber: number, rng: () => number) {
  const animals = pickBiasedVocab('animal', regionId, 3, rng);
  const animal = animals[(levelNumber - 1) % animals.length];
  const foods = pickBiasedVocab(['fruit', 'food'], regionId, 5, rng);
  const favoriteFood = foods[0];
  const distractors = foods.slice(1, 3);
  const targetCount = Math.min(5, Math.max(1, Math.ceil(regionId / 2)));
  return {
    animal,
    favoriteFood,
    distractors,
    targetCount,
  };
}

function buildWoodenShapesPayload(regionId: RegionId, rng: () => number) {
  const region = getRegionById(regionId);
  const slotCount = regionId <= 3 ? 3 : regionId <= 7 ? 4 : 5;
  const colors = shuffleDeterministic(
    VOCAB_ITEMS.filter((v) => v.category === 'color'),
    rng,
  );
  const shapes = shuffleDeterministic(SHAPE_POOL, rng).slice(0, slotCount);
  const slots = shapes.map((shape, idx) => ({
    id: `slot-${idx + 1}`,
    shape,
    colorHex: colors[idx % colors.length].colorHex ?? region.accentColor,
  }));
  return {
    landmarkName: region.landmark,
    landmarkArtKey: LANDMARK_ART_BY_REGION[regionId],
    slots,
  };
}

function buildAngklungRhythmPayload(regionId: RegionId, rng: () => number) {
  const tubeCount = regionId <= 5 ? 4 : 5;
  const roundCount = regionId <= 4 ? 2 : 3;
  const baseLength = regionId <= 3 ? 2 : regionId <= 7 ? 3 : 4;
  const sequences: number[][] = [];
  for (let r = 0; r < roundCount; r++) {
    const len = Math.min(4, baseLength + (r === roundCount - 1 && regionId >= 4 ? 1 : 0));
    const seq: number[] = [];
    for (let i = 0; i < len; i++) {
      seq.push(Math.floor(rng() * tubeCount));
    }
    sequences.push(seq);
  }
  return { tubeCount, sequences };
}

function buildSandTracingPayload(regionId: RegionId, levelNumber: number) {
  // sand-tracing appears on levelNumbers 1, 4, 7, 10 (4 per region = 40 across 100 levels).
  // Sequential occurrence index ensures every letter A-Z and digit 0-9 (36 total) is visited.
  const occurrenceIndex = (regionId - 1) * 4 + Math.floor((levelNumber - 1) / 3);
  const poolSize = LETTERS_AZ.length + DIGITS_0_9.length; // 36
  const idx = occurrenceIndex % poolSize;
  if (idx < LETTERS_AZ.length) {
    const entry = LETTERS_AZ[idx];
    return {
      symbol: entry.char,
      isNumber: false,
      word: entry.word,
      artKey: entry.artKey,
      wordAudioKey: entry.audioKey,
    };
  }
  const digit = DIGITS_0_9[idx - LETTERS_AZ.length];
  return {
    symbol: digit.char,
    isNumber: true,
    word: digit.word,
    artKey: digit.artKey,
    wordAudioKey: digit.audioKey,
  };
}

function buildFruitBalancePayload(regionId: RegionId, rng: () => number) {
  const maxSum = Math.min(10, Math.max(3, regionId + 1));
  const minSum = Math.min(maxSum - 1, Math.max(2, Math.floor(regionId / 2) + 1));
  const targetTotal = minSum + Math.floor(rng() * (maxSum - minSum + 1));
  const leftA = 1 + Math.floor(rng() * (targetTotal - 1));
  const leftB = targetTotal - leftA;
  const fruit = pickBiasedVocab('fruit', regionId, 1, rng)[0];

  const optionSet = new Set<number>([targetTotal]);
  const deltas = [-2, -1, 1, 2, 3];
  for (const d of shuffleDeterministic(deltas, rng)) {
    const candidate = targetTotal + d;
    if (candidate >= 1 && candidate <= 12 && optionSet.size < 4) {
      optionSet.add(candidate);
    }
  }
  const options = Array.from(optionSet).sort((a, b) => a - b);
  return {
    leftParts: [leftA, leftB] as [number, number],
    targetTotal,
    fruit,
    options,
  };
}

function buildPatternTrainPayload(regionId: RegionId, rng: () => number) {
  const patternType: 'ABAB' | 'AABB' | 'ABC' | 'ABBA' =
    regionId <= 2 ? 'ABAB' : regionId <= 5 ? 'AABB' : regionId <= 8 ? 'ABC' : 'ABBA';

  const choices = pickBiasedVocab(['animal', 'fruit', 'culture'], regionId, 3, rng);
  const [a, b, c] = choices;

  const fullPattern: string[] =
    patternType === 'ABAB'
      ? [a.id, b.id, a.id, b.id, a.id, b.id]
      : patternType === 'AABB'
        ? [a.id, a.id, b.id, b.id, a.id, a.id]
        : patternType === 'ABC'
          ? [a.id, b.id, c.id, a.id, b.id, c.id]
          : [a.id, b.id, b.id, a.id, a.id, b.id];

  const missingCount = regionId <= 4 ? 1 : 2;
  const missingIndices =
    missingCount === 1 ? [fullPattern.length - 1] : [fullPattern.length - 2, fullPattern.length - 1];
  const expectedIds = missingIndices.map((idx) => fullPattern[idx]);
  const sequence: (string | null)[] = fullPattern.map((id, idx) =>
    missingIndices.includes(idx) ? null : id,
  );

  return {
    patternType,
    sequence,
    missingIndices,
    expectedIds,
    choices,
  };
}

function buildWarungMoneyPayload(regionId: RegionId, levelNumber: number, rng: () => number) {
  const pricedFoods = VOCAB_ITEMS.filter(
    (v) => (v.category === 'food' || v.category === 'fruit') && typeof v.priceRupiah === 'number',
  );
  const localFoods = pricedFoods.filter((v) => v.regionIds.includes(regionId));
  const pool = localFoods.length > 0 ? [...localFoods, ...pricedFoods] : pricedFoods;
  const uniquePool = Array.from(new Map(pool.map((f) => [f.id, f])).values());

  const itemCount = regionId <= 4 ? 1 : 2;
  const selected = shuffleDeterministic(uniquePool, rng).slice(0, itemCount);
  const items = selected.map((food, idx) => ({
    food,
    qty: idx === 0 && regionId >= 6 ? 2 : 1,
  }));

  const totalPrice = items.reduce(
    (sum, entry) => sum + (entry.food.priceRupiah ?? 2000) * entry.qty,
    0,
  );

  const mode: 'pay' | 'change' = regionId >= 5 && levelNumber % 2 === 0 ? 'change' : 'pay';
  const paidAmount =
    mode === 'pay'
      ? totalPrice
      : Math.ceil((totalPrice + 1000) / 5000) * 5000;
  const expectedAmount = mode === 'pay' ? totalPrice : paidAmount - totalPrice;
  const denominations = [500, 1000, 2000, 5000, 10000];

  return {
    mode,
    items,
    totalPrice,
    paidAmount,
    expectedAmount,
    denominations,
  };
}

function buildClockSkyPayload(regionId: RegionId, levelNumber: number, rng: () => number) {
  // Early regions stick to whole hours (:00) and half hours (:30); later regions add :15 and :45
  const allowedMinutes: readonly (0 | 15 | 30 | 45)[] =
    regionId <= 3 ? [0] : regionId <= 6 ? [0, 30] : [0, 15, 30, 45];
  const filtered = CLOCK_ROUTINES.filter((r) => allowedMinutes.includes(r.minute));
  const pool = filtered.length > 0 ? filtered : CLOCK_ROUTINES;
  const picked = pool[(regionId * 3 + levelNumber + Math.floor(rng() * pool.length)) % pool.length];

  return {
    targetHour: picked.hour,
    targetMinute: picked.minute,
    routine: picked.routine,
  };
}

function scrambleWords(sentence: string, rng: () => number): string[] {
  const words = sentence.split(/\s+/).filter(Boolean);
  if (words.length <= 1) return words;
  const shuffled = shuffleDeterministic(words, rng);
  const isSame = shuffled.every((w, idx) => w === words[idx]);
  if (isSame) {
    const last = shuffled.pop()!;
    shuffled.unshift(last);
  }
  return shuffled;
}

function buildStoryBuilderPayload(regionId: RegionId, levelNumber: number, rng: () => number) {
  const regionStories = FOLK_STORIES.filter((s) => s.regionId === regionId);
  const story =
    regionStories.length > 0
      ? regionStories[(levelNumber - 1) % regionStories.length]
      : FOLK_STORIES[(regionId - 1) % FOLK_STORIES.length];

  return {
    storyId: story.id,
    sentence: story.sentence,
    artKey: story.artKey,
    scrambledId: scrambleWords(story.sentence.id, rng),
    scrambledEn: scrambleWords(story.sentence.en, rng),
  };
}

function buildFractionMartabakPayload(regionId: RegionId, rng: () => number) {
  const targetSlices: 2 | 3 | 4 | 6 | 8 =
    regionId <= 2 ? 2 : regionId <= 4 ? 4 : regionId <= 6 ? 3 : regionId <= 8 ? 6 : 8;
  const allowEquivalent = regionId >= 5;
  const toppings: readonly ('cokelat' | 'keju' | 'kacang')[] = ['cokelat', 'keju', 'kacang'];
  const pickedToppings = shuffleDeterministic(toppings, rng);

  const orders: { topping: 'cokelat' | 'keju' | 'kacang'; numerator: number; denominator: number }[] =
    [];

  if (targetSlices === 2) {
    orders.push({ topping: pickedToppings[0], numerator: 1, denominator: 2 });
  } else if (targetSlices === 3) {
    orders.push({ topping: pickedToppings[0], numerator: 1, denominator: 3 });
    orders.push({ topping: pickedToppings[1], numerator: 1, denominator: 3 });
  } else if (targetSlices === 4) {
    orders.push({
      topping: pickedToppings[0],
      numerator: allowEquivalent ? 1 : 2,
      denominator: allowEquivalent ? 2 : 4,
    });
    orders.push({ topping: pickedToppings[1], numerator: 1, denominator: 4 });
  } else if (targetSlices === 6) {
    orders.push({
      topping: pickedToppings[0],
      numerator: allowEquivalent ? 1 : 3,
      denominator: allowEquivalent ? 2 : 6,
    });
    orders.push({
      topping: pickedToppings[1],
      numerator: allowEquivalent ? 1 : 2,
      denominator: allowEquivalent ? 3 : 6,
    });
  } else {
    orders.push({
      topping: pickedToppings[0],
      numerator: 1,
      denominator: 2,
    });
    orders.push({
      topping: pickedToppings[1],
      numerator: 1,
      denominator: 4,
    });
    orders.push({
      topping: pickedToppings[2],
      numerator: 1,
      denominator: 8,
    });
  }

  return {
    targetSlices,
    allowEquivalent,
    orders,
  };
}

function buildIslandExpeditionPayload(regionId: RegionId, levelNumber: number, rng: () => number) {
  const local = EXPEDITION_CHALLENGES.filter((c) => c.regionId === regionId);
  const others = shuffleDeterministic(
    EXPEDITION_CHALLENGES.filter((c) => c.regionId !== regionId),
    rng,
  );
  const orderedLocal = shuffleDeterministic(local, rng);
  const pool = [...orderedLocal, ...others];
  const offset = (levelNumber - 1) % Math.max(1, orderedLocal.length);
  const chosen = [...pool.slice(offset), ...pool.slice(0, offset)].slice(0, 3);

  return {
    harbors: chosen.map((challenge, idx) => ({
      id: `harbor-${idx + 1}`,
      challenge: {
        ...challenge,
        choices: shuffleDeterministic(challenge.choices, rng),
      },
    })),
  };
}

type Direction = 'N' | 'E' | 'S' | 'W';
const DIR_ORDER: readonly Direction[] = ['N', 'E', 'S', 'W'];
const DIR_DELTA: Record<Direction, readonly [number, number]> = {
  N: [-1, 0],
  E: [0, 1],
  S: [1, 0],
  W: [0, -1],
};

function computeShortestCommands(
  gridSize: number,
  start: { r: number; c: number; dir: Direction },
  goal: { r: number; c: number },
  obstacles: { r: number; c: number }[],
): number | null {
  const blocked = new Set(obstacles.map((o) => `${o.r},${o.c}`));
  if (blocked.has(`${start.r},${start.c}`) || blocked.has(`${goal.r},${goal.c}`)) {
    return null;
  }
  const visited = new Set<string>([`${start.r},${start.c},${start.dir}`]);
  const queue: { r: number; c: number; dir: Direction; steps: number }[] = [
    { r: start.r, c: start.c, dir: start.dir, steps: 0 },
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.r === goal.r && cur.c === goal.c) {
      return cur.steps;
    }

    const dirIdx = DIR_ORDER.indexOf(cur.dir);
    // 1. Move forward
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
        queue.push({ r: nr, c: nc, dir: cur.dir, steps: cur.steps + 1 });
      }
    }

    // 2. Turn left / right
    for (const turnDelta of [-1, 1]) {
      const nextDir = DIR_ORDER[(dirIdx + turnDelta + 4) % 4];
      const tKey = `${cur.r},${cur.c},${nextDir}`;
      if (!visited.has(tKey)) {
        visited.add(tKey);
        queue.push({ r: cur.r, c: cur.c, dir: nextDir, steps: cur.steps + 1 });
      }
    }
  }
  return null;
}

function buildCodingMazePayload(regionId: RegionId, rng: () => number) {
  const gridSize: 4 | 5 | 6 = regionId <= 3 ? 4 : regionId <= 7 ? 5 : 6;
  const start: { r: number; c: number; dir: Direction } = {
    r: gridSize - 1,
    c: 0,
    dir: 'E',
  };
  const goal = { r: 0, c: gridSize - 1 };
  const allowRepeat = regionId >= 5;

  const targetObstacles = Math.min(
    Math.floor((gridSize * gridSize) / 3),
    regionId + 1,
  );

  // Collect candidate interior cells excluding start and goal
  const candidates: { r: number; c: number }[] = [];
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      if ((r === start.r && c === start.c) || (r === goal.r && c === goal.c)) {
        continue;
      }
      candidates.push({ r, c });
    }
  }

  const shuffledCandidates = shuffleDeterministic(candidates, rng);
  const obstacles: { r: number; c: number }[] = [];
  let parCommands = computeShortestCommands(gridSize, start, goal, obstacles) ?? gridSize * 2;

  for (const cell of shuffledCandidates) {
    if (obstacles.length >= targetObstacles) break;
    const trial = [...obstacles, cell];
    const shortest = computeShortestCommands(gridSize, start, goal, trial);
    if (shortest !== null) {
      obstacles.push(cell);
      parCommands = shortest;
    }
  }

  const maxCommands = parCommands + 4;

  return {
    gridSize,
    start,
    goal,
    obstacles,
    allowRepeat,
    maxCommands,
    parCommands,
  };
}

function getGameMeta(
  gameType: MiniGameType,
  regionName: BilingualText,
): { title: BilingualText; instruction: BilingualText; instructionAudioKey: string } {
  switch (gameType) {
    case 'tap-greet':
      return {
        title: { id: `Sapa Sahabat ${regionName.id}`, en: `Greet Friends of ${regionName.en}` },
        instruction: {
          id: 'Sentuh gambar untuk menyapa sahabat dari pulau ini!',
          en: 'Tap each picture to say hello to friends from this island!',
        },
        instructionAudioKey: 'instr_tap_greet',
      };
    case 'peek-a-boo':
      return {
        title: { id: `Cilukba di ${regionName.id}`, en: `Peek-a-Boo in ${regionName.en}` },
        instruction: {
          id: 'Siapa yang bersembunyi? Sentuh daunnya pelan-pelan!',
          en: 'Who is hiding? Tap the leaves gently to find out!',
        },
        instructionAudioKey: 'instr_peek_a_boo',
      };
    case 'color-bubbles':
      return {
        title: { id: `Gelembung Warna ${regionName.id}`, en: `Color Bubbles of ${regionName.en}` },
        instruction: {
          id: 'Pecahkan gelembung warna yang lembut dan dengarkan namanya!',
          en: 'Pop the soft color bubbles and listen to each color name!',
        },
        instructionAudioKey: 'instr_color_bubbles',
      };
    case 'feed-animal':
      return {
        title: { id: `Beri Makan Satwa ${regionName.id}`, en: `Feed Wildlife of ${regionName.en}` },
        instruction: {
          id: 'Hitung dan berikan makanan kesukaan sahabat satwa kita!',
          en: 'Count and share the favorite snack with our animal friend!',
        },
        instructionAudioKey: 'instr_feed_animal',
      };
    case 'wooden-shapes':
      return {
        title: { id: `Balok Kayu ${regionName.id}`, en: `Wooden Blocks of ${regionName.en}` },
        instruction: {
          id: 'Pasangkan bentuk balok kayu sesuai tempatnya!',
          en: 'Match each wooden shape into its cozy spot!',
        },
        instructionAudioKey: 'instr_wooden_shapes',
      };
    case 'angklung-rhythm':
      return {
        title: { id: `Irama Bambu ${regionName.id}`, en: `Bamboo Rhythm of ${regionName.en}` },
        instruction: {
          id: 'Dengarkan nadanya, lalu ikuti iramanya pelan-pelan!',
          en: 'Listen to the gentle notes, then play the melody back!',
        },
        instructionAudioKey: 'instr_angklung_rhythm',
      };
    case 'sand-tracing':
      return {
        title: { id: `Menulis di Pasir ${regionName.id}`, en: `Sand Tracing in ${regionName.en}` },
        instruction: {
          id: 'Ikuti garis lembut di atas pasir hangat dengan jarimu!',
          en: 'Trace the gentle path in the warm island sand with your finger!',
        },
        instructionAudioKey: 'instr_sand_tracing',
      };
    case 'fruit-balance':
      return {
        title: { id: `Timbangan Buah ${regionName.id}`, en: `Fruit Balance of ${regionName.en}` },
        instruction: {
          id: 'Jumlahkan buah di kiri agar timbangannya seimbang!',
          en: 'Add the fruits on the left to balance the wooden scale!',
        },
        instructionAudioKey: 'instr_fruit_balance',
      };
    case 'pattern-train':
      return {
        title: { id: `Kereta Pola ${regionName.id}`, en: `Pattern Train of ${regionName.en}` },
        instruction: {
          id: 'Lengkapi gerbong yang kosong mengikuti polanya!',
          en: 'Fill the empty train cars to complete the pattern!',
        },
        instructionAudioKey: 'instr_pattern_train',
      };
    case 'warung-money':
      return {
        title: { id: `Warung Ceria ${regionName.id}`, en: `Cozy Market of ${regionName.en}` },
        instruction: {
          id: 'Hitung harga jajanan Nusantara dan siapkan uang Rupiahnya!',
          en: 'Add up the Nusantara snacks and count the Rupiah coins!',
        },
        instructionAudioKey: 'instr_warung_money',
      };
    case 'clock-sky':
      return {
        title: { id: `Jam Langit ${regionName.id}`, en: `Sky Clock of ${regionName.en}` },
        instruction: {
          id: 'Putar jarum jam agar sesuai dengan waktu kegiatan hari ini!',
          en: 'Set the clock hands to match today’s island routine!',
        },
        instructionAudioKey: 'instr_clock_sky',
      };
    case 'story-builder':
      return {
        title: { id: `Susun Cerita ${regionName.id}`, en: `Story Builder of ${regionName.en}` },
        instruction: {
          id: 'Susun kata-kata menjadi kalimat cerita Nusantara yang indah!',
          en: 'Arrange the word tiles into a warm Nusantara story sentence!',
        },
        instructionAudioKey: 'instr_story_builder',
      };
    case 'fraction-martabak':
      return {
        title: { id: `Pecahan Martabak ${regionName.id}`, en: `Martabak Fractions of ${regionName.en}` },
        instruction: {
          id: 'Bagikan potongan martabak sesuai pesanan pecahan!',
          en: 'Serve the martabak slices to match each fraction order!',
        },
        instructionAudioKey: 'instr_fraction_martabak',
      };
    case 'island-expedition':
      return {
        title: { id: `Ekspedisi ${regionName.id}`, en: `Expedition: ${regionName.en}` },
        instruction: {
          id: 'Berlayar ke tiga pelabuhan dan jawab tantangan budayanya!',
          en: 'Sail to three harbors and solve each cultural clue!',
        },
        instructionAudioKey: 'instr_island_expedition',
      };
    case 'coding-maze':
      return {
        title: { id: `Navigasi Perahu ${regionName.id}`, en: `Boat Coding of ${regionName.en}` },
        instruction: {
          id: 'Susun langkah perahu Pinisi menuju pulau tujuan dengan aman!',
          en: 'Program the Pinisi boat’s path safely to the destination harbor!',
        },
        instructionAudioKey: 'instr_coding_maze',
      };
  }
}

function buildPayload(
  gameType: MiniGameType,
  regionId: RegionId,
  levelNumber: number,
  rng: () => number,
): Record<string, unknown> {
  switch (gameType) {
    case 'tap-greet':
      return buildTapGreetPayload(regionId, levelNumber, rng);
    case 'peek-a-boo':
      return buildPeekABooPayload(regionId, rng);
    case 'color-bubbles':
      return buildColorBubblesPayload(regionId, rng);
    case 'feed-animal':
      return buildFeedAnimalPayload(regionId, levelNumber, rng);
    case 'wooden-shapes':
      return buildWoodenShapesPayload(regionId, rng);
    case 'angklung-rhythm':
      return buildAngklungRhythmPayload(regionId, rng);
    case 'sand-tracing':
      return buildSandTracingPayload(regionId, levelNumber);
    case 'fruit-balance':
      return buildFruitBalancePayload(regionId, rng);
    case 'pattern-train':
      return buildPatternTrainPayload(regionId, rng);
    case 'warung-money':
      return buildWarungMoneyPayload(regionId, levelNumber, rng);
    case 'clock-sky':
      return buildClockSkyPayload(regionId, levelNumber, rng);
    case 'story-builder':
      return buildStoryBuilderPayload(regionId, levelNumber, rng);
    case 'fraction-martabak':
      return buildFractionMartabakPayload(regionId, rng);
    case 'island-expedition':
      return buildIslandExpeditionPayload(regionId, levelNumber, rng);
    case 'coding-maze':
      return buildCodingMazePayload(regionId, rng);
  }
}

export function getLevelConfig(
  ageTier: AgeTier,
  regionId: RegionId,
  levelNumber: number,
): LevelConfig {
  const levelsPerRegion = getLevelsPerRegion(ageTier);
  if (levelNumber < 1 || levelNumber > levelsPerRegion) {
    throw new Error(
      `Invalid levelNumber ${levelNumber} for ageTier ${ageTier} (expected 1..${levelsPerRegion})`,
    );
  }

  const games = getMiniGamesForTier(ageTier);
  const gameType = games[(levelNumber - 1) % games.length];
  const seed = makeSeed(ageTier, regionId, levelNumber);
  const rng = createRng(seed);
  const region = getRegionById(regionId);
  const meta = getGameMeta(gameType, region.name);
  const difficulty = Number(
    (regionId + (levelNumber - 1) / levelsPerRegion).toFixed(2),
  );

  return {
    id: `${ageTier}-r${regionId}-l${levelNumber}`,
    ageTier,
    regionId,
    levelNumber,
    gameType,
    difficulty,
    seed,
    title: meta.title,
    instruction: meta.instruction,
    instructionAudioKey: meta.instructionAudioKey,
    payload: buildPayload(gameType, regionId, levelNumber, rng),
  };
}

export function generateRegionLevels(ageTier: AgeTier, regionId: RegionId): LevelConfig[] {
  const count = getLevelsPerRegion(ageTier);
  const levels: LevelConfig[] = [];
  for (let levelNumber = 1; levelNumber <= count; levelNumber++) {
    levels.push(getLevelConfig(ageTier, regionId, levelNumber));
  }
  return levels;
}
