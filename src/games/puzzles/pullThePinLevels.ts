import type { AgeTier, BilingualText } from '../../types/game';
import type { CanvasNusantaraTheme } from './nusantaraCanvasArt';

export interface PinWallSpec {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface PullPinSpec {
  id: string;
  /** Segment endpoints in normalized canvas space (0..1) */
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Which endpoint holds the golden pull ring handle */
  handleEnd: 'start' | 'end';
  color: string;
  label: string;
}

export interface PinBallSpec {
  kind: 'fruit' | 'durian';
  x: number;
  y: number;
  fruitType?: 'pisang' | 'mangga' | 'klepon';
}

export interface PullThePinLevelSpec {
  id: string;
  ageTier: AgeTier;
  theme: CanvasNusantaraTheme;
  title: BilingualText;
  hint: BilingualText;
  solution: BilingualText;
  /** Verified pin pull order (tested by headless physics simulator!) */
  pullOrder: string[];
  walls: PinWallSpec[];
  pins: PullPinSpec[];
  balls: PinBallSpec[];
  goalPos: { x: number; y: number };
}

export const PULL_THE_PIN_LEVELS: readonly PullThePinLevelSpec[] = [
  // === AGES 1-2: 1 Big Golden Pin straight drop ===
  {
    id: 'pin-1-2-a',
    ageTier: '1-2',
    theme: 'jungle',
    title: { id: 'Tarik Pasak Pisang!', en: 'Pull the Banana Pin!' },
    hint: {
      id: 'Ketuk cincin emas pasak bambu supaya pisang jatuh langsung ke Orangutan!',
      en: 'Tap the golden bamboo pin ring to drop the banana straight to Orangutan!',
    },
    solution: {
      id: 'Solusi: Langsung ketuk cincin emas Pasak 1 di tengah untuk menariknya!',
      en: 'Solution: Tap the golden ring on Pin 1 in the center to pull it out!',
    },
    pullOrder: ['p1'],
    walls: [
      { x1: 0.34, y1: 0.16, x2: 0.34, y2: 0.5 },
      { x1: 0.66, y1: 0.16, x2: 0.66, y2: 0.5 },
    ],
    pins: [
      { id: 'p1', x1: 0.32, y1: 0.38, x2: 0.68, y2: 0.38, handleEnd: 'end', color: '#FFCA3A', label: '1' },
    ],
    balls: [{ kind: 'fruit', fruitType: 'pisang', x: 0.5, y: 0.27 }],
    goalPos: { x: 0.5, y: 0.84 },
  },

  // === AGES 3-4: 2 Sequential Pins down a clean wide bamboo chute ===
  {
    id: 'pin-3-4-a',
    ageTier: '3-4',
    theme: 'sunset',
    title: { id: 'Dua Pasak Mangga!', en: 'Two Mango Pins!' },
    hint: {
      id: 'Tarik Pasak 1 di atas dulu biar mangga meluncur ke kanan, lalu tarik Pasak 2!',
      en: 'Pull Pin 1 at the top so the mango rolls right, then pull Pin 2!',
    },
    solution: {
      id: 'Solusi: 1) Ketuk Pasak 1 (atas) dulu → mangga turun ke lorong. 2) Ketuk Pasak 2 (bawah) → mangga masuk ke Orangutan!',
      en: 'Solution: 1) Pull Pin 1 (top) first. 2) Pull Pin 2 (bottom) so the mango drops right to Orangutan!',
    },
    pullOrder: ['p1', 'p2'],
    walls: [
      // Upper left holding shaft
      { x1: 0.18, y1: 0.12, x2: 0.18, y2: 0.42 },
      { x1: 0.44, y1: 0.12, x2: 0.44, y2: 0.32 },
      // Wide slanted bamboo chute guiding cleanly to center-right shaft
      { x1: 0.18, y1: 0.42, x2: 0.52, y2: 0.55 },
      // Right stopper wall that catches the rolling mango neatly above goal!
      { x1: 0.74, y1: 0.42, x2: 0.74, y2: 0.7 },
      // Inner left guide of lower chute (wide gap: 0.52..0.74 = 22% width!)
      { x1: 0.52, y1: 0.55, x2: 0.52, y2: 0.68 },
    ],
    pins: [
      { id: 'p1', x1: 0.16, y1: 0.3, x2: 0.46, y2: 0.3, handleEnd: 'start', color: '#FFCA3A', label: '1' },
      { id: 'p2', x1: 0.5, y1: 0.62, x2: 0.76, y2: 0.62, handleEnd: 'end', color: '#FF6E42', label: '2' },
    ],
    balls: [{ kind: 'fruit', fruitType: 'mangga', x: 0.31, y: 0.21 }],
    goalPos: { x: 0.63, y: 0.85 },
  },

  // === AGES 5-6: Drop Spiky Durian Aside FIRST (A), then straight drop Klepon (B)! ===
  {
    id: 'pin-5-6-a',
    ageTier: '5-6',
    theme: 'beach',
    title: { id: 'Buang Durian Dulu!', en: 'Drop the Durian First!' },
    hint: {
      id: 'Ada durian berduri di kiri! Tarik Pasak A dulu biar durian jatuh ke pinggir, baru tarik Pasak B untuk klepon!',
      en: 'A spiky durian sits on the left! Pull Pin A first to drop it away, then pull Pin B for the klepon!',
    },
    solution: {
      id: 'Solusi: 1) Ketuk Pasak A (merah kiri) biar durian meluncur jatuh keluar ke kiri. 2) Baru ketuk Pasak B (kuning kanan) agar klepon jatuh lurus ke Orangutan!',
      en: 'Solution: 1) Pull Pin A (red left) first to dump the durian off-side. 2) Pull Pin B (gold right) to feed Orangutan!',
    },
    pullOrder: ['p-trap', 'p-fruit'],
    walls: [
      // Left chamber: slanted bamboo ramp dumps durian cleanly off the LEFT side
      { x1: 0.45, y1: 0.36, x2: 0.06, y2: 0.56 },
      { x1: 0.48, y1: 0.14, x2: 0.48, y2: 0.54 },
      // Right vertical shaft: drops klepon STRAIGHT down onto Orangutan with zero deflection!
      { x1: 0.78, y1: 0.14, x2: 0.78, y2: 0.54 },
    ],
    pins: [
      { id: 'p-trap', x1: 0.14, y1: 0.35, x2: 0.49, y2: 0.35, handleEnd: 'start', color: '#FF6E42', label: 'A' },
      { id: 'p-fruit', x1: 0.47, y1: 0.42, x2: 0.8, y2: 0.42, handleEnd: 'end', color: '#FFCA3A', label: 'B' },
    ],
    balls: [
      { kind: 'durian', x: 0.32, y: 0.24 },
      { kind: 'fruit', fruitType: 'klepon', x: 0.63, y: 0.28 },
    ],
    goalPos: { x: 0.63, y: 0.84 },
  },

  // === AGES 7-8: 3-Pin Temple Chute Logic ===
  {
    id: 'pin-7-8-a',
    ageTier: '7-8',
    theme: 'temple',
    title: { id: 'Tiga Pasak Candi!', en: 'Three Temple Pins!' },
    hint: {
      id: 'Singkirkan durian di kiri-bawah lewat Pasak A dulu! Baru buka Pasak B dan Pasak C untuk mangga!',
      en: 'Dump the lower-left durian with Pin A first! Then open Pin B and Pin C for the mango!',
    },
    solution: {
      id: 'Solusi: 1) Tarik Pasak A (merah kiri) → durian jatuh keluar. 2) Tarik Pasak B (kuning atas) → mangga turun. 3) Tarik Pasak C (hijau bawah) → langsung ke Orangutan!',
      en: 'Solution: 1) Pull Pin A (red left) to dump durian. 2) Pull Pin B (gold top) to drop mango. 3) Pull Pin C (green bottom) → Orangutan!',
    },
    pullOrder: ['pA', 'pB', 'pC'],
    walls: [
      // Left durian slide dumping cleanly off left side
      { x1: 0.4, y1: 0.54, x2: 0.05, y2: 0.7 },
      // Vertical shaft for mango (2-stage: pin B above, pin C below)
      { x1: 0.46, y1: 0.12, x2: 0.46, y2: 0.66 },
      { x1: 0.76, y1: 0.12, x2: 0.76, y2: 0.66 },
    ],
    pins: [
      { id: 'pA', x1: 0.1, y1: 0.52, x2: 0.42, y2: 0.52, handleEnd: 'start', color: '#FF6E42', label: 'A' },
      { id: 'pB', x1: 0.44, y1: 0.3, x2: 0.78, y2: 0.3, handleEnd: 'end', color: '#FFCA3A', label: 'B' },
      { id: 'pC', x1: 0.44, y1: 0.58, x2: 0.78, y2: 0.58, handleEnd: 'end', color: '#2CB67D', label: 'C' },
    ],
    balls: [
      { kind: 'durian', x: 0.28, y: 0.42 },
      { kind: 'fruit', fruitType: 'mangga', x: 0.61, y: 0.2 },
    ],
    goalPos: { x: 0.61, y: 0.85 },
  },

  // === AGES 9-10: 4-Pin Master Chamber ===
  {
    id: 'pin-9-10-a',
    ageTier: '9-10',
    theme: 'sunset',
    title: { id: 'Master 4 Pasak Nusantara!', en: '4-Pin Nusantara Master!' },
    hint: {
      id: 'Buang kedua durian di sisi kiri dan kanan (Pasak A & B) dulu, baru buka Pasak C lalu Pasak D!',
      en: 'Dump both side durians (Pins A & B) first, then open Pin C and Pin D!',
    },
    solution: {
      id: 'Solusi: 1) Tarik Pasak A (kiri) → durian kiri keluar. 2) Tarik Pasak B (kanan) → durian kanan keluar. 3) Tarik Pasak C (atas). 4) Tarik Pasak D (bawah) → Menang!',
      en: 'Solution: 1) Pull Pin A (left). 2) Pull Pin B (right). 3) Pull Pin C (top). 4) Pull Pin D (bottom) → Win!',
    },
    pullOrder: ['pA', 'pB', 'pC', 'pD'],
    walls: [
      // Left durian slide outward left
      { x1: 0.34, y1: 0.48, x2: 0.04, y2: 0.64 },
      // Right durian slide outward right
      { x1: 0.66, y1: 0.48, x2: 0.96, y2: 0.64 },
      // Center vertical chute walls (wide 0.36..0.64 = 28% width)
      { x1: 0.36, y1: 0.12, x2: 0.36, y2: 0.64 },
      { x1: 0.64, y1: 0.12, x2: 0.64, y2: 0.64 },
    ],
    pins: [
      { id: 'pA', x1: 0.08, y1: 0.46, x2: 0.35, y2: 0.46, handleEnd: 'start', color: '#FF6E42', label: 'A' },
      { id: 'pB', x1: 0.65, y1: 0.46, x2: 0.92, y2: 0.46, handleEnd: 'end', color: '#FF6E42', label: 'B' },
      { id: 'pC', x1: 0.34, y1: 0.29, x2: 0.66, y2: 0.29, handleEnd: 'end', color: '#FFCA3A', label: 'C' },
      { id: 'pD', x1: 0.34, y1: 0.56, x2: 0.66, y2: 0.56, handleEnd: 'start', color: '#2CB67D', label: 'D' },
    ],
    balls: [
      { kind: 'durian', x: 0.22, y: 0.36 },
      { kind: 'durian', x: 0.78, y: 0.36 },
      { kind: 'fruit', fruitType: 'pisang', x: 0.5, y: 0.19 },
    ],
    goalPos: { x: 0.5, y: 0.85 },
  },
];

export function getPullThePinLevelById(id: string): PullThePinLevelSpec | undefined {
  return PULL_THE_PIN_LEVELS.find((l) => l.id === id);
}
