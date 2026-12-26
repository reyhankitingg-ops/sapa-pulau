import type { AgeTier, BilingualText } from '../../types/game';
import type { CanvasNusantaraTheme } from './nusantaraCanvasArt';

export interface DrawBridgeLevelSpec {
  id: string;
  ageTier: AgeTier;
  theme: CanvasNusantaraTheme;
  fruitType: 'pisang' | 'mangga' | 'klepon';
  title: BilingualText;
  hint: BilingualText;
  solution: BilingualText;
  fruitStart: { x: number; y: number };
  goalPos: { x: number; y: number };
  /** Fixed wooden platforms */
  platforms: { x1: number; y1: number; x2: number; y2: number }[];
  /** Optional spiky durian obstacles */
  spikes?: { x: number; y: number; r?: number }[];
  /** Dotted blueprint guide curve shown when Hint is active (verified by physics sim!) */
  guideStroke: { x: number; y: number }[];
  /** Max bamboo ink budget (normalized canvas widths) */
  maxInk: number;
}

export const DRAW_BRIDGE_LEVELS: readonly DrawBridgeLevelSpec[] = [
  // === AGES 1-2: Simple straight slide ===
  {
    id: 'draw-1-2-a',
    ageTier: '1-2',
    theme: 'jungle',
    fruitType: 'pisang',
    title: { id: 'Gambar Perosotan Pisang!', en: 'Draw a Banana Slide!' },
    hint: {
      id: 'Gambar garis miring dari bawah pisang menuju Orangutan di kanan!',
      en: 'Draw a slanted bamboo slide from under the banana toward Orangutan on the right!',
    },
    solution: {
      id: 'Solusi: Ikuti garis titik-titik putih dari kiri atas miring turun ke kanan bawah, lalu pisang langsung meluncur!',
      en: 'Solution: Trace the dotted white line sloping down from left to right so the banana rolls right over!',
    },
    fruitStart: { x: 0.25, y: 0.24 },
    goalPos: { x: 0.76, y: 0.82 },
    platforms: [],
    guideStroke: [
      { x: 0.16, y: 0.44 },
      { x: 0.46, y: 0.6 },
      { x: 0.68, y: 0.72 },
    ],
    maxInk: 1.4,
  },

  // === AGES 3-4: Bridge the river gap cleanly into Orangutan ===
  {
    id: 'draw-3-4-a',
    ageTier: '3-4',
    theme: 'beach',
    fruitType: 'mangga',
    title: { id: 'Sambung Jembatan Bambu!', en: 'Build the Bamboo Bridge!' },
    hint: {
      id: 'Jembatannya putus di tengah! Gambar batang bambu menyambung dua papan kayu supaya mangga meluncur ke Orangutan!',
      en: 'The bridge has a gap! Draw a bamboo line connecting both wooden planks to Orangutan!',
    },
    solution: {
      id: 'Solusi: Gambar garis miring menyambung dari ujung papan kiri ke papan kanan mengikuti garis titik-titik!',
      en: 'Solution: Draw a gently sloping bridge connecting the left wooden plank to the right plank!',
    },
    fruitStart: { x: 0.18, y: 0.24 },
    goalPos: { x: 0.82, y: 0.82 },
    platforms: [
      { x1: 0.08, y1: 0.42, x2: 0.34, y2: 0.49 },
      { x1: 0.6, y1: 0.56, x2: 0.72, y2: 0.6 },
      // Catcher board right behind Orangutan so mango drops straight into mouth on every screen width!
      { x1: 0.87, y1: 0.56, x2: 0.87, y2: 0.82 },
    ],
    guideStroke: [
      { x: 0.31, y: 0.48 },
      { x: 0.47, y: 0.53 },
      { x: 0.63, y: 0.57 },
    ],
    maxInk: 1.25,
  },

  // === AGES 5-6: Bridge over spiky durian ===
  {
    id: 'draw-5-6-a',
    ageTier: '5-6',
    theme: 'sunset',
    fruitType: 'klepon',
    title: { id: 'Jembatan di Atas Durian!', en: 'Bridge Over the Durian!' },
    hint: {
      id: 'Awas durian berduri di tengah! Gambar jembatan bambu di ATAS durian biar klepon lewat dengan aman!',
      en: 'Watch the spiky durian below! Draw a bamboo bridge ABOVE the durian so klepon rolls safely across!',
    },
    solution: {
      id: 'Solusi: Gambar garis miring dari kiri-atas melewati ATAS durian menuju Orangutan di kanan!',
      en: 'Solution: Draw a bamboo slide passing smoothly ABOVE the durian straight to Orangutan on the right!',
    },
    fruitStart: { x: 0.22, y: 0.2 },
    goalPos: { x: 0.78, y: 0.83 },
    platforms: [
      { x1: 0.84, y1: 0.56, x2: 0.84, y2: 0.84 },
    ],
    spikes: [{ x: 0.48, y: 0.72, r: 0.052 }],
    guideStroke: [
      { x: 0.14, y: 0.38 },
      { x: 0.46, y: 0.52 },
      { x: 0.7, y: 0.63 },
    ],
    maxInk: 1.35,
  },

  // === AGES 7-8: Right-to-Left Temple Slide ===
  {
    id: 'draw-7-8-a',
    ageTier: '7-8',
    theme: 'temple',
    fruitType: 'mangga',
    title: { id: 'Perosotan Bambu Candi!', en: 'Temple Bamboo Slide!' },
    hint: {
      id: 'Buah jatuh di kanan, tapi Orangutan di KIRI bawah! Gambar perosotan miring ke kiri melewati atas durian!',
      en: 'Fruit drops on the right, Orangutan waits on the LEFT! Draw a slide sloping down-left over the durian!',
    },
    solution: {
      id: 'Solusi: Gambar bambu miring dari bawah mangga (kanan-atas) turun ke kiri-bawah melewati atas durian!',
      en: 'Solution: Draw a bamboo ramp sloping from top-right down to bottom-left above the spiky durian!',
    },
    fruitStart: { x: 0.78, y: 0.2 },
    goalPos: { x: 0.24, y: 0.83 },
    platforms: [
      { x1: 0.12, y1: 0.58, x2: 0.12, y2: 0.84 },
    ],
    spikes: [
      { x: 0.54, y: 0.68, r: 0.05 },
      { x: 0.76, y: 0.8, r: 0.048 },
    ],
    guideStroke: [
      { x: 0.86, y: 0.36 },
      { x: 0.58, y: 0.48 },
      { x: 0.34, y: 0.61 },
    ],
    maxInk: 1.35,
  },

  // === AGES 9-10: Twin-Durian Narrow Canyon ===
  {
    id: 'draw-9-10-a',
    ageTier: '9-10',
    theme: 'jungle',
    fruitType: 'pisang',
    title: { id: 'Jalur Sempit Dua Durian!', en: 'Twin-Durian Canyon!' },
    hint: {
      id: 'Gambar jembatan bambu pas di celah antara durian atas dan durian bawah menuju Orangutan!',
      en: 'Thread a bamboo slide neatly through the gap between the upper and lower durians!',
    },
    solution: {
      id: 'Solusi: Ikuti garis titik-titik miring di celah tengah (di bawah durian atas dan di atas durian bawah)!',
      en: 'Solution: Trace the dotted bamboo curve cleanly between both durians straight toward Orangutan!',
    },
    fruitStart: { x: 0.22, y: 0.18 },
    goalPos: { x: 0.78, y: 0.83 },
    platforms: [
      { x1: 0.89, y1: 0.58, x2: 0.89, y2: 0.84 },
    ],
    spikes: [
      { x: 0.5, y: 0.3, r: 0.05 },
      { x: 0.5, y: 0.78, r: 0.05 },
    ],
    guideStroke: [
      { x: 0.14, y: 0.38 },
      { x: 0.46, y: 0.54 },
      { x: 0.68, y: 0.66 },
    ],
    maxInk: 1.25,
  },
];

export function getDrawBridgeLevelById(id: string): DrawBridgeLevelSpec | undefined {
  return DRAW_BRIDGE_LEVELS.find((l) => l.id === id);
}
