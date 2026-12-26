import type { AgeTier, BilingualText } from '../../types/game';

export interface RopeSpec {
  anchorX: number; // normalized 0..1 of canvas width
  anchorY: number; // normalized 0..1 of canvas height
  length: number;  // normalized fraction of canvas height
}

export interface StarSpec {
  x: number;
  y: number;
}

export interface BubbleSpec {
  x: number;
  y: number;
  radius?: number;
}

export interface BlowerSpec {
  x: number;
  y: number;
  dir: 'left' | 'right' | 'up';
}

export interface RampSpec {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface SpikeSpec {
  x: number;
  y: number;
  radius?: number;
}

export interface CutTheRopeLevelSpec {
  id: string;
  ageTier: AgeTier;
  theme: 'jungle' | 'sunset' | 'temple' | 'beach';
  fruitType: 'pisang' | 'mangga' | 'klepon';
  title: BilingualText;
  hint: BilingualText;
  solution?: BilingualText;
  /** Optional index of the first rope to slice for visual scissor guide */
  firstCutRopeIndex?: number;
  fruitStart: { x: number; y: number };
  characterPos: { x: number; y: number };
  ropes: RopeSpec[];
  stars: StarSpec[];
  bubbles?: BubbleSpec[];
  blowers?: BlowerSpec[];
  ramps?: RampSpec[];
  spikes?: SpikeSpec[];
}

export const CUT_THE_ROPE_LEVELS: readonly CutTheRopeLevelSpec[] = [
  // === AGES 1-2 ===
  {
    id: 'ctr-1-2-a',
    ageTier: '1-2',
    theme: 'jungle',
    fruitType: 'pisang',
    title: { id: 'Potong Tali Pisang!', en: 'Cut the Banana Rope!' },
    hint: {
      id: 'Usap jarimu memotong tali supaya pisang jatuh ke Orangutan!',
      en: 'Swipe across the rope to drop the banana to baby Orangutan!',
    },
    solution: {
      id: 'Solusi: Usap garis potong berkedip di tengah tali, lalu pisang langsung jatuh ke Orangutan!',
      en: 'Solution: Swipe across the glowing dotted line on the rope to drop the banana straight down!',
    },
    firstCutRopeIndex: 0,
    fruitStart: { x: 0.5, y: 0.34 },
    characterPos: { x: 0.5, y: 0.84 },
    ropes: [{ anchorX: 0.5, anchorY: 0.12, length: 0.22 }],
    stars: [
      { x: 0.5, y: 0.48 },
      { x: 0.5, y: 0.6 },
      { x: 0.5, y: 0.72 },
    ],
  },
  {
    id: 'ctr-1-2-b',
    ageTier: '1-2',
    theme: 'beach',
    fruitType: 'mangga',
    title: { id: 'Gelembung Mangga Terbang!', en: 'Floating Mango Bubble!' },
    hint: {
      id: 'Potong tali lalu biarkan gelembung mengangkat mangga, lalu ketuk gelembungnya!',
      en: 'Cut the rope so the bubble lifts the mango up, then pop the bubble!',
    },
    solution: {
      id: 'Solusi: 1) Usap tali di bawah supaya mangga naik dalam gelembung. 2) Tunggu sampai di atas, lalu ketuk gelembungnya!',
      en: 'Solution: 1) Slice the bottom rope so the bubble floats up. 2) Wait near Orangutan, then tap the bubble!',
    },
    firstCutRopeIndex: 0,
    fruitStart: { x: 0.5, y: 0.66 },
    characterPos: { x: 0.5, y: 0.25 },
    ropes: [{ anchorX: 0.5, anchorY: 0.84, length: 0.18 }],
    bubbles: [{ x: 0.5, y: 0.66, radius: 0.085 }],
    stars: [
      { x: 0.5, y: 0.52 },
      { x: 0.5, y: 0.41 },
      { x: 0.5, y: 0.33 },
    ],
  },

  // === AGES 3-4 ===
  {
    id: 'ctr-3-4-a',
    ageTier: '3-4',
    theme: 'jungle',
    fruitType: 'mangga',
    title: { id: 'Ayunan Dua Tali!', en: 'Twin Rope Swing!' },
    hint: {
      id: 'Potong tali KIRI dulu biar mangga berayun mengambil bintang, lalu potong tali kanan!',
      en: 'Cut the LEFT rope first so the mango swings through the stars, then cut the right rope!',
    },
    solution: {
      id: 'Solusi: 1) Potong tali KIRI (yang berkedip) dulu. 2) Saat mangga berayun tepat di atas Orangutan, potong tali KANAN!',
      en: 'Solution: 1) Slice the glowing LEFT rope first. 2) When the mango swings above Orangutan, slice the RIGHT rope!',
    },
    firstCutRopeIndex: 0,
    fruitStart: { x: 0.36, y: 0.32 },
    characterPos: { x: 0.64, y: 0.84 },
    ropes: [
      { anchorX: 0.22, anchorY: 0.14, length: 0.22 },
      { anchorX: 0.66, anchorY: 0.14, length: 0.34 },
    ],
    stars: [
      { x: 0.5, y: 0.46 },
      { x: 0.64, y: 0.54 },
      { x: 0.64, y: 0.7 },
    ],
  },
  {
    id: 'ctr-3-4-b',
    ageTier: '3-4',
    theme: 'sunset',
    fruitType: 'pisang',
    title: { id: 'Kipas Bambu Ajaib!', en: 'Magic Bamboo Blower!' },
    hint: {
      id: 'Tekan kipas bambu untuk meniup pisang ke kanan, lalu potong talinya pas di atas Orangutan!',
      en: 'Tap the bamboo blower to push the banana right, then slice the rope above Orangutan!',
    },
    solution: {
      id: 'Solusi: 1) Ketuk tombol kipas oranye 1–2 kali biar pisang berayun ke kanan. 2) Saat di kanan, cepat usap potong talinya!',
      en: 'Solution: 1) Tap the orange fan 1–2 times to swing the banana right. 2) Quickly slice the rope on the right!',
    },
    firstCutRopeIndex: 0,
    fruitStart: { x: 0.4, y: 0.4 },
    characterPos: { x: 0.62, y: 0.84 },
    ropes: [{ anchorX: 0.4, anchorY: 0.12, length: 0.28 }],
    blowers: [{ x: 0.16, y: 0.4, dir: 'right' }],
    stars: [
      { x: 0.52, y: 0.39 },
      { x: 0.61, y: 0.56 },
      { x: 0.62, y: 0.7 },
    ],
  },
  {
    id: 'ctr-3-4-c',
    ageTier: '3-4',
    theme: 'beach',
    fruitType: 'klepon',
    title: { id: 'Tiup dari Kanan ke Kiri!', en: 'Blow Right to Left!' },
    hint: {
      id: 'Sekarang Orangutan ada di KIRI! Tekan pompa angin di kanan untuk meniup klepon ke kiri, lalu potong talinya!',
      en: 'Orangutan is on the LEFT! Tap the right air blower to swing klepon left, then cut the rope!',
    },
    solution: {
      id: 'Solusi: 1) Ketuk pompa angin di kanan 1–2 kali biar klepon berayun ke kiri. 2) Saat pas di atas Orangutan di kiri, potong talinya!',
      en: 'Solution: 1) Tap the right air blower 1–2 times to swing klepon left. 2) Slice the rope right over Orangutan!',
    },
    firstCutRopeIndex: 0,
    fruitStart: { x: 0.6, y: 0.4 },
    characterPos: { x: 0.38, y: 0.84 },
    ropes: [{ anchorX: 0.6, anchorY: 0.12, length: 0.28 }],
    blowers: [{ x: 0.84, y: 0.4, dir: 'left' }],
    stars: [
      { x: 0.48, y: 0.39 },
      { x: 0.39, y: 0.56 },
      { x: 0.38, y: 0.7 },
    ],
  },

  // === AGES 5-6 ===
  {
    id: 'ctr-5-6-a',
    ageTier: '5-6',
    theme: 'beach',
    fruitType: 'klepon',
    title: { id: 'Naik Gelembung, Jatuh Tepat!', en: 'Ride the Bubble!' },
    hint: {
      id: 'Potong tali supaya klepon jatuh masuk gelembung, tiup ke kanan dengan kipas, lalu pecahkan gelembung di atas Orangutan!',
      en: 'Cut the rope to catch the bubble, blow right with the fan, then pop above Orangutan!',
    },
    solution: {
      id: 'Solusi: 1) Potong tali kiri → klepon masuk gelembung & naik. 2) Saat sejajar kipas, ketuk kipas oranye! 3) Ketuk gelembung pas di atas Orangutan!',
      en: 'Solution: 1) Cut the rope so klepon rides the bubble up. 2) Tap the orange fan to blow it right. 3) Tap the bubble right above Orangutan!',
    },
    firstCutRopeIndex: 0,
    fruitStart: { x: 0.28, y: 0.3 },
    characterPos: { x: 0.72, y: 0.83 },
    ropes: [{ anchorX: 0.28, anchorY: 0.12, length: 0.18 }],
    bubbles: [{ x: 0.28, y: 0.62, radius: 0.08 }],
    blowers: [{ x: 0.12, y: 0.28, dir: 'right' }],
    stars: [
      { x: 0.28, y: 0.48 },
      { x: 0.52, y: 0.28 },
      { x: 0.72, y: 0.56 },
    ],
  },
  {
    id: 'ctr-5-6-b',
    ageTier: '5-6',
    theme: 'temple',
    fruitType: 'mangga',
    title: { id: 'Papan Pantul Candi!', en: 'Bouncy Temple Ramp!' },
    hint: {
      id: 'Potong tali supaya mangga memantul di papan kayu miring melewati durian berduri!',
      en: 'Cut the rope so the mango bounces off the wooden ramp over the spiky durian!',
    },
    solution: {
      id: 'Solusi: Langsung usap potong talinya! Papan kayu miring akan memantulkan mangga melewati durian tepat ke Orangutan.',
      en: 'Solution: Simply slice the rope! The wooden ramp bounces the mango safely over the durian right to Orangutan.',
    },
    firstCutRopeIndex: 0,
    fruitStart: { x: 0.25, y: 0.24 },
    characterPos: { x: 0.76, y: 0.84 },
    ropes: [{ anchorX: 0.25, anchorY: 0.09, length: 0.15 }],
    ramps: [{ x1: 0.14, y1: 0.5, x2: 0.54, y2: 0.62 }],
    spikes: [{ x: 0.48, y: 0.82, radius: 0.055 }],
    stars: [
      { x: 0.25, y: 0.42 },
      { x: 0.58, y: 0.52 },
      { x: 0.75, y: 0.68 },
    ],
  },
  {
    id: 'ctr-5-6-c',
    ageTier: '5-6',
    theme: 'jungle',
    fruitType: 'pisang',
    title: { id: 'Terbang ke Orangutan di Atas!', en: 'Float Up to Top-Left!' },
    hint: {
      id: 'Orangutan nangkring di ATAS KIRI! Potong tali bawah biar pisang naik dalam gelembung, lalu tiup ke KIRI dengan pompa kanan!',
      en: 'Orangutan is perched TOP-LEFT! Cut the bottom rope so the bubble floats up, then blow LEFT with the right blower!',
    },
    solution: {
      id: 'Solusi: 1) Potong tali bawah di kanan → pisang naik bersama gelembung. 2) Saat sampai atas, ketuk pompa angin di kanan atas biar melayang ke Orangutan di kiri atas!',
      en: 'Solution: 1) Cut the bottom-right rope so the bubble rises. 2) Tap the top-right air blower to glide straight into Orangutan at top-left!',
    },
    firstCutRopeIndex: 0,
    fruitStart: { x: 0.72, y: 0.68 },
    characterPos: { x: 0.26, y: 0.15 },
    ropes: [{ anchorX: 0.72, anchorY: 0.86, length: 0.18 }],
    bubbles: [{ x: 0.72, y: 0.68, radius: 0.088 }],
    blowers: [{ x: 0.88, y: 0.16, dir: 'left' }],
    stars: [
      { x: 0.72, y: 0.44 },
      { x: 0.56, y: 0.16 },
      { x: 0.42, y: 0.16 },
    ],
  },
  {
    id: 'ctr-5-6-d',
    ageTier: '5-6',
    theme: 'sunset',
    fruitType: 'mangga',
    title: { id: 'Pantul Kanan ke Kiri!', en: 'Right-to-Left Bounce!' },
    hint: {
      id: 'Potong tali di kanan atas supaya mangga memantul ke KIRI melewati durian berduri!',
      en: 'Cut the top-right rope so the mango bounces LEFT over the spiky durian!',
    },
    solution: {
      id: 'Solusi: Langsung usap potong talinya di kanan atas — papan bambu miring akan memantulkan mangga tepat ke Orangutan di kiri bawah!',
      en: 'Solution: Slice the top-right rope! The bamboo ramp bounces the mango safely left to Orangutan!',
    },
    firstCutRopeIndex: 0,
    fruitStart: { x: 0.75, y: 0.24 },
    characterPos: { x: 0.24, y: 0.84 },
    ropes: [{ anchorX: 0.75, anchorY: 0.09, length: 0.15 }],
    ramps: [{ x1: 0.86, y1: 0.5, x2: 0.46, y2: 0.62 }],
    spikes: [{ x: 0.52, y: 0.82, radius: 0.055 }],
    stars: [
      { x: 0.75, y: 0.42 },
      { x: 0.42, y: 0.52 },
      { x: 0.25, y: 0.68 },
    ],
  },

  // === AGES 7-8 ===
  {
    id: 'ctr-7-8-a',
    ageTier: '7-8',
    theme: 'sunset',
    fruitType: 'klepon',
    title: { id: 'Hindari Durian Berduri!', en: 'Dodge the Spiky Durian!' },
    hint: {
      id: 'Hati-hati durian di tengah! Potong tali KIRI dulu agar berayun ke kanan, lalu potong tali kanan pas di atas Orangutan!',
      en: 'Watch the durian! Cut the LEFT rope first to swing safely right, then release above Orangutan!',
    },
    solution: {
      id: 'Solusi: 1) Potong tali KIRI dulu biar klepon berayun menjauh dari durian. 2) Begitu berada tepat di atas Orangutan, potong tali KANAN!',
      en: 'Solution: 1) Slice the LEFT rope first so klepon swings away from the durian. 2) Cut the RIGHT rope right over Orangutan!',
    },
    firstCutRopeIndex: 0,
    fruitStart: { x: 0.5, y: 0.34 },
    characterPos: { x: 0.74, y: 0.84 },
    ropes: [
      { anchorX: 0.25, anchorY: 0.12, length: 0.31 },
      { anchorX: 0.75, anchorY: 0.12, length: 0.31 },
    ],
    spikes: [
      { x: 0.48, y: 0.62, radius: 0.055 },
      { x: 0.34, y: 0.76, radius: 0.05 },
    ],
    stars: [
      { x: 0.67, y: 0.43 },
      { x: 0.75, y: 0.58 },
      { x: 0.74, y: 0.71 },
    ],
  },
  {
    id: 'ctr-7-8-b',
    ageTier: '7-8',
    theme: 'beach',
    fruitType: 'pisang',
    title: { id: 'Ayunan Kiri Hindari Durian!', en: 'Swing Left Past Durians!' },
    hint: {
      id: 'Orangutan pindah ke KIRI! Potong tali KANAN dulu biar berayun ke kiri menjauhi durian, lalu potong tali kiri!',
      en: 'Orangutan moved LEFT! Cut the RIGHT rope first to swing left past the durians, then cut the left rope!',
    },
    solution: {
      id: 'Solusi: 1) Potong tali KANAN dulu biar pisang berayun ke kiri. 2) Begitu tepat di atas Orangutan di kiri, potong tali KIRI!',
      en: 'Solution: 1) Cut the RIGHT rope first to swing left. 2) Slice the LEFT rope right over Orangutan!',
    },
    firstCutRopeIndex: 1,
    fruitStart: { x: 0.5, y: 0.34 },
    characterPos: { x: 0.26, y: 0.84 },
    ropes: [
      { anchorX: 0.25, anchorY: 0.12, length: 0.31 },
      { anchorX: 0.75, anchorY: 0.12, length: 0.31 },
    ],
    spikes: [
      { x: 0.52, y: 0.62, radius: 0.055 },
      { x: 0.66, y: 0.76, radius: 0.05 },
    ],
    stars: [
      { x: 0.33, y: 0.43 },
      { x: 0.25, y: 0.58 },
      { x: 0.26, y: 0.71 },
    ],
  },

  // === AGES 9-10 ===
  {
    id: 'ctr-9-10-a',
    ageTier: '9-10',
    theme: 'temple',
    fruitType: 'mangga',
    title: { id: 'Master 3 Tali & Kipas!', en: 'Master 3 Ropes & Fan!' },
    hint: {
      id: 'Potong tali kiri atas, biarkan jatuh ke gelembung, tiup ke kanan lewat atas durian, lalu pecahkan gelembung di atas Orangutan!',
      en: 'Cut the upper-left rope to drop into the bubble, blow right over the durians, then pop above Orangutan!',
    },
    solution: {
      id: 'Solusi: 1) Potong kedua tali biar mangga jatuh masuk gelembung & naik. 2) Saat di atas sejajar kipas, ketuk kipas oranye 2× biar lewat atas durian. 3) Ketuk gelembung pas di atas Orangutan!',
      en: 'Solution: 1) Slice both ropes to drop into the bubble. 2) Tap the orange fan twice at the top to glide over the durians. 3) Pop the bubble above Orangutan!',
    },
    firstCutRopeIndex: 0,
    fruitStart: { x: 0.26, y: 0.26 },
    characterPos: { x: 0.78, y: 0.84 },
    ropes: [
      { anchorX: 0.14, anchorY: 0.1, length: 0.2 },
      { anchorX: 0.38, anchorY: 0.1, length: 0.2 },
    ],
    bubbles: [{ x: 0.26, y: 0.62, radius: 0.088 }],
    blowers: [{ x: 0.1, y: 0.22, dir: 'right' }],
    spikes: [
      { x: 0.5, y: 0.52, radius: 0.05 },
      { x: 0.5, y: 0.76, radius: 0.05 },
    ],
    stars: [
      { x: 0.26, y: 0.46 },
      { x: 0.52, y: 0.22 },
      { x: 0.78, y: 0.62 },
    ],
  },
  {
    id: 'ctr-9-10-b',
    ageTier: '9-10',
    theme: 'sunset',
    fruitType: 'klepon',
    title: { id: 'Gelembung Kanan ke Atas Kiri!', en: 'Right Bubble to Top-Left!' },
    hint: {
      id: 'Orangutan menunggu di ATAS KIRI! Potong tali bawah di kanan biar naik lewat celah durian, lalu tiup ke KIRI pakai pompa kanan atas!',
      en: 'Orangutan waits at TOP-LEFT! Slice the bottom-right rope to float up, then blow LEFT past the durians!',
    },
    solution: {
      id: 'Solusi: 1) Potong tali bawah-kanan supaya klepon naik di dalam gelembung. 2) Saat di atas sejajar pompa, ketuk pompa kanan 2× agar meluncur lurus ke Orangutan di kiri atas!',
      en: 'Solution: 1) Slice the bottom-right rope so the bubble rises. 2) Tap the top-right blower twice to glide straight into Orangutan at top-left!',
    },
    firstCutRopeIndex: 0,
    fruitStart: { x: 0.74, y: 0.72 },
    characterPos: { x: 0.24, y: 0.14 },
    ropes: [{ anchorX: 0.74, anchorY: 0.88, length: 0.16 }],
    bubbles: [{ x: 0.74, y: 0.72, radius: 0.088 }],
    blowers: [{ x: 0.9, y: 0.16, dir: 'left' }],
    spikes: [
      { x: 0.48, y: 0.54, radius: 0.052 },
      { x: 0.48, y: 0.76, radius: 0.052 },
    ],
    stars: [
      { x: 0.74, y: 0.44 },
      { x: 0.54, y: 0.15 },
      { x: 0.38, y: 0.15 },
    ],
  },
];

export function getCutTheRopeLevelById(id: string): CutTheRopeLevelSpec | undefined {
  return CUT_THE_ROPE_LEVELS.find((l) => l.id === id);
}
