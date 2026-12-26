import { useMemo, useState, type JSX, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Lock,
  PlusCircle,
  Trash2,
  Volume2,
  Sparkles,
} from 'lucide-react';
import { NusantaraArt } from '../components/illustrations/NusantaraArt';
import { useApp } from '../context/AppContext';
import { REGIONS, getRegionById } from '../data/regions';
import { getTierProgress } from '../storage/progressLogic';
import { audioManager } from '../audio/audioManager';
import type { AgeTier, RegionId, StickerPlacement } from '../types/game';

const ALL_TIERS: readonly AgeTier[] = ['1-2', '3-4', '5-6', '7-8', '9-10'];

export function StickerBookPage({
  onBack,
}: {
  onBack: () => void;
}): JSX.Element {
  const {
    state,
    activeProfile,
    language,
    setLanguage,
    saveActiveStickerBoard,
  } = useApp();
  const isId = language === 'id';

  const profile = activeProfile ?? state.profiles[0] ?? null;
  const activeTier: AgeTier = profile?.ageTier ?? '3-4';
  const [viewingTier, setViewingTier] = useState<AgeTier>(activeTier);
  const [activeFactRegionId, setActiveFactRegionId] = useState<RegionId | null>(null);
  const [selectedCanvasRegionId, setSelectedCanvasRegionId] = useState<RegionId | null>(null);

  const tierProgress = useMemo(() => {
    if (!profile) {
      return {
        completedLevels: {} as Record<string, number[]>,
        unlockedStickers: [] as RegionId[],
        stickerBoard: [] as StickerPlacement[],
        updatedAt: '',
      };
    }
    return getTierProgress(state, profile.id, viewingTier);
  }, [state, profile, viewingTier]);

  const unlockedSet = useMemo(
    () => new Set<RegionId>(tierProgress.unlockedStickers),
    [tierProgress.unlockedStickers],
  );

  const placements = tierProgress.stickerBoard;

  const activeFactRegion = activeFactRegionId
    ? getRegionById(activeFactRegionId)
    : null;

  const handleTapSticker = (regionId: RegionId) => {
    audioManager.unlock();
    if (!unlockedSet.has(regionId)) {
      audioManager.playSfx('gentle-nudge');
      return;
    }
    const region = getRegionById(regionId);
    setActiveFactRegionId(regionId);
    audioManager.playSfx('pop');
    void audioManager.speak({
      key: region.stickerAudioKey,
      text: region.stickerFact[language],
      lang: language,
    });
  };

  const handlePlaceSticker = (regionId: RegionId) => {
    if (!unlockedSet.has(regionId)) return;
    audioManager.unlock();
    audioManager.playSfx('success');

    const exists = placements.some((p) => p.regionId === regionId);
    if (exists) {
      setSelectedCanvasRegionId(regionId);
      return;
    }

    // Spread default positions nicely across the archipelago canvas
    const idx = placements.length;
    const col = idx % 5;
    const row = Math.floor(idx / 5);
    const x = 16 + col * 17;
    const y = 30 + row * 38;

    const nextPlacements: StickerPlacement[] = [
      ...placements,
      { regionId, x, y, scale: 1 },
    ];
    saveActiveStickerBoard(nextPlacements, viewingTier);
    setSelectedCanvasRegionId(regionId);
  };

  const handleRemoveFromCanvas = (regionId: RegionId) => {
    audioManager.playSfx('tap');
    const nextPlacements = placements.filter((p) => p.regionId !== regionId);
    saveActiveStickerBoard(nextPlacements, viewingTier);
    if (selectedCanvasRegionId === regionId) {
      setSelectedCanvasRegionId(null);
    }
  };

  const handleClearCanvas = () => {
    audioManager.playSfx('tap');
    saveActiveStickerBoard([], viewingTier);
    setSelectedCanvasRegionId(null);
  };

  const handleCanvasClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!selectedCanvasRegionId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const x = Math.min(90, Math.max(10, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const y = Math.min(86, Math.max(14, Math.round(((e.clientY - rect.top) / rect.height) * 100)));

    const nextPlacements = placements.map((p) =>
      p.regionId === selectedCanvasRegionId ? { ...p, x, y } : p,
    );
    saveActiveStickerBoard(nextPlacements, viewingTier);
    audioManager.playSfx('tap');
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col"
      style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-ink)' }}
    >
      {/* Top Bar */}
      <header
        className="sticky top-0 z-20 w-full border-b px-4 py-3 sm:px-6"
        style={{
          backgroundColor: 'rgba(255, 253, 248, 0.94)',
          borderColor: 'var(--color-border)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              audioManager.stopSpeech();
              audioManager.playSfx('tap');
              onBack();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold border cursor-pointer"
            style={{
              backgroundColor: 'var(--color-bg)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-ink)',
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isId ? 'Kembali ke Peta' : 'Back to Map'}</span>
          </button>

          {/* Instant ID | EN Toggle */}
          <div
            className="inline-flex items-center rounded-full p-1 border"
            style={{
              backgroundColor: 'var(--color-bg)',
              borderColor: 'var(--color-border)',
            }}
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
              className="px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer"
              style={{
                backgroundColor: isId ? 'var(--color-accent)' : 'transparent',
                color: isId ? '#FFFDF8' : 'var(--color-ink-soft)',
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
              className="px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer"
              style={{
                backgroundColor: !isId ? 'var(--color-accent)' : 'transparent',
                color: !isId ? '#FFFDF8' : 'var(--color-ink-soft)',
              }}
            >
              EN
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-5 sm:px-6 space-y-6">
        {/* Title + Tier Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1
              className="text-2xl sm:text-3xl font-bold"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {isId ? 'Buku Stiker Nusantara' : 'Nusantara Sticker Book'}
            </h1>
            <p className="text-sm mt-0.5" style={{ color: 'var(--color-ink-soft)' }}>
              {isId
                ? `Album usia ${viewingTier} tahun · ${tierProgress.unlockedStickers.length} dari 10 stiker terkumpul`
                : `Ages ${viewingTier} album · ${tierProgress.unlockedStickers.length} of 10 stickers collected`}
            </p>
          </div>

          {/* Age-Tier Album Tabs */}
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label={isId ? 'Album per Rentang Usia' : 'Albums by Age Tier'}
          >
            {ALL_TIERS.map((tier) => {
              const selected = viewingTier === tier;
              const tierCount = profile
                ? getTierProgress(state, profile.id, tier).unlockedStickers.length
                : 0;
              return (
                <button
                  key={tier}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-testid={`tier-tab-${tier}`}
                  onClick={() => {
                    audioManager.playSfx('tap');
                    setViewingTier(tier);
                    setActiveFactRegionId(null);
                    setSelectedCanvasRegionId(null);
                  }}
                  className="px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: selected ? 'var(--color-success)' : 'var(--color-card)',
                    borderColor: selected ? 'var(--color-success)' : 'var(--color-border)',
                    color: selected ? '#FFFDF8' : 'var(--color-ink-soft)',
                  }}
                >
                  {isId ? `Usia ${tier}` : `${tier}y`} ({tierCount}/10)
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Cultural Fact Banner */}
        {activeFactRegion && (
          <motion.div
            key={activeFactRegion.id}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl p-4 sm:p-5 border-2 flex items-center gap-4"
            style={{
              backgroundColor: '#FFF9ED',
              borderColor: 'var(--color-sun)',
              boxShadow: 'var(--shadow-soft)',
            }}
          >
            <NusantaraArt
              artKey={activeFactRegion.stickerAudioKey}
              className="w-16 h-16 shrink-0"
              animate
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 shrink-0" style={{ color: 'var(--color-accent)' }} />
                <span
                  className="text-sm font-bold"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {activeFactRegion.stickerName[language]} — {activeFactRegion.name[language]}
                </span>
              </div>
              <p className="text-sm mt-1 leading-relaxed" style={{ color: 'var(--color-ink)' }}>
                {activeFactRegion.stickerFact[language]}
              </p>
            </div>
          </motion.div>
        )}

        {/* 10 Region Sticker Slots Grid */}
        <section
          aria-label={isId ? 'Koleksi 10 Stiker Nusantara' : '10 Nusantara Stickers'}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5"
        >
          {REGIONS.map((region) => {
            const unlocked = unlockedSet.has(region.id);
            const onCanvas = placements.some((p) => p.regionId === region.id);

            return (
              <div
                key={region.id}
                className="flex flex-col justify-between rounded-3xl p-3.5 border-2 transition-all"
                style={{
                  backgroundColor: unlocked ? 'var(--color-card)' : '#F2ECE2',
                  borderColor: unlocked ? 'var(--color-sun)' : 'var(--color-border)',
                  boxShadow: unlocked ? 'var(--shadow-soft)' : 'none',
                }}
              >
                <button
                  type="button"
                  data-testid={`sticker-slot-${region.id}`}
                  data-unlocked={unlocked ? 'true' : 'false'}
                  onClick={() => handleTapSticker(region.id)}
                  className="flex flex-col items-center text-center w-full cursor-pointer"
                >
                  <div className="relative">
                    <div className={unlocked ? '' : 'grayscale opacity-35'}>
                      <NusantaraArt
                        artKey={region.stickerAudioKey}
                        className="w-20 h-20"
                      />
                    </div>
                    {!unlocked && (
                      <span
                        className="absolute inset-0 flex items-center justify-center"
                        aria-hidden="true"
                      >
                        <span
                          className="w-8 h-8 rounded-full flex items-center justify-center border"
                          style={{
                            backgroundColor: '#FFFDF8',
                            borderColor: 'var(--color-border)',
                          }}
                        >
                          <Lock className="w-4 h-4" style={{ color: 'var(--color-ink-soft)' }} />
                        </span>
                      </span>
                    )}
                  </div>

                  <span
                    className="text-xs font-bold mt-2 leading-snug"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {region.stickerName[language]}
                  </span>
                  <span
                    className="text-[11px] mt-0.5"
                    style={{ color: 'var(--color-ink-soft)' }}
                  >
                    {region.name[language]}
                  </span>
                  {unlocked && (
                    <span
                      className="inline-flex items-center gap-1 text-[10px] font-semibold mt-1.5 px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: 'rgba(217, 119, 87, 0.12)',
                        color: 'var(--color-accent)',
                      }}
                    >
                      <Volume2 className="w-3 h-3" />
                      {isId ? 'Ketuk dengar cerita' : 'Tap to hear fact'}
                    </span>
                  )}
                </button>

                {/* Place on Canvas Action */}
                {unlocked && (
                  <div className="mt-3 pt-2.5 border-t flex justify-center" style={{ borderColor: 'var(--color-border)' }}>
                    {onCanvas ? (
                      <button
                        type="button"
                        data-testid={`remove-sticker-${region.id}`}
                        onClick={() => handleRemoveFromCanvas(region.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-full cursor-pointer"
                        style={{
                          backgroundColor: 'rgba(107, 144, 128, 0.14)',
                          color: 'var(--color-success)',
                        }}
                      >
                        <Sparkles className="w-3 h-3" />
                        {isId ? 'Di Kanvas · Lepas' : 'On Canvas · Remove'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        data-testid={`place-sticker-${region.id}`}
                        onClick={() => handlePlaceSticker(region.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-full cursor-pointer"
                        style={{
                          backgroundColor: 'var(--color-accent)',
                          color: '#FFFDF8',
                        }}
                      >
                        <PlusCircle className="w-3 h-3" />
                        {isId ? 'Tempel di Kanvas' : 'Place on Canvas'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* Interactive Free-Play Nusantara Sticker Canvas */}
        <section
          aria-label={isId ? 'Kanvas Bebas Stiker Nusantara' : 'Free-Play Nusantara Sticker Canvas'}
          className="rounded-3xl p-4 sm:p-5 border"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2
                className="text-lg font-bold"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {isId ? 'Kanvas Bermain Stiker Nusantara' : 'Free-Play Nusantara Sticker Canvas'}
              </h2>
              <p className="text-xs" style={{ color: 'var(--color-ink-soft)' }}>
                {isId
                  ? 'Tempelkan stiker yang sudah terbuka, lalu ketuk stiker dan ketuk kanvas untuk memindahkannya.'
                  : 'Place unlocked stickers here, then tap a sticker and tap anywhere on the scene to move it.'}
              </p>
            </div>
            {placements.length > 0 && (
              <button
                type="button"
                onClick={handleClearCanvas}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer"
                style={{
                  borderColor: 'var(--color-border)',
                  backgroundColor: 'var(--color-bg)',
                  color: 'var(--color-ink-soft)',
                }}
              >
                <Trash2 className="w-3.5 h-3.5" />
                {isId ? 'Rapikan Kanvas' : 'Clear Canvas'}
              </button>
            )}
          </div>

          <div
            data-testid="sticker-canvas"
            onClick={handleCanvasClick}
            className="relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden border cursor-pointer"
            style={{
              background:
                'linear-gradient(180deg, #FBF4E4 0%, #E4F1F6 55%, #C9E2EC 100%)',
              borderColor: 'var(--color-border)',
            }}
          >
            {/* Calm Scenic Nusantara Backdrop */}
            <svg
              viewBox="0 0 400 180"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <circle cx="340" cy="36" r="18" fill="#E9B85B" opacity="0.7" />
              <path d="M0 135 Q70 95 140 135 Z" fill="#8BB597" opacity="0.65" />
              <path d="M240 140 Q320 90 400 140 Z" fill="#6B9080" opacity="0.65" />
              <path
                d="M0 145 Q50 137 100 145 T200 145 T300 145 T400 145 L400 180 L0 180 Z"
                fill="#7BA7BC"
                opacity="0.45"
              />
            </svg>

            {placements.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center p-6 text-center pointer-events-none">
                <p
                  className="text-sm font-medium max-w-sm px-4 py-2 rounded-2xl"
                  style={{
                    backgroundColor: 'rgba(255, 253, 248, 0.85)',
                    color: 'var(--color-ink-soft)',
                  }}
                >
                  {isId
                    ? 'Kanvas masih kosong. Ketuk "Tempel di Kanvas" pada stiker yang sudah terbuka!'
                    : 'Your canvas is ready! Tap "Place on Canvas" on any unlocked sticker above.'}
                </p>
              </div>
            )}

            {placements.map((placement) => {
              const region = getRegionById(placement.regionId);
              const isSelected = selectedCanvasRegionId === placement.regionId;
              return (
                <button
                  key={placement.regionId}
                  type="button"
                  data-testid={`canvas-sticker-${placement.regionId}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedCanvasRegionId(placement.regionId);
                    handleTapSticker(placement.regionId);
                  }}
                  style={{
                    left: `${placement.x}%`,
                    top: `${placement.y}%`,
                    borderColor: isSelected ? 'var(--color-accent)' : 'transparent',
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 p-1 rounded-full border-2 transition-transform hover:scale-110 cursor-pointer"
                  aria-label={region.stickerName[language]}
                >
                  <NusantaraArt
                    artKey={region.stickerAudioKey}
                    className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-sm"
                  />
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
