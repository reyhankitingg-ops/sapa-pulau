import type { BilingualText, RegionId } from '../types/game';

export interface VocabItem {
  id: string;
  category: 'animal' | 'fruit' | 'culture' | 'color' | 'food';
  regionIds: RegionId[];
  label: BilingualText;
  soundCue: BilingualText;
  audioKey: string;
  artKey: string;
  colorHex?: string;
  priceRupiah?: number;
}

export const VOCAB_ITEMS: readonly VocabItem[] = [
  // === ANIMALS (16 Nusantara fauna across all 10 regions) ===
  {
    id: 'orangutan-sumatra',
    category: 'animal',
    regionIds: [1],
    label: { id: 'Orangutan Sumatra', en: 'Sumatran Orangutan' },
    soundCue: { id: 'Uuu-aaa! Ayun pelan di dahan!', en: 'Ooo-aaa! Swinging gently on the branch!' },
    audioKey: 'vocab_orangutan',
    artKey: 'animal_orangutan',
  },
  {
    id: 'gajah-sumatra',
    category: 'animal',
    regionIds: [1, 2],
    label: { id: 'Gajah Sumatra', en: 'Sumatran Elephant' },
    soundCue: { id: 'Preet-preet! Belalai ramah menyapa!', en: 'Toot-toot! A friendly trunk waves hello!' },
    audioKey: 'vocab_gajah',
    artKey: 'animal_gajah',
  },
  {
    id: 'harimau-sumatra',
    category: 'animal',
    regionIds: [2],
    label: { id: 'Harimau Sumatra', en: 'Sumatran Tiger' },
    soundCue: { id: 'Grrr pelan... melangkah tenang di hutan!', en: 'Soft grrr... stepping softly in the forest!' },
    audioKey: 'vocab_harimau',
    artKey: 'animal_harimau',
  },
  {
    id: 'badak-jawa',
    category: 'animal',
    regionIds: [3],
    label: { id: 'Badak Jawa', en: 'Javan Rhino' },
    soundCue: { id: 'Duk-duk-duk! Jalan santai mencari daun!', en: 'Thump-thump! Strolling calmly for fresh leaves!' },
    audioKey: 'vocab_badak',
    artKey: 'animal_badak',
  },
  {
    id: 'elang-jawa',
    category: 'animal',
    regionIds: [3, 4],
    label: { id: 'Elang Jawa', en: 'Javan Hawk-Eagle' },
    soundCue: { id: 'Kiii-wii! Terbang tinggi di atas awan!', en: 'Keee-wee! Soaring high above the clouds!' },
    audioKey: 'vocab_elang',
    artKey: 'animal_elang',
  },
  {
    id: 'merak-hijau',
    category: 'animal',
    regionIds: [4],
    label: { id: 'Merak Hijau', en: 'Green Peafowl' },
    soundCue: { id: 'Kaa-oo! Ekor indahnya mekar perlahan!', en: 'Kaa-oh! Its bright tail opens like a fan!' },
    audioKey: 'vocab_merak',
    artKey: 'animal_merak',
  },
  {
    id: 'jalak-bali',
    category: 'animal',
    regionIds: [5],
    label: { id: 'Jalak Bali', en: 'Bali Starling' },
    soundCue: { id: 'Cuit-cuit merdu! Burung putih menyanyi!', en: 'Tweet-tweet! The white songbird sings!' },
    audioKey: 'vocab_jalak_bali',
    artKey: 'animal_jalak_bali',
  },
  {
    id: 'penyu-hijau',
    category: 'animal',
    regionIds: [5, 9, 10],
    label: { id: 'Penyu Hijau', en: 'Green Sea Turtle' },
    soundCue: { id: 'Blub-blub! Berenang tenang di laut biru!', en: 'Blub-blub! Gliding smoothly through blue water!' },
    audioKey: 'vocab_penyu',
    artKey: 'animal_penyu',
  },
  {
    id: 'komodo',
    category: 'animal',
    regionIds: [6],
    label: { id: 'Komodo', en: 'Komodo Dragon' },
    soundCue: { id: 'Sss-sss! Berjemur hangat di pulau!', en: 'Sss-sss! Basking in the warm island sun!' },
    audioKey: 'vocab_komodo',
    artKey: 'animal_komodo',
  },
  {
    id: 'bekantan',
    category: 'animal',
    regionIds: [7],
    label: { id: 'Bekantan', en: 'Proboscis Monkey' },
    soundCue: { id: 'Honk-honk lucu! Melompat ke sungai!', en: 'Funny honk-honk! Splashing into the river!' },
    audioKey: 'vocab_bekantan',
    artKey: 'animal_bekantan',
  },
  {
    id: 'burung-enggang',
    category: 'animal',
    regionIds: [7],
    label: { id: 'Burung Enggang', en: 'Rhinoceros Hornbill' },
    soundCue: { id: 'Wuuush! Kepakan sayap lebar di hutan!', en: 'Whoosh! Big wings gliding over the treetops!' },
    audioKey: 'vocab_enggang',
    artKey: 'animal_enggang',
  },
  {
    id: 'anoa',
    category: 'animal',
    regionIds: [8],
    label: { id: 'Anoa', en: 'Anoa Dwarf Buffalo' },
    soundCue: { id: 'Mooo kecil! Sahabat mungil dari Sulawesi!', en: 'Gentle moo! A tiny forest buffalo from Sulawesi!' },
    audioKey: 'vocab_anoa',
    artKey: 'animal_anoa',
  },
  {
    id: 'tarsius',
    category: 'animal',
    regionIds: [8],
    label: { id: 'Tarsius', en: 'Tarsier' },
    soundCue: { id: 'Cit-cit! Mata bulat mengintip dari ranting!', en: 'Chirp-chirp! Big round eyes peeking from a twig!' },
    audioKey: 'vocab_tarsius',
    artKey: 'animal_tarsius',
  },
  {
    id: 'nuri-raja',
    category: 'animal',
    regionIds: [9],
    label: { id: 'Burung Nuri Raja', en: 'Moluccan King Parrot' },
    soundCue: { id: 'Kriik-kriik ceria! Bulu merah hijau berkilau!', en: 'Cheery squawk! Bright red and green feathers!' },
    audioKey: 'vocab_nuri_raja',
    artKey: 'animal_nuri_raja',
  },
  {
    id: 'cenderawasih',
    category: 'animal',
    regionIds: [10],
    label: { id: 'Burung Cenderawasih', en: 'Bird of Paradise' },
    soundCue: { id: 'Kiu-kiu! Menari anggun dengan bulu emas!', en: 'Kee-oo! Dancing gracefully with golden plumes!' },
    audioKey: 'vocab_cenderawasih',
    artKey: 'animal_cenderawasih',
  },
  {
    id: 'kasuari',
    category: 'animal',
    regionIds: [10],
    label: { id: 'Kasuari', en: 'Cassowary' },
    soundCue: { id: 'Bum-bum pelan! Berjalan gagah di hutan Papua!', en: 'Soft boom-boom! Striding proudly in Papua!' },
    audioKey: 'vocab_kasuari',
    artKey: 'animal_kasuari',
  },

  // === FRUITS (10 tropical Nusantara fruits) ===
  {
    id: 'pisang',
    category: 'fruit',
    regionIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    label: { id: 'Pisang', en: 'Banana' },
    soundCue: { id: 'Nyam-nyam! Manis dan lembut!', en: 'Yum-yum! Sweet and soft!' },
    audioKey: 'vocab_pisang',
    artKey: 'fruit_pisang',
    priceRupiah: 2000,
  },
  {
    id: 'mangga',
    category: 'fruit',
    regionIds: [3, 4, 5, 6],
    label: { id: 'Mangga', en: 'Mango' },
    soundCue: { id: 'Sluurp! Segar dan harum manis!', en: 'Slurp! Juicy and sweet!' },
    audioKey: 'vocab_mangga',
    artKey: 'fruit_mangga',
    priceRupiah: 3000,
  },
  {
    id: 'rambutan',
    category: 'fruit',
    regionIds: [1, 2, 3, 7],
    label: { id: 'Rambutan', en: 'Rambutan' },
    soundCue: { id: 'Kres! Kupas kulit berambutnya!', en: 'Pop! Peel open its fuzzy red shell!' },
    audioKey: 'vocab_rambutan',
    artKey: 'fruit_rambutan',
    priceRupiah: 2500,
  },
  {
    id: 'manggis',
    category: 'fruit',
    regionIds: [2, 3, 4, 5],
    label: { id: 'Manggis', en: 'Mangosteen' },
    soundCue: { id: 'Plop! Isinya putih manis seperti awan!', en: 'Plop! Snow-white segments inside!' },
    audioKey: 'vocab_manggis',
    artKey: 'fruit_manggis',
    priceRupiah: 3000,
  },
  {
    id: 'salak',
    category: 'fruit',
    regionIds: [4, 5],
    label: { id: 'Salak', en: 'Snake Fruit' },
    soundCue: { id: 'Kriuk! Renyah manis dari kebun!', en: 'Crunch! Crisp and sweet from the orchard!' },
    audioKey: 'vocab_salak',
    artKey: 'fruit_salak',
    priceRupiah: 2000,
  },
  {
    id: 'kelapa',
    category: 'fruit',
    regionIds: [5, 6, 8, 9, 10],
    label: { id: 'Kelapa', en: 'Coconut' },
    soundCue: { id: 'Gluk-gluk! Air kelapa dingin menyegarkan!', en: 'Gulp-gulp! Cool coconut water!' },
    audioKey: 'vocab_kelapa',
    artKey: 'fruit_kelapa',
    priceRupiah: 4000,
  },
  {
    id: 'pepaya',
    category: 'fruit',
    regionIds: [1, 3, 4, 6, 7],
    label: { id: 'Pepaya', en: 'Papaya' },
    soundCue: { id: 'Hap! Oranye cerah dan lembut!', en: 'Chomp! Bright orange and tender!' },
    audioKey: 'vocab_pepaya',
    artKey: 'fruit_pepaya',
    priceRupiah: 2500,
  },
  {
    id: 'jeruk-bali',
    category: 'fruit',
    regionIds: [4, 5, 8],
    label: { id: 'Jeruk Bali', en: 'Pomelo' },
    soundCue: { id: 'Segar! Bulir jeruknya besar dan manis!', en: 'Fresh! Big juicy citrus segments!' },
    audioKey: 'vocab_jeruk',
    artKey: 'fruit_jeruk',
    priceRupiah: 3500,
  },
  {
    id: 'jambu-air',
    category: 'fruit',
    regionIds: [3, 4, 7],
    label: { id: 'Jambu Air', en: 'Water Apple' },
    soundCue: { id: 'Kres-kres! Renyah berair!', en: 'Crisp-crunch! Refreshing and juicy!' },
    audioKey: 'vocab_jambu',
    artKey: 'fruit_jambu',
    priceRupiah: 2000,
  },
  {
    id: 'matoa',
    category: 'fruit',
    regionIds: [9, 10],
    label: { id: 'Matoa', en: 'Matoa Fruit' },
    soundCue: { id: 'Mmm! Buah manis khas Papua!', en: 'Mmm! A sweet berry-like treasure from Papua!' },
    audioKey: 'vocab_matoa',
    artKey: 'fruit_matoa',
    priceRupiah: 3000,
  },

  // === FOODS (10 traditional dishes with Rupiah prices in multiples of 500/1000) ===
  {
    id: 'bika-ambon',
    category: 'food',
    regionIds: [1],
    label: { id: 'Bika Ambon', en: 'Bika Ambon Honeycomb Cake' },
    soundCue: { id: 'Harum pandan dan serai! Lembut bersarang!', en: 'Fragrant pandan and lemongrass! Soft golden cake!' },
    audioKey: 'vocab_bika_ambon',
    artKey: 'food_bika_ambon',
    priceRupiah: 3000,
  },
  {
    id: 'rendang',
    category: 'food',
    regionIds: [2],
    label: { id: 'Rendang', en: 'Padang Rendang' },
    soundCue: { id: 'Hmm, wangi rempah Minang yang hangat!', en: 'Hmm, rich warm Minang spices!' },
    audioKey: 'vocab_rendang',
    artKey: 'food_rendang',
    priceRupiah: 5000,
  },
  {
    id: 'pempek',
    category: 'food',
    regionIds: [2],
    label: { id: 'Pempek', en: 'Palembang Pempek' },
    soundCue: { id: 'Kenyal gurih dengan kuah cuko manis!', en: 'Savory fishcake with sweet tangy sauce!' },
    audioKey: 'vocab_pempek',
    artKey: 'food_pempek',
    priceRupiah: 4000,
  },
  {
    id: 'surabi',
    category: 'food',
    regionIds: [3],
    label: { id: 'Surabi', en: 'Sundanese Surabi Pancake' },
    soundCue: { id: 'Sss... hangat dari tungku tanah liat!', en: 'Sss... warm off the clay griddle!' },
    audioKey: 'vocab_surabi',
    artKey: 'food_surabi',
    priceRupiah: 2500,
  },
  {
    id: 'klepon',
    category: 'food',
    regionIds: [4],
    label: { id: 'Klepon', en: 'Klepon Pandan Rice Balls' },
    soundCue: { id: 'Pecah manis gula aren di mulut!', en: 'Pop! Sweet palm sugar melts inside!' },
    audioKey: 'vocab_klepon',
    artKey: 'food_klepon',
    priceRupiah: 1500,
  },
  {
    id: 'sate-lilit',
    category: 'food',
    regionIds: [5],
    label: { id: 'Sate Lilit', en: 'Balinese Sate Lilit' },
    soundCue: { id: 'Wangi batang serai panggang!', en: 'Smoky fragrant lemongrass skewers!' },
    audioKey: 'vocab_sate_lilit',
    artKey: 'food_sate_lilit',
    priceRupiah: 4500,
  },
  {
    id: 'ayam-taliwang',
    category: 'food',
    regionIds: [6],
    label: { id: 'Ayam Taliwang', en: 'Lombok Taliwang Chicken' },
    soundCue: { id: 'Gurih hangat khas Lombok!', en: 'Warm savory flavor from Lombok!' },
    audioKey: 'vocab_taliwang',
    artKey: 'food_taliwang',
    priceRupiah: 5000,
  },
  {
    id: 'soto-banjar',
    category: 'food',
    regionIds: [7],
    label: { id: 'Soto Banjar', en: 'Banjar Spiced Soup' },
    soundCue: { id: 'Slurp hangat! Harum kayu manis dan cengkeh!', en: 'Warm slurp! Fragrant cinnamon and cloves!' },
    audioKey: 'vocab_soto_banjar',
    artKey: 'food_soto_banjar',
    priceRupiah: 4000,
  },
  {
    id: 'coto-makassar',
    category: 'food',
    regionIds: [8],
    label: { id: 'Coto Makassar', en: 'Makassar Heritage Soup' },
    soundCue: { id: 'Hangat gurih bersama ketupat!', en: 'Hearty warm soup with rice cakes!' },
    audioKey: 'vocab_coto_makassar',
    artKey: 'food_coto_makassar',
    priceRupiah: 5000,
  },
  {
    id: 'papeda',
    category: 'food',
    regionIds: [9, 10],
    label: { id: 'Papeda', en: 'Papeda Sago Porridge' },
    soundCue: { id: 'Gulung-gulung sagu lembut dengan kuah kuning!', en: 'Twirl the silky sago with golden fish broth!' },
    audioKey: 'vocab_papeda',
    artKey: 'food_papeda',
    priceRupiah: 3500,
  },

  // === CULTURE (10 iconic regional symbols & instruments) ===
  {
    id: 'ulos',
    category: 'culture',
    regionIds: [1],
    label: { id: 'Kain Ulos', en: 'Ulos Woven Cloth' },
    soundCue: { id: 'Hangat seperti pelukan keluarga Batak!', en: 'Warm like a loving Batak family hug!' },
    audioKey: 'vocab_ulos',
    artKey: 'culture_ulos',
  },
  {
    id: 'rumah-gadang',
    category: 'culture',
    regionIds: [2],
    label: { id: 'Rumah Gadang', en: 'Rumah Gadang' },
    soundCue: { id: 'Atap melengkung indah menjulang ke langit!', en: 'Graceful curved eaves reaching for the sky!' },
    audioKey: 'vocab_rumah_gadang',
    artKey: 'culture_rumah_gadang',
  },
  {
    id: 'angklung',
    category: 'culture',
    regionIds: [3],
    label: { id: 'Angklung', en: 'Angklung' },
    soundCue: { id: 'Klung-klung-klung! Bambu bernyanyi merdu!', en: 'Klung-klung-klung! Bamboo singing softly!' },
    audioKey: 'vocab_angklung',
    artKey: 'culture_angklung',
  },
  {
    id: 'wayang-kulit',
    category: 'culture',
    regionIds: [4],
    label: { id: 'Wayang Kulit', en: 'Shadow Puppet' },
    soundCue: { id: 'Treng-treng! Kisah bayangan yang penuh makna!', en: 'Ting-tang! Storytelling in gentle shadow light!' },
    audioKey: 'vocab_wayang',
    artKey: 'culture_wayang',
  },
  {
    id: 'penjor',
    category: 'culture',
    regionIds: [5],
    label: { id: 'Penjor Bali', en: 'Balinese Penjor' },
    soundCue: { id: 'Ssshh... daun janur melambai tertiup angin!', en: 'Swish... palm leaves waving in the breeze!' },
    audioKey: 'vocab_penjor',
    artKey: 'culture_penjor',
  },
  {
    id: 'sasando',
    category: 'culture',
    regionIds: [6],
    label: { id: 'Sasando', en: 'Sasando Harp' },
    soundCue: { id: 'Pling-plong! Petikan harpa daun lontar!', en: 'Pling-plong! Gentle notes from a palm-leaf harp!' },
    audioKey: 'vocab_sasando',
    artKey: 'culture_sasando',
  },
  {
    id: 'perahu-klotok',
    category: 'culture',
    regionIds: [7],
    label: { id: 'Perahu Klotok', en: 'Klotok River Boat' },
    soundCue: { id: 'Tok-tok-tok! Melaju santai di sungai!', en: 'Put-put-put! Cruising calmly along the river!' },
    audioKey: 'vocab_klotok',
    artKey: 'culture_klotok',
  },
  {
    id: 'perahu-pinisi',
    category: 'culture',
    regionIds: [8],
    label: { id: 'Perahu Pinisi', en: 'Pinisi Schooner' },
    soundCue: { id: 'Wuuush! Layar putih terkembang di laut!', en: 'Whoosh! White sails catching the sea breeze!' },
    audioKey: 'vocab_pinisi',
    artKey: 'culture_pinisi',
  },
  {
    id: 'tifa',
    category: 'culture',
    regionIds: [9, 10],
    label: { id: 'Tifa', en: 'Tifa Drum' },
    soundCue: { id: 'Dung-tak-dung! Irama ceria dari timur!', en: 'Boom-tap-boom! Joyful rhythm from the east!' },
    audioKey: 'vocab_tifa',
    artKey: 'culture_tifa',
  },
  {
    id: 'rumah-honai',
    category: 'culture',
    regionIds: [10],
    label: { id: 'Rumah Honai', en: 'Honai House' },
    soundCue: { id: 'Atap jerami bulat yang hangat di pegunungan!', en: 'A cozy round thatched home in the highlands!' },
    audioKey: 'vocab_honai',
    artKey: 'culture_honai',
  },

  // === COLORS (6 calm Montessori Nusantara pastel hues) ===
  {
    id: 'warna-merah-bata',
    category: 'color',
    regionIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    label: { id: 'Merah Bata', en: 'Terracotta Red' },
    soundCue: { id: 'Plop! Merah hangat seperti tanah liat!', en: 'Pop! Warm red like terracotta clay!' },
    audioKey: 'vocab_color_red',
    artKey: 'color_terracotta',
    colorHex: '#D87A68',
  },
  {
    id: 'warna-kuning-kunyit',
    category: 'color',
    regionIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    label: { id: 'Kuning Kunyit', en: 'Turmeric Yellow' },
    soundCue: { id: 'Plop! Kuning cerah seperti sinar pagi!', en: 'Pop! Sunny yellow like morning light!' },
    audioKey: 'vocab_color_yellow',
    artKey: 'color_turmeric',
    colorHex: '#E8C468',
  },
  {
    id: 'warna-hijau-pandan',
    category: 'color',
    regionIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    label: { id: 'Hijau Pandan', en: 'Pandan Green' },
    soundCue: { id: 'Plop! Hijau segar seperti daun pandan!', en: 'Pop! Fresh green like pandan leaves!' },
    audioKey: 'vocab_color_green',
    artKey: 'color_pandan',
    colorHex: '#7CB383',
  },
  {
    id: 'warna-biru-laut',
    category: 'color',
    regionIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    label: { id: 'Biru Laut', en: 'Ocean Blue' },
    soundCue: { id: 'Plop! Biru tenang seperti laut Raja Ampat!', en: 'Pop! Calm blue like Raja Ampat waters!' },
    audioKey: 'vocab_color_blue',
    artKey: 'color_ocean',
    colorHex: '#6EA8C7',
  },
  {
    id: 'warna-jingga-senja',
    category: 'color',
    regionIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    label: { id: 'Jingga Senja', en: 'Sunset Peach' },
    soundCue: { id: 'Plop! Jingga lembut seperti langit sore!', en: 'Pop! Soft peach like an island sunset!' },
    audioKey: 'vocab_color_orange',
    artKey: 'color_sunset',
    colorHex: '#E79B6E',
  },
  {
    id: 'warna-ungu-manggis',
    category: 'color',
    regionIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    label: { id: 'Ungu Manggis', en: 'Mangosteen Lavender' },
    soundCue: { id: 'Plop! Ungu manis seperti buah manggis!', en: 'Pop! Sweet lavender like mangosteen!' },
    audioKey: 'vocab_color_purple',
    artKey: 'color_lavender',
    colorHex: '#A78BB8',
  },
] as const;

export const LETTERS_AZ: readonly {
  char: string;
  word: BilingualText;
  artKey: string;
  audioKey: string;
}[] = [
  { char: 'A', word: { id: 'Angklung', en: 'Angklung' }, artKey: 'culture_angklung', audioKey: 'letter_a' },
  { char: 'B', word: { id: 'Badak', en: 'Badak (Rhino)' }, artKey: 'animal_badak', audioKey: 'letter_b' },
  { char: 'C', word: { id: 'Cenderawasih', en: 'Cenderawasih' }, artKey: 'animal_cenderawasih', audioKey: 'letter_c' },
  { char: 'D', word: { id: 'Danau Toba', en: 'Danau (Lake)' }, artKey: 'landmark_toba', audioKey: 'letter_d' },
  { char: 'E', word: { id: 'Enggang', en: 'Enggang (Hornbill)' }, artKey: 'animal_enggang', audioKey: 'letter_e' },
  { char: 'F', word: { id: 'Flores', en: 'Flores Island' }, artKey: 'landmark_kelimutu', audioKey: 'letter_f' },
  { char: 'G', word: { id: 'Gajah', en: 'Gajah (Elephant)' }, artKey: 'animal_gajah', audioKey: 'letter_g' },
  { char: 'H', word: { id: 'Honai', en: 'Honai House' }, artKey: 'culture_honai', audioKey: 'letter_h' },
  { char: 'I', word: { id: 'Ikan', en: 'Ikan (Fish)' }, artKey: 'animal_penyu', audioKey: 'letter_i' },
  { char: 'J', word: { id: 'Jalak Bali', en: 'Jalak Bali' }, artKey: 'animal_jalak_bali', audioKey: 'letter_j' },
  { char: 'K', word: { id: 'Komodo', en: 'Komodo' }, artKey: 'animal_komodo', audioKey: 'letter_k' },
  { char: 'L', word: { id: 'Layar', en: 'Layar (Sail)' }, artKey: 'culture_pinisi', audioKey: 'letter_l' },
  { char: 'M', word: { id: 'Mangga', en: 'Mango' }, artKey: 'fruit_mangga', audioKey: 'letter_m' },
  { char: 'N', word: { id: 'Nuri', en: 'Nuri Parrot' }, artKey: 'animal_nuri_raja', audioKey: 'letter_n' },
  { char: 'O', word: { id: 'Orangutan', en: 'Orangutan' }, artKey: 'animal_orangutan', audioKey: 'letter_o' },
  { char: 'P', word: { id: 'Pinisi', en: 'Pinisi Ship' }, artKey: 'culture_pinisi', audioKey: 'letter_p' },
  { char: 'Q', word: { id: 'Qasidah', en: 'Qasidah Song' }, artKey: 'culture_tifa', audioKey: 'letter_q' },
  { char: 'R', word: { id: 'Rambutan', en: 'Rambutan' }, artKey: 'fruit_rambutan', audioKey: 'letter_r' },
  { char: 'S', word: { id: 'Sasando', en: 'Sasando' }, artKey: 'culture_sasando', audioKey: 'letter_s' },
  { char: 'T', word: { id: 'Tifa', en: 'Tifa Drum' }, artKey: 'culture_tifa', audioKey: 'letter_t' },
  { char: 'U', word: { id: 'Ulos', en: 'Ulos Cloth' }, artKey: 'culture_ulos', audioKey: 'letter_u' },
  { char: 'V', word: { id: 'Vila Bali', en: 'Village' }, artKey: 'culture_penjor', audioKey: 'letter_v' },
  { char: 'W', word: { id: 'Wayang', en: 'Wayang Puppet' }, artKey: 'culture_wayang', audioKey: 'letter_w' },
  { char: 'X', word: { id: 'Xilofon Kolintang', en: 'Xylophone' }, artKey: 'culture_angklung', audioKey: 'letter_x' },
  { char: 'Y', word: { id: 'Yogyakarta', en: 'Yogyakarta' }, artKey: 'culture_wayang', audioKey: 'letter_y' },
  { char: 'Z', word: { id: 'Zamrud Khatulistiwa', en: 'Emerald Equator' }, artKey: 'animal_cenderawasih', audioKey: 'letter_z' },
] as const;

export const FOLK_STORIES: readonly {
  id: string;
  regionId: RegionId;
  sentence: BilingualText;
  artKey: string;
}[] = [
  {
    id: 'story-r1-1',
    regionId: 1,
    sentence: {
      id: 'Orangutan kecil berbagi pisang manis di tepi Danau Toba.',
      en: 'The little orangutan shares sweet bananas by Lake Toba.',
    },
    artKey: 'animal_orangutan',
  },
  {
    id: 'story-r1-2',
    regionId: 1,
    sentence: {
      id: 'Anak-anak menari Saman bersama dengan tepukan riang.',
      en: 'Children dance the Saman together with joyful claps.',
    },
    artKey: 'culture_ulos',
  },
  {
    id: 'story-r2-1',
    regionId: 2,
    sentence: {
      id: 'Keluarga berkumpul hangat di dalam Rumah Gadang.',
      en: 'The family gathers warmly inside Rumah Gadang.',
    },
    artKey: 'culture_rumah_gadang',
  },
  {
    id: 'story-r2-2',
    regionId: 2,
    sentence: {
      id: 'Perahu kecil melintas tenang di bawah Jembatan Ampera.',
      en: 'A small boat glides calmly beneath Ampera Bridge.',
    },
    artKey: 'food_pempek',
  },
  {
    id: 'story-r3-1',
    regionId: 3,
    sentence: {
      id: 'Kami menggoyang angklung bambu hingga berbunyi merdu.',
      en: 'We shake the bamboo angklung to make sweet music.',
    },
    artKey: 'culture_angklung',
  },
  {
    id: 'story-r3-2',
    regionId: 3,
    sentence: {
      id: 'Badak Jawa berjalan pelan menyusuri hutan hijau.',
      en: 'The Javan rhino walks slowly through the green forest.',
    },
    artKey: 'animal_badak',
  },
  {
    id: 'story-r4-1',
    regionId: 4,
    sentence: {
      id: 'Pagi cerah menyinari batu indah Candi Borobudur.',
      en: 'Morning sunlight warms the carved stones of Borobudur.',
    },
    artKey: 'culture_wayang',
  },
  {
    id: 'story-r4-2',
    regionId: 4,
    sentence: {
      id: 'Dalang memainkan wayang kulit dengan penuh kasih.',
      en: 'The puppeteer moves the shadow puppet with care.',
    },
    artKey: 'culture_wayang',
  },
  {
    id: 'story-r5-1',
    regionId: 5,
    sentence: {
      id: 'Jalak Bali putih terbang rendah melewati penjor bambu.',
      en: 'The white Bali starling flies gently past bamboo penjor.',
    },
    artKey: 'animal_jalak_bali',
  },
  {
    id: 'story-r5-2',
    regionId: 5,
    sentence: {
      id: 'Danau tenang memantulkan atap Pura Ulun Danu.',
      en: 'The calm lake mirrors the roof of Ulun Danu Temple.',
    },
    artKey: 'culture_penjor',
  },
  {
    id: 'story-r6-1',
    regionId: 6,
    sentence: {
      id: 'Komodo berjemur hangat di pantai berpasir merah muda.',
      en: 'The Komodo dragon rests warmly on the pink sand beach.',
    },
    artKey: 'animal_komodo',
  },
  {
    id: 'story-r6-2',
    regionId: 6,
    sentence: {
      id: 'Alunan harpa Sasando terdengar lembut di senja hari.',
      en: 'The Sasando harp sounds gentle in the evening breeze.',
    },
    artKey: 'culture_sasando',
  },
  {
    id: 'story-r7-1',
    regionId: 7,
    sentence: {
      id: 'Perahu klotok membawa buah segar di pasar terapung.',
      en: 'The klotok boat carries fresh fruit at the floating market.',
    },
    artKey: 'culture_klotok',
  },
  {
    id: 'story-r7-2',
    regionId: 7,
    sentence: {
      id: 'Burung enggang terbang bebas di atas sungai Kalimantan.',
      en: 'The hornbill flies freely above the Kalimantan river.',
    },
    artKey: 'animal_enggang',
  },
  {
    id: 'story-r8-1',
    regionId: 8,
    sentence: {
      id: 'Perahu Pinisi membentangkan layar putih di laut biru.',
      en: 'The Pinisi ship opens its white sails on the blue sea.',
    },
    artKey: 'culture_pinisi',
  },
  {
    id: 'story-r8-2',
    regionId: 8,
    sentence: {
      id: 'Anoa mungil minum air jernih di hutan Sulawesi.',
      en: 'The tiny anoa drinks clear water in the Sulawesi forest.',
    },
    artKey: 'animal_anoa',
  },
  {
    id: 'story-r9-1',
    regionId: 9,
    sentence: {
      id: 'Aroma cengkeh dan pala mengharumkan pulau Maluku.',
      en: 'The scent of cloves and nutmeg fills the Maluku islands.',
    },
    artKey: 'culture_tifa',
  },
  {
    id: 'story-r9-2',
    regionId: 9,
    sentence: {
      id: 'Nuri Raja hinggap ceria di dekat Pantai Ora.',
      en: 'The king parrot perches happily near Ora Beach.',
    },
    artKey: 'animal_nuri_raja',
  },
  {
    id: 'story-r10-1',
    regionId: 10,
    sentence: {
      id: 'Burung Cenderawasih menari anggun di pagi Papua.',
      en: 'The Bird of Paradise dances gracefully in the Papuan morning.',
    },
    artKey: 'animal_cenderawasih',
  },
  {
    id: 'story-r10-2',
    regionId: 10,
    sentence: {
      id: 'Keluarga menikmati papeda hangat di dekat Rumah Honai.',
      en: 'The family enjoys warm papeda near the Honai house.',
    },
    artKey: 'culture_honai',
  },
] as const;

export const EXPEDITION_CHALLENGES: readonly {
  id: string;
  regionId: RegionId;
  prompt: BilingualText;
  choices: { id: string; label: BilingualText; artKey: string }[];
  answerId: string;
  category: 'fauna' | 'landmark' | 'instrument' | 'geography';
}[] = [
  // Region 1: Aceh & Sumatra Utara
  {
    id: 'exp-r1-1',
    regionId: 1,
    category: 'fauna',
    prompt: {
      id: 'Satwa berbulu kemerahan dari hutan Sumatra Utara adalah...',
      en: 'Which reddish-haired ape lives in the forests of North Sumatra?',
    },
    choices: [
      { id: 'orangutan', label: { id: 'Orangutan Sumatra', en: 'Sumatran Orangutan' }, artKey: 'animal_orangutan' },
      { id: 'komodo', label: { id: 'Komodo', en: 'Komodo Dragon' }, artKey: 'animal_komodo' },
      { id: 'anoa', label: { id: 'Anoa', en: 'Anoa' }, artKey: 'animal_anoa' },
    ],
    answerId: 'orangutan',
  },
  {
    id: 'exp-r1-2',
    regionId: 1,
    category: 'landmark',
    prompt: {
      id: 'Danau vulkanik terbesar di Indonesia yang berada di Sumatra Utara adalah...',
      en: 'What is the largest volcanic lake in Indonesia, located in North Sumatra?',
    },
    choices: [
      { id: 'toba', label: { id: 'Danau Toba', en: 'Lake Toba' }, artKey: 'landmark_toba' },
      { id: 'kelimutu', label: { id: 'Danau Kelimutu', en: 'Lake Kelimutu' }, artKey: 'landmark_kelimutu' },
      { id: 'bromo', label: { id: 'Gunung Bromo', en: 'Mount Bromo' }, artKey: 'landmark_bromo' },
    ],
    answerId: 'toba',
  },
  {
    id: 'exp-r1-3',
    regionId: 1,
    category: 'geography',
    prompt: {
      id: 'Kain tenun tradisional kebanggaan masyarakat Batak di Sumatra Utara disebut...',
      en: 'What is the traditional woven cloth cherished by the Batak people?',
    },
    choices: [
      { id: 'ulos', label: { id: 'Kain Ulos', en: 'Ulos Cloth' }, artKey: 'culture_ulos' },
      { id: 'penjor', label: { id: 'Penjor', en: 'Penjor' }, artKey: 'culture_penjor' },
      { id: 'honai', label: { id: 'Honai', en: 'Honai' }, artKey: 'culture_honai' },
    ],
    answerId: 'ulos',
  },

  // Region 2: Sumatra Barat & Selatan
  {
    id: 'exp-r2-1',
    regionId: 2,
    category: 'landmark',
    prompt: {
      id: 'Rumah adat Sumatra Barat dengan atap melengkung seperti tanduk kerbau adalah...',
      en: 'Which West Sumatran traditional house has a roof shaped like buffalo horns?',
    },
    choices: [
      { id: 'rumah-gadang', label: { id: 'Rumah Gadang', en: 'Rumah Gadang' }, artKey: 'culture_rumah_gadang' },
      { id: 'honai', label: { id: 'Rumah Honai', en: 'Honai House' }, artKey: 'culture_honai' },
      { id: 'monas', label: { id: 'Monas', en: 'Monas' }, artKey: 'landmark_monas' },
    ],
    answerId: 'rumah-gadang',
  },
  {
    id: 'exp-r2-2',
    regionId: 2,
    category: 'fauna',
    prompt: {
      id: 'Kucing besar bercorak loreng yang menjaga hutan Sumatra adalah...',
      en: 'Which striped big cat roams the forests of Sumatra?',
    },
    choices: [
      { id: 'harimau', label: { id: 'Harimau Sumatra', en: 'Sumatran Tiger' }, artKey: 'animal_harimau' },
      { id: 'jalak', label: { id: 'Jalak Bali', en: 'Bali Starling' }, artKey: 'animal_jalak_bali' },
      { id: 'bekantan', label: { id: 'Bekantan', en: 'Proboscis Monkey' }, artKey: 'animal_bekantan' },
    ],
    answerId: 'harimau',
  },
  {
    id: 'exp-r2-3',
    regionId: 2,
    category: 'geography',
    prompt: {
      id: 'Makanan khas Palembang di Sumatra Selatan yang terkenal dengan kuah cuko adalah...',
      en: 'Which famous Palembang dish from South Sumatra is served with sweet tangy sauce?',
    },
    choices: [
      { id: 'pempek', label: { id: 'Pempek', en: 'Pempek' }, artKey: 'food_pempek' },
      { id: 'papeda', label: { id: 'Papeda', en: 'Papeda' }, artKey: 'food_papeda' },
      { id: 'klepon', label: { id: 'Klepon', en: 'Klepon' }, artKey: 'food_klepon' },
    ],
    answerId: 'pempek',
  },

  // Region 3: Jakarta & Jawa Barat
  {
    id: 'exp-r3-1',
    regionId: 3,
    category: 'instrument',
    prompt: {
      id: 'Alat musik bambu dari Jawa Barat yang dimainkan dengan cara digoyang adalah...',
      en: 'Which bamboo instrument from West Java is played by shaking it?',
    },
    choices: [
      { id: 'angklung', label: { id: 'Angklung', en: 'Angklung' }, artKey: 'culture_angklung' },
      { id: 'sasando', label: { id: 'Sasando', en: 'Sasando' }, artKey: 'culture_sasando' },
      { id: 'tifa', label: { id: 'Tifa', en: 'Tifa' }, artKey: 'culture_tifa' },
    ],
    answerId: 'angklung',
  },
  {
    id: 'exp-r3-2',
    regionId: 3,
    category: 'fauna',
    prompt: {
      id: 'Satwa langka bercula satu yang dilindungi di ujung barat Pulau Jawa adalah...',
      en: 'Which rare one-horned animal is protected in western Java?',
    },
    choices: [
      { id: 'badak', label: { id: 'Badak Jawa', en: 'Javan Rhino' }, artKey: 'animal_badak' },
      { id: 'cenderawasih', label: { id: 'Cenderawasih', en: 'Bird of Paradise' }, artKey: 'animal_cenderawasih' },
      { id: 'enggang', label: { id: 'Burung Enggang', en: 'Hornbill' }, artKey: 'animal_enggang' },
    ],
    answerId: 'badak',
  },
  {
    id: 'exp-r3-3',
    regionId: 3,
    category: 'landmark',
    prompt: {
      id: 'Monumen tinggi berpuncak lidah api emas di Jakarta disebut...',
      en: 'What is the tall monument topped with a golden flame in Jakarta?',
    },
    choices: [
      { id: 'monas', label: { id: 'Monas', en: 'Monas' }, artKey: 'landmark_monas' },
      { id: 'borobudur', label: { id: 'Borobudur', en: 'Borobudur' }, artKey: 'landmark_borobudur' },
      { id: 'pinisi', label: { id: 'Perahu Pinisi', en: 'Pinisi Ship' }, artKey: 'culture_pinisi' },
    ],
    answerId: 'monas',
  },

  // Region 4: Jawa Tengah, Jogja & Jawa Timur
  {
    id: 'exp-r4-1',
    regionId: 4,
    category: 'landmark',
    prompt: {
      id: 'Candi Buddha megah dari batu ukir di Jawa Tengah adalah...',
      en: 'Which grand carved-stone Buddhist temple stands in Central Java?',
    },
    choices: [
      { id: 'borobudur', label: { id: 'Candi Borobudur', en: 'Borobudur Temple' }, artKey: 'landmark_borobudur' },
      { id: 'ulun-danu', label: { id: 'Pura Ulun Danu', en: 'Ulun Danu Temple' }, artKey: 'culture_penjor' },
      { id: 'toba', label: { id: 'Danau Toba', en: 'Lake Toba' }, artKey: 'landmark_toba' },
    ],
    answerId: 'borobudur',
  },
  {
    id: 'exp-r4-2',
    regionId: 4,
    category: 'instrument',
    prompt: {
      id: 'Pertunjukan cerita bayangan tradisional dari Jawa dan Yogyakarta disebut...',
      en: 'What is the traditional shadow puppet storytelling art of Java?',
    },
    choices: [
      { id: 'wayang', label: { id: 'Wayang Kulit', en: 'Wayang Kulit' }, artKey: 'culture_wayang' },
      { id: 'tifa', label: { id: 'Tifa', en: 'Tifa' }, artKey: 'culture_tifa' },
      { id: 'klotok', label: { id: 'Perahu Klotok', en: 'Klotok Boat' }, artKey: 'culture_klotok' },
    ],
    answerId: 'wayang',
  },
  {
    id: 'exp-r4-3',
    regionId: 4,
    category: 'geography',
    prompt: {
      id: 'Kue hijau berisi gula merah yang ditaburi kelapa parut dari Jawa adalah...',
      en: 'Which green Javanese rice ball is filled with sweet palm sugar and rolled in coconut?',
    },
    choices: [
      { id: 'klepon', label: { id: 'Klepon', en: 'Klepon' }, artKey: 'food_klepon' },
      { id: 'rendang', label: { id: 'Rendang', en: 'Rendang' }, artKey: 'food_rendang' },
      { id: 'soto', label: { id: 'Soto Banjar', en: 'Soto Banjar' }, artKey: 'food_soto_banjar' },
    ],
    answerId: 'klepon',
  },

  // Region 5: Bali
  {
    id: 'exp-r5-1',
    regionId: 5,
    category: 'fauna',
    prompt: {
      id: 'Burung berbulu putih dengan lingkar mata biru khas Pulau Bali adalah...',
      en: 'Which snow-white bird with a blue eye ring is native to Bali?',
    },
    choices: [
      { id: 'jalak-bali', label: { id: 'Jalak Bali', en: 'Bali Starling' }, artKey: 'animal_jalak_bali' },
      { id: 'nuri-raja', label: { id: 'Nuri Raja', en: 'King Parrot' }, artKey: 'animal_nuri_raja' },
      { id: 'kasuari', label: { id: 'Kasuari', en: 'Cassowary' }, artKey: 'animal_kasuari' },
    ],
    answerId: 'jalak-bali',
  },
  {
    id: 'exp-r5-2',
    regionId: 5,
    category: 'landmark',
    prompt: {
      id: 'Hiasan bambu melengkung berhias janur saat hari raya di Bali disebut...',
      en: 'What is the tall curved bamboo decoration adorned with palm leaves in Bali?',
    },
    choices: [
      { id: 'penjor', label: { id: 'Penjor', en: 'Penjor' }, artKey: 'culture_penjor' },
      { id: 'ulos', label: { id: 'Kain Ulos', en: 'Ulos Cloth' }, artKey: 'culture_ulos' },
      { id: 'honai', label: { id: 'Rumah Honai', en: 'Honai House' }, artKey: 'culture_honai' },
    ],
    answerId: 'penjor',
  },
  {
    id: 'exp-r5-3',
    regionId: 5,
    category: 'geography',
    prompt: {
      id: 'Hidangan sate khas Bali yang dililitkan pada batang serai adalah...',
      en: 'Which Balinese satay is wrapped around fragrant lemongrass sticks?',
    },
    choices: [
      { id: 'sate-lilit', label: { id: 'Sate Lilit', en: 'Sate Lilit' }, artKey: 'food_sate_lilit' },
      { id: 'coto', label: { id: 'Coto Makassar', en: 'Coto Makassar' }, artKey: 'food_coto_makassar' },
      { id: 'surabi', label: { id: 'Surabi', en: 'Surabi' }, artKey: 'food_surabi' },
    ],
    answerId: 'sate-lilit',
  },

  // Region 6: Nusa Tenggara (NTB & NTT)
  {
    id: 'exp-r6-1',
    regionId: 6,
    category: 'fauna',
    prompt: {
      id: 'Kadal terbesar di dunia yang hanya hidup di Nusa Tenggara Timur adalah...',
      en: 'Which is the largest lizard on Earth, native to East Nusa Tenggara?',
    },
    choices: [
      { id: 'komodo', label: { id: 'Komodo', en: 'Komodo Dragon' }, artKey: 'animal_komodo' },
      { id: 'badak', label: { id: 'Badak Jawa', en: 'Javan Rhino' }, artKey: 'animal_badak' },
      { id: 'tarsius', label: { id: 'Tarsius', en: 'Tarsier' }, artKey: 'animal_tarsius' },
    ],
    answerId: 'komodo',
  },
  {
    id: 'exp-r6-2',
    regionId: 6,
    category: 'instrument',
    prompt: {
      id: 'Alat musik petik dari Pulau Rote, NTT, yang berwadah daun lontar adalah...',
      en: 'Which plucked harp from Rote Island in NTT uses a palm-leaf resonator?',
    },
    choices: [
      { id: 'sasando', label: { id: 'Sasando', en: 'Sasando' }, artKey: 'culture_sasando' },
      { id: 'angklung', label: { id: 'Angklung', en: 'Angklung' }, artKey: 'culture_angklung' },
      { id: 'tifa', label: { id: 'Tifa', en: 'Tifa' }, artKey: 'culture_tifa' },
    ],
    answerId: 'sasando',
  },
  {
    id: 'exp-r6-3',
    regionId: 6,
    category: 'landmark',
    prompt: {
      id: 'Danau kawah tiga warna yang terkenal di Pulau Flores, NTT adalah...',
      en: 'What is the famous three-color crater lake on Flores Island?',
    },
    choices: [
      { id: 'kelimutu', label: { id: 'Danau Kelimutu', en: 'Lake Kelimutu' }, artKey: 'landmark_kelimutu' },
      { id: 'toba', label: { id: 'Danau Toba', en: 'Lake Toba' }, artKey: 'landmark_toba' },
      { id: 'monas', label: { id: 'Monas', en: 'Monas' }, artKey: 'landmark_monas' },
    ],
    answerId: 'kelimutu',
  },

  // Region 7: Kalimantan
  {
    id: 'exp-r7-1',
    regionId: 7,
    category: 'fauna',
    prompt: {
      id: 'Monyet berhidung panjang yang pandai berenang di sungai Kalimantan adalah...',
      en: 'Which long-nosed monkey is a great swimmer in Kalimantan rivers?',
    },
    choices: [
      { id: 'bekantan', label: { id: 'Bekantan', en: 'Proboscis Monkey' }, artKey: 'animal_bekantan' },
      { id: 'orangutan', label: { id: 'Orangutan Sumatra', en: 'Sumatran Orangutan' }, artKey: 'animal_orangutan' },
      { id: 'anoa', label: { id: 'Anoa', en: 'Anoa' }, artKey: 'animal_anoa' },
    ],
    answerId: 'bekantan',
  },
  {
    id: 'exp-r7-2',
    regionId: 7,
    category: 'fauna',
    prompt: {
      id: 'Burung berparuh besar melengkung yang menjadi lambang hutan Kalimantan adalah...',
      en: 'Which large-billed bird is a beloved symbol of Kalimantan forests?',
    },
    choices: [
      { id: 'enggang', label: { id: 'Burung Enggang', en: 'Hornbill' }, artKey: 'animal_enggang' },
      { id: 'jalak', label: { id: 'Jalak Bali', en: 'Bali Starling' }, artKey: 'animal_jalak_bali' },
      { id: 'cenderawasih', label: { id: 'Cenderawasih', en: 'Bird of Paradise' }, artKey: 'animal_cenderawasih' },
    ],
    answerId: 'enggang',
  },
  {
    id: 'exp-r7-3',
    regionId: 7,
    category: 'geography',
    prompt: {
      id: 'Perahu kayu sungai yang digunakan di pasar terapung Kalimantan disebut...',
      en: 'What wooden riverboat is used along Kalimantan rivers and floating markets?',
    },
    choices: [
      { id: 'klotok', label: { id: 'Perahu Klotok', en: 'Klotok Boat' }, artKey: 'culture_klotok' },
      { id: 'pinisi', label: { id: 'Perahu Pinisi', en: 'Pinisi Ship' }, artKey: 'culture_pinisi' },
      { id: 'gadang', label: { id: 'Rumah Gadang', en: 'Rumah Gadang' }, artKey: 'culture_rumah_gadang' },
    ],
    answerId: 'klotok',
  },

  // Region 8: Sulawesi
  {
    id: 'exp-r8-1',
    regionId: 8,
    category: 'landmark',
    prompt: {
      id: 'Kapal layar kayu tradisional kebanggaan pelaut Bugis-Makassar adalah...',
      en: 'Which traditional wooden sailing ship is built by Bugis-Makassar sailors?',
    },
    choices: [
      { id: 'pinisi', label: { id: 'Perahu Pinisi', en: 'Pinisi Schooner' }, artKey: 'culture_pinisi' },
      { id: 'klotok', label: { id: 'Perahu Klotok', en: 'Klotok Boat' }, artKey: 'culture_klotok' },
      { id: 'penjor', label: { id: 'Penjor', en: 'Penjor' }, artKey: 'culture_penjor' },
    ],
    answerId: 'pinisi',
  },
  {
    id: 'exp-r8-2',
    regionId: 8,
    category: 'fauna',
    prompt: {
      id: 'Kerbau mungil endemik yang hanya hidup di Pulau Sulawesi adalah...',
      en: 'Which miniature forest buffalo lives only on the island of Sulawesi?',
    },
    choices: [
      { id: 'anoa', label: { id: 'Anoa', en: 'Anoa' }, artKey: 'animal_anoa' },
      { id: 'harimau', label: { id: 'Harimau Sumatra', en: 'Sumatran Tiger' }, artKey: 'animal_harimau' },
      { id: 'komodo', label: { id: 'Komodo', en: 'Komodo Dragon' }, artKey: 'animal_komodo' },
    ],
    answerId: 'anoa',
  },
  {
    id: 'exp-r8-3',
    regionId: 8,
    category: 'geography',
    prompt: {
      id: 'Sup kuah rempah gurih khas Makassar, Sulawesi Selatan, adalah...',
      en: 'Which savory spiced soup comes from Makassar in South Sulawesi?',
    },
    choices: [
      { id: 'coto', label: { id: 'Coto Makassar', en: 'Coto Makassar' }, artKey: 'food_coto_makassar' },
      { id: 'bika', label: { id: 'Bika Ambon', en: 'Bika Ambon' }, artKey: 'food_bika_ambon' },
      { id: 'papeda', label: { id: 'Papeda', en: 'Papeda' }, artKey: 'food_papeda' },
    ],
    answerId: 'coto',
  },

  // Region 9: Maluku
  {
    id: 'exp-r9-1',
    regionId: 9,
    category: 'instrument',
    prompt: {
      id: 'Alat musik tabuh tradisional dari Maluku dan Papua disebut...',
      en: 'What is the traditional hand drum played in Maluku and Papua?',
    },
    choices: [
      { id: 'tifa', label: { id: 'Tifa', en: 'Tifa Drum' }, artKey: 'culture_tifa' },
      { id: 'angklung', label: { id: 'Angklung', en: 'Angklung' }, artKey: 'culture_angklung' },
      { id: 'sasando', label: { id: 'Sasando', en: 'Sasando' }, artKey: 'culture_sasando' },
    ],
    answerId: 'tifa',
  },
  {
    id: 'exp-r9-2',
    regionId: 9,
    category: 'fauna',
    prompt: {
      id: 'Burung paruh bengkok berwarna merah-hijau cerah dari Maluku adalah...',
      en: 'Which bright red and green parrot is native to Maluku?',
    },
    choices: [
      { id: 'nuri-raja', label: { id: 'Burung Nuri Raja', en: 'Moluccan King Parrot' }, artKey: 'animal_nuri_raja' },
      { id: 'merak', label: { id: 'Merak Hijau', en: 'Green Peafowl' }, artKey: 'animal_merak' },
      { id: 'elang', label: { id: 'Elang Jawa', en: 'Javan Hawk-Eagle' }, artKey: 'animal_elang' },
    ],
    answerId: 'nuri-raja',
  },
  {
    id: 'exp-r9-3',
    regionId: 9,
    category: 'geography',
    prompt: {
      id: 'Maluku terkenal sejak dahulu di seluruh dunia sebagai kepulauan penghasil...',
      en: 'Maluku has been famous worldwide for centuries as the islands of...',
    },
    choices: [
      { id: 'rempah', label: { id: 'Cengkeh & Pala', en: 'Cloves & Nutmeg' }, artKey: 'culture_tifa' },
      { id: 'batik', label: { id: 'Wayang Kulit', en: 'Wayang Kulit' }, artKey: 'culture_wayang' },
      { id: 'ulos', label: { id: 'Kain Ulos', en: 'Ulos Cloth' }, artKey: 'culture_ulos' },
    ],
    answerId: 'rempah',
  },

  // Region 10: Papua
  {
    id: 'exp-r10-1',
    regionId: 10,
    category: 'fauna',
    prompt: {
      id: 'Burung berbulu emas nan anggun yang dijuluki burung surga dari Papua adalah...',
      en: 'Which golden-plumed bird from Papua is called the Bird of Paradise?',
    },
    choices: [
      { id: 'cenderawasih', label: { id: 'Burung Cenderawasih', en: 'Bird of Paradise' }, artKey: 'animal_cenderawasih' },
      { id: 'jalak', label: { id: 'Jalak Bali', en: 'Bali Starling' }, artKey: 'animal_jalak_bali' },
      { id: 'enggang', label: { id: 'Burung Enggang', en: 'Hornbill' }, artKey: 'animal_enggang' },
    ],
    answerId: 'cenderawasih',
  },
  {
    id: 'exp-r10-2',
    regionId: 10,
    category: 'landmark',
    prompt: {
      id: 'Rumah adat beratap jerami bundar yang hangat di pegunungan Papua disebut...',
      en: 'What is the warm round thatched traditional house of highland Papua?',
    },
    choices: [
      { id: 'honai', label: { id: 'Rumah Honai', en: 'Honai House' }, artKey: 'culture_honai' },
      { id: 'gadang', label: { id: 'Rumah Gadang', en: 'Rumah Gadang' }, artKey: 'culture_rumah_gadang' },
      { id: 'monas', label: { id: 'Monas', en: 'Monas' }, artKey: 'landmark_monas' },
    ],
    answerId: 'honai',
  },
  {
    id: 'exp-r10-3',
    regionId: 10,
    category: 'geography',
    prompt: {
      id: 'Makanan pokok lembut dari tepung sagu khas Papua dan Maluku adalah...',
      en: 'Which silky staple dish made from sago palm is enjoyed in Papua and Maluku?',
    },
    choices: [
      { id: 'papeda', label: { id: 'Papeda', en: 'Papeda' }, artKey: 'food_papeda' },
      { id: 'rendang', label: { id: 'Rendang', en: 'Rendang' }, artKey: 'food_rendang' },
      { id: 'surabi', label: { id: 'Surabi', en: 'Surabi' }, artKey: 'food_surabi' },
    ],
    answerId: 'papeda',
  },
] as const;
