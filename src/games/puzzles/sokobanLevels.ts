import type { AgeTier, BilingualText } from '../../types/game';
import type { NusantaraSceneId } from '../../components/NusantaraBackdrop';

/**
 * Grid symbols:
 * '#' = Stone Temple Wall
 * ' ' = Courtyard Floor
 * '.' = Glowing Lotus Pad Target
 * '@' = Explorer Start
 * '$' = Carved Spice Chest
 * '*' = Chest already on Lotus Pad
 */
export interface SokobanLevelSpec {
  id: string;
  ageTier: AgeTier;
  scene: NusantaraSceneId;
  title: BilingualText;
  hint: BilingualText;
  solution: BilingualText;
  grid: string[];
}

export const SOKOBAN_LEVELS: readonly SokobanLevelSpec[] = [
  // === AGES 3-4: 1 Chest L-Turn Push (BFS verified!) ===
  {
    id: 'soko-3-4-a',
    ageTier: '3-4',
    scene: 'borobudur-bromo',
    title: { id: 'Dorong Peti ke Teratai!', en: 'Push Chest to Lotus!' },
    hint: {
      id: 'Dorong peti 1 langkah ke kanan dulu, lalu putar ke atasnya dan dorong turun ke bunga teratai!',
      en: 'Push the chest 1 step right first, then walk above it and push it down onto the lotus!',
    },
    solution: {
      id: 'Solusi: 1) Tekan KANAN 1× untuk menggeser peti ke kolom teratai. 2) Putar lewat atas peti (ATAS → KANAN) lalu tekan BAWAH 1×!',
      en: 'Solution: 1) Push RIGHT 1×. 2) Walk UP → RIGHT above the chest, then push DOWN onto the lotus!',
    },
    grid: [
      '######',
      '#    #',
      '# @$ #',
      '#   .#',
      '#    #',
      '######',
    ],
  },

  // === AGES 5-6: 2 Chests Courtyard (BFS verified!) ===
  {
    id: 'soko-5-6-a',
    ageTier: '5-6',
    scene: 'rumah-gadang',
    title: { id: 'Dua Peti Rempah Candi!', en: 'Two Temple Spice Chests!' },
    hint: {
      id: 'Dorong peti bawah ke teratai kanan dulu, baru berjalan ke bawah peti atas untuk mendorongnya naik!',
      en: 'Push the lower chest right to the lotus first, then walk under the top chest to push it up!',
    },
    solution: {
      id: 'Solusi: 1) Dorong peti bawah 2× ke KANAN masuk teratai. 2) Kembali ke bawah peti atas lalu dorong 1× ke ATAS!',
      en: 'Solution: 1) Push bottom chest RIGHT twice into the lotus. 2) Walk below the upper chest and push it UP!',
    },
    grid: [
      '#######',
      '#  .  #',
      '#  $  #',
      '# @$ .#',
      '#     #',
      '#######',
    ],
  },

  // === AGES 7-8: 2 Chests Around Temple Pillar (BFS verified!) ===
  {
    id: 'soko-7-8-a',
    ageTier: '7-8',
    scene: 'bali-pura',
    title: { id: 'Pilar Batu Pura!', en: 'Temple Stone Pillar!' },
    hint: {
      id: 'Dorong peti kanan ke atas melewati pilar batu lalu geser ke kiri menuju teratai atas!',
      en: 'Push the right chest up past the stone pillar, then loop around to push it left onto the top lotus!',
    },
    solution: {
      id: 'Solusi: 1) Dorong peti kanan 2× ke ATAS lalu putar ke sisi kanannya dan dorong ke KIRI masuk teratai atas. 2) Putar ke kiri peti kiri lalu dorong 1× ke KANAN!',
      en: 'Solution: 1) Push right chest UP twice, loop right, push LEFT to top lotus. 2) Loop left of the left chest and push RIGHT!',
    },
    grid: [
      '#######',
      '#  .  #',
      '#  #  #',
      '# $.$ #',
      '#  @  #',
      '#     #',
      '#######',
    ],
  },

  // === AGES 9-10: 3-Chest Master Courtyard (BFS verified!) ===
  {
    id: 'soko-9-10-a',
    ageTier: '9-10',
    scene: 'monas-sunda',
    title: { id: 'Master 3 Peti Candi!', en: '3-Chest Temple Master!' },
    hint: {
      id: 'Atur urutan dorong: selesaikan peti atas dulu, baru dorong peti kiri dan peti kanan ke teratainya!',
      en: 'Plan the order: place the upper chest on the top lotus first, then guide the side chests to theirs!',
    },
    solution: {
      id: 'Solusi: 1) Dorong peti tengah-atas ke teratai atas. 2) Putar ke atas peti kanan lalu dorong turun ke teratai bawah-kanan. 3) Putar ke kanan peti kiri lalu dorong ke teratai kiri!',
      en: 'Solution: 1) Push top-center chest UP to top lotus. 2) Push right chest DOWN to bottom-right lotus. 3) Push left chest LEFT to left lotus!',
    },
    grid: [
      '########',
      '#  .   #',
      '# #$   #',
      '# @$ $ #',
      '# .   .#',
      '#      #',
      '########',
    ],
  },
];

export function getSokobanLevelById(id: string): SokobanLevelSpec | undefined {
  return SOKOBAN_LEVELS.find((l) => l.id === id);
}
