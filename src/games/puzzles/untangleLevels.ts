import type { AgeTier, BilingualText } from '../../types/game';
import type { NusantaraSceneId } from '../../components/NusantaraBackdrop';

export interface UntangleNodeSpec {
  id: number;
  x: number; // 0..100 SVG viewBox coordinates
  y: number;
  solvedX: number;
  solvedY: number;
  emoji: string;
  color: string;
}

export interface UntangleLevelSpec {
  id: string;
  ageTier: AgeTier;
  scene: NusantaraSceneId;
  title: BilingualText;
  hint: BilingualText;
  solution: BilingualText;
  nodes: UntangleNodeSpec[];
  edges: [number, number][];
}

export const UNTANGLE_LEVELS: readonly UntangleLevelSpec[] = [
  // === AGES 3-4: 4-Node Kite Diamond ===
  {
    id: 'untangle-3-4-a',
    ageTier: '3-4',
    scene: 'bali-pura',
    title: { id: 'Urai Tali Layangan Bali!', en: 'Untangle Bali Kites!' },
    hint: {
      id: 'Geser salah satu patok layangan sampai tali merah yang bersilangan berubah jadi hijau semua!',
      en: 'Drag any kite peg until every crossed red string turns sparkling green!',
    },
    solution: {
      id: 'Solusi: Geser patok merah-kanan ke sisi bawah (atau tukar posisi dua patok di kanan) sampai tidak ada tali yang saling silang!',
      en: 'Solution: Drag the top-right peg down across the bottom-right peg so no strings cross!',
    },
    nodes: [
      { id: 0, x: 22, y: 24, solvedX: 22, solvedY: 24, emoji: '🪁', color: '#FF6E42' },
      { id: 1, x: 78, y: 76, solvedX: 78, solvedY: 24, emoji: '🪁', color: '#FFCA3A' },
      { id: 2, x: 78, y: 24, solvedX: 78, solvedY: 76, emoji: '🪁', color: '#2CB67D' },
      { id: 3, x: 22, y: 76, solvedX: 22, solvedY: 76, emoji: '🪁', color: '#29B6F6' },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
    ],
  },

  // === AGES 5-6: 5-Node Star Untangle ===
  {
    id: 'untangle-5-6-a',
    ageTier: '5-6',
    scene: 'sulawesi-pinisi',
    title: { id: 'Tali Layar Pinisi Kusut!', en: 'Tangled Pinisi Sails!' },
    hint: {
      id: 'Tarik patok-patok membentuk lingkaran rapi supaya tidak ada tali yang saling memotong!',
      en: 'Arrange the pegs around a neat ring so zero ropes cross over each other!',
    },
    solution: {
      id: 'Solusi: Tarik patok yang masih bertali merah ke titik lingkaran berkedip emas di papan!',
      en: 'Solution: Drag each red-roped peg toward the glowing golden guide spots!',
    },
    nodes: [
      { id: 0, x: 50, y: 16, solvedX: 50, solvedY: 16, emoji: '⛵', color: '#FF6E42' },
      { id: 1, x: 20, y: 76, solvedX: 82, solvedY: 40, emoji: '🐚', color: '#FFCA3A' },
      { id: 2, x: 82, y: 40, solvedX: 70, solvedY: 80, emoji: '⭐', color: '#2CB67D' },
      { id: 3, x: 18, y: 40, solvedX: 30, solvedY: 80, emoji: '🌺', color: '#29B6F6' },
      { id: 4, x: 78, y: 76, solvedX: 18, solvedY: 40, emoji: '🪁', color: '#9C7CF4' },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 0],
      [0, 2],
    ],
  },

  // === AGES 7-8: 6-Node Batik Honeycomb ===
  {
    id: 'untangle-7-8-a',
    ageTier: '7-8',
    scene: 'komodo-kelimutu',
    title: { id: 'Tenun Tali 6 Patok!', en: '6-Peg Weave Untangle!' },
    hint: {
      id: 'Coba tarik satu patok ke tengah dan susun 5 lainnya mengelilinginya — lihat tali berubah hijau!',
      en: 'Try placing pegs neatly without diagonals crossing — watch red lines turn green!',
    },
    solution: {
      id: 'Solusi: Geser tiap patok mengikuti titik bayangan emas yang berkedip di layar!',
      en: 'Solution: Drag each peg onto the glowing golden target dots shown on the board!',
    },
    nodes: [
      { id: 0, x: 22, y: 22, solvedX: 50, solvedY: 14, emoji: '🪁', color: '#FF6E42' },
      { id: 1, x: 78, y: 78, solvedX: 84, solvedY: 36, emoji: '🌺', color: '#FFCA3A' },
      { id: 2, x: 22, y: 78, solvedX: 84, solvedY: 68, emoji: '⭐', color: '#2CB67D' },
      { id: 3, x: 78, y: 22, solvedX: 50, solvedY: 86, emoji: '🐚', color: '#29B6F6' },
      { id: 4, x: 50, y: 22, solvedX: 16, solvedY: 68, emoji: '🦋', color: '#9C7CF4' },
      { id: 5, x: 50, y: 78, solvedX: 16, solvedY: 36, emoji: '🌸', color: '#EC4899' },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 0],
      [0, 2],
      [3, 5],
    ],
  },

  // === AGES 9-10: 7-Node Festival Master ===
  {
    id: 'untangle-9-10-a',
    ageTier: '9-10',
    scene: 'papua-raja-ampat',
    title: { id: 'Master 7 Tali Layangan!', en: '7-Kite String Master!' },
    hint: {
      id: 'Ada 1 patok pusat yang terhubung ke banyak tali! Taruh patok yang paling banyak talinya di tengah!',
      en: 'One hub peg connects to many ropes! Place the busiest hub peg in the center!',
    },
    solution: {
      id: 'Solusi: Taruh patok #0 (Bintang) di tengah lingkaran, lalu susun 6 patok lain melingkar sesuai titik emas!',
      en: 'Solution: Put the Star hub peg in the middle, and arrange the 6 outer pegs neatly around the ring!',
    },
    nodes: [
      { id: 0, x: 18, y: 22, solvedX: 50, solvedY: 50, emoji: '⭐', color: '#FFCA3A' },
      { id: 1, x: 82, y: 78, solvedX: 50, solvedY: 14, emoji: '🪁', color: '#FF6E42' },
      { id: 2, x: 22, y: 78, solvedX: 84, solvedY: 32, emoji: '🌺', color: '#2CB67D' },
      { id: 3, x: 82, y: 22, solvedX: 84, solvedY: 68, emoji: '🐚', color: '#29B6F6' },
      { id: 4, x: 50, y: 84, solvedX: 50, solvedY: 86, emoji: '🦋', color: '#9C7CF4' },
      { id: 5, x: 50, y: 16, solvedX: 16, solvedY: 68, emoji: '🌸', color: '#EC4899' },
      { id: 6, x: 14, y: 50, solvedX: 16, solvedY: 32, emoji: '🦜', color: '#17A2B8' },
    ],
    edges: [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [0, 5],
      [0, 6],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 1],
    ],
  },
];

export function getUntangleLevelById(id: string): UntangleLevelSpec | undefined {
  return UNTANGLE_LEVELS.find((l) => l.id === id);
}
