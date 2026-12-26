import { useCallback, useEffect, useMemo, useRef, useState, type JSX } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Languages,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { audioManager } from '../audio/audioManager';
import { getRegionById } from '../data/regions';
import { getLevelsPerRegion } from '../engine/levelGenerator';
import { getTierProgress, getUnlockedRegions } from '../storage/progressLogic';
import { NusantaraArt } from './illustrations/NusantaraArt';
import { GameRouter } from '../games/GameRouter';
import type { Language, LevelConfig, RegionId } from '../types/game';

const DEFAULT_COMPLETION_DELAY_MS = 1600;

const CELEBRATION_PRAISE = [
  {
    key: 'praise_hebat',
    id: 'Hebat sekali! Kamu luar biasa!',
    en: 'Wonderful job! You did great!',
  },
  {
    key: 'praise_bagus',
    id: 'Bagus sekali! Pelan-pelan dan tepat!',
    en: 'Lovely work! Calm and steady!',
  },
  {
    key: 'praise_pintar',
    id: 'Wah, pintar sekali! Ayo lanjut berlayar!',
    en: 'So clever! Let us sail onward!',
  },
] as const;

export interface MiniGameProps {
  level: LevelConfig;
  language: Language;
  onComplete: () => void;
}

export function GameShell({
  level,
  onExit,
  onNextLevel,
  onOpenStickers,
  completionDelayMs = DEFAULT_COMPLETION_DELAY_MS,
}: {
  level: LevelConfig;
  onExit: () => void;
  onNextLevel: (nextRegionId: RegionId, nextLevelNumber: number) => void;
  onOpenStickers: () => void;
  completionDelayMs?: number;
}): JSX.Element {
  const { state, activeProfile, language, setLanguage, completeCurrentLevel } = useApp();
  const prefersReducedMotion = useReducedMotion();
  const isId = language === 'id';
  const isToddler = level.ageTier === '1-2';

  const region = getRegionById(level.regionId);
  const levelsPerRegion = getLevelsPerRegion(level.ageTier);

  const [completed, setCompleted] = useState(false);
  const [newlyUnlockedSticker, setNewlyUnlockedSticker] = useState<RegionId | null>(null);
  const [langArmed, setLangArmed] = useState(false);

  const completedRef = useRef(false);
  const armTimerRef = useRef<number | null>(null);
  const completionTimerRef = useRef<number | null>(null);
  const languageRef = useRef<Language>(language);
  languageRef.current = language;
  const levelMetaRef = useRef({
    instructionAudioKey: level.instructionAudioKey,
    instruction: level.instruction,
  });
  levelMetaRef.current = {
    instructionAudioKey: level.instructionAudioKey,
    instruction: level.instruction,
  };

  // Reset completion state and speak instruction ONLY when switching to a new level.id
  useEffect(() => {
    if (completionTimerRef.current !== null) {
      window.clearTimeout(completionTimerRef.current);
      completionTimerRef.current = null;
    }
    setCompleted(false);
    setNewlyUnlockedSticker(null);
    completedRef.current = false;

    const currentLang = languageRef.current;
    const { instructionAudioKey, instruction } = levelMetaRef.current;
    void audioManager.speak({
      key: instructionAudioKey,
      text: instruction[currentLang],
      lang: currentLang,
    });
  }, [level.id]);

  // Clean up arming and completion timers on unmount
  useEffect(() => {
    return () => {
      if (armTimerRef.current !== null) {
        window.clearTimeout(armTimerRef.current);
      }
      if (completionTimerRef.current !== null) {
        window.clearTimeout(completionTimerRef.current);
      }
    };
  }, []);

  const handleReplayInstruction = () => {
    audioManager.unlock();
    audioManager.playSfx('tap');
    void audioManager.speak({
      key: level.instructionAudioKey,
      text: level.instruction[language],
      lang: language,
    });
  };

  const handleLanguageToggle = () => {
    audioManager.unlock();
    const nextLang: Language = language === 'id' ? 'en' : 'id';

    if (isToddler) {
      if (!langArmed) {
        setLangArmed(true);
        audioManager.playSfx('tap');
        if (armTimerRef.current !== null) {
          window.clearTimeout(armTimerRef.current);
        }
        armTimerRef.current = window.setTimeout(() => {
          setLangArmed(false);
          armTimerRef.current = null;
        }, 2200);
        return;
      }

      if (armTimerRef.current !== null) {
        window.clearTimeout(armTimerRef.current);
        armTimerRef.current = null;
      }
      setLangArmed(false);
      audioManager.playSfx('tap');
      setLanguage(nextLang);
      return;
    }

    audioManager.playSfx('tap');
    setLanguage(nextLang);
  };

  const handleLanguageBlur = () => {
    if (langArmed) {
      setLangArmed(false);
      if (armTimerRef.current !== null) {
        window.clearTimeout(armTimerRef.current);
        armTimerRef.current = null;
      }
    }
  };

  const handleComplete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;

    const result = completeCurrentLevel(level.regionId, level.levelNumber);
    setNewlyUnlockedSticker(result.newlyUnlockedSticker);
    audioManager.playSfx('success');

    const openCelebration = () => {
      setCompleted(true);
      audioManager.playSfx('celebrate');
      audioManager.playSfx('sail');

      const activeLang = languageRef.current;
      if (result.newlyUnlockedSticker !== null) {
        const unlockedRegion = getRegionById(result.newlyUnlockedSticker);
        const celebrationSpeech =
          activeLang === 'id'
            ? `Hore! Stiker baru terbuka: ${unlockedRegion.stickerName.id}! ${unlockedRegion.stickerFact.id}`
            : `Hooray! New sticker unlocked: ${unlockedRegion.stickerName.en}! ${unlockedRegion.stickerFact.en}`;
        void audioManager.speak({
          key: unlockedRegion.stickerAudioKey,
          text: celebrationSpeech,
          lang: activeLang,
        });
      } else {
        const praise =
          CELEBRATION_PRAISE[(level.regionId + level.levelNumber) % CELEBRATION_PRAISE.length];
        void audioManager.speak({
          key: praise.key,
          text: praise[activeLang],
          lang: activeLang,
        });
      }
    };

    if (completionDelayMs <= 0) {
      openCelebration();
      return;
    }

    if (completionTimerRef.current !== null) {
      window.clearTimeout(completionTimerRef.current);
    }
    completionTimerRef.current = window.setTimeout(() => {
      completionTimerRef.current = null;
      openCelebration();
    }, completionDelayMs);
  }, [completeCurrentLevel, completionDelayMs, level.regionId, level.levelNumber]);

  const unlockedStickerRegion =
    newlyUnlockedSticker !== null ? getRegionById(newlyUnlockedSticker) : null;

  const nextTarget = useMemo<{ regionId: RegionId; levelNumber: number } | null>(() => {
    if (level.levelNumber + 1 <= levelsPerRegion) {
      return { regionId: level.regionId, levelNumber: level.levelNumber + 1 };
    }

    if (!activeProfile) {
      return null;
    }

    const progress = getTierProgress(state, activeProfile.id, level.ageTier);
    const completedInRegion = new Set<number>(
      progress.completedLevels[String(level.regionId)] ?? [],
    );
    for (let lvl = 1; lvl <= levelsPerRegion; lvl += 1) {
      if (!completedInRegion.has(lvl)) {
        return { regionId: level.regionId, levelNumber: lvl };
      }
    }

    if (level.regionId < 10) {
      const nextRegionId = (level.regionId + 1) as RegionId;
      const unlockedRegions = getUnlockedRegions(state, activeProfile.id, level.ageTier);
      if (unlockedRegions.includes(nextRegionId)) {
        return { regionId: nextRegionId, levelNumber: 1 };
      }
    }

    return null;
  }, [
    activeProfile,
    level.ageTier,
    level.levelNumber,
    level.regionId,
    levelsPerRegion,
    state,
  ]);

  const langAriaLabel = isToddler
    ? isId
      ? 'Ketuk dua kali untuk ganti bahasa ke English'
      : 'Double-tap to switch language to Bahasa Indonesia'
    : isId
      ? 'Ganti bahasa ke English'
      : 'Switch language to Bahasa Indonesia';

  return (
    <div
      data-testid="game-shell"
      data-completed={completed ? 'true' : 'false'}
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-ink)' }}
    >
      {/* Adaptive Header */}
      <header
        className="w-full px-4 sm:px-6 py-3 flex items-center justify-between gap-3 border-b"
        style={{
          backgroundColor: 'var(--color-card)',
          borderColor: 'var(--color-border)',
        }}
      >
        {/* Back to Map */}
        <button
          type="button"
          onClick={() => {
            if (completionTimerRef.current !== null) {
              window.clearTimeout(completionTimerRef.current);
              completionTimerRef.current = null;
            }
            audioManager.stopSpeech();
            onExit();
          }}
          aria-label={isId ? 'Kembali ke Peta' : 'Back to Map'}
          className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full border text-sm font-bold cursor-pointer transition-colors"
          style={{
            backgroundColor: 'var(--color-bg)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-ink)',
            minHeight: '48px',
          }}
        >
          <ArrowLeft className="w-5 h-5" />
          {!isToddler && <span>{isId ? 'Peta' : 'Map'}</span>}
        </button>

        {/* Center Progress Indicator */}
        {isToddler ? (
          <div
            className="flex items-center gap-2"
            aria-label={`${region.name[language]} ${level.levelNumber}/${levelsPerRegion}`}
          >
            {Array.from({ length: levelsPerRegion }, (_, idx) => {
              const num = idx + 1;
              const active = num === level.levelNumber;
              const passed = num < level.levelNumber;
              return (
                <span
                  key={num}
                  className="rounded-full transition-all"
                  style={{
                    width: active ? '14px' : '10px',
                    height: active ? '14px' : '10px',
                    backgroundColor: active
                      ? 'var(--color-accent)'
                      : passed
                        ? 'var(--color-success)'
                        : 'var(--color-border)',
                  }}
                />
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center text-center min-w-0">
            <span
              className="text-sm sm:text-base font-bold truncate"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {region.name[language]}
            </span>
            <span className="text-xs font-semibold" style={{ color: 'var(--color-ink-soft)' }}>
              Level {level.levelNumber} / {levelsPerRegion}
            </span>
          </div>
        )}

        {/* Right Controls: Speaker Replay + ID|EN Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="game-speaker-replay"
            onClick={handleReplayInstruction}
            aria-label={isId ? 'Putar ulang petunjuk suara' : 'Replay voice instruction'}
            className="inline-flex items-center justify-center w-12 h-12 rounded-full border cursor-pointer transition-transform active:scale-95"
            style={{
              backgroundColor: '#FFF9ED',
              borderColor: 'var(--color-sun)',
              color: 'var(--color-accent)',
            }}
          >
            <Volume2 className="w-5 h-5" />
          </button>

          <button
            type="button"
            data-testid="game-language-toggle"
            data-armed={langArmed ? 'true' : 'false'}
            onClick={handleLanguageToggle}
            onBlur={handleLanguageBlur}
            aria-label={langAriaLabel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border text-xs sm:text-sm font-bold cursor-pointer transition-all"
            style={{
              backgroundColor: langArmed ? '#FFF3DC' : 'var(--color-bg)',
              borderColor: langArmed ? 'var(--color-accent)' : 'var(--color-border)',
              color: 'var(--color-ink)',
              minHeight: '48px',
            }}
          >
            <Languages className="w-4 h-4" style={{ color: 'var(--color-sea)' }} />
            <span>{language.toUpperCase()}</span>
          </button>
        </div>
      </header>

      {/* Instruction banner ONLY for ages 3-10 (never on play canvas for ages 1-2) */}
      {!isToddler && (
        <div className="w-full max-w-3xl mx-auto px-4 pt-4">
          <div
            className="rounded-2xl px-4 py-3 border text-center text-sm sm:text-base font-semibold"
            style={{
              backgroundColor: 'var(--color-card)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-ink)',
            }}
          >
            {level.instruction[language]}
          </div>
        </div>
      )}

      {/* Play Canvas — keyed ONLY by level.id so switching language preserves partial progress */}
      <main className="flex-1 flex flex-col items-center justify-center w-full max-w-4xl mx-auto p-4">
        <GameRouter
          key={level.id}
          level={level}
          language={language}
          onComplete={handleComplete}
        />
      </main>

      {/* Celebration Modal + Pinisi Sailing + Region Sticker Unlock Ceremony */}
      <AnimatePresence>
        {completed && (
          <motion.div
            data-testid="celebration-modal"
            role="dialog"
            aria-modal="true"
            aria-label={isId ? 'Perayaan Selesai Level' : 'Level Complete Celebration'}
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(47, 42, 38, 0.42)' }}
          >
            <motion.div
              initial={prefersReducedMotion ? false : { scale: 0.9, y: 18 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="w-full max-w-md rounded-[32px] p-6 sm:p-8 border-2 text-center space-y-5"
              style={{
                backgroundColor: 'var(--color-card)',
                borderColor: 'var(--color-sun)',
                boxShadow: '0 20px 50px rgba(47, 42, 38, 0.18)',
              }}
            >
              {/* Animated Pinisi Boat Sailing */}
              <div
                data-testid="celebration-pinisi"
                className="relative overflow-hidden rounded-3xl py-4 px-6 border"
                style={{
                  backgroundColor: '#EAF3F7',
                  borderColor: '#CFE2EC',
                }}
              >
                <motion.div
                  className="flex justify-center"
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : { x: [-16, 16, -16], y: [0, -4, 0] }
                  }
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <NusantaraArt artKey="culture_pinisi" className="w-24 h-24" />
                </motion.div>
              </div>

              <div className="space-y-1">
                <h2
                  className="text-2xl font-bold"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--color-ink)' }}
                >
                  {isId ? 'Hebat Sekali!' : 'Wonderful Job!'}
                </h2>
                <p className="text-sm" style={{ color: 'var(--color-ink-soft)' }}>
                  {isId
                    ? `${region.name.id} • Level ${level.levelNumber}`
                    : `${region.name.en} • Level ${level.levelNumber}`}
                </p>
              </div>

              {/* Newly Unlocked Region Sticker Ceremony */}
              {unlockedStickerRegion && (
                <div
                  data-testid="sticker-unlock-ceremony"
                  className="rounded-3xl p-4 border-2 space-y-2.5"
                  style={{
                    backgroundColor: '#FFF9ED',
                    borderColor: 'var(--color-sun)',
                  }}
                >
                  <div
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide px-3 py-1 rounded-full"
                    style={{
                      backgroundColor: 'var(--color-sun)',
                      color: '#2F2A26',
                    }}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isId ? 'Stiker Baru Terbuka!' : 'New Sticker Unlocked!'}</span>
                  </div>

                  <div className="flex justify-center">
                    <NusantaraArt
                      artKey={unlockedStickerRegion.stickerAudioKey}
                      className="w-24 h-24"
                      animate
                    />
                  </div>

                  <h3
                    className="text-lg font-bold"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {unlockedStickerRegion.stickerName[language]}
                  </h3>

                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-ink-soft)' }}>
                    {unlockedStickerRegion.stickerFact[language]}
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      audioManager.unlock();
                      void audioManager.speak({
                        key: unlockedStickerRegion.stickerAudioKey,
                        text: unlockedStickerRegion.stickerFact[language],
                        lang: language,
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer"
                    style={{
                      backgroundColor: 'var(--color-card)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-accent)',
                    }}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{isId ? 'Dengar Cerita Stiker' : 'Listen to Sticker Fact'}</span>
                  </button>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                {nextTarget && (
                  <button
                    type="button"
                    data-testid="celebration-next-btn"
                    onClick={() => {
                      audioManager.stopSpeech();
                      onNextLevel(nextTarget.regionId, nextTarget.levelNumber);
                    }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-base font-bold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--color-accent)',
                      color: '#FFFDF8',
                      minHeight: '52px',
                    }}
                  >
                    <span>{isId ? 'Lanjut' : 'Next'}</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                )}

                {unlockedStickerRegion && (
                  <button
                    type="button"
                    data-testid="celebration-stickers-btn"
                    onClick={() => {
                      audioManager.stopSpeech();
                      onOpenStickers();
                    }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full text-sm font-bold border cursor-pointer"
                    style={{
                      backgroundColor: '#FFF9ED',
                      borderColor: 'var(--color-sun)',
                      color: 'var(--color-ink)',
                      minHeight: '52px',
                    }}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>{isId ? 'Buku Stiker' : 'Sticker Book'}</span>
                  </button>
                )}

                <button
                  type="button"
                  data-testid="celebration-map-btn"
                  onClick={() => {
                    audioManager.stopSpeech();
                    onExit();
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full text-sm font-bold border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--color-bg)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-ink)',
                    minHeight: '52px',
                  }}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{isId ? 'Peta' : 'Map'}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
