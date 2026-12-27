import type { AgeTier, BilingualText } from '../../types/game';
import type { NusantaraSceneId } from '../../components/NusantaraBackdrop';

export type WorksheetKind = 'count' | 'food-match' | 'shadow-match' | 'maze';

export interface WorksheetPairItem {
  id: string;
  leftEmoji: string;
  leftLabel: BilingualText;
  rightEmoji: string;
  rightLabel: BilingualText;
}

export interface WorksheetLevelSpec {
  id: string;
  ageTier: AgeTier;
  kind: WorksheetKind;
  scene: NusantaraSceneId;
  title: BilingualText;
  prompt: BilingualText;
  hint: BilingualText;
  // For 'count'
  countEmoji?: string;
  countItemName?: BilingualText;
  countTarget?: number;
  countOptions?: number[];
  // For 'food-match' & 'shadow-match'
  pairs?: WorksheetPairItem[];
  // For 'maze' ('#' wall, ' ' path, 'S' start, 'G' goal)
  mazeGrid?: string[];
  mazeHero?: string;
  mazeGoal?: string;
}

export const WORKSHEET_LEVELS: readonly WorksheetLevelSpec[] = [
  // === COUNT WORKSHEETS ===
  {
    id: 'ws-count-3-4',
    ageTier: '3-4',
    kind: 'count',
    scene: 'danau-toba',
    title: { id: 'Lembar Kerja: Hitung Pisang!', en: 'Worksheet: Count Bananas!' },
    prompt: { id: 'Ketuk tiap pisang sambil berhitung, lalu pilih angkanya!', en: 'Tap each banana to count, then pick the number!' },
    hint: { id: 'Ketuk satu per satu pisangnya — angka akan muncul otomatis!', en: 'Tap each banana one by one to see the count!' },
    countEmoji: '🍌',
    countItemName: { id: 'Pisang', en: 'Bananas' },
    countTarget: 5,
    countOptions: [3, 4, 5, 6],
  },
  {
    id: 'ws-count-5-6',
    ageTier: '5-6',
    kind: 'count',
    scene: 'bali-pura',
    title: { id: 'Lembar Kerja: Hitung Buah Tropis!', en: 'Worksheet: Count Tropical Fruits!' },
    prompt: { id: 'Ada berapa mangga manis di piring?', en: 'How many sweet mangoes are on the plate?' },
    hint: { id: 'Sentuh tiap mangga untuk menandai yang sudah dihitung.', en: 'Tap each mango to mark the ones you counted.' },
    countEmoji: '🥭',
    countItemName: { id: 'Mangga', en: 'Mangoes' },
    countTarget: 7,
    countOptions: [5, 6, 7, 8],
  },
  {
    id: 'ws-count-7-8',
    ageTier: '7-8',
    kind: 'count',
    scene: 'sulawesi-pinisi',
    title: { id: 'Lembar Kerja: Hitung Perahu!', en: 'Worksheet: Count Boats!' },
    prompt: { id: 'Hitung semua perahu layar di teluk Nusantara!', en: 'Count all the sailboats in the Nusantara bay!' },
    hint: { id: 'Hitung per baris biar tidak ada yang terlewat!', en: 'Count row by row so you do not miss any!' },
    countEmoji: '⛵',
    countItemName: { id: 'Perahu', en: 'Boats' },
    countTarget: 9,
    countOptions: [7, 8, 9, 10],
  },

  // === FOOD MATCH WORKSHEETS ===
  {
    id: 'ws-food-3-4',
    ageTier: '3-4',
    kind: 'food-match',
    scene: 'rumah-gadang',
    title: { id: 'Mencari Makanan Hewan!', en: 'Find Animal Foods!' },
    prompt: { id: 'Hubungkan tiap hewan dengan makanan kesukaannya!', en: 'Match each animal to its favorite food!' },
    hint: { id: 'Ketuk hewan di kiri dulu, lalu ketuk makanannya di kanan.', en: 'Tap an animal on the left, then its food on the right.' },
    pairs: [
      { id: 'monkey', leftEmoji: '🐒', leftLabel: { id: 'Monyet', en: 'Monkey' }, rightEmoji: '🍌', rightLabel: { id: 'Pisang', en: 'Banana' } },
      { id: 'rabbit', leftEmoji: '🐰', leftLabel: { id: 'Kelinci', en: 'Rabbit' }, rightEmoji: '🥕', rightLabel: { id: 'Wortel', en: 'Carrot' } },
      { id: 'cat', leftEmoji: '🐱', leftLabel: { id: 'Kucing', en: 'Cat' }, rightEmoji: '🐟', rightLabel: { id: 'Ikan', en: 'Fish' } },
    ],
  },
  {
    id: 'ws-food-5-6',
    ageTier: '5-6',
    kind: 'food-match',
    scene: 'kalimantan-river',
    title: { id: 'Cocokkan Makanan Satwa!', en: 'Match Wildlife Meals!' },
    prompt: { id: 'Hewan mana yang suka makan apa? Ayo pasangkan!', en: 'Which animal loves which meal? Match them!' },
    hint: { id: 'Kancil suka mentimun, Sapi suka rumput, Lebah suka bunga!', en: 'Kancil loves cucumber, Cow loves grass, Bee loves flower!' },
    pairs: [
      { id: 'kancil', leftEmoji: '🦌', leftLabel: { id: 'Kancil', en: 'Kancil' }, rightEmoji: '🥒', rightLabel: { id: 'Timun', en: 'Cucumber' } },
      { id: 'cow', leftEmoji: '🐮', leftLabel: { id: 'Sapi', en: 'Cow' }, rightEmoji: '🌿', rightLabel: { id: 'Rumput', en: 'Grass' } },
      { id: 'bee', leftEmoji: '🐝', leftLabel: { id: 'Lebah', en: 'Bee' }, rightEmoji: '🌺', rightLabel: { id: 'Bunga', en: 'Flower' } },
      { id: 'bear', leftEmoji: '🐻', leftLabel: { id: 'Beruang', en: 'Bear' }, rightEmoji: '🍯', rightLabel: { id: 'Madu', en: 'Honey' } },
    ],
  },

  // === SHADOW MATCH WORKSHEETS ===
  {
    id: 'ws-shadow-3-4',
    ageTier: '3-4',
    kind: 'shadow-match',
    scene: 'papua-raja-ampat',
    title: { id: 'Cocokkan Bayangan Satwa!', en: 'Match Animal Shadows!' },
    prompt: { id: 'Pilih bayangan gelap yang cocok dengan hewannya!', en: 'Match each colorful animal to its dark shadow!' },
    hint: { id: 'Perhatikan bentuk telinga dan ekornya!', en: 'Look carefully at the ears and tail shape!' },
    pairs: [
      { id: 'bird', leftEmoji: '🦜', leftLabel: { id: 'Burung', en: 'Parrot' }, rightEmoji: '🦜', rightLabel: { id: 'Bayangan', en: 'Shadow' } },
      { id: 'turtle', leftEmoji: '🐢', leftLabel: { id: 'Penyu', en: 'Turtle' }, rightEmoji: '🐢', rightLabel: { id: 'Bayangan', en: 'Shadow' } },
      { id: 'butter', leftEmoji: '🦋', leftLabel: { id: 'Kupu-kupu', en: 'Butterfly' }, rightEmoji: '🦋', rightLabel: { id: 'Bayangan', en: 'Shadow' } },
    ],
  },
  {
    id: 'ws-shadow-7-8',
    ageTier: '7-8',
    kind: 'shadow-match',
    scene: 'komodo-kelimutu',
    title: { id: 'Tebak Bayangan Nusantara!', en: 'Nusantara Shadow Match!' },
    prompt: { id: 'Pasangkan 4 gambar dengan bayangan yang tepat!', en: 'Match all 4 icons to their matching silhouettes!' },
    hint: { id: 'Ketuk gambar di kiri lalu ketuk bayangan serupa di kanan.', en: 'Tap a picture on the left, then its matching shadow on the right.' },
    pairs: [
      { id: 'ship', leftEmoji: '⛵', leftLabel: { id: 'Pinisi', en: 'Pinisi' }, rightEmoji: '⛵', rightLabel: { id: 'Bayangan', en: 'Shadow' } },
      { id: 'rhino', leftEmoji: '🦏', leftLabel: { id: 'Badak', en: 'Rhino' }, rightEmoji: '🦏', rightLabel: { id: 'Bayangan', en: 'Shadow' } },
      { id: 'palm', leftEmoji: '🌴', leftLabel: { id: 'Kelapa', en: 'Palm' }, rightEmoji: '🌴', rightLabel: { id: 'Bayangan', en: 'Shadow' } },
      { id: 'croc', leftEmoji: '🐊', leftLabel: { id: 'Buaya', en: 'Croc' }, rightEmoji: '🐊', rightLabel: { id: 'Bayangan', en: 'Shadow' } },
    ],
  },

  // === MAZE WORKSHEETS (MENCARI JALAN) ===
  {
    id: 'ws-maze-5-6',
    ageTier: '5-6',
    kind: 'maze',
    scene: 'borobudur-bromo',
    title: { id: 'Cari Jalan ke Pisang!', en: 'Find the Path to Banana!' },
    prompt: { id: 'Bantu Orangutan berjalan melewati jalan setapak menuju pisang!', en: 'Guide Orangutan along the path to reach the banana!' },
    hint: { id: 'Ketuk petak di sebelah Orangutan atau pakai tombol arah!', en: 'Tap the tile next to Orangutan or use the arrow buttons!' },
    mazeHero: '🦧',
    mazeGoal: '🍌',
    mazeGrid: [
      'S   #',
      '### #',
      '    #',
      ' ####',
      '    G',
    ],
  },
  {
    id: 'ws-maze-9-10',
    ageTier: '9-10',
    kind: 'maze',
    scene: 'maluku-ora',
    title: { id: 'Labirin Kancil ke Timun!', en: 'Kancil Cucumber Maze!' },
    prompt: { id: 'Temukan jalur keluar labirin menuju kebun mentimun!', en: 'Find the right path through the maze to the cucumber!' },
    hint: { id: 'Jangan masuk jalan buntu — ikuti petak krem menuju mentimun!', en: 'Avoid dead ends — follow the cream path to the cucumber!' },
    mazeHero: '🦌',
    mazeGoal: '🥒',
    mazeGrid: [
      'S #   ',
      '  # # ',
      '### # ',
      '    # ',
      ' #### ',
      '     G',
    ],
  },
];

export function getWorksheetLevelById(id: string): WorksheetLevelSpec | undefined {
  return WORKSHEET_LEVELS.find((w) => w.id === id);
}
