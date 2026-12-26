import { useEffect, useState, type JSX } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Star, Sparkles, Volume2 } from 'lucide-react';
import { NusantaraArt } from '../../components/illustrations/NusantaraArt';
import { audioManager } from '../../audio/audioManager';
import type { Language } from '../../types/game';

interface JungleFruit {
  id: number;
  artKey: 'fruit_pisang' | 'fruit_mangga';
  leftPct: number;
  picked: boolean;
}

const COUNT_WORDS = {
  id: ['Satu!', 'Dua!', 'Tiga!', 'Empat!', 'Lima!'],
  en: ['One!', 'Two!', 'Three!', 'Four!', 'Five!'],
};

export function SumatraRainforestGame({
  language,
  onExit,
  onVictory,
}: {
  language: Language;
  onExit: () => void;
  onVictory: () => void;
}): JSX.Element {
  const isId = language === 'id';
  const [fruits, setFruits] = useState<JungleFruit[]>([
    { id: 1, artKey: 'fruit_pisang', leftPct: 16, picked: false },
    { id: 2, artKey: 'fruit_mangga', leftPct: 34, picked: false },
    { id: 3, artKey: 'fruit_pisang', leftPct: 52, picked: false },
    { id: 4, artKey: 'fruit_mangga', leftPct: 70, picked: false },
    { id: 5, artKey: 'fruit_pisang', leftPct: 86, picked: false },
  ]);
  const [fedCount, setFedCount] = useState(0);
  const [chewing, setChewing] = useState(false);
  const [tigerWave, setTigerWave] = useState(false);
  const [popText, setPopText] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    void audioManager.speak({
      text: isId
        ? 'Yuk ketuk pisang dan mangga di pohon untuk memberi makan Orangutan!'
        : 'Tap the bananas and mangoes on the tree to feed the baby Orangutan!',
      lang: language,
    });
  }, [isId, language]);

  const handleFeedFruit = (fruit: JungleFruit) => {
    if (fruit.picked || finished) return;
    audioManager.unlock();
    audioManager.playSfx('pop');

    setFruits((prev) => prev.map((f) => (f.id === fruit.id ? { ...f, picked: true } : f)));
    const nextCount = fedCount + 1;
    setFedCount(nextCount);
    setChewing(true);

    const word = COUNT_WORDS[language][nextCount - 1] ?? `${nextCount}!`;
    setPopText(word);
    void audioManager.speak({
      key: `number_${nextCount}`,
      text: `${word} ${isId ? 'Nyam nyam!' : 'Yummy!'}`,
      lang: language,
    });

    window.setTimeout(() => setChewing(false), 750);
    window.setTimeout(() => setPopText(null), 950);

    if (nextCount >= 5) {
      window.setTimeout(() => {
        audioManager.playSfx('celebrate');
        setFinished(true);
        onVictory();
      }, 900);
    }
  };

  return (
    <div
      className="relative w-full h-[100dvh] overflow-hidden select-none flex flex-col justify-between"
      style={{
        background:
          'linear-gradient(180deg, #6FD0FF 0%, #B8EDFF 38%, #7FD87A 64%, #49AD4B 100%)',
      }}
    >
      {/* Sunlit Canopy Background Artwork */}
      <svg
        viewBox="0 0 800 500"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        {/* Warm sun & glow */}
        <circle cx="670" cy="88" r="68" fill="#FFF3B0" opacity="0.55" />
        <circle cx="670" cy="88" r="42" fill="#FFE066" />
        {/* Soft sunlit mountains (Bukit Barisan Sumatra) */}
        <path d="M-20 330 Q140 200 310 310 Q520 175 820 330 L820 500 L-20 500 Z" fill="#5FC467" />
        <path d="M-20 370 Q210 285 450 365 Q650 310 820 375 L820 500 L-20 500 Z" fill="#42A94B" />
        {/* Sparkling forest river */}
        <path d="M0 445 Q240 410 470 445 Q660 472 800 435 L800 500 L0 500 Z" fill="#29C2D1" opacity="0.85" />
        {/* Overhead tropical branch */}
        <path d="M-20 72 Q260 112 520 82 Q690 66 820 96" stroke="#8C582B" strokeWidth="20" strokeLinecap="round" fill="none" />
        <ellipse cx="90" cy="60" rx="95" ry="38" fill="#329944" />
        <ellipse cx="290" cy="72" rx="115" ry="42" fill="#3BAE4F" />
        <ellipse cx="520" cy="58" rx="110" ry="40" fill="#329944" />
        <ellipse cx="720" cy="68" rx="100" ry="38" fill="#2A8A3C" />
      </svg>

      {/* Top HUD */}
      <div className="relative z-20 flex items-center justify-between gap-2 px-4 pt-3 max-w-3xl w-full mx-auto">
        <button
          type="button"
          onClick={() => {
            audioManager.playSfx('tap');
            onExit();
          }}
          className="btn-toy-cloud w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer"
          aria-label={isId ? 'Kembali' : 'Back'}
        >
          <Home className="w-6 h-6 text-[#2CB67D]" />
        </button>

        <div className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/92 shadow-md border-2 border-white">
          {[0, 1, 2, 3, 4].map((i) => (
            <Star
              key={i}
              className="w-6 h-6 transition-transform"
              fill={i < fedCount ? '#FFCA3A' : '#E2EEF4'}
              color={i < fedCount ? '#D99B00' : '#B5CBD8'}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            audioManager.playSfx('tap');
            void audioManager.speak({
              text: isId
                ? 'Ketuk buah pisang dan mangga untuk Orangutan!'
                : 'Tap bananas and mangoes for the baby Orangutan!',
              lang: language,
            });
          }}
          className="btn-toy-sun w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer"
          aria-label={isId ? 'Suara' : 'Sound'}
        >
          <Volume2 className="w-6 h-6" />
        </button>
      </div>

      {/* Hanging Juicy 3D Clay Fruits swaying on jungle vines */}
      <div className="relative z-20 w-full max-w-3xl mx-auto h-40 sm:h-44">
        {fruits.map((fruit, idx) => (
          <AnimatePresence key={fruit.id}>
            {!fruit.picked && (
              <motion.button
                type="button"
                initial={{ y: -20, opacity: 0 }}
                animate={{
                  y: [0, 8, 0],
                  rotate: [-4, 4, -4],
                  opacity: 1,
                }}
                exit={{ y: 200, scale: 0.35, opacity: 0 }}
                transition={{
                  y: { duration: 2.4 + idx * 0.25, repeat: Infinity, ease: 'easeInOut' },
                  rotate: { duration: 2.8 + idx * 0.2, repeat: Infinity, ease: 'easeInOut' },
                }}
                onClick={() => handleFeedFruit(fruit)}
                style={{ left: `${fruit.leftPct}%` }}
                className="absolute top-4 -translate-x-1/2 cursor-pointer active:scale-90 touch-tier-2"
                aria-label={fruit.artKey === 'fruit_pisang' ? 'Pisang' : 'Mangga'}
              >
                <div className="w-1 h-8 bg-[#329944] mx-auto -mb-2 rounded-full" />
                <NusantaraArt artKey={fruit.artKey} className="w-20 h-20 sm:w-24 sm:h-24" />
              </motion.button>
            )}
          </AnimatePresence>
        ))}
      </div>

      {/* Interactive Living 3D Clay Animals on the Forest Floor */}
      <div className="relative z-20 w-full max-w-3xl mx-auto flex items-end justify-around pb-7 px-4">
        {/* Friendly Sumatra Tiger Cub friend (tap to hear roar!) */}
        <motion.button
          type="button"
          animate={tigerWave ? { y: [0, -24, 0], scale: [1, 1.12, 1] } : { y: [0, -4, 0] }}
          transition={{ duration: tigerWave ? 0.5 : 3.2, repeat: tigerWave ? 0 : Infinity }}
          onClick={() => {
            audioManager.unlock();
            audioManager.playSfx('tap');
            setTigerWave(true);
            void audioManager.speak({
              key: 'animal_harimau_cue',
              text: isId ? 'Grrr! Harimau Sumatra!' : 'Roar! Sumatran Tiger!',
              lang: language,
            });
            window.setTimeout(() => setTigerWave(false), 650);
          }}
          className="cursor-pointer flex flex-col items-center"
          aria-label={isId ? 'Harimau Sumatra' : 'Sumatran Tiger'}
        >
          <NusantaraArt artKey="animal_harimau" className="w-24 h-24 sm:w-32 sm:h-32" />
        </motion.button>

        {/* Star Character: Hungry Baby Orangutan */}
        <div className="relative flex flex-col items-center">
          <AnimatePresence>
            {popText && (
              <motion.div
                initial={{ scale: 0.5, y: 10, opacity: 0 }}
                animate={{ scale: 1.1, y: -18, opacity: 1 }}
                exit={{ opacity: 0, y: -36 }}
                className="absolute -top-12 px-4 py-1.5 rounded-full bg-[#FFCA3A] text-[#2B2108] text-xl font-bold shadow-lg border-2 border-white whitespace-nowrap"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {popText}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            animate={
              chewing
                ? { scale: [1, 1.16, 0.94, 1.1, 1], y: [0, -18, 0] }
                : { y: [0, -6, 0] }
            }
            transition={{ duration: chewing ? 0.65 : 2.6, repeat: chewing ? 0 : Infinity }}
            onClick={() => {
              audioManager.unlock();
              audioManager.playSfx('tap');
              void audioManager.speak({
                key: 'animal_orangutan_cue',
                text: isId ? 'Uu-aa! Halo Orangutan!' : 'Ooh-aah! Hello Orangutan!',
                lang: language,
              });
            }}
            className="cursor-pointer"
            aria-label="Orangutan"
          >
            <NusantaraArt artKey="animal_orangutan" className="w-36 h-36 sm:w-44 sm:h-44" />
          </motion.button>
        </div>
      </div>

      {/* Victory Overlay */}
      <AnimatePresence>
        {finished && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-40 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(20, 75, 42, 0.55)', backdropFilter: 'blur(6px)' }}
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-sm rounded-[32px] bg-white p-7 text-center shadow-2xl border-4 border-[#FFE066] space-y-4"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#FFF3C4] text-[#D99B00] mx-auto">
                <Sparkles className="w-9 h-9" />
              </div>
              <h2
                className="text-3xl font-bold text-[#1F2E3D]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {isId ? 'Orangutan Kenyang!' : 'Happy Orangutan!'}
              </h2>
              <p className="text-sm font-semibold text-[#4F657A]">
                {isId
                  ? 'Terima kasih sudah memberi makan buah-buah segar di Hutan Sumatra!'
                  : 'Thank you for sharing fresh tropical fruit in the Sumatran rainforest!'}
              </p>
              <button
                type="button"
                onClick={() => {
                  audioManager.playSfx('tap');
                  onExit();
                }}
                className="btn-toy-mint w-full py-4 rounded-2xl text-lg font-bold cursor-pointer"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {isId ? 'Kembali ke Peta 3D' : 'Back to 3D Map'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
