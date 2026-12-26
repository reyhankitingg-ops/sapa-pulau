import type { AgeTier, BilingualText } from '../../types/game';
import type { NusantaraSceneId } from '../../components/NusantaraBackdrop';

export type JuiceFlavor = 'mangga' | 'pandan' | 'naga' | 'telang' | 'kelapa';

export const JUICE_META: Record<
  JuiceFlavor,
  { color: string; light: string; label: BilingualText; emoji: string }
> = {
  mangga: { color: '#FFB703', light: '#FFE17D', label: { id: 'Mangga', en: 'Mango' }, emoji: '🥭' },
  pandan: { color: '#2EC473', light: '#8BF2B4', label: { id: 'Pandan', en: 'Pandan' }, emoji: '🍃' },
  naga: { color: '#EF476F', light: '#FF9BB3', label: { id: 'Buah Naga', en: 'Dragonfruit' }, emoji: '🍓' },
  telang: { color: '#2F80ED', light: '#8FC1FF', label: { id: 'Telang', en: 'Blue Pea' }, emoji: '🫐' },
  kelapa: { color: '#9C6ADE', light: '#D4B8FF', label: { id: 'Ubi Ungu', en: 'Taro' }, emoji: '🍠' },
};

export interface WaterSortLevelSpec {
  id: string;
  ageTier: AgeTier;
  scene: NusantaraSceneId;
  capacity: 3 | 4;
  title: BilingualText;
  hint: BilingualText;
  solution: BilingualText;
  /** Each tube is ordered bottom -> top */
  tubes: JuiceFlavor[][];
}

export const WATER_SORT_LEVELS: readonly WaterSortLevelSpec[] = [
  // === AGES 1-2 / 3-4: 2 vibrant flavors, super intuitive ===
  {
    id: 'juice-3-4-a',
    ageTier: '3-4',
    scene: 'rumah-gadang',
    capacity: 3,
    title: { id: 'Kedai Jus Mangga & Pandan!', en: 'Mango & Pandan Juice!' },
    hint: {
      id: 'Ketuk gelas lalu ketuk gelas kosong untuk menuang jus sampai tiap gelas satu warna!',
      en: 'Tap a glass, then tap an empty glass to pour until each glass holds one pure color!',
    },
    solution: {
      id: 'Solusi: Tuang lapisan atas dari gelas 1 & 2 ke gelas 3 yang kosong, lalu satukan warna yang sama!',
      en: 'Solution: Pour top layers into the empty 3rd glass, then match each flavor into its own glass!',
    },
    tubes: [
      ['mangga', 'mangga', 'pandan'],
      ['pandan', 'pandan', 'mangga'],
      [],
    ],
  },

  // === AGES 5-6: 3 Tropical Flavors ===
  {
    id: 'juice-5-6-a',
    ageTier: '5-6',
    scene: 'bali-pura',
    capacity: 4,
    title: { id: 'Jus Tropis 3 Rasa!', en: '3-Flavor Tropical Juice!' },
    hint: {
      id: 'Gunakan 2 gelas kosong untuk memisahkan lapisan warna yang sama secara bertahap!',
      en: 'Use the 2 empty glasses to separate matching top colors step by step!',
    },
    solution: {
      id: 'Solusi: Ikuti gelas yang berkedip emas untuk langkah tuang terbaik!',
      en: 'Solution: Follow the glowing gold glass highlight for the next smart pour!',
    },
    tubes: [
      ['mangga', 'pandan', 'naga', 'mangga'],
      ['pandan', 'naga', 'mangga', 'pandan'],
      ['naga', 'mangga', 'pandan', 'naga'],
      [],
      [],
    ],
  },

  // === AGES 7-8: 4 Nusantara Juices ===
  {
    id: 'juice-7-8-a',
    ageTier: '7-8',
    scene: 'borobudur-bromo',
    capacity: 4,
    title: { id: 'Racik Jamu & Jus 4 Warna!', en: '4-Color Nusantara Juices!' },
    hint: {
      id: 'Usahakan menyelesaikan satu warna sampai penuh dulu agar punya ruang gelas kosong ekstra!',
      en: 'Try completing one full glass first to free up an extra empty glass!',
    },
    solution: {
      id: 'Solusi: Ikuti pasangan gelas berkedip emas di papan — dihitung otomatis untukmu!',
      en: 'Solution: Tap the glowing gold source glass then the glowing green target glass!',
    },
    tubes: [
      ['mangga', 'telang', 'naga', 'pandan'],
      ['pandan', 'mangga', 'telang', 'naga'],
      ['naga', 'pandan', 'mangga', 'telang'],
      ['telang', 'naga', 'pandan', 'mangga'],
      [],
      [],
    ],
  },

  // === AGES 9-10: 5-Color Master Mix ===
  {
    id: 'juice-9-10-a',
    ageTier: '9-10',
    scene: 'danau-toba',
    capacity: 4,
    title: { id: 'Master 5 Jus Nusantara!', en: '5-Juice Nusantara Master!' },
    hint: {
      id: 'Rencanakan 2 langkah ke depan supaya tidak kehabisan gelas kosong!',
      en: 'Plan 2 pours ahead so you always keep a spare empty glass!',
    },
    solution: {
      id: 'Solusi: Ikuti panduan gelas berkedip emas (asal) → hijau (tujuan) di layar!',
      en: 'Solution: Follow the glowing gold (from) → green (to) glass indicator on screen!',
    },
    tubes: [
      ['mangga', 'kelapa', 'naga', 'pandan'],
      ['telang', 'mangga', 'pandan', 'kelapa'],
      ['naga', 'telang', 'kelapa', 'mangga'],
      ['pandan', 'naga', 'mangga', 'telang'],
      ['kelapa', 'pandan', 'telang', 'naga'],
      [],
      [],
    ],
  },
];

export function getWaterSortLevelById(id: string): WaterSortLevelSpec | undefined {
  return WATER_SORT_LEVELS.find((l) => l.id === id);
}
