import { useEffect, useMemo, useState, type JSX } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Lock,
  Play,
  Settings,
  Sparkles,
  Star,
  Users,
  X,
} from 'lucide-react';
import {
  NusantaraArt,
  getAvatarArtKey,
} from '../components/illustrations/NusantaraArt';
import { InstallAppButton } from '../components/InstallAppButton';
import { NusantaraBackdrop, getSceneForRegion } from '../components/NusantaraBackdrop';
import { useApp } from '../context/AppContext';
import { REGIONS, getRegionById } from '../data/regions';
import {
  generateRegionLevels,
  getLevelsPerRegion,
} from '../engine/levelGenerator';
import {
  getFeaturedPuzzlesForTier,
  getMechanicForIslandLevel,
  MECHANIC_META,
  type PuzzleLaunchTarget,
} from '../engine/nusantaraPuzzleCatalog';
import {
  getTierProgress,
  getUnlockedRegions,
} from '../storage/progressLogic';
import { audioManager } from '../audio/audioManager';
import type { AgeTier, RegionId } from '../types/game';

export type { PuzzleLaunchTarget };

export interface IslandMapPageProps {
  onPlayLevel: (regionId: RegionId, levelNumber: number) => void;
  onPlayPuzzle?: (target: PuzzleLaunchTarget) => void;
  completedPuzzles?: Record<string, number>;
  initialFocusedRegionId?: RegionId | null;
  onOpenStickers: () => void;
  onOpenParent: () => void;
  onSwitchProfile: () => void;
}

const AGE_TIER_TABS: readonly {
  tier: AgeTier;
  label: { id: string; en: string };
  worldName: { id: string; en: string };
  color: string;
  dark: string;
}[] = [
  {
    tier: '1-2',
    label: { id: 'Usia 1–2 Tahun', en: 'Ages 1–2' },
    worldName: { id: 'Taman Main Warna · 50 Level', en: 'Color Play Garden · 50 Levels' },
    color: '#FF6E42',
    dark: '#CC481F',
  },
  {
    tier: '3-4',
    label: { id: 'Usia 3–4 Tahun', en: 'Ages 3–4' },
    worldName: { id: 'Petualang Cilik · 50 Level', en: 'Little Explorers · 50 Levels' },
    color: '#FFCA3A',
    dark: '#D49200',
  },
  {
    tier: '5-6',
    label: { id: 'Usia 5–6 Tahun', en: 'Ages 5–6' },
    worldName: { id: 'Cerdas & Tangkas · 100 Level', en: 'Smart & Nimble · 100 Levels' },
    color: '#2CB67D',
    dark: '#198457',
  },
  {
    tier: '7-8',
    label: { id: 'Usia 7–8 Tahun', en: 'Ages 7–8' },
    worldName: { id: 'Detektif Logika · 100 Level', en: 'Logic Detective · 100 Levels' },
    color: '#29B6F6',
    dark: '#0B7DB3',
  },
  {
    tier: '9-10',
    label: { id: 'Usia 9–10 Tahun', en: 'Ages 9–10' },
    worldName: { id: 'Master IQ Nusantara · 100 Level', en: 'Nusantara IQ Master · 100 Levels' },
    color: '#9C7CF4',
    dark: '#6B4AC7',
  },
];

export function IslandMapPage({
  onPlayLevel,
  onPlayPuzzle,
  completedPuzzles = {},
  initialFocusedRegionId = null,
  onOpenStickers,
  onOpenParent,
  onSwitchProfile,
}: IslandMapPageProps): JSX.Element {
  const { state, activeProfile, language, setLanguage, updateProfile } = useApp();
  const isId = language === 'id';

  const profile = activeProfile ?? state.profiles[0] ?? null;
  const ageTier = profile?.ageTier ?? '3-4';
  const levelsPerRegion = getLevelsPerRegion(ageTier);

  const tierProgress = useMemo(() => {
    if (!profile) {
      return {
        completedLevels: {} as Record<string, number[]>,
        unlockedStickers: [] as RegionId[],
        stickerBoard: [],
        updatedAt: '',
      };
    }
    return getTierProgress(state, profile.id, ageTier);
  }, [state, profile, ageTier]);

  const unlockedRegions = useMemo<RegionId[]>(() => {
    if (!profile) return [1];
    return getUnlockedRegions(state, profile.id, ageTier);
  }, [state, profile, ageTier]);

  const unlockedSet = useMemo(() => new Set<RegionId>(unlockedRegions), [unlockedRegions]);

  const latestTargetRegionIdx = useMemo(() => {
    if (initialFocusedRegionId && unlockedSet.has(initialFocusedRegionId)) {
      const idx = REGIONS.findIndex((r) => r.id === initialFocusedRegionId);
      if (idx >= 0) return idx;
    }
    // Prefer the highest unlocked island that isn't finished yet; otherwise the highest unlocked island.
    let highestUnlockedIdx = 0;
    for (let i = 0; i < REGIONS.length; i++) {
      const region = REGIONS[i];
      if (!unlockedSet.has(region.id)) continue;
      highestUnlockedIdx = i;
      const doneCount = (tierProgress.completedLevels[String(region.id)] ?? []).length;
      if (doneCount < levelsPerRegion) {
        return i;
      }
    }
    return highestUnlockedIdx;
  }, [initialFocusedRegionId, unlockedSet, tierProgress.completedLevels, levelsPerRegion]);

  const [selectedRegionId, setSelectedRegionId] = useState<RegionId | null>(null);
  const [focusedRegionIdx, setFocusedRegionIdx] = useState<number>(latestTargetRegionIdx);
  const [lockedRegionId, setLockedRegionId] = useState<RegionId | null>(null);

  useEffect(() => {
    setFocusedRegionIdx(latestTargetRegionIdx);
  }, [profile?.id, ageTier, latestTargetRegionIdx]);

  const activeRegion = REGIONS[focusedRegionIdx] ?? REGIONS[0];

  const lockedNotice = useMemo(() => {
    if (!lockedRegionId) return null;
    const region = getRegionById(lockedRegionId);
    return isId
      ? `Selesaikan pulau sebelumnya untuk berlayar ke ${region.name.id}!`
      : `Complete the previous island to sail to ${region.name.en}!`;
  }, [lockedRegionId, isId]);

  const selectedRegion = selectedRegionId ? getRegionById(selectedRegionId) : null;
  const selectedLevels = useMemo(() => {
    if (!selectedRegionId) return [];
    return generateRegionLevels(ageTier, selectedRegionId);
  }, [ageTier, selectedRegionId]);

  const selectedCompletedSet = useMemo(() => {
    if (!selectedRegionId) return new Set<number>();
    return new Set<number>(tierProgress.completedLevels[String(selectedRegionId)] ?? []);
  }, [tierProgress, selectedRegionId]);

  const featuredPuzzles = useMemo(
    () => getFeaturedPuzzlesForTier(ageTier),
    [ageTier]
  );

  const handleRegionClick = (regionId: RegionId) => {
    audioManager.unlock();
    if (!unlockedSet.has(regionId)) {
      audioManager.playSfx('gentle-nudge');
      setLockedRegionId(regionId);
      return;
    }
    audioManager.playSfx('tap');
    setLockedRegionId(null);
    setSelectedRegionId(regionId);
  };

  const handleLevelClick = (regionId: RegionId, levelNumber: number) => {
    audioManager.unlock();
    audioManager.playSfx('tap');
    onPlayLevel(regionId, levelNumber);
  };

  return (
    <div
      className="relative min-h-[100dvh] w-full flex flex-col overflow-x-hidden select-none"
      style={{ color: 'var(--color-ink)' }}
    >
      {/* Rich Cultural Nusantara Backdrop (Rumah Gadang, Borobudur, Pura Bali, Perahu Pinisi, Batik Mega Mendung — NO Rainbow!) */}
      <NusantaraBackdrop scene={getSceneForRegion(activeRegion.id)} />

      {/* Top Colorful Toy HUD */}
      <header className="relative z-20 w-full px-3 pt-3 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('tap');
              onSwitchProfile();
            }}
            className="btn-toy-cloud inline-flex items-center gap-2 pr-3.5 pl-1.5 py-1 rounded-full cursor-pointer"
            aria-label={isId ? 'Ganti Profil Anak' : 'Switch Child Profile'}
          >
            <NusantaraArt
              artKey={getAvatarArtKey(profile?.avatarId ?? 'orangutan')}
              className="w-10 h-10 shrink-0"
            />
            <div className="text-left leading-tight">
              <div className="text-sm font-bold text-[#1F2E3D]" style={{ fontFamily: 'var(--font-display)' }}>
                {profile?.name ?? (isId ? 'Sahabat' : 'Explorer')}
              </div>
              <div className="text-[11px] font-bold text-[#198457]">
                {isId ? `Usia ${ageTier}` : `Ages ${ageTier}`}
              </div>
            </div>
            <Users className="w-4 h-4 text-[#4F657A]" />
          </button>

          <div className="flex items-center gap-2">
            <div
              className="inline-flex items-center rounded-full p-1 bg-white/95 shadow-md"
              role="group"
              aria-label={isId ? 'Pilih Bahasa' : 'Choose Language'}
            >
              <button
                type="button"
                data-testid="lang-toggle-id"
                onClick={() => {
                  audioManager.playSfx('tap');
                  setLanguage('id');
                }}
                className="px-2.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer"
                style={{
                  backgroundColor: isId ? '#FF6E42' : 'transparent',
                  color: isId ? '#FFFFFF' : '#4F657A',
                }}
              >
                ID
              </button>
              <button
                type="button"
                data-testid="lang-toggle-en"
                onClick={() => {
                  audioManager.playSfx('tap');
                  setLanguage('en');
                }}
                className="px-2.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer"
                style={{
                  backgroundColor: !isId ? '#FF6E42' : 'transparent',
                  color: !isId ? '#FFFFFF' : '#4F657A',
                }}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                audioManager.playSfx('tap');
                onOpenStickers();
              }}
              className="btn-toy-sun inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold cursor-pointer"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <BookOpen className="w-4 h-4" />
              <span>{isId ? 'Buku Stiker' : 'Sticker Book'}</span>
              <span className="px-1.5 py-0.5 rounded-full text-[11px] bg-white/90 text-[#1F2E3D]">
                {tierProgress.unlockedStickers.length}/10
              </span>
            </button>

            <InstallAppButton language={language} variant="compact" />

            <button
              type="button"
              onClick={() => {
                audioManager.playSfx('tap');
                onOpenParent();
              }}
              className="btn-toy-cloud inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold cursor-pointer"
              aria-label={isId ? 'Zona Orang Tua' : 'Parents'}
            >
              <Settings className="w-4 h-4 text-[#4F657A]" />
              <span className="hidden sm:inline">{isId ? 'Orang Tua' : 'Parents'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Vibrant 2D Game Hub */}
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 py-4 sm:px-6 space-y-5 pb-10">
        {/* Hero Title + Game-Style Left/Right Age Switcher */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/92 shadow-md text-xs sm:text-sm font-bold text-[#C84A24] border border-[#FFE066]">
            <Sparkles className="w-4 h-4 text-[#D99B00]" />
            <span>
              {isId
                ? 'Sapa Pulau · Main Seru, Kenal Indonesia!'
                : 'Sapa Pulau · Play Smart, Explore Indonesia!'}
            </span>
          </div>
          <h1
            className="text-3xl sm:text-4xl font-bold text-[#1F2E3D] drop-shadow-[0_2px_0_rgba(255,255,255,0.92)]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {isId ? 'Peta Jelajah Nusantara' : 'Nusantara Explorer Map'}
          </h1>

          {/* Game-Style Left / Right Age World Switcher */}
          {(() => {
            const currentIdx = Math.max(
              0,
              AGE_TIER_TABS.findIndex((t) => t.tier === ageTier)
            );
            const currentTab = AGE_TIER_TABS[currentIdx];
            const switchTier = (delta: -1 | 1) => {
              audioManager.unlock();
              audioManager.playSfx('pop');
              const nextIdx = (currentIdx + delta + AGE_TIER_TABS.length) % AGE_TIER_TABS.length;
              const nextTier = AGE_TIER_TABS[nextIdx].tier;
              if (profile) {
                updateProfile(profile.id, { ageTier: nextTier });
              }
            };
            return (
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center justify-center gap-2 sm:gap-3 w-full max-w-md mx-auto">
                  <button
                    type="button"
                    data-testid="age-switch-prev"
                    onClick={() => switchTier(-1)}
                    className="btn-toy-cloud w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer shrink-0 relative z-10"
                    aria-label={isId ? 'Usia sebelumnya' : 'Previous age group'}
                  >
                    <ChevronLeft className="w-7 h-7 text-[#1F2E3D]" />
                  </button>

                  <motion.div
                    key={currentTab.tier}
                    initial={{ scale: 0.9, opacity: 0.4 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    className="flex-1 min-w-0 px-3 sm:px-5 py-2.5 rounded-3xl border-4 border-white text-center overflow-hidden"
                    style={{
                      backgroundColor: currentTab.color,
                      color: currentTab.tier === '3-4' ? '#2B2108' : '#FFFFFF',
                      boxShadow: `0 6px 0 ${currentTab.dark}, 0 12px 24px rgba(0,0,0,0.16)`,
                    }}
                  >
                    <div
                      className="text-base sm:text-xl font-bold leading-tight truncate"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {currentTab.label[language]}
                    </div>
                    <div className="text-[11px] sm:text-xs font-bold opacity-90 truncate">
                      {currentTab.worldName[language]}
                    </div>
                  </motion.div>

                  <button
                    type="button"
                    data-testid="age-switch-next"
                    onClick={() => switchTier(1)}
                    className="btn-toy-cloud w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer shrink-0 relative z-10"
                    aria-label={isId ? 'Usia berikutnya' : 'Next age group'}
                  >
                    <ChevronRight className="w-7 h-7 text-[#1F2E3D]" />
                  </button>
                </div>

                {/* 5 Visual Chapter Dots */}
                <div className="flex items-center gap-2">
                  {AGE_TIER_TABS.map((t, i) => (
                    <span
                      key={t.tier}
                      className="h-2.5 rounded-full transition-all"
                      style={{
                        width: i === currentIdx ? '24px' : '10px',
                        backgroundColor: i === currentIdx ? t.color : 'rgba(255,255,255,0.78)',
                        border: '2px solid #FFFFFF',
                      }}
                    />
                  ))}
                </div>
              </div>
            );
          })()}

          {lockedNotice && (
            <div
              role="status"
              className="inline-block px-4 py-2 rounded-full text-xs sm:text-sm font-bold shadow-md bg-[#FFE066] text-[#2B2108] border-2 border-white"
            >
              {lockedNotice}
            </div>
          )}
        </div>

        {/* 10 Wilayah Nusantara Game-Style Left/Right Island Switcher */}
        <section
          aria-label={isId ? 'Daftar 10 Wilayah Nusantara' : '10 Nusantara Regions'}
          className="surface-storybook rounded-[30px] p-4 sm:p-5 border-4 border-white space-y-3"
        >
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2
                className="text-base sm:text-lg font-bold text-[#1F2E3D]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                🏝️ {isId ? 'Jelajah 10 Pulau Nusantara' : 'Explore 10 Nusantara Islands'}
              </h2>
              <p className="text-[11px] font-bold text-[#4F657A]">
                {isId
                  ? `Wisata: ${activeRegion.landmark.id} · Selesaikan ${levelsPerRegion} level dapat Stiker!`
                  : `Landmark: ${activeRegion.landmark.en} · Finish ${levelsPerRegion} levels for Sticker!`}
              </p>
            </div>
            <span className="text-xs font-bold text-[#198457] px-3 py-1 rounded-full bg-[#DCF9EB]">
              {tierProgress.unlockedStickers.length}/10 {isId ? 'Stiker' : 'Stickers'}
            </span>
          </div>

          {(() => {
            const unlocked = unlockedSet.has(activeRegion.id);
            const completed = tierProgress.completedLevels[String(activeRegion.id)] ?? [];
            const hasSticker = tierProgress.unlockedStickers.includes(activeRegion.id);

            const switchRegion = (delta: -1 | 1) => {
              audioManager.unlock();
              audioManager.playSfx('pop');
              setLockedRegionId(null);
              setFocusedRegionIdx((prev) => (prev + delta + REGIONS.length) % REGIONS.length);
            };

            return (
              <div className="flex flex-col items-center gap-3">
                <div className="flex items-center justify-center gap-1.5 sm:gap-4 w-full max-w-xl mx-auto">
                  <button
                    type="button"
                    data-testid="region-switch-prev"
                    onClick={() => switchRegion(-1)}
                    className="btn-toy-cloud w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center cursor-pointer shrink-0 relative z-10"
                    aria-label={isId ? 'Pulau sebelumnya' : 'Previous island'}
                  >
                    <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7 text-[#1F2E3D]" />
                  </button>

                  <motion.button
                    key={activeRegion.id}
                    type="button"
                    initial={{ scale: 0.94, opacity: 0.5 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                    onClick={() => handleRegionClick(activeRegion.id)}
                    className="flex-1 min-w-0 overflow-hidden flex items-center justify-between gap-2 sm:gap-3 p-2.5 sm:p-4 rounded-3xl border-3 transition-transform active:scale-[0.98] cursor-pointer text-left"
                    style={{
                      backgroundColor: unlocked ? '#F3FAFF' : '#EDF3F7',
                      borderColor: hasSticker
                        ? '#FFCA3A'
                        : unlocked
                          ? activeRegion.accentColor
                          : '#CBDCE6',
                    }}
                  >
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                      <div className={unlocked ? 'shrink-0' : 'shrink-0 grayscale opacity-65'}>
                        <NusantaraArt
                          artKey={activeRegion.stickerAudioKey}
                          className="w-11 h-11 sm:w-16 sm:h-16"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] sm:text-[11px] font-bold text-[#0E7994]">
                          {isId
                            ? `Pulau ${activeRegion.id} dari 10`
                            : `Island ${activeRegion.id} of 10`}
                        </div>
                        <div
                          className="text-sm sm:text-lg font-bold text-[#1F2E3D] truncate"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {activeRegion.name[language]}
                        </div>
                        <div className="text-[11px] sm:text-xs font-bold text-[#4F657A] flex items-center gap-1.5 mt-0.5">
                          {unlocked ? (
                            <>
                              <span>
                                {completed.length}/{levelsPerRegion}{' '}
                                {isId ? 'Level' : 'Levels'}
                              </span>
                              {hasSticker && <Sparkles className="w-3.5 h-3.5 text-[#D99B00]" />}
                            </>
                          ) : (
                            <>
                              <Lock className="w-3.5 h-3.5" />
                              <span>{isId ? 'Terkunci' : 'Locked'}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 px-2.5 sm:px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center gap-1 ${
                        unlocked ? 'btn-toy-coral' : 'bg-[#D6E3EC] text-[#5B7285]'
                      }`}
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {unlocked ? (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span className="hidden sm:inline">{isId ? 'Buka' : 'Open'}</span>
                        </>
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                    </span>
                  </motion.button>

                  <button
                    type="button"
                    data-testid="region-switch-next"
                    onClick={() => switchRegion(1)}
                    className="btn-toy-cloud w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center cursor-pointer shrink-0 relative z-10"
                    aria-label={isId ? 'Pulau berikutnya' : 'Next island'}
                  >
                    <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7 text-[#1F2E3D]" />
                  </button>
                </div>

                {/* 10 Interactive Island Dots */}
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  {REGIONS.map((region, idx) => {
                    const isFocused = idx === focusedRegionIdx;
                    const regUnlocked = unlockedSet.has(region.id);
                    const regSticker = tierProgress.unlockedStickers.includes(region.id);
                    return (
                      <button
                        key={region.id}
                        type="button"
                        data-testid={`region-node-${region.id}`}
                        data-unlocked={regUnlocked ? 'true' : 'false'}
                        onClick={() => {
                          setFocusedRegionIdx(idx);
                          handleRegionClick(region.id);
                        }}
                        aria-label={`${region.id}. ${region.name[language]}`}
                        className="h-3 rounded-full transition-all cursor-pointer border-2 border-white shadow-sm"
                        style={{
                          width: isFocused ? '28px' : '12px',
                          backgroundColor: regSticker
                            ? '#FFCA3A'
                            : isFocused
                              ? '#FF6E42'
                              : regUnlocked
                                ? '#2CB67D'
                                : '#CBDCE6',
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </section>

        {/* ALL 8 TACTILE 2D PUZZLE MODES QUICK-PLAY SHOWCASE FOR ACTIVE AGE TIER */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2
              className="text-lg sm:text-xl font-bold text-[#1F2E3D] drop-shadow-[0_1px_0_rgba(255,255,255,0.9)]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              🎮 {isId ? 'Pilihan Permainan Seru' : 'Fun Brain-Teaser Games'}
            </h2>
            <span className="px-3 py-1 rounded-full bg-white/90 text-xs font-bold text-[#0E7994] shadow-sm">
              {featuredPuzzles.length} {isId ? 'Jenis Main' : 'Game Modes'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {featuredPuzzles.map((card) => {
              const earned = completedPuzzles[card.target.id] ?? 0;
              return (
                <motion.button
                  key={`${card.kind}-${card.target.id}`}
                  type="button"
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    audioManager.unlock();
                    audioManager.playSfx('pop');
                    onPlayPuzzle?.(card.target);
                  }}
                  className="relative overflow-hidden rounded-[28px] p-4 text-left border-4 border-white shadow-xl cursor-pointer flex flex-col justify-between min-h-[192px]"
                  style={{
                    background: card.gradient,
                    color: '#FFFFFF',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/25 backdrop-blur-sm">
                      <span>{card.emoji}</span>
                      <span>{card.badge[language]}</span>
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[0, 1, 2].map((s) => (
                        <Star
                          key={s}
                          className="w-3.5 h-3.5"
                          fill={s < earned ? '#FFE066' : 'rgba(255,255,255,0.35)'}
                          color={s < earned ? '#FFFDF8' : 'transparent'}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="my-2.5 space-y-1">
                    <h3
                      className="text-lg font-bold leading-tight drop-shadow-sm"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {card.title[language]}
                    </h3>
                    <p className="text-xs text-white/90 font-semibold line-clamp-2">
                      {card.subtitle[language]}
                    </p>
                  </div>

                  <div className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-2xl bg-white text-[#1F2E3D] font-bold text-xs sm:text-sm shadow-md">
                    <Play className="w-3.5 h-3.5 fill-current text-[#FF6E42]" />
                    <span style={{ fontFamily: 'var(--font-display)' }}>
                      {card.buttonText[language]}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>
      </main>

      {/* Island Level Modal (5 levels for ages 1-4, 10 levels for ages 5-10 — each showing its unique 2D puzzle mechanic!) */}
      <AnimatePresence>
        {selectedRegion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 flex items-end sm:items-center justify-center p-3 sm:p-6"
            style={{ backgroundColor: 'rgba(14, 73, 94, 0.48)', backdropFilter: 'blur(4px)' }}
            onClick={() => setSelectedRegionId(null)}
          >
            <motion.div
              initial={{ y: 36, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 36, opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              data-testid="region-level-panel"
              className="w-full max-w-xl rounded-[32px] p-5 sm:p-6 border-4 border-white shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto bg-white"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <NusantaraArt
                    artKey={selectedRegion.stickerAudioKey}
                    className="w-16 h-16 shrink-0"
                    animate
                  />
                  <div>
                    <span className="inline-block text-xs font-bold px-2.5 py-0.5 rounded-full mb-1 bg-[#E5F7FF] text-[#0E7994]">
                      {isId ? `Pulau ${selectedRegion.id} dari 10` : `Island ${selectedRegion.id} of 10`}
                    </span>
                    <h2
                      className="text-xl sm:text-2xl font-bold text-[#1F2E3D]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {selectedRegion.name[language]}
                    </h2>
                    <p className="text-xs font-bold text-[#4F657A]">
                      {selectedRegion.landmark[language]}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRegionId(null)}
                  className="btn-toy-cloud p-2 rounded-full cursor-pointer"
                  aria-label={isId ? 'Tutup' : 'Close'}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-5 gap-2.5">
                {selectedLevels.map((lvl) => {
                  const isDone = selectedCompletedSet.has(lvl.levelNumber);
                  const mech = getMechanicForIslandLevel(ageTier, selectedRegion.id, lvl.levelNumber);
                  const mechMeta = MECHANIC_META[mech];
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      data-testid={`level-btn-${lvl.levelNumber}`}
                      onClick={() => handleLevelClick(selectedRegion.id, lvl.levelNumber)}
                      className="flex flex-col items-center justify-center p-2 rounded-2xl border-2 transition-transform active:scale-95 cursor-pointer gap-0.5"
                      style={{
                        backgroundColor: isDone ? '#DCF9EB' : '#F3FAFF',
                        borderColor: isDone ? '#2CB67D' : '#BCE3F7',
                        minHeight: '78px',
                      }}
                    >
                      <span className="text-lg leading-none">{mechMeta.emoji}</span>
                      <span
                        className="text-base font-bold text-[#1F2E3D]"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {lvl.levelNumber}
                      </span>
                      {isDone ? (
                        <Check className="w-3.5 h-3.5 text-[#198457]" />
                      ) : (
                        <span className="text-[9px] font-bold text-[#4F657A] truncate max-w-full">
                          {mechMeta.label[language].split(' ')[0]}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
