import type { BilingualText, RegionId } from '../types/game';

export interface RegionData {
  id: RegionId;
  slug: string;
  name: BilingualText;
  stickerName: BilingualText;
  stickerFact: BilingualText;
  stickerAudioKey: string;
  fauna: string[];
  foods: string[];
  landmark: BilingualText;
  instrument: BilingualText;
  accentColor: string;
  mapPos: { x: number; y: number };
}

export const REGIONS: readonly RegionData[] = [
  {
    id: 1,
    slug: 'aceh-sumatra-utara',
    name: {
      id: 'Aceh & Sumatra Utara',
      en: 'Aceh & North Sumatra',
    },
    stickerName: {
      id: 'Orangutan & Danau Toba',
      en: 'Orangutan & Lake Toba',
    },
    stickerFact: {
      id: 'Orangutan Sumatra suka berayun di hutan lebat dekat Danau Toba yang luas dan tenang.',
      en: 'Sumatran orangutans swing gently through the lush forests near the vast, calm Lake Toba.',
    },
    stickerAudioKey: 'sticker_r1_orangutan_toba',
    fauna: ['orangutan-sumatra', 'gajah-sumatra'],
    foods: ['bika-ambon', 'mie-aceh'],
    landmark: {
      id: 'Danau Toba',
      en: 'Lake Toba',
    },
    instrument: {
      id: 'Rapai & Gondang',
      en: 'Rapai & Gondang Drums',
    },
    accentColor: '#5B8A68',
    mapPos: { x: 10, y: 26 },
  },
  {
    id: 2,
    slug: 'sumatra-barat-selatan',
    name: {
      id: 'Sumatra Barat & Selatan',
      en: 'West & South Sumatra',
    },
    stickerName: {
      id: 'Rumah Gadang',
      en: 'Rumah Gadang',
    },
    stickerFact: {
      id: 'Rumah Gadang punya atap melengkung seperti tanduk kerbau, rumah hangat keluarga Minangkabau.',
      en: 'Rumah Gadang has a graceful curved roof shaped like buffalo horns, welcoming Minangkabau families.',
    },
    stickerAudioKey: 'sticker_r2_rumah_gadang',
    fauna: ['harimau-sumatra', 'tapir-sumatra'],
    foods: ['rendang', 'pempek'],
    landmark: {
      id: 'Rumah Gadang & Jembatan Ampera',
      en: 'Rumah Gadang & Ampera Bridge',
    },
    instrument: {
      id: 'Talempong & Saluang',
      en: 'Talempong & Saluang Flute',
    },
    accentColor: '#C86D51',
    mapPos: { x: 17, y: 50 },
  },
  {
    id: 3,
    slug: 'jakarta-jawa-barat',
    name: {
      id: 'Jakarta & Jawa Barat',
      en: 'Jakarta & West Java',
    },
    stickerName: {
      id: 'Angklung & Badak',
      en: 'Angklung & Javan Rhino',
    },
    stickerFact: {
      id: 'Angklung terbuat dari bambu yang berbunyi merdu saat digoyang bersama, seindah alam rumah Badak Jawa.',
      en: 'Angklung is a bamboo instrument that sings softly when shaken together, sharing its home with the Javan rhino.',
    },
    stickerAudioKey: 'sticker_r3_angklung_badak',
    fauna: ['badak-jawa', 'elang-jawa'],
    foods: ['surabi', 'kerak-telor'],
    landmark: {
      id: 'Monas',
      en: 'National Monument (Monas)',
    },
    instrument: {
      id: 'Angklung',
      en: 'Angklung Bamboo Shakers',
    },
    accentColor: '#D49A42',
    mapPos: { x: 29, y: 69 },
  },
  {
    id: 4,
    slug: 'jawa-tengah-jogja-timur',
    name: {
      id: 'Jawa Tengah, Jogja & Jawa Timur',
      en: 'Central Java, Yogyakarta & East Java',
    },
    stickerName: {
      id: 'Borobudur & Wayang',
      en: 'Borobudur & Shadow Puppet',
    },
    stickerFact: {
      id: 'Candi Borobudur disusun dari ribuan batu indah tanpa lem, sementara Wayang Kulit berkisah dengan cahaya lampu.',
      en: 'Borobudur Temple was built from thousands of carved stones, while Wayang Kulit tells stories in warm lantern light.',
    },
    stickerAudioKey: 'sticker_r4_borobudur_wayang',
    fauna: ['merak-hijau', 'rusa-jawa'],
    foods: ['klepon', 'rawon'],
    landmark: {
      id: 'Candi Borobudur & Gunung Bromo',
      en: 'Borobudur Temple & Mount Bromo',
    },
    instrument: {
      id: 'Gamelan',
      en: 'Gamelan Ensemble',
    },
    accentColor: '#9C6B43',
    mapPos: { x: 39, y: 73 },
  },
  {
    id: 5,
    slug: 'bali',
    name: {
      id: 'Bali',
      en: 'Bali',
    },
    stickerName: {
      id: 'Jalak Bali & Penjor',
      en: 'Bali Starling & Penjor',
    },
    stickerFact: {
      id: 'Jalak Bali berbulu putih bersih dengan lingkar biru di matanya, sering terbang di dekat janur Penjor yang melambai.',
      en: 'The snow-white Bali starling has a bright blue mask around its eyes and glides past swaying bamboo Penjor.',
    },
    stickerAudioKey: 'sticker_r5_jalak_penjor',
    fauna: ['jalak-bali', 'penyu-hijau'],
    foods: ['sate-lilit', 'laklak'],
    landmark: {
      id: 'Pura Ulun Danu',
      en: 'Ulun Danu Temple',
    },
    instrument: {
      id: 'Gamelan Gong Kebyar',
      en: 'Balinese Gamelan',
    },
    accentColor: '#3E8E8C',
    mapPos: { x: 47, y: 75 },
  },
  {
    id: 6,
    slug: 'nusa-tenggara',
    name: {
      id: 'Nusa Tenggara (NTB & NTT)',
      en: 'Nusa Tenggara (West & East)',
    },
    stickerName: {
      id: 'Komodo & Sasando',
      en: 'Komodo Dragon & Sasando',
    },
    stickerFact: {
      id: 'Komodo adalah kadal terbesar di dunia yang hanya hidup di Nusa Tenggara, diiringi petikan lembut harpa daun Sasando.',
      en: 'The Komodo dragon is the largest lizard on Earth, living in Nusa Tenggara alongside the gentle palm-leaf Sasando harp.',
    },
    stickerAudioKey: 'sticker_r6_komodo_sasando',
    fauna: ['komodo', 'kuda-sumba'],
    foods: ['ayam-taliwang', 'sei-sapi'],
    landmark: {
      id: 'Danau Kelimutu',
      en: 'Mount Kelimutu Three-Color Lakes',
    },
    instrument: {
      id: 'Sasando',
      en: 'Sasando Palm-Leaf Harp',
    },
    accentColor: '#B8763C',
    mapPos: { x: 58, y: 78 },
  },
  {
    id: 7,
    slug: 'kalimantan',
    name: {
      id: 'Kalimantan',
      en: 'Kalimantan (Borneo)',
    },
    stickerName: {
      id: 'Bekantan & Enggang',
      en: 'Proboscis Monkey & Hornbill',
    },
    stickerFact: {
      id: 'Bekantan berhidung panjang pandai berenang di sungai Kalimantan, sedangkan Burung Enggang menjaga langit hutan.',
      en: 'The long-nosed proboscis monkey swims gracefully in Kalimantan rivers while the hornbill watches over the forest canopy.',
    },
    stickerAudioKey: 'sticker_r7_bekantan_enggang',
    fauna: ['bekantan', 'burung-enggang'],
    foods: ['soto-banjar', 'amplang'],
    landmark: {
      id: 'Rumah Betang & Pasar Terapung',
      en: 'Betang Longhouse & Floating Market',
    },
    instrument: {
      id: 'Sape',
      en: 'Sape Plucked Lute',
    },
    accentColor: '#4E7D5B',
    mapPos: { x: 44, y: 38 },
  },
  {
    id: 8,
    slug: 'sulawesi',
    name: {
      id: 'Sulawesi',
      en: 'Sulawesi',
    },
    stickerName: {
      id: 'Perahu Pinisi',
      en: 'Pinisi Sailing Ship',
    },
    stickerFact: {
      id: 'Perahu Pinisi dibuat dengan penuh ketekunan oleh pelaut Bugis-Makassar untuk menjelajahi lautan Nusantara.',
      en: 'The Pinisi wooden schooner is crafted by Bugis-Makassar sailors to sail gently across the archipelago.',
    },
    stickerAudioKey: 'sticker_r8_perahu_pinisi',
    fauna: ['anoa', 'tarsius'],
    foods: ['coto-makassar', 'pisang-epe'],
    landmark: {
      id: 'Tongkonan Toraja',
      en: 'Toraja Tongkonan House',
    },
    instrument: {
      id: 'Kolintang',
      en: 'Kolintang Wooden Xylophone',
    },
    accentColor: '#3B6F9C',
    mapPos: { x: 61, y: 44 },
  },
  {
    id: 9,
    slug: 'maluku',
    name: {
      id: 'Maluku',
      en: 'Maluku (Spice Islands)',
    },
    stickerName: {
      id: 'Tifa & Rempah Maluku',
      en: 'Tifa Drum & Maluku Spices',
    },
    stickerFact: {
      id: 'Cengkeh dan pala dari Maluku harum sekali dan terkenal sampai ke seluruh dunia sejak berabad-abad lalu.',
      en: 'Cloves and nutmeg from Maluku smell wonderfully warm and have been treasured around the world for centuries.',
    },
    stickerAudioKey: 'sticker_r9_tifa_rempah',
    fauna: ['nuri-raja', 'kuskus-maluku'],
    foods: ['ikan-kuah-pala', 'sagu-lempeng'],
    landmark: {
      id: 'Pantai Ora',
      en: 'Ora Beach',
    },
    instrument: {
      id: 'Tifa',
      en: 'Tifa Hand Drum',
    },
    accentColor: '#8B5A7C',
    mapPos: { x: 75, y: 49 },
  },
  {
    id: 10,
    slug: 'papua',
    name: {
      id: 'Papua',
      en: 'Papua',
    },
    stickerName: {
      id: 'Cenderawasih & Raja Ampat',
      en: 'Bird of Paradise & Raja Ampat',
    },
    stickerFact: {
      id: 'Burung Cenderawasih menari dengan bulu keemasan di atas pulau-pulau hijau dan laut jernih Raja Ampat.',
      en: 'The Bird of Paradise dances with golden feathers above the emerald islands and crystal waters of Raja Ampat.',
    },
    stickerAudioKey: 'sticker_r10_cenderawasih_raja_ampat',
    fauna: ['cenderawasih', 'kasuari'],
    foods: ['papeda', 'ikan-bakar-manokwari'],
    landmark: {
      id: 'Raja Ampat & Rumah Honai',
      en: 'Raja Ampat & Honai House',
    },
    instrument: {
      id: 'Tifa Papua',
      en: 'Papuan Tifa Drum',
    },
    accentColor: '#2E7D8B',
    mapPos: { x: 90, y: 52 },
  },
] as const;

export function getRegionById(id: RegionId): RegionData {
  const found = REGIONS.find((region) => region.id === id);
  if (!found) {
    throw new Error(`Unknown Nusantara region id: ${String(id)}`);
  }
  return found;
}
