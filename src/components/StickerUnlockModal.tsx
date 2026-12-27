import { useEffect, type JSX } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Volume2 } from 'lucide-react';
import { getRegionById } from '../data/regions';
import { NusantaraArt } from './illustrations/NusantaraArt';
import { audioManager } from '../audio/audioManager';
import type { Language, RegionId } from '../types/game';

const CONFETTI_SPOTS = [
  { x: -120, y: -90, color: '#FF6E42', delay: 0.05 },
  { x: -75, y: -120, color: '#FFCA3A', delay: 0.1 },
  { x: -20, y: -135, color: '#2CB67D', delay: 0.02 },
  { x: 40, y: -125, color: '#29B6F6', delay: 0.08 },
  { x: 95, y: -105, color: '#9C7CF4', delay: 0.04 },
  { x: 130, y: -70, color: '#FFCA3A', delay: 0.12 },
  { x: -130, y: 15, color: '#2CB67D', delay: 0.14 },
  { x: 128, y: 25, color: '#FF6E42', delay: 0.09 },
];

export function StickerUnlockModal({
  regionId,
  language,
  onPlaceOnCanvas,
  onClose,
}: {
  regionId: RegionId | null;
  language: Language;
  onPlaceOnCanvas: (regionId: RegionId) => void;
  onClose: () => void;
}): JSX.Element {
  const isId = language === 'id';
  const region = regionId ? getRegionById(regionId) : null;

  useEffect(() => {
    if (!region) return;
    audioManager.unlock();
    audioManager.playSfx('celebrate');
    void audioManager.speak({
      key: 'praise_keren',
      text: isId
        ? `Selamat! Stiker baru terbuka: ${region.stickerName.id}! Silakan tempel ke kanvas buku stikermu!`
        : `Hooray! New sticker unlocked: ${region.stickerName.en}! Go place it on your sticker book canvas!`,
      lang: language,
    });
  }, [region, isId, language]);

  return (
    <AnimatePresence>
      {region && (
        <motion.div
          data-testid="sticker-unlock-global-modal"
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(12, 46, 64, 0.64)', backdropFilter: 'blur(7px)' }}
        >
          <motion.div
            initial={{ scale: 0.68, y: 28, rotate: -2 }}
            animate={{ scale: 1, y: 0, rotate: 0 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 250, damping: 18 }}
            className="relative w-full max-w-sm rounded-[36px] p-6 sm:p-7 text-center border-4 border-[#FFE066] shadow-2xl space-y-4 overflow-hidden"
            style={{
              background:
                'radial-gradient(circle at 50% 0%, #FFFBEB 0%, #FFFFFF 55%, #F2FAFF 100%)',
            }}
          >
            {/* Bursting confetti sparkles */}
            <div className="pointer-events-none absolute left-1/2 top-24">
              {CONFETTI_SPOTS.map((c, idx) => (
                <motion.span
                  key={idx}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                  animate={{ x: c.x, y: c.y, scale: [0, 1.3, 0.9], opacity: [1, 1, 0] }}
                  transition={{ duration: 1.5, delay: c.delay, repeat: Infinity, repeatDelay: 1.8 }}
                  className="absolute w-3.5 h-3.5 rounded-full"
                  style={{ backgroundColor: c.color }}
                />
              ))}
            </div>

            <div className="relative z-10 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#FFCA3A] to-[#FF9F43] text-[#2B2108] text-xs font-extrabold uppercase tracking-wide shadow">
              <Sparkles className="w-4 h-4" />
              <span>{isId ? 'Selamat! Menang Pulau!' : 'Island Complete!'}</span>
            </div>

            <h2
              className="relative z-10 text-2xl sm:text-3xl font-bold text-[#1F2E3D] leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {isId ? 'Kamu Dapat Stiker Baru!' : 'New Sticker Unlocked!'}
            </h2>

            {/* Shining Golden Sticker Frame */}
            <motion.div
              animate={{ y: [0, -6, 0], rotate: [-2, 2, -2] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              className="relative z-10 mx-auto w-36 h-36 rounded-[32px] p-3 flex items-center justify-center border-4 border-[#FFCA3A] shadow-xl"
              style={{
                background:
                  'radial-gradient(circle, #FFF9DB 0%, #FFE89E 65%, #FFD466 100%)',
              }}
            >
              <NusantaraArt artKey={region.stickerAudioKey} className="w-full h-full" animate />
            </motion.div>

            <div className="relative z-10 space-y-1">
              <div
                className="text-xl font-bold text-[#1F2E3D]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {region.stickerName[language]}
              </div>
              <div className="text-xs font-bold text-[#0E7994]">
                {region.name[language]}
              </div>
              <p className="text-xs sm:text-sm text-[#4F657A] leading-relaxed pt-1">
                {region.stickerFact[language]}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                audioManager.unlock();
                void audioManager.speak({
                  key: region.stickerAudioKey,
                  text: region.stickerFact[language],
                  lang: language,
                });
              }}
              className="relative z-10 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#E9F6FF] text-[#0E7994] border border-[#BEE3FA] cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{isId ? 'Dengar Cerita Stiker' : 'Listen to Fact'}</span>
            </button>

            <div className="relative z-10 flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                data-testid="sticker-unlock-place-btn"
                onClick={() => {
                  audioManager.playSfx('success');
                  onPlaceOnCanvas(region.id);
                }}
                className="btn-toy-coral w-full py-3.5 rounded-2xl text-base font-bold cursor-pointer inline-flex items-center justify-center gap-2"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                <Sparkles className="w-5 h-5" />
                <span>{isId ? 'Tempel ke Kanvas Sekarang!' : 'Place on Canvas Now!'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioManager.playSfx('tap');
                  onClose();
                }}
                className="btn-toy-cloud w-full py-2.5 rounded-2xl text-sm font-bold cursor-pointer"
              >
                {isId ? 'Kembali ke Peta' : 'Back to Map'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
