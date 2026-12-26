import type { AgeTier, BilingualText } from '../../types/game';

export type IqPuzzleKind =
  | 'wake-sun'
  | 'hidden-chick'
  | 'kancil-crocs'
  | 'bamboo-pipes'
  | 'fruit-logic-scale'
  | 'temple-mirrors'
  | 'river-crossing';

export interface IqPuzzleSpec {
  id: string;
  ageTier: AgeTier;
  kind: IqPuzzleKind;
  title: BilingualText;
  question: BilingualText;
  hint: BilingualText;
  solution: BilingualText;
  badgeColor: string;
}

export const IQ_PUZZLE_LEVELS: readonly IqPuzzleSpec[] = [
  {
    id: 'iq-1-2-sun',
    ageTier: '1-2',
    kind: 'wake-sun',
    title: { id: 'Bangunkan Matahari!', en: 'Wake Up the Sun!' },
    question: {
      id: 'Langit masih mendung! Gimana cara membangunkan Matahari?',
      en: 'The sky is cloudy! How do we wake up the Sun?',
    },
    hint: {
      id: 'Ketuk dan singkirkan semua awan abu-abu yang menutupi matahari!',
      en: 'Tap away all the grey clouds hiding the sun!',
    },
    solution: {
      id: 'Solusi: Ketuk ke-3 awan abu-abu satu per satu sampai semuanya hilang dan matahari tersenyum!',
      en: 'Solution: Tap all 3 grey clouds one by one until the smiling sun shines bright!',
    },
    badgeColor: '#FFCA3A',
  },
  {
    id: 'iq-3-4-chick',
    ageTier: '3-4',
    kind: 'hidden-chick',
    title: { id: 'Di Mana Anak Ayam?', en: 'Where Is the Baby Chick?' },
    question: {
      id: 'Anak ayam sedang sembunyi! Coba temukan di mana dia?',
      en: 'The little chick is hiding! Can you find where it is?',
    },
    hint: {
      id: 'Jangan cuma cek keranjang — coba lihat benda yang ikut bergoyang di atas!',
      en: 'Look beyond the baskets — check what else is wiggling up top!',
    },
    solution: {
      id: 'Solusi: Semua keranjang itu kosong! Ketuk TOPI PETANI kuning yang bergoyang di bagian atas!',
      en: 'Solution: All 3 baskets are empty! Tap the wiggling yellow FARMER HAT at the top!',
    },
    badgeColor: '#FF885E',
  },
  {
    id: 'iq-5-6-kancil',
    ageTier: '5-6',
    kind: 'kancil-crocs',
    title: { id: 'Kancil & Jembatan Buaya', en: 'Kancil & Crocodile Bridge' },
    question: {
      id: 'Kancil mau ke kebun mentimun! Bagaimana cara menyeberangi sungai buaya?',
      en: 'Kancil wants to cross the crocodile river! How can Kancil get across?',
    },
    hint: {
      id: 'Ketuk ketiga buaya supaya berbaris lurus jadi jembatan, lalu ketuk Kancil!',
      en: 'Tap all 3 crocodiles so they line up as a bridge, then tap Kancil!',
    },
    solution: {
      id: 'Solusi: 1) Ketuk Buaya 1, 2, dan 3 sampai ketiganya berbaris lurus di tengah. 2) Tekan tombol "Lompat Menyeberang!" di bawah!',
      en: 'Solution: 1) Tap all 3 crocodiles so they align in the center. 2) Press the "Hop Across!" button at the bottom!',
    },
    badgeColor: '#2CB67D',
  },
  {
    id: 'iq-7-8-pipes',
    ageTier: '7-8',
    kind: 'bamboo-pipes',
    title: { id: 'Kincir Air Sawah!', en: 'Rice Terrace Waterwheel!' },
    question: {
      id: 'Putar pipa bambu supaya air mengalir dari gunung ke kincir desa!',
      en: 'Rotate the bamboo pipes so water flows from the spring to the waterwheel!',
    },
    hint: {
      id: 'Ketuk tiap potongan bambu untuk memutar 90° sampai jalur air tersambung penuh!',
      en: 'Tap each bamboo pipe to rotate 90° until the blue stream reaches the wheel!',
    },
    solution: {
      id: 'Solusi: Buat jalur lurus-belok: Baris atas (kiri horizontal ━, tengah belok turun ┓), Baris tengah (tengah vertikal ┃), Baris bawah (tengah belok kanan ┗, kanan horizontal ━)!',
      en: 'Solution: Connect Top-Left ━ → Top-Mid ┓ → Center ┃ → Bottom-Mid ┗ → Bottom-Right ━!',
    },
    badgeColor: '#29B6F6',
  },
  {
    id: 'iq-7-8-scale',
    ageTier: '7-8',
    kind: 'fruit-logic-scale',
    title: { id: 'Logika Timbangan Buah!', en: 'Fruit Logic Balance!' },
    question: {
      id: 'Jika 1 Semangka = 3 Mangga & 1 Nanas = 2 Mangga, seimbangkan timbangan!',
      en: 'If 1 Watermelon = 3 Mangoes & 1 Pineapple = 2 Mangoes, balance the scale!',
    },
    hint: {
      id: 'Sisi kiri bernilai 1 Semangka (3) + 1 Nanas (2) = 5 Mangga! Taruh buah senilai 5 di kanan.',
      en: 'Left side equals 1 Watermelon (3) + 1 Pineapple (2) = 5 Mangoes! Add weight 5 on the right.',
    },
    solution: {
      id: 'Solusi: Total berat kiri = 5. Ketuk tombol "+1 Semangka" (3) + "+1 Nanas" (2), atau 5× "+1 Mangga" (kalau kelebihan, ketuk piring kanan untuk mengurangi)!',
      en: 'Solution: Left side = 5. Tap "+1 Melon" (3) + "+1 Pineapple" (2), or 5× "+1 Mango" (tap the right pan to remove extras)!',
    },
    badgeColor: '#FF6E42',
  },
  {
    id: 'iq-9-10-mirrors',
    ageTier: '9-10',
    kind: 'temple-mirrors',
    title: { id: 'Cermin Cahaya Candi!', en: 'Temple Light Mirrors!' },
    question: {
      id: 'Putar 3 cermin batu untuk memantulkan sinar matahari ke Permata Lotus!',
      en: 'Rotate the 3 stone mirrors to bounce sunlight into the Lotus Gem!',
    },
    hint: {
      id: 'Ketuk tiap cermin ( / atau \\ ) untuk membelokkan sinar emas melewati pilar batu!',
      en: 'Tap each mirror ( / or \\ ) to guide the golden sunbeam around the pillars!',
    },
    solution: {
      id: 'Solusi: Atur 3 cermin menjadi: Kanan-Atas miring ( \\ ), Kanan-Bawah miring ( / ), dan Kiri-Bawah miring ( \\ ) — sinar langsung mengenai Permata!',
      en: 'Solution: Set the 3 mirrors to: Top-Right ( \\ ), Bottom-Right ( / ), and Bottom-Left ( \\ ) to hit the Gem!',
    },
    badgeColor: '#9C7CF4',
  },
  {
    id: 'iq-9-10-river',
    ageTier: '9-10',
    kind: 'river-crossing',
    title: { id: 'IQ: Harimau, Kancil & Pisang!', en: 'IQ: Tiger, Kancil & Banana!' },
    question: {
      id: 'Perahu cuma muat Petani + 1 penumpang. Jangan tinggalkan Harimau & Kancil, atau Kancil & Pisang berdua!',
      en: 'Boat holds Farmer + 1 item. Never leave Tiger with Kancil, or Kancil with Banana alone!',
    },
    hint: {
      id: 'Langkah pertama: seberangkan KANCIL dulu! Nanti kamu juga boleh membawa Kancil kembali sementara.',
      en: 'First move: take KANCIL across first! Remember you can bring Kancil back temporarily.',
    },
    solution: {
      id: 'Solusi 7 langkah: 1) Bawa Kancil ➔ 2) Kembali kosong ⬅ 3) Bawa Harimau ➔ 4) Bawa Kancil balik ⬅ 5) Bawa Pisang ➔ 6) Kembali kosong ⬅ 7) Bawa Kancil ➔ Menang!',
      en: '7-Step Solution: 1) Kancil ➔ 2) Return empty ⬅ 3) Tiger ➔ 4) Bring Kancil back ⬅ 5) Banana ➔ 6) Return empty ⬅ 7) Kancil ➔ Win!',
    },
    badgeColor: '#E63946',
  },
];

export function getIqPuzzleById(id: string): IqPuzzleSpec | undefined {
  return IQ_PUZZLE_LEVELS.find((p) => p.id === id);
}
