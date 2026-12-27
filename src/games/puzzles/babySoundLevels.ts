import type { BilingualText } from '../../types/game';

export type BabySoundCategory = 'animals' | 'vehicles' | 'music';

export interface BabySoundItem {
  id: string;
  emoji: string;
  label: BilingualText;
  soundWord: BilingualText;
  color: string;
  dark: string;
  synth: 'cat' | 'cow' | 'duck' | 'rooster' | 'dog' | 'goat' | 'tiger' | 'bird' | 'car' | 'motor' | 'train' | 'plane' | 'ship' | 'ambulance' | 'bike' | 'bell' | 'angklung' | 'drum';
}

export interface BabySoundLevelSpec {
  id: string;
  category: BabySoundCategory;
  title: BilingualText;
  subtitle: BilingualText;
  items: BabySoundItem[];
}

export const BABY_SOUND_LEVELS: readonly BabySoundLevelSpec[] = [
  {
    id: 'baby-animals-1',
    category: 'animals',
    title: { id: 'Suara Binatang Lucu!', en: 'Cute Animal Sounds!' },
    subtitle: { id: 'Ketuk gambarnya untuk dengar suaranya!', en: 'Tap any picture to hear its sound!' },
    items: [
      { id: 'cat', emoji: '🐱', label: { id: 'Kucing', en: 'Cat' }, soundWord: { id: 'Meong! Meong!', en: 'Meow! Meow!' }, color: '#FFB703', dark: '#D49200', synth: 'cat' },
      { id: 'cow', emoji: '🐮', label: { id: 'Sapi', en: 'Cow' }, soundWord: { id: 'Mooo! Mooo!', en: 'Mooo! Mooo!' }, color: '#2CB67D', dark: '#198457', synth: 'cow' },
      { id: 'duck', emoji: '🦆', label: { id: 'Bebek', en: 'Duck' }, soundWord: { id: 'Kwek! Kwek!', en: 'Quack! Quack!' }, color: '#29B6F6', dark: '#0B7DB3', synth: 'duck' },
      { id: 'rooster', emoji: '🐓', label: { id: 'Ayam', en: 'Rooster' }, soundWord: { id: 'Kukuruyuk!', en: 'Cock-a-doodle-doo!' }, color: '#FF6E42', dark: '#CC481F', synth: 'rooster' },
      { id: 'dog', emoji: '🐶', label: { id: 'Anjing', en: 'Dog' }, soundWord: { id: 'Guk! Guk!', en: 'Woof! Woof!' }, color: '#9C7CF4', dark: '#6B4AC7', synth: 'dog' },
      { id: 'goat', emoji: '🐐', label: { id: 'Kambing', en: 'Goat' }, soundWord: { id: 'Mbee! Mbee!', en: 'Baa! Baa!' }, color: '#EC5B8A', dark: '#C22C62', synth: 'goat' },
    ],
  },
  {
    id: 'baby-vehicles-1',
    category: 'vehicles',
    title: { id: 'Suara Mobil & Kendaraan!', en: 'Car & Vehicle Sounds!' },
    subtitle: { id: 'Ketuk mobil, kereta, atau pesawat!', en: 'Tap a car, train, or airplane!' },
    items: [
      { id: 'car', emoji: '🚗', label: { id: 'Mobil', en: 'Car' }, soundWord: { id: 'Tin! Tin!', en: 'Beep! Beep!' }, color: '#FF6E42', dark: '#CC481F', synth: 'car' },
      { id: 'motor', emoji: '🛵', label: { id: 'Motor', en: 'Scooter' }, soundWord: { id: 'Brem! Brem!', en: 'Vroom! Vroom!' }, color: '#FFB703', dark: '#D49200', synth: 'motor' },
      { id: 'train', emoji: '🚂', label: { id: 'Kereta', en: 'Train' }, soundWord: { id: 'Tut! Tut! Gujes-gujes!', en: 'Choo! Choo!' }, color: '#2CB67D', dark: '#198457', synth: 'train' },
      { id: 'plane', emoji: '✈️', label: { id: 'Pesawat', en: 'Airplane' }, soundWord: { id: 'Wuuush! Terbang tinggi!', en: 'Whoooosh! Flying high!' }, color: '#29B6F6', dark: '#0B7DB3', synth: 'plane' },
      { id: 'ship', emoji: '🚢', label: { id: 'Kapal', en: 'Ship' }, soundWord: { id: 'Tooot! Tooot!', en: 'Tooot! Tooot!' }, color: '#3B6F9C', dark: '#23496B', synth: 'ship' },
      { id: 'ambulance', emoji: '🚑', label: { id: 'Ambulans', en: 'Ambulance' }, soundWord: { id: 'Ngiung! Ngiung!', en: 'Wee-woo! Wee-woo!' }, color: '#E63946', dark: '#A61E2A', synth: 'ambulance' },
    ],
  },
  {
    id: 'baby-animals-2',
    category: 'animals',
    title: { id: 'Satwa Hutan Nusantara!', en: 'Forest Animal Friends!' },
    subtitle: { id: 'Sapa teman satwa dari Indonesia!', en: 'Say hello to Indonesian animals!' },
    items: [
      { id: 'tiger', emoji: '🐯', label: { id: 'Harimau', en: 'Tiger' }, soundWord: { id: 'Aum! Aum!', en: 'Roar! Roar!' }, color: '#F59E0B', dark: '#B45309', synth: 'tiger' },
      { id: 'bird', emoji: '🐦', label: { id: 'Burung', en: 'Bird' }, soundWord: { id: 'Cit! Cit! Cuit!', en: 'Tweet! Tweet!' }, color: '#29B6F6', dark: '#0B7DB3', synth: 'bird' },
      { id: 'duck2', emoji: '🐥', label: { id: 'Anak Ayam', en: 'Chick' }, soundWord: { id: 'Ciap! Ciap!', en: 'Cheep! Cheep!' }, color: '#FFCA3A', dark: '#D49200', synth: 'bird' },
      { id: 'bike', emoji: '🚲', label: { id: 'Sepeda', en: 'Bicycle' }, soundWord: { id: 'Kring! Kring!', en: 'Ring! Ring!' }, color: '#2CB67D', dark: '#198457', synth: 'bike' },
      { id: 'angklung', emoji: '🎋', label: { id: 'Angklung', en: 'Angklung' }, soundWord: { id: 'Klung! Klung!', en: 'Ting! Ting!' }, color: '#84CC16', dark: '#4D7C0F', synth: 'angklung' },
      { id: 'drum', emoji: '🥁', label: { id: 'Kendang', en: 'Drum' }, soundWord: { id: 'Dug! Dug! Tak!', en: 'Boom! Boom!' }, color: '#EC5B8A', dark: '#C22C62', synth: 'drum' },
    ],
  },
];

export function playBabySynthSound(kind: BabySoundItem['synth']): void {
  if (typeof window === 'undefined') return;
  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;

  try {
    const ctx = new Ctx();
    const now = ctx.currentTime;
    const tone = (f1: number, f2: number, start: number, dur: number, type: OscillatorType = 'sine', gainVal = 0.16) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, now + start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), now + start + dur);
      g.gain.setValueAtTime(0.0001, now + start);
      g.gain.linearRampToValueAtTime(gainVal, now + start + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.04);
    };

    switch (kind) {
      case 'cat': // Soft meow sweep
        tone(540, 860, 0, 0.22, 'triangle', 0.14);
        tone(860, 460, 0.2, 0.28, 'triangle', 0.12);
        break;
      case 'cow': // Warm low moo
        tone(175, 145, 0, 0.65, 'sawtooth', 0.07);
        break;
      case 'duck': // Quack quack
        tone(680, 420, 0, 0.14, 'square', 0.07);
        tone(660, 390, 0.19, 0.14, 'square', 0.07);
        break;
      case 'rooster':
        tone(620, 920, 0, 0.16, 'triangle', 0.12);
        tone(900, 720, 0.18, 0.16, 'triangle', 0.12);
        tone(760, 1080, 0.36, 0.32, 'triangle', 0.12);
        break;
      case 'dog':
        tone(340, 220, 0, 0.12, 'sawtooth', 0.08);
        tone(360, 210, 0.18, 0.13, 'sawtooth', 0.08);
        break;
      case 'goat':
        tone(420, 460, 0, 0.12, 'triangle', 0.12);
        tone(460, 400, 0.13, 0.12, 'triangle', 0.12);
        tone(400, 440, 0.26, 0.15, 'triangle', 0.12);
        break;
      case 'tiger':
        tone(145, 92, 0, 0.45, 'sawtooth', 0.09);
        break;
      case 'bird':
        tone(1280, 1780, 0, 0.1, 'sine', 0.12);
        tone(1420, 1980, 0.14, 0.11, 'sine', 0.12);
        break;
      case 'car': // Tin-tin horn!
        tone(490, 490, 0, 0.16, 'triangle', 0.14);
        tone(490, 490, 0.22, 0.2, 'triangle', 0.14);
        break;
      case 'motor': // Vroom-vroom!
        tone(110, 230, 0, 0.24, 'sawtooth', 0.07);
        tone(220, 150, 0.26, 0.26, 'sawtooth', 0.06);
        break;
      case 'train': // Tut-tut!
        tone(370, 370, 0, 0.26, 'triangle', 0.13);
        tone(440, 440, 0.0, 0.26, 'sine', 0.1);
        tone(370, 370, 0.34, 0.32, 'triangle', 0.13);
        break;
      case 'plane':
        tone(240, 520, 0, 0.36, 'sine', 0.1);
        tone(520, 220, 0.36, 0.4, 'sine', 0.08);
        break;
      case 'ship': // Deep horn
        tone(160, 152, 0, 0.55, 'triangle', 0.14);
        tone(240, 228, 0, 0.55, 'sine', 0.08);
        break;
      case 'ambulance': // Gentle wee-woo
        tone(620, 880, 0, 0.26, 'sine', 0.1);
        tone(880, 620, 0.26, 0.26, 'sine', 0.1);
        break;
      case 'bike':
      case 'bell':
        tone(1320, 1320, 0, 0.12, 'sine', 0.12);
        tone(1568, 1568, 0.08, 0.22, 'sine', 0.12);
        break;
      case 'angklung':
        tone(523.25, 523.25, 0, 0.2, 'triangle', 0.13);
        tone(659.25, 659.25, 0.07, 0.22, 'triangle', 0.12);
        break;
      case 'drum':
        tone(160, 65, 0, 0.18, 'sine', 0.22);
        tone(150, 60, 0.22, 0.18, 'sine', 0.2);
        break;
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1200);
  } catch {
    // Graceful fallback if audio context blocked
  }
}
