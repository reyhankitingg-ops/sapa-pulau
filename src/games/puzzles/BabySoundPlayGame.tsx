import { useEffect, useRef, useState, type JSX } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, RotateCcw, Sparkles, Star, Volume2 } from 'lucide-react';
import { audioManager } from '../../audio/audioManager';
import { NusantaraBackdrop } from '../../components/NusantaraBackdrop';
import type { Language } from '../../types/game';
import { playBabySynthSound, type BabySoundItem, type BabySoundLevelSpec } from './babySoundLevels';

export function BabySoundPlayGame({
  level,
  language,
  onExit,
  onNext,
  onComplete,
}: {
  level: BabySoundLevelSpec;
  language: Language;
  onExit: () => void;
  onNext?: () => void;
  onComplete: (starsEarned: number) => void;
}): JSX.Element {
  const isId = language === 'id';
  const [heardIds, setHeardIds] = useState<string[]>([]);
  const [activeItem, setActiveItem] = useState<BabySoundItem | null>(null);
  const [won, setWon] = useState(false);
  const speakTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (speakTimerRef.current !== null) {
        window.clearTimeout(speakTimerRef.current);
      }
      audioManager.stopSpeech();
    };
  }, []);

  const handleTapItem = (item: BabySoundItem) => {
    if (speakTimerRef.current !== null) {
      window.clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    audioManager.stopSpeech();
    audioManager.unlock();
    playBabySynthSound(item.synth);
    setActiveItem(item);
    speakTimerRef.current = window.setTimeout(() => {
      speakTimerRef.current = null;
      void audioManager.speak({
        key: `baby_${item.id}`,
        text: `${item.label[language]}! ${item.soundWord[language]}`,
        lang: language,
      });
    }, 320);

    setHeardIds((prev) => {
      if (prev.includes(item.id)) return prev;
      const next = [...prev, item.id];
      if (next.length >= level.items.length && !won) {
        window.setTimeout(() => {
          setWon(true);
          audioManager.playSfx('celebrate');
          onComplete(3);
        }, 900);
      }
      return next;
    });
  };

  const reset = () => {
    audioManager.playSfx('tap');
    setHeardIds([]);
    setActiveItem(null);
    setWon(false);
  };

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col overflow-x-hidden overflow-y-auto select-none">
      <NusantaraBackdrop scene="archipelago-hub" className="fixed inset-0 w-full h-full pointer-events-none" />

      {/* Header */}
      <header className="relative z-20 w-full max-w-2xl mx-auto px-3 pt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            audioManager.playSfx('tap');
            onExit();
          }}
          className="btn-toy-cloud w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer shrink-0"
          aria-label={isId ? 'Kembali' : 'Back'}
        >
          <Home className="w-6 h-6 text-[#FF6E42]" />
        </button>

        <div className="min-w-0 flex-1 max-w-xs px-4 py-1.5 rounded-full bg-white/95 shadow-md border-2 border-white text-center">
          <div className="text-sm font-bold text-[#1F2E3D] truncate" style={{ fontFamily: 'var(--font-display)' }}>
            🎵 {level.title[language]}
          </div>
          <div className="text-[11px] font-bold text-[#198457]">
            {heardIds.length} / {level.items.length} {isId ? 'Didengar' : 'Heard'}
          </div>
        </div>

        <button
          type="button"
          onClick={reset}
          className="btn-toy-cloud w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer shrink-0"
          aria-label={isId ? 'Ulangi' : 'Restart'}
        >
          <RotateCcw className="w-5 h-5 text-[#18A4BC]" />
        </button>
      </header>

      {/* Live Speech Bubble showing sound onomatopoeia */}
      <div className="relative z-10 w-full max-w-md mx-auto px-4 mt-3 min-h-[58px] flex items-center justify-center">
        <AnimatePresence mode="wait">
          {activeItem ? (
            <motion.div
              key={activeItem.id}
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#FFE066] border-4 border-white shadow-xl text-[#2B2108]"
            >
              <Volume2 className="w-5 h-5 shrink-0" />
              <span className="text-base sm:text-lg font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                {activeItem.label[language]}: “{activeItem.soundWord[language]}”
              </span>
            </motion.div>
          ) : (
            <div className="px-4 py-2 rounded-full bg-white/90 text-xs sm:text-sm font-bold text-[#1F2E3D] shadow">
              👆 {level.subtitle[language]}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Big Toddler-Friendly Sound Buttons (2 columns on phone, 3 on tablet) */}
      <main className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-4 py-4 flex items-center justify-center">
        <div
          data-testid="baby-sound-board"
          className="grid grid-cols-2 sm:grid-cols-3 gap-4 w-full"
        >
          {level.items.map((item) => {
            const heard = heardIds.includes(item.id);
            const isPlaying = activeItem?.id === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.9 }}
                animate={isPlaying ? { scale: [1, 1.1, 1], rotate: [0, -5, 5, 0] } : undefined}
                transition={{ duration: 0.45 }}
                onClick={() => handleTapItem(item)}
                className="relative rounded-[32px] p-5 border-4 border-white flex flex-col items-center justify-center gap-2 min-h-[146px] cursor-pointer text-white"
                style={{
                  backgroundColor: item.color,
                  boxShadow: `0 7px 0 ${item.dark}, 0 14px 24px rgba(0,0,0,0.16)`,
                }}
              >
                {heard && (
                  <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white flex items-center justify-center shadow">
                    <Star className="w-4 h-4 fill-[#FFCA3A] text-[#D99B00]" />
                  </span>
                )}
                <span className="text-6xl leading-none drop-shadow">{item.emoji}</span>
                <span className="text-lg font-bold leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
                  {item.label[language]}
                </span>
                <span className="text-[11px] font-bold bg-white/25 px-2.5 py-0.5 rounded-full">
                  🔊 {item.soundWord[language]}
                </span>
              </motion.button>
            );
          })}
        </div>
      </main>

      {/* Celebration */}
      <AnimatePresence>
        {won && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-40 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(18, 62, 82, 0.52)', backdropFilter: 'blur(6px)' }}
          >
            <motion.div
              initial={{ scale: 0.78, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-sm rounded-[34px] bg-white p-7 text-center shadow-2xl border-4 border-[#FFE066] space-y-4"
            >
              <div className="flex items-center justify-center gap-2">
                {[0, 1, 2].map((i) => (
                  <Star key={i} className="w-10 h-10" fill="#FFCA3A" color="#D99B00" />
                ))}
              </div>
              <h2 className="text-3xl font-bold text-[#1F2E3D]" style={{ fontFamily: 'var(--font-display)' }}>
                {isId ? 'Hebat! Pintar Sekali!' : 'Yay! Great Listening!'}
              </h2>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={reset}
                  className="btn-toy-sun flex-1 py-3.5 rounded-2xl text-base font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>{isId ? 'Main Lagi' : 'Replay'}</span>
                </button>
                <button
                  type="button"
                  onClick={onNext ?? onExit}
                  className="btn-toy-mint flex-1 py-3.5 rounded-2xl text-base font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>{isId ? 'Lanjut!' : 'Next!'}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
