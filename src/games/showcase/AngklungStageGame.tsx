import { useEffect, useRef, useState, type JSX } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Music, Sparkles, Star } from 'lucide-react';
import { audioManager } from '../../audio/audioManager';
import type { Language } from '../../types/game';

const TUBES = [
  { id: 0, note: 'Do', color: '#FF6E42', dark: '#C9441D', height: 'h-52 sm:h-60' },
  { id: 1, note: 'Re', color: '#FFCA3A', dark: '#CC9200', height: 'h-48 sm:h-56' },
  { id: 2, note: 'Mi', color: '#38C97E', dark: '#1E8E55', height: 'h-44 sm:h-52' },
  { id: 3, note: 'Sol', color: '#29B6F6', dark: '#0B7DB3', height: 'h-40 sm:h-48' },
  { id: 4, note: 'La', color: '#9C7CF4', dark: '#6B4AC7', height: 'h-36 sm:h-44' },
] as const;

const MELODIES = [
  [0, 1, 2],
  [2, 3, 4],
  [0, 2, 4, 2],
] as const;

export function AngklungStageGame({
  language,
  onExit,
  onVictory,
}: {
  language: Language;
  onExit: () => void;
  onVictory: () => void;
}): JSX.Element {
  const isId = language === 'id';
  const [roundIdx, setRoundIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [litTube, setLitTube] = useState<number | null>(null);
  const [shakingTube, setShakingTube] = useState<number | null>(null);
  const [isDemoing, setIsDemoing] = useState(true);
  const [finished, setFinished] = useState(false);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const playDemo = (rIdx: number) => {
    clearTimers();
    const seq = MELODIES[rIdx];
    if (!seq) return;
    setIsDemoing(true);
    setStepIdx(0);

    seq.forEach((tubeId, i) => {
      const t1 = window.setTimeout(() => {
        setLitTube(tubeId);
        audioManager.playAngklung(tubeId);
      }, 450 + i * 560);
      const t2 = window.setTimeout(() => {
        setLitTube(null);
      }, 450 + i * 560 + 360);
      timersRef.current.push(t1, t2);
    });

    const tEnd = window.setTimeout(() => {
      setIsDemoing(false);
    }, 450 + seq.length * 560 + 180);
    timersRef.current.push(tEnd);
  };

  useEffect(() => {
    playDemo(0);
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTapTube = (tubeId: number) => {
    if (finished) return;
    audioManager.unlock();
    audioManager.playAngklung(tubeId);
    setShakingTube(tubeId);
    const tShake = window.setTimeout(() => setShakingTube(null), 320);
    timersRef.current.push(tShake);

    if (isDemoing) return;

    const seq = MELODIES[roundIdx];
    if (tubeId === seq[stepIdx]) {
      const nextStep = stepIdx + 1;
      if (nextStep >= seq.length) {
        audioManager.playSfx('success');
        const nextRound = roundIdx + 1;
        if (nextRound >= MELODIES.length) {
          setFinished(true);
          audioManager.playSfx('celebrate');
          onVictory();
        } else {
          setRoundIdx(nextRound);
          const tNext = window.setTimeout(() => playDemo(nextRound), 750);
          timersRef.current.push(tNext);
        }
      } else {
        setStepIdx(nextStep);
      }
    } else {
      audioManager.playSfx('gentle-nudge');
      const tReplay = window.setTimeout(() => playDemo(roundIdx), 550);
      timersRef.current.push(tReplay);
    }
  };

  return (
    <div
      className="relative w-full h-[100dvh] overflow-hidden select-none flex flex-col justify-between"
      style={{
        background:
          'linear-gradient(180deg, #FFE69A 0%, #FFB87A 32%, #6AC8E6 65%, #1E9BB8 100%)',
      }}
    >
      {/* Golden Sunrise over Lake Toba Scenery */}
      <svg
        viewBox="0 0 800 500"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <circle cx="400" cy="185" r="95" fill="#FFF7CC" opacity="0.7" />
        <circle cx="400" cy="185" r="56" fill="#FFE066" />
        <path d="M-20 310 Q160 190 360 285 Q580 180 820 310 L820 500 L-20 500 Z" fill="#4E9E6E" />
        <path d="M0 325 Q400 300 800 325 L800 500 L0 500 Z" fill="#23A8C7" />
        <path d="M120 385 Q260 375 400 385 T680 385" stroke="#FFFFFF" strokeWidth="4" strokeOpacity="0.45" fill="none" strokeLinecap="round" />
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
          <Home className="w-6 h-6 text-[#FF6E42]" />
        </button>

        <div className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/92 shadow-md border-2 border-white">
          {MELODIES.map((_, i) => (
            <Star
              key={i}
              className="w-6 h-6"
              fill={i < roundIdx || finished ? '#FFCA3A' : '#E2EEF4'}
              color={i < roundIdx || finished ? '#D99B00' : '#B5CBD8'}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => playDemo(roundIdx)}
          className="btn-toy-sun px-3.5 h-12 rounded-2xl inline-flex items-center gap-1.5 font-bold text-sm cursor-pointer"
        >
          <Music className="w-5 h-5" />
          <span className="hidden sm:inline">{isId ? 'Dengar' : 'Listen'}</span>
        </button>
      </div>

      {/* Status Pill */}
      <div className="relative z-20 text-center px-4">
        <div
          className="inline-block px-5 py-2 rounded-full bg-white/92 shadow-md text-base sm:text-lg font-bold text-[#1F2E3D]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {isDemoing
            ? isId
              ? 'Dengarkan nada Angklung...'
              : 'Listen to the Angklung notes...'
            : isId
              ? 'Giliranmu! Ketuk bambu yang menyala!'
              : 'Your turn! Tap the glowing bamboo!'}
        </div>
      </div>

      {/* Carved Wooden Bamboo Angklung Rack */}
      <div className="relative z-20 w-full max-w-xl mx-auto px-3 pb-8">
        {/* Top Bamboo Crossbar */}
        <div
          className="w-full h-5 rounded-full mb-[-12px] relative z-10 shadow-md"
          style={{
            background: 'linear-gradient(180deg, #E2A96B 0%, #B37237 100%)',
            border: '2px solid #8C5320',
          }}
        />
        <div className="flex items-end justify-center gap-2 sm:gap-4 px-2 pt-3 pb-4 rounded-b-[32px] bg-white/30 backdrop-blur-sm border-x-4 border-b-4 border-[#B37237]">
          {TUBES.map((tube) => {
            const isLit = litTube === tube.id;
            const isShaking = shakingTube === tube.id;
            return (
              <motion.button
                key={tube.id}
                type="button"
                animate={
                  isShaking
                    ? { rotate: [-9, 9, -6, 6, 0], scale: [1, 1.07, 1] }
                    : isLit
                      ? { scale: 1.1, y: -10 }
                      : { scale: 1, y: 0 }
                }
                transition={{ duration: 0.28 }}
                onClick={() => handleTapTube(tube.id)}
                className={`flex-1 max-w-[88px] ${tube.height} rounded-3xl flex flex-col items-center justify-between py-4 px-2 cursor-pointer relative`}
                style={{
                  background: `linear-gradient(180deg, ${tube.color} 0%, ${tube.dark} 100%)`,
                  boxShadow: isLit
                    ? `0 0 0 5px #FFF7CC, 0 0 28px #FFE066, 0 8px 0 ${tube.dark}`
                    : `0 6px 0 ${tube.dark}, 0 12px 18px rgba(0,0,0,0.22), inset 0 3px 0 rgba(255,255,255,0.45)`,
                }}
                aria-label={`Angklung ${tube.note}`}
              >
                <div className="w-7 h-2.5 rounded-full bg-white/50" />
                <span
                  className="text-lg sm:text-xl font-bold text-white drop-shadow"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {tube.note}
                </span>
                <div className="w-3/4 h-2 rounded-full bg-black/15" />
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Victory Overlay */}
      <AnimatePresence>
        {finished && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-40 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(20, 62, 82, 0.55)', backdropFilter: 'blur(6px)' }}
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
                {isId ? 'Musik Merdu!' : 'Lovely Melody!'}
              </h2>
              <p className="text-sm font-semibold text-[#4F657A]">
                {isId
                  ? 'Kamu berhasil memainkan melodi Angklung Nusantara!'
                  : 'You played the traditional Nusantara Angklung melody!'}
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
