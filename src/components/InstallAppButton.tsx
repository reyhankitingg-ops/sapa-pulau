import { useEffect, useState, type JSX } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Share, PlusSquare, X, CheckCircle2 } from 'lucide-react';
import { audioManager } from '../audio/audioManager';
import type { Language } from '../types/game';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    nav.standalone === true
  );
}

function isIosDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  return /iphone|ipad|ipod/i.test(ua);
}

export function InstallAppButton({
  language,
  variant = 'compact',
}: {
  language: Language;
  variant?: 'compact' | 'pill';
}): JSX.Element | null {
  const isId = language === 'id';
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState<boolean>(() => isStandaloneMode());
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setShowGuide(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  if (installed) return null;

  const handleClick = async () => {
    audioManager.unlock();
    audioManager.playSfx('tap');

    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          setInstalled(true);
        }
      } catch {
        setShowGuide(true);
      }
      setDeferredPrompt(null);
      return;
    }

    setShowGuide(true);
  };

  const ios = isIosDevice();

  return (
    <>
      <button
        type="button"
        data-testid="install-app-btn"
        onClick={() => void handleClick()}
        className={
          variant === 'compact'
            ? 'btn-toy-mint inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold cursor-pointer shrink-0'
            : 'btn-toy-mint inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold cursor-pointer shadow-md'
        }
        style={{ fontFamily: 'var(--font-display)' }}
        aria-label={isId ? 'Install Aplikasi Sapa Pulau' : 'Install Sapa Pulau App'}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className={variant === 'compact' ? 'hidden sm:inline' : ''}>
          {isId ? 'Install App' : 'Install'}
        </span>
      </button>

      <AnimatePresence>
        {showGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowGuide(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(12, 46, 64, 0.58)', backdropFilter: 'blur(6px)' }}
          >
            <motion.div
              initial={{ scale: 0.85, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-[32px] bg-white border-4 border-[#FFE066] p-6 shadow-2xl space-y-4 text-left"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2
                    className="text-xl font-bold text-[#1F2E3D]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {isId ? 'Install Sapa Pulau di HP!' : 'Install Sapa Pulau!'}
                  </h2>
                  <p className="text-xs font-semibold text-[#4F657A] mt-0.5">
                    {isId
                      ? 'Supaya bisa main cepat & 100% offline dari layar utama.'
                      : 'Play faster & 100% offline right from your home screen.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="btn-toy-cloud p-2 rounded-full cursor-pointer shrink-0"
                  aria-label={isId ? 'Tutup' : 'Close'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {ios ? (
                <div className="space-y-2.5 text-sm font-semibold text-[#1F2E3D]">
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F2FAFF] border border-[#CFE7F5]">
                    <Share className="w-6 h-6 text-[#0E7994] shrink-0" />
                    <span>
                      {isId
                        ? '1. Ketuk tombol Bagikan (Share) di bawah browser Safari.'
                        : '1. Tap the Share button at the bottom of Safari.'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F2FAFF] border border-[#CFE7F5]">
                    <PlusSquare className="w-6 h-6 text-[#2CB67D] shrink-0" />
                    <span>
                      {isId
                        ? '2. Pilih “Tambah ke Layar Utama” (Add to Home Screen).'
                        : '2. Choose “Add to Home Screen”.'}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5 text-sm font-semibold text-[#1F2E3D]">
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F2FAFF] border border-[#CFE7F5]">
                    <span className="text-xl shrink-0">⋮</span>
                    <span>
                      {isId
                        ? '1. Ketuk menu titik tiga (⋮) di pojok kanan atas Chrome.'
                        : '1. Tap the three-dot menu (⋮) in Chrome.'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F2FAFF] border border-[#CFE7F5]">
                    <Download className="w-6 h-6 text-[#2CB67D] shrink-0" />
                    <span>
                      {isId
                        ? '2. Pilih “Install aplikasi” atau “Tambahkan ke layar utama”.'
                        : '2. Tap “Install app” or “Add to Home screen”.'}
                    </span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="btn-toy-coral w-full py-3 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isId ? 'Mengerti!' : 'Got it!'}</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
