import { REGIONS } from '../data/regions';
import { LETTERS_AZ, VOCAB_ITEMS } from '../data/vocabulary';
import type { BilingualText, Language } from '../types/game';

export interface AudioClipSpec {
  key: string;
  lang: Language;
  text: string;
  style: string;
  voice: 'Sulafat' | 'Vindemiatrix';
}

export interface BgmTrackSpec {
  key: string;
  filename: string;
  model: 'lyria-4';
  prompt: string;
}

export const BGM_TRACKS: readonly BgmTrackSpec[] = [
  {
    key: 'bgm_nusantara_calm',
    filename: 'nusantara-calm.mp3',
    model: 'lyria-4',
    prompt:
      'Calm acoustic Nusantara children background music with gentle bamboo angklung, soft Sundanese suling flute, and warm kecapi harp plucking, slow 72 BPM, Montessori peaceful seamless loop, no percussion, no vocals',
  },
  {
    key: 'bgm_island_morning',
    filename: 'island-morning.mp3',
    model: 'lyria-4',
    prompt:
      'Serene Indonesian island morning acoustic melody with soft sasando palm-leaf harp and gentle pentatonic gamelan chimes, warm wooden tone, 76 BPM, calm seamless loop, no vocals',
  },
  {
    key: 'bgm_bedtime_gamelan',
    filename: 'bedtime-gamelan.mp3',
    model: 'lyria-4',
    prompt:
      'Soothing Nusantara bedtime lullaby featuring soft pentatonic gamelan metallophone and gentle tropical ocean breeze, 60 BPM, calm sleepy atmosphere, no vocals',
  },
] as const;

const NUMBERS_0_TO_10: readonly { key: string; text: BilingualText }[] = [
  { key: 'number_0', text: { id: 'Nol!', en: 'Zero!' } },
  { key: 'number_1', text: { id: 'Satu!', en: 'One!' } },
  { key: 'number_2', text: { id: 'Dua!', en: 'Two!' } },
  { key: 'number_3', text: { id: 'Tiga!', en: 'Three!' } },
  { key: 'number_4', text: { id: 'Empat!', en: 'Four!' } },
  { key: 'number_5', text: { id: 'Lima!', en: 'Five!' } },
  { key: 'number_6', text: { id: 'Enam!', en: 'Six!' } },
  { key: 'number_7', text: { id: 'Tujuh!', en: 'Seven!' } },
  { key: 'number_8', text: { id: 'Delapan!', en: 'Eight!' } },
  { key: 'number_9', text: { id: 'Sembilan!', en: 'Nine!' } },
  { key: 'number_10', text: { id: 'Sepuluh!', en: 'Ten!' } },
];

const CORE_INSTRUCTIONS: readonly { key: string; text: BilingualText }[] = [
  {
    key: 'instr_tap_greet',
    text: {
      id: 'Ketuk teman pulau untuk menyapa dan mendengar suaranya!',
      en: 'Tap our island friends to say hello and hear their sounds!',
    },
  },
  {
    key: 'instr_peek_a_boo',
    text: {
      id: 'Cilukba! Ketuk tempat bersembunyi untuk menemukan teman kita.',
      en: 'Peek-a-boo! Tap the hiding spot to find our friend.',
    },
  },
  {
    key: 'instr_color_bubbles',
    text: {
      id: 'Pecahkan gelembung warna yang sama dengan lembut!',
      en: 'Gently pop the bubbles that match this color!',
    },
  },
  {
    key: 'instr_feed_animal',
    text: {
      id: 'Berikan buah yang pas untuk teman satwa kita, ya!',
      en: 'Feed our animal friend the right number of fruits!',
    },
  },
  {
    key: 'instr_wooden_shapes',
    text: {
      id: 'Pasangkan kepingan kayu ke tempat bentuknya.',
      en: 'Place each wooden piece into its matching shape.',
    },
  },
  {
    key: 'instr_angklung_rhythm',
    text: {
      id: 'Dengarkan nada angklung lalu ulangi pelan-pelan.',
      en: 'Listen to the angklung melody and gently play it back.',
    },
  },
  {
    key: 'instr_sand_tracing',
    text: {
      id: 'Ikuti garis lembut di pasir pantai dengan jarimu.',
      en: 'Trace the gentle path in the beach sand with your finger.',
    },
  },
  {
    key: 'instr_fruit_balance',
    text: {
      id: 'Tambahkan buah sampai timbangan bambunya seimbang!',
      en: 'Add fruits until the bamboo scale balances evenly!',
    },
  },
  {
    key: 'instr_pattern_train',
    text: {
      id: 'Lengkapi pola motif batik dan gerbong kereta ini.',
      en: 'Complete the batik pattern on the train cars.',
    },
  },
  {
    key: 'instr_warung_money',
    text: {
      id: 'Pilih uang rupiah yang pas untuk belanja di warung.',
      en: 'Pick the right rupiah coins and notes for the market stall.',
    },
  },
  {
    key: 'instr_clock_sky',
    text: {
      id: 'Cocokkan jam dan suasana langit Nusantara.',
      en: 'Match the clock time with the Nusantara sky.',
    },
  },
  {
    key: 'instr_story_builder',
    text: {
      id: 'Susun kata menjadi kalimat cerita pulau yang indah.',
      en: 'Arrange the words to build a warm island story sentence.',
    },
  },
  {
    key: 'instr_fraction_martabak',
    text: {
      id: 'Bagikan potongan martabak sesuai pecahan yang diminta.',
      en: 'Serve the martabak slices matching the fraction.',
    },
  },
  {
    key: 'instr_island_expedition',
    text: {
      id: 'Jawab teka-teki penjelajahan pulau Nusantara ini!',
      en: 'Solve this Nusantara island expedition puzzle!',
    },
  },
  {
    key: 'instr_coding_maze',
    text: {
      id: 'Susun arah layar perahu Pinisi menuju pelabuhan pulau.',
      en: 'Plan the Pinisi boat route to reach the island harbor.',
    },
  },
];

const GENTLE_PRAISE: readonly { key: string; text: BilingualText }[] = [
  {
    key: 'praise_hebat',
    text: { id: 'Hebat sekali! Kamu luar biasa!', en: 'Wonderful job! You did great!' },
  },
  {
    key: 'praise_bagus',
    text: { id: 'Bagus sekali! Pelan-pelan dan tepat!', en: 'Lovely work! Calm and steady!' },
  },
  {
    key: 'praise_pintar',
    text: { id: 'Wah, pintar sekali! Ayo lanjut berlayar!', en: 'So clever! Let us sail onward!' },
  },
  {
    key: 'praise_keren',
    text: { id: 'Keren! Stiker baru untuk buku Nusantara!', en: 'Awesome! A new sticker for your Nusantara book!' },
  },
  {
    key: 'nudge_coba_lagi',
    text: { id: 'Tidak apa-apa, yuk coba pelan-pelan lagi!', en: 'That is okay, let us gently try again!' },
  },
];

const BEDTIME_CUES: readonly { key: string; text: BilingualText }[] = [
  {
    key: 'bedtime_rest',
    text: {
      id: 'Waktunya beristirahat sejenak, ya. Pulau-pulau Nusantara menunggu besok.',
      en: 'Time for a peaceful rest now. The Nusantara islands will be waiting tomorrow.',
    },
  },
  {
    key: 'bedtime_goodnight',
    text: {
      id: 'Selamat istirahat, penjelajah kecil. Mimpi indah di bawah bintang.',
      en: 'Goodnight, little explorer. Sweet dreams beneath the stars.',
    },
  },
  {
    key: 'bedtime_lullaby_intro',
    text: {
      id: 'Tarik napas pelan, dengarkan ombak tenang di pantai Nusantara.',
      en: 'Take a slow breath and listen to the calm waves on the island shore.',
    },
  },
];

export function buildCoreAudioManifest(): AudioClipSpec[] {
  const clips: AudioClipSpec[] = [];

  const pushBilingual = (
    key: string,
    text: BilingualText,
    style: string,
    voice: 'Sulafat' | 'Vindemiatrix' = 'Sulafat'
  ) => {
    clips.push({ key, lang: 'id', text: text.id, style, voice });
    clips.push({ key, lang: 'en', text: text.en, style, voice });
  };

  // 1. All 10 region sticker facts
  for (const region of REGIONS) {
    pushBilingual(
      region.stickerAudioKey,
      region.stickerFact,
      'Warm, gentle Indonesian storyteller voice for young children, calm clear pacing',
      'Sulafat'
    );
  }

  // 2. Ages 1-4 vocabulary labels + warm narrator onomatopoeia sound cues
  for (const item of VOCAB_ITEMS) {
    pushBilingual(
      item.audioKey,
      item.label,
      'Warm, friendly Montessori educator pronouncing a vocabulary word clearly for toddlers',
      'Sulafat'
    );
    pushBilingual(
      `${item.audioKey}_cue`,
      item.soundCue,
      'Playful, soft and warm vocal onomatopoeia cue for toddlers, never loud or harsh',
      'Sulafat'
    );
  }

  // 3. Letters A-Z phonics
  for (const letter of LETTERS_AZ) {
    pushBilingual(
      letter.audioKey,
      {
        id: `${letter.char}, untuk ${letter.word.id}.`,
        en: `${letter.char}, for ${letter.word.en}.`,
      },
      'Clear, warm early-literacy phonics narrator for preschoolers',
      'Sulafat'
    );
  }

  // 4. Counting & numbers 0-10
  for (const num of NUMBERS_0_TO_10) {
    pushBilingual(
      num.key,
      num.text,
      'Cheerful, gentle counting voice for young children, slow clear enunciation',
      'Sulafat'
    );
  }

  // 5. Core mini-game instructions
  for (const instr of CORE_INSTRUCTIONS) {
    pushBilingual(
      instr.key,
      instr.text,
      'Calm, encouraging Montessori guide giving a short play instruction',
      'Sulafat'
    );
  }

  // 6. Gentle praise and non-punitive nudges
  for (const praise of GENTLE_PRAISE) {
    pushBilingual(
      praise.key,
      praise.text,
      'Warm, affectionate celebration or gentle encouragement for children',
      'Sulafat'
    );
  }

  // 7. Calm bedtime / daily limit rest cues (Vindemiatrix)
  for (const bedtime of BEDTIME_CUES) {
    pushBilingual(
      bedtime.key,
      bedtime.text,
      'Hushed, soothing bedtime storyteller voice, slow and serene',
      'Vindemiatrix'
    );
  }

  return clips;
}
