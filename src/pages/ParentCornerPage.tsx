import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type JSX } from 'react';
import {
  ArrowLeft,
  Cloud,
  CloudOff,
  Clock,
  Compass,
  Edit3,
  Globe,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { audioManager } from '../audio/audioManager';
import {
  AVATAR_OPTIONS,
  NusantaraArt,
  getAvatarArtKey,
} from '../components/illustrations/NusantaraArt';
import {
  getLevelsPerRegion,
  getMiniGamesForTier,
} from '../engine/levelGenerator';
import {
  getTierProgress,
  getTodayLocalDate,
  getUnlockedRegions,
  isDailyLimitReached,
} from '../storage/progressLogic';
import { hasPendingSync } from '../storage/localStorageAdapter';
import {
  getCloudAuthStatus,
  signInWithGoogleCredential,
  signOutCloud,
  type CloudAuthStatus,
} from '../storage/cloudflareSyncAdapter';
import type { AgeTier, BilingualText, MiniGameType } from '../types/game';

interface GoogleAccountsIdApi {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      shape?: 'rectangular' | 'pill' | 'circle' | 'square';
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
      locale?: string;
    },
  ) => void;
}

interface GoogleIdentityWindow extends Window {
  google?: {
    accounts?: {
      id?: GoogleAccountsIdApi;
    };
  };
}

const GIS_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

export function loadGoogleIdentityScript(): Promise<void> {
  if (typeof document === 'undefined') {
    return Promise.reject(new Error('No document available'));
  }
  const win = window as GoogleIdentityWindow;
  if (win.google?.accounts?.id) {
    return Promise.resolve();
  }
  const existing = document.querySelector<HTMLScriptElement>(
    `script[src="${GIS_SCRIPT_SRC}"]`,
  );
  if (existing) {
    return new Promise((resolve, reject) => {
      if ((window as GoogleIdentityWindow).google?.accounts?.id) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => {
          existing.remove();
          reject(new Error('GIS load failed'));
        },
        { once: true },
      );
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = GIS_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error('GIS load failed'));
    };
    document.head.appendChild(script);
  });
}

const ALL_AGE_TIERS: readonly AgeTier[] = ['1-2', '3-4', '5-6', '7-8', '9-10'];
const DAILY_LIMIT_OPTIONS: readonly (0 | 15 | 20 | 30)[] = [0, 15, 20, 30];

const SKILL_LABELS: Record<MiniGameType, BilingualText> = {
  'tap-greet': { id: 'Sapa & Kosakata', en: 'Greetings & Vocab' },
  'peek-a-boo': { id: 'Cilukba & Memori', en: 'Peek-a-Boo & Memory' },
  'color-bubbles': { id: 'Mengenal Warna', en: 'Color Recognition' },
  'feed-animal': { id: 'Berhitung 1–5', en: 'Counting 1–5' },
  'wooden-shapes': { id: 'Bentuk & Spasial', en: 'Shapes & Spatial' },
  'angklung-rhythm': { id: 'Irama & Pola Bunyi', en: 'Rhythm & Audio Pattern' },
  'sand-tracing': { id: 'Huruf & Angka', en: 'Letters & Numbers' },
  'fruit-balance': { id: 'Penjumlahan Awal', en: 'Early Addition' },
  'pattern-train': { id: 'Logika Pola', en: 'Pattern Logic' },
  'warung-money': { id: 'Uang Rupiah', en: 'Rupiah Math' },
  'clock-sky': { id: 'Membaca Jam', en: 'Telling Time' },
  'story-builder': { id: 'Menyusun Kalimat', en: 'Sentence Building' },
  'fraction-martabak': { id: 'Pecahan & Bagian', en: 'Fractions' },
  'island-expedition': { id: 'Geografi & Budaya', en: 'Geography & Culture' },
  'coding-maze': { id: 'Logika Pemrograman', en: 'Coding Logic' },
};

export function ParentCornerPage({
  onBack,
}: {
  onBack: () => void;
}): JSX.Element {
  const {
    state,
    activeProfile,
    language,
    addProfile,
    updateProfile,
    deleteProfile,
    selectProfile,
    updateSettings,
    extendTodayLimit,
    resetTodayLimit,
    syncWithCloud,
  } = useApp();

  const isId = language === 'id';
  const today = getTodayLocalDate();

  // Selected profile & tier for the Progress & Skill Summary
  const [summaryProfileId, setSummaryProfileId] = useState<string>(
    activeProfile?.id ?? state.profiles[0]?.id ?? '',
  );
  const selectedSummaryProfile = useMemo(
    () =>
      state.profiles.find((p) => p.id === summaryProfileId) ??
      activeProfile ??
      state.profiles[0] ??
      null,
    [state.profiles, summaryProfileId, activeProfile],
  );
  const [summaryTier, setSummaryTier] = useState<AgeTier>(
    selectedSummaryProfile?.ageTier ?? '3-4',
  );

  useEffect(() => {
    if (selectedSummaryProfile && !state.profiles.some((p) => p.id === summaryProfileId)) {
      setSummaryProfileId(selectedSummaryProfile.id);
      setSummaryTier(selectedSummaryProfile.ageTier);
    }
  }, [selectedSummaryProfile, state.profiles, summaryProfileId]);

  // Add child form state
  const [newName, setNewName] = useState('');
  const [newAvatarId, setNewAvatarId] = useState<string>(AVATAR_OPTIONS[0].id);
  const [newAgeTier, setNewAgeTier] = useState<AgeTier>('3-4');

  // Edit child inline state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAvatarId, setEditAvatarId] = useState<string>(AVATAR_OPTIONS[0].id);
  const [editAgeTier, setEditAgeTier] = useState<AgeTier>('3-4');

  // Optional Cloudflare Worker + D1 Google Sign-In status
  const [cloudStatus, setCloudStatus] = useState<CloudAuthStatus | null>(null);
  const [syncBusy, setSyncBusy] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [gisLoadFailed, setGisLoadFailed] = useState(false);
  const [gisRetryTick, setGisRetryTick] = useState(0);
  const googleButtonRef = useRef<HTMLDivElement | null>(null);

  // Automatically retry loading GIS when returning online after an earlier load error
  useEffect(() => {
    if (!gisLoadFailed) return;
    const handleOnline = () => {
      setGisRetryTick((t) => t + 1);
    };
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('online', handleOnline);
    };
  }, [gisLoadFailed]);

  useEffect(() => {
    let cancelled = false;
    void getCloudAuthStatus().then((status) => {
      if (!cancelled) {
        setCloudStatus(status);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleGoogleCredentialCallback = useCallback(
    async (credential: string) => {
      if (!credential) return;
      setSyncBusy(true);
      setSyncNotice(null);
      const status = await signInWithGoogleCredential(credential);
      setCloudStatus(status);
      if (status.authenticated) {
        await syncWithCloud();
        setSyncNotice(isId ? 'Berhasil masuk dengan Google.' : 'Signed in with Google.');
      } else {
        setSyncNotice(
          isId
            ? 'Gagal masuk. Coba lagi nanti.'
            : 'Could not sign in. Please try again later.',
        );
      }
      setSyncBusy(false);
    },
    [isId, syncWithCloud],
  );

  // Lazy-load Google Identity Services ONLY when configured, unauthenticated, and online
  useEffect(() => {
    const isOnline = typeof navigator === 'undefined' || navigator.onLine !== false;
    const shouldRenderGis =
      Boolean(cloudStatus?.googleAuthConfigured) &&
      Boolean(cloudStatus?.googleClientId) &&
      !cloudStatus?.authenticated &&
      !cloudStatus?.offline &&
      isOnline;

    if (!shouldRenderGis || !cloudStatus?.googleClientId) {
      return;
    }

    let cancelled = false;
    setGisLoadFailed(false);

    void loadGoogleIdentityScript()
      .then(() => {
        if (cancelled) return;
        const gsiId = (window as GoogleIdentityWindow).google?.accounts?.id;
        const container = googleButtonRef.current;
        if (!gsiId || !container) {
          setGisLoadFailed(true);
          return;
        }
        container.innerHTML = '';
        gsiId.initialize({
          client_id: cloudStatus.googleClientId!,
          callback: (response) => {
            if (response?.credential) {
              void handleGoogleCredentialCallback(response.credential);
            }
          },
        });
        gsiId.renderButton(container, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: 'signin_with',
          locale: language,
        });
      })
      .catch(() => {
        if (!cancelled) {
          setGisLoadFailed(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    cloudStatus?.googleAuthConfigured,
    cloudStatus?.googleClientId,
    cloudStatus?.authenticated,
    cloudStatus?.offline,
    gisRetryTick,
    handleGoogleCredentialCallback,
    language,
  ]);

  // Compute per-(profileId, ageTier) summary
  const summaryStats = useMemo(() => {
    const levelsPerRegion = getLevelsPerRegion(summaryTier);
    const totalLevels = levelsPerRegion * 10;
    const tierGames = getMiniGamesForTier(summaryTier);

    if (!selectedSummaryProfile) {
      return {
        completedLevelsCount: 0,
        totalLevels,
        unlockedRegionsCount: 1,
        stickersCount: 0,
        skillBreakdown: tierGames.map((gameType) => ({
          gameType,
          completed: 0,
        })),
      };
    }

    const progress = getTierProgress(state, selectedSummaryProfile.id, summaryTier);
    const unlockedRegions = getUnlockedRegions(state, selectedSummaryProfile.id, summaryTier);

    const skillCounts = new Map<MiniGameType, number>();
    for (const gameType of tierGames) {
      skillCounts.set(gameType, 0);
    }

    let completedLevelsCount = 0;
    for (const completedList of Object.values(progress.completedLevels)) {
      for (const lvl of completedList) {
        completedLevelsCount += 1;
        const gameType = tierGames[(lvl - 1) % tierGames.length];
        skillCounts.set(gameType, (skillCounts.get(gameType) ?? 0) + 1);
      }
    }

    return {
      completedLevelsCount,
      totalLevels,
      unlockedRegionsCount: unlockedRegions.length,
      stickersCount: progress.unlockedStickers.length,
      skillBreakdown: tierGames.map((gameType) => ({
        gameType,
        completed: skillCounts.get(gameType) ?? 0,
      })),
    };
  }, [state, selectedSummaryProfile, summaryTier]);

  const handleAddProfile = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    audioManager.playSfx('success');
    addProfile({ name: trimmed, avatarId: newAvatarId, ageTier: newAgeTier });
    setNewName('');
  };

  const beginEdit = (profileId: string) => {
    const target = state.profiles.find((p) => p.id === profileId);
    if (!target) return;
    setEditingId(target.id);
    setEditName(target.name);
    setEditAvatarId(target.avatarId);
    setEditAgeTier(target.ageTier);
  };

  const handleSaveEdit = (profileId: string) => {
    const trimmed = editName.trim();
    if (!trimmed) return;
    audioManager.playSfx('tap');
    updateProfile(profileId, {
      name: trimmed,
      avatarId: editAvatarId,
      ageTier: editAgeTier,
    });
    setEditingId(null);
  };

  const handleSyncNow = async () => {
    setSyncBusy(true);
    setSyncNotice(null);
    const result = await syncWithCloud();
    if (result.synced) {
      setSyncNotice(
        isId ? 'Progres berhasil disinkronkan!' : 'Progress synced successfully!',
      );
    } else {
      setSyncNotice(
        isId
          ? 'Sedang offline — progres tetap aman di perangkat ini.'
          : 'Currently offline — progress remains safely saved on this device.',
      );
    }
    setSyncBusy(false);
  };

  const handleSignOut = async () => {
    setSyncBusy(true);
    await signOutCloud();
    const status = await getCloudAuthStatus();
    setCloudStatus(status);
    setSyncNotice(
      isId
        ? 'Berhasil keluar. Data lokal tetap aman di perangkat ini.'
        : 'Signed out. Local data remains safe on this device.',
    );
    setSyncBusy(false);
  };

  return (
    <div
      data-testid="parent-corner-page"
      className="min-h-screen w-full flex flex-col"
      style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-ink)' }}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-20 border-b px-4 py-3.5 sm:px-6"
        style={{
          backgroundColor: 'rgba(255, 253, 248, 0.95)',
          borderColor: 'var(--color-border)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div>
            <h1
              className="text-xl sm:text-2xl font-bold"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {isId ? 'Sudut Orang Tua' : 'Parent Corner'}
            </h1>
            <p className="text-xs" style={{ color: 'var(--color-ink-soft)' }}>
              {isId
                ? 'Kelola profil anak, ringkasan belajar, batas waktu lembut & sinkronisasi.'
                : 'Manage child profiles, learning progress, gentle play timer & optional sync.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('tap');
              onBack();
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold cursor-pointer transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--color-accent)',
              color: '#FFFDF8',
              fontFamily: 'var(--font-display)',
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            {isId ? 'Kembali ke Peta' : 'Back to Map'}
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6 sm:px-6 space-y-6">
        {/* 1. Per-(profileId, ageTier) Progress & Skill Summary */}
        <section
          data-testid="progress-summary-section"
          className="rounded-3xl p-5 sm:p-6 border space-y-4"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                {isId ? 'Ringkasan Belajar & Keterampilan' : 'Learning & Skill Summary'}
              </h2>
              <p className="text-xs" style={{ color: 'var(--color-ink-soft)' }}>
                {isId
                  ? 'Progres dipisah per anak dan rentang usia agar selalu sesuai tahap belajarnya.'
                  : 'Progress is scoped per child and age tier to match each developmental stage.'}
              </p>
            </div>

            {state.profiles.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {state.profiles.map((p) => {
                  const selected = selectedSummaryProfile?.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      data-testid={`summary-profile-tab-${p.id}`}
                      onClick={() => {
                        setSummaryProfileId(p.id);
                        setSummaryTier(p.ageTier);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer"
                      style={{
                        backgroundColor: selected ? 'var(--color-accent)' : 'var(--color-bg)',
                        borderColor: selected ? 'var(--color-accent)' : 'var(--color-border)',
                        color: selected ? '#FFFDF8' : 'var(--color-ink)',
                      }}
                    >
                      <span>{p.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Age Tier Tabs */}
          <div className="flex flex-wrap gap-2">
            {ALL_AGE_TIERS.map((tier) => {
              const active = summaryTier === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  data-testid={`summary-tier-tab-${tier}`}
                  onClick={() => setSummaryTier(tier)}
                  className="px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer"
                  style={{
                    backgroundColor: active ? 'rgba(107, 144, 128, 0.16)' : 'var(--color-bg)',
                    borderColor: active ? 'var(--color-success)' : 'var(--color-border)',
                    color: active ? 'var(--color-success)' : 'var(--color-ink-soft)',
                  }}
                >
                  {isId ? `Usia ${tier}` : `Ages ${tier}`}
                </button>
              );
            })}
          </div>

          {/* Key Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div
              className="rounded-2xl p-4 border"
              style={{ backgroundColor: 'var(--color-bg)', borderColor: 'var(--color-border)' }}
            >
              <div className="text-xs font-semibold" style={{ color: 'var(--color-ink-soft)' }}>
                {isId ? 'Level Selesai' : 'Levels Completed'}
              </div>
              <div
                data-testid="summary-levels-count"
                className="text-2xl font-bold mt-1"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--color-accent)' }}
              >
                {summaryStats.completedLevelsCount}/{summaryStats.totalLevels}
              </div>
            </div>

            <div
              className="rounded-2xl p-4 border"
              style={{ backgroundColor: 'var(--color-bg)', borderColor: 'var(--color-border)' }}
            >
              <div className="text-xs font-semibold" style={{ color: 'var(--color-ink-soft)' }}>
                {isId ? 'Pulau Terbuka' : 'Unlocked Regions'}
              </div>
              <div
                data-testid="summary-regions-count"
                className="text-2xl font-bold mt-1"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--color-success)' }}
              >
                {summaryStats.unlockedRegionsCount}/10
              </div>
            </div>

            <div
              className="rounded-2xl p-4 border"
              style={{ backgroundColor: 'var(--color-bg)', borderColor: 'var(--color-border)' }}
            >
              <div className="text-xs font-semibold" style={{ color: 'var(--color-ink-soft)' }}>
                {isId ? 'Stiker Nusantara' : 'Nusantara Stickers'}
              </div>
              <div
                data-testid="summary-stickers-count"
                className="text-2xl font-bold mt-1"
                style={{ fontFamily: 'var(--font-display)', color: '#B8762C' }}
              >
                {summaryStats.stickersCount}/10
              </div>
            </div>
          </div>

          {/* Skill Areas Breakdown */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--color-ink-soft)' }}>
              {isId ? 'Area Keterampilan Mini-Game' : 'Mini-Game Skill Areas'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {summaryStats.skillBreakdown.map((item) => (
                <div
                  key={item.gameType}
                  className="rounded-2xl px-3.5 py-3 border flex items-center justify-between gap-2"
                  style={{
                    backgroundColor: 'var(--color-bg)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <span className="text-xs font-semibold">{SKILL_LABELS[item.gameType][language]}</span>
                  <span
                    className="text-xs font-bold px-2.5 py-0.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: 'rgba(107, 144, 128, 0.16)',
                      color: 'var(--color-success)',
                    }}
                  >
                    {item.completed} {isId ? 'level' : 'lvls'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Child Profile Management */}
        <section
          className="rounded-3xl p-5 sm:p-6 border space-y-5"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          <div>
            <h2 className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              {isId ? 'Profil Anak' : 'Child Profiles'}
            </h2>
            <p className="text-xs" style={{ color: 'var(--color-ink-soft)' }}>
              {isId
                ? 'Tambah, ubah usia/satwa, atau hapus profil kakak dan adik di perangkat ini.'
                : 'Add, edit name/avatar/age tier, or remove sibling profiles on this device.'}
            </p>
          </div>

          {/* Existing Profiles */}
          <div className="space-y-3">
            {state.profiles.map((profile) => {
              const isEditing = editingId === profile.id;
              const isActive = activeProfile?.id === profile.id;

              if (isEditing) {
                return (
                  <div
                    key={profile.id}
                    className="rounded-2xl p-4 border space-y-3"
                    style={{ backgroundColor: 'var(--color-bg)', borderColor: 'var(--color-accent)' }}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        data-testid={`edit-name-input-${profile.id}`}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        maxLength={24}
                        aria-label={isId ? 'Ubah nama anak' : 'Edit child name'}
                        className="rounded-xl px-3.5 py-2.5 text-sm border"
                        style={{
                          backgroundColor: 'var(--color-card)',
                          borderColor: 'var(--color-border)',
                        }}
                      />
                      <select
                        data-testid={`edit-tier-select-${profile.id}`}
                        value={editAgeTier}
                        onChange={(e) => setEditAgeTier(e.target.value as AgeTier)}
                        aria-label={isId ? 'Ubah rentang usia' : 'Edit age tier'}
                        className="rounded-xl px-3.5 py-2.5 text-sm border"
                        style={{
                          backgroundColor: 'var(--color-card)',
                          borderColor: 'var(--color-border)',
                        }}
                      >
                        {ALL_AGE_TIERS.map((tier) => (
                          <option key={tier} value={tier}>
                            {isId ? `Usia ${tier} Tahun` : `Ages ${tier}`}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {AVATAR_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setEditAvatarId(opt.id)}
                          className="p-1.5 rounded-xl border-2 cursor-pointer"
                          style={{
                            borderColor:
                              editAvatarId === opt.id
                                ? 'var(--color-accent)'
                                : 'var(--color-border)',
                            backgroundColor: 'var(--color-card)',
                          }}
                          aria-label={opt.label[language]}
                        >
                          <NusantaraArt artKey={opt.artKey} className="w-9 h-9" />
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-testid={`save-profile-${profile.id}`}
                        onClick={() => handleSaveEdit(profile.id)}
                        className="px-4 py-2 rounded-full text-xs font-bold cursor-pointer"
                        style={{ backgroundColor: 'var(--color-success)', color: '#FFFDF8' }}
                      >
                        {isId ? 'Simpan' : 'Save'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-4 py-2 rounded-full text-xs font-semibold border cursor-pointer"
                        style={{ borderColor: 'var(--color-border)' }}
                      >
                        {isId ? 'Batal' : 'Cancel'}
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={profile.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5 border"
                  style={{
                    backgroundColor: 'var(--color-bg)',
                    borderColor: isActive ? 'var(--color-success)' : 'var(--color-border)',
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <NusantaraArt
                      artKey={getAvatarArtKey(profile.avatarId)}
                      className="w-12 h-12 shrink-0"
                    />
                    <div className="min-w-0">
                      <div
                        data-testid={`profile-row-name-${profile.name}`}
                        className="text-base font-bold truncate"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {profile.name}
                      </div>
                      <div className="text-xs" style={{ color: 'var(--color-ink-soft)' }}>
                        {isId ? `Usia ${profile.ageTier} Tahun` : `Ages ${profile.ageTier}`}
                        {isActive ? (isId ? ' · Aktif' : ' · Active') : ''}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {!isActive && (
                      <button
                        type="button"
                        onClick={() => {
                          audioManager.playSfx('tap');
                          selectProfile(profile.id);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer"
                        style={{
                          backgroundColor: 'var(--color-card)',
                          borderColor: 'var(--color-border)',
                        }}
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        {isId ? 'Aktifkan' : 'Set Active'}
                      </button>
                    )}
                    <button
                      type="button"
                      data-testid={`edit-profile-${profile.id}`}
                      onClick={() => beginEdit(profile.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer"
                      style={{
                        backgroundColor: 'var(--color-card)',
                        borderColor: 'var(--color-border)',
                      }}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      {isId ? 'Ubah' : 'Edit'}
                    </button>
                    <button
                      type="button"
                      data-testid={`delete-profile-${profile.id}`}
                      onClick={() => {
                        audioManager.playSfx('tap');
                        deleteProfile(profile.id);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer"
                      style={{
                        backgroundColor: 'var(--color-card)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-accent)',
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {isId ? 'Hapus' : 'Delete'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add New Child Profile Form */}
          <form
            onSubmit={handleAddProfile}
            className="rounded-2xl p-4 border space-y-3"
            style={{ backgroundColor: 'var(--color-bg)', borderColor: 'var(--color-border)' }}
          >
            <div className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--color-ink-soft)' }}>
              {isId ? 'Tambah Profil Anak Baru' : 'Add New Child Profile'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                data-testid="parent-add-name-input"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={isId ? 'Nama panggilan anak...' : 'Child nickname...'}
                maxLength={24}
                className="rounded-xl px-3.5 py-2.5 text-sm border"
                style={{
                  backgroundColor: 'var(--color-card)',
                  borderColor: 'var(--color-border)',
                }}
              />
              <select
                data-testid="parent-add-tier-select"
                value={newAgeTier}
                onChange={(e) => setNewAgeTier(e.target.value as AgeTier)}
                aria-label={isId ? 'Rentang usia anak baru' : 'New child age tier'}
                className="rounded-xl px-3.5 py-2.5 text-sm border"
                style={{
                  backgroundColor: 'var(--color-card)',
                  borderColor: 'var(--color-border)',
                }}
              >
                {ALL_AGE_TIERS.map((tier) => (
                  <option key={tier} value={tier}>
                    {isId ? `Usia ${tier} Tahun` : `Ages ${tier}`}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                data-testid="parent-add-submit-btn"
                disabled={!newName.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold disabled:opacity-50 cursor-pointer"
                style={{
                  backgroundColor: 'var(--color-success)',
                  color: '#FFFDF8',
                  fontFamily: 'var(--font-display)',
                }}
              >
                <Plus className="w-4 h-4" />
                {isId ? 'Tambah Anak' : 'Add Child'}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {AVATAR_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setNewAvatarId(opt.id)}
                  className="p-1.5 rounded-xl border-2 cursor-pointer"
                  style={{
                    borderColor:
                      newAvatarId === opt.id ? 'var(--color-accent)' : 'var(--color-border)',
                    backgroundColor: 'var(--color-card)',
                  }}
                  aria-label={opt.label[language]}
                >
                  <NusantaraArt artKey={opt.artKey} className="w-8 h-8" />
                </button>
              ))}
            </div>
          </form>
        </section>

        {/* 3. Gentle Daily Session Timer */}
        <section
          className="rounded-3xl p-5 sm:p-6 border space-y-4"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <Clock className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
            <div>
              <h2 className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                {isId ? 'Batas Waktu Bermain Lembut' : 'Gentle Daily Play Timer'}
              </h2>
              <p className="text-xs" style={{ color: 'var(--color-ink-soft)' }}>
                {isId
                  ? 'Saat waktu tercapai, layar tidur Perahu Pinisi muncul dengan tenang.'
                  : 'When time is up, the calm sleeping Pinisi boat overlay appears gently.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {DAILY_LIMIT_OPTIONS.map((minutes) => {
              const selected = state.settings.dailyLimitMinutes === minutes;
              return (
                <button
                  key={minutes}
                  type="button"
                  data-testid={`daily-limit-${minutes}`}
                  onClick={() => {
                    audioManager.playSfx('tap');
                    updateSettings({ dailyLimitMinutes: minutes });
                  }}
                  className="px-4 py-2 rounded-full text-xs font-bold border-2 cursor-pointer"
                  style={{
                    backgroundColor: selected ? 'var(--color-accent)' : 'var(--color-bg)',
                    borderColor: selected ? 'var(--color-accent)' : 'var(--color-border)',
                    color: selected ? '#FFFDF8' : 'var(--color-ink)',
                  }}
                >
                  {minutes === 0
                    ? isId
                      ? 'Nonaktif'
                      : 'Off'
                    : isId
                      ? `${minutes} Menit`
                      : `${minutes} Min`}
                </button>
              );
            })}
          </div>

          {/* Per-child usage & +15 Menit / Reset Hari Ini */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {state.profiles.map((profile) => {
              const rawUsage = state.dailyUsageByProfile[profile.id];
              const usage =
                rawUsage && rawUsage.date === today
                  ? rawUsage
                  : { date: today, secondsUsed: 0, bonusMinutes: 0 };
              const usedMinutes = Math.floor(usage.secondsUsed / 60);
              const reached = isDailyLimitReached(state, profile.id, today);

              return (
                <div
                  key={profile.id}
                  data-testid={`timer-card-${profile.id}`}
                  className="rounded-2xl p-4 border space-y-3"
                  style={{
                    backgroundColor: 'var(--color-bg)',
                    borderColor: reached ? 'var(--color-accent)' : 'var(--color-border)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-sm" style={{ fontFamily: 'var(--font-display)' }}>
                      {profile.name}
                    </div>
                    <span
                      className="text-xs font-semibold px-2.5 py-0.5 rounded-full"
                      style={{
                        backgroundColor: reached
                          ? 'rgba(217, 119, 87, 0.16)'
                          : 'rgba(107, 144, 128, 0.16)',
                        color: reached ? 'var(--color-accent)' : 'var(--color-success)',
                      }}
                    >
                      {usedMinutes} {isId ? 'mnt' : 'min'}
                      {usage.bonusMinutes > 0 ? ` (+${usage.bonusMinutes})` : ''}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        audioManager.playSfx('tap');
                        extendTodayLimit(profile.id, 15);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer"
                      style={{
                        backgroundColor: 'var(--color-success)',
                        color: '#FFFDF8',
                      }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {isId ? '+15 Menit' : '+15 Min'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        audioManager.playSfx('tap');
                        resetTodayLimit(profile.id);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer"
                      style={{
                        backgroundColor: 'var(--color-card)',
                        borderColor: 'var(--color-border)',
                      }}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {isId ? 'Reset Hari Ini' : 'Reset Today'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Language, Audio Channels & Mode Bebas */}
        <section
          className="rounded-3xl p-5 sm:p-6 border space-y-5"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          <h2 className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)' }}>
            {isId ? 'Bahasa, Audio & Mode Bebas' : 'Language, Audio & Free-Explore Mode'}
          </h2>

          {/* Default Language */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Globe className="w-4 h-4" style={{ color: 'var(--color-sea)' }} />
              <span className="text-sm font-semibold">
                {isId ? 'Bahasa Bawaan' : 'Default Language'}
              </span>
            </div>
            <div className="inline-flex rounded-full p-1 border" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-bg)' }}>
              {(['id', 'en'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  data-testid={`default-lang-${lang}`}
                  onClick={() => {
                    audioManager.playSfx('tap');
                    updateSettings({ defaultLanguage: lang });
                  }}
                  className="px-3.5 py-1 rounded-full text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor:
                      state.settings.defaultLanguage === lang ? 'var(--color-accent)' : 'transparent',
                    color:
                      state.settings.defaultLanguage === lang ? '#FFFDF8' : 'var(--color-ink-soft)',
                  }}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* 3 Audio Channel Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(
              [
                {
                  key: 'voice',
                  label: { id: 'Suara Narasi', en: 'Voice Narration' },
                },
                {
                  key: 'bgm',
                  label: { id: 'Musik Latar', en: 'Background Music' },
                },
                {
                  key: 'sfx',
                  label: { id: 'Efek Suara', en: 'Sound Effects' },
                },
              ] as const
            ).map((ch) => {
              const enabled = state.settings.audio[ch.key];
              return (
                <button
                  key={ch.key}
                  type="button"
                  data-testid={`toggle-audio-${ch.key}`}
                  aria-pressed={enabled}
                  onClick={() => {
                    updateSettings({
                      audio: {
                        ...state.settings.audio,
                        [ch.key]: !enabled,
                      },
                    });
                  }}
                  className="flex items-center justify-between gap-2 px-4 py-3 rounded-2xl border-2 text-left cursor-pointer"
                  style={{
                    backgroundColor: enabled ? 'rgba(107, 144, 128, 0.14)' : 'var(--color-bg)',
                    borderColor: enabled ? 'var(--color-success)' : 'var(--color-border)',
                  }}
                >
                  <span className="text-xs font-bold">{ch.label[language]}</span>
                  {enabled ? (
                    <Volume2 className="w-4 h-4 shrink-0" style={{ color: 'var(--color-success)' }} />
                  ) : (
                    <VolumeX className="w-4 h-4 shrink-0" style={{ color: 'var(--color-ink-soft)' }} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Mode Bebas (unlockAllRegions) */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 border"
            style={{ backgroundColor: 'var(--color-bg)', borderColor: 'var(--color-border)' }}
          >
            <div className="flex items-start gap-2.5">
              <Compass className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--color-accent)' }} />
              <div>
                <div className="text-sm font-bold">
                  {isId ? 'Mode Bebas (Buka Semua 10 Pulau)' : 'Free-Explore Mode (Unlock All 10 Regions)'}
                </div>
                <p className="text-xs" style={{ color: 'var(--color-ink-soft)' }}>
                  {isId
                    ? 'Anak dapat langsung memilih pulau Nusantara mana saja tanpa urutan.'
                    : 'Children can freely visit any of the 10 Nusantara islands in any order.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              data-testid="toggle-mode-bebas"
              aria-pressed={state.settings.unlockAllRegions}
              onClick={() => {
                audioManager.playSfx('tap');
                updateSettings({ unlockAllRegions: !state.settings.unlockAllRegions });
              }}
              className="px-4 py-2 rounded-full text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: state.settings.unlockAllRegions
                  ? 'var(--color-success)'
                  : 'var(--color-border)',
                color: state.settings.unlockAllRegions ? '#FFFDF8' : 'var(--color-ink)',
              }}
            >
              {state.settings.unlockAllRegions
                ? isId
                  ? 'Aktif'
                  : 'Enabled'
                : isId
                  ? 'Nonaktif'
                  : 'Off'}
            </button>
          </div>
        </section>

        {/* 5. Optional Google Sign-In & Cloudflare D1 Sync */}
        <section
          data-testid="cloud-sync-card"
          className="rounded-3xl p-5 sm:p-6 border space-y-4"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              {cloudStatus?.authenticated ? (
                <Cloud className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--color-success)' }} />
              ) : (
                <CloudOff className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--color-ink-soft)' }} />
              )}
              <div>
                <h2 className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                  {isId ? 'Sinkronisasi Cloud Opsional (Google)' : 'Optional Cloud Sync (Google)'}
                </h2>
                <p className="text-xs" style={{ color: 'var(--color-ink-soft)' }}>
                  {isId
                    ? 'Sepenuhnya opsional. Sapa Pulau tetap bekerja 100% offline di perangkat ini.'
                    : 'Completely optional. Sapa Pulau always works 100% offline on this device.'}
                </p>
              </div>
            </div>
            <span
              className="text-xs font-bold px-3 py-1 rounded-full shrink-0"
              style={{
                backgroundColor: cloudStatus?.authenticated
                  ? 'rgba(107, 144, 128, 0.16)'
                  : 'rgba(123, 167, 188, 0.18)',
                color: cloudStatus?.authenticated ? 'var(--color-success)' : '#3B6F9C',
              }}
            >
              {cloudStatus?.authenticated
                ? isId
                  ? 'Terhubung'
                  : 'Connected'
                : isId
                  ? 'Mode Lokal / Offline'
                  : 'Offline / Local Mode'}
            </span>
          </div>

          {cloudStatus?.authenticated && cloudStatus.user ? (
            <div
              className="rounded-2xl p-4 border space-y-3"
              style={{ backgroundColor: 'var(--color-bg)', borderColor: 'var(--color-border)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-bold">{cloudStatus.user.name}</div>
                  <div className="text-xs" style={{ color: 'var(--color-ink-soft)' }}>
                    {cloudStatus.user.email}
                  </div>
                </div>
                {hasPendingSync() && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: 'var(--color-accent)' }}>
                    <Sparkles className="w-3.5 h-3.5" />
                    {isId ? 'Perubahan menunggu sinkronisasi' : 'Changes pending sync'}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={syncBusy}
                  onClick={() => void handleSyncNow()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold cursor-pointer disabled:opacity-50"
                  style={{ backgroundColor: 'var(--color-success)', color: '#FFFDF8' }}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncBusy ? 'animate-spin' : ''}`} />
                  {isId ? 'Sinkronkan Sekarang' : 'Sync Now'}
                </button>
                <button
                  type="button"
                  disabled={syncBusy}
                  onClick={() => void handleSignOut()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border cursor-pointer disabled:opacity-50"
                  style={{
                    backgroundColor: 'var(--color-card)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {isId ? 'Keluar' : 'Sign Out'}
                </button>
              </div>
            </div>
          ) : cloudStatus?.googleAuthConfigured ? (
            <div
              className="rounded-2xl p-4 border space-y-3"
              style={{ backgroundColor: 'var(--color-bg)', borderColor: 'var(--color-border)' }}
            >
              <p className="text-xs leading-relaxed" style={{ color: 'var(--color-ink-soft)' }}>
                {isId
                  ? 'Masuk dengan akun Google orang tua untuk mencadangkan progres anak lintas perangkat melalui Cloudflare D1.'
                  : 'Sign in with a parent Google account to back up child progress across devices via Cloudflare D1.'}
              </p>
              <div
                ref={googleButtonRef}
                data-testid="google-signin-button-container"
                className="min-h-[40px] flex items-center"
              />
              {gisLoadFailed && (
                <p className="text-xs" style={{ color: 'var(--color-ink-soft)' }}>
                  {isId
                    ? 'Layanan Google sedang tidak dapat dijangkau. Progres tetap aman di mode lokal.'
                    : 'Google Sign-In is currently unavailable. Progress remains safely stored locally.'}
                </p>
              )}
            </div>
          ) : (
            <div
              className="rounded-2xl p-4 border text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--color-bg)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-ink-soft)',
              }}
            >
              {isId
                ? 'Mode Lokal / Offline aktif — semua progres dan stiker tersimpan aman di perangkat ini. Untuk mengaktifkan cadangan Google lintas perangkat, atur variabel GOOGLE_CLIENT_ID dan SESSION_SECRET di Cloudflare Worker.'
                : 'Offline / Local Mode active — all progress and stickers are safely saved on this device. To enable optional cross-device Google sync, configure GOOGLE_CLIENT_ID and SESSION_SECRET on the Cloudflare Worker.'}
            </div>
          )}

          {syncNotice && (
            <p className="text-xs font-semibold" style={{ color: 'var(--color-success)' }}>
              {syncNotice}
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
