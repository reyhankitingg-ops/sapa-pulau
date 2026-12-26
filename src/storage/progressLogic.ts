import { getLevelsPerRegion } from '../engine/levelGenerator';
import type {
  AgeTier,
  AppState,
  ChildProfile,
  DailyUsage,
  RegionId,
  StickerPlacement,
  TierProgress,
  TierProgressKey,
} from '../types/game';

const ALL_REGION_IDS: readonly RegionId[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function nowIsoString(override?: string): string {
  return override ?? new Date().toISOString();
}

function generateProfileId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `child-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function parseTimestamp(iso: string | undefined): number {
  if (!iso) return 0;
  const parsed = Date.parse(iso);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function getEffectiveDailyUsage(
  state: AppState,
  profileId: string,
  todayIsoDate: string,
): DailyUsage {
  const existing = state.dailyUsageByProfile[profileId];
  if (existing && existing.date === todayIsoDate) {
    return existing;
  }
  return {
    date: todayIsoDate,
    secondsUsed: 0,
    bonusMinutes: 0,
  };
}

export function tierKey(profileId: string, ageTier: AgeTier): TierProgressKey {
  return `${profileId}:${ageTier}`;
}

export function getTodayLocalDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createEmptyTierProgress(nowIso?: string): TierProgress {
  return {
    completedLevels: {},
    unlockedStickers: [],
    stickerBoard: [],
    updatedAt: nowIsoString(nowIso),
  };
}

export function createInitialAppState(nowIso?: string): AppState {
  return {
    version: 1,
    profiles: [],
    activeProfileId: null,
    language: 'id',
    progressByTier: {},
    dailyUsageByProfile: {},
    settings: {
      defaultLanguage: 'id',
      unlockAllRegions: false,
      dailyLimitMinutes: 0,
      audio: {
        voice: true,
        bgm: true,
        sfx: true,
      },
    },
    updatedAt: nowIsoString(nowIso),
  };
}

export function addChildProfile(
  state: AppState,
  input: { name: string; avatarId: string; ageTier: AgeTier; id?: string },
): AppState {
  const ts = nowIsoString();
  const id = input.id ?? generateProfileId();
  const profile: ChildProfile = {
    id,
    name: input.name.trim() || input.name,
    avatarId: input.avatarId,
    ageTier: input.ageTier,
    createdAt: ts,
  };

  const key = tierKey(id, input.ageTier);
  const progressByTier = state.progressByTier[key]
    ? state.progressByTier
    : {
        ...state.progressByTier,
        [key]: createEmptyTierProgress(ts),
      };

  return {
    ...state,
    profiles: [...state.profiles, profile],
    activeProfileId: id,
    progressByTier,
    updatedAt: ts,
  };
}

export function updateChildProfile(
  state: AppState,
  profileId: string,
  patch: Partial<Pick<ChildProfile, 'name' | 'avatarId' | 'ageTier'>>,
): AppState {
  const exists = state.profiles.some((p) => p.id === profileId);
  if (!exists) return state;

  const ts = nowIsoString();
  const profiles = state.profiles.map((profile) => {
    if (profile.id !== profileId) return profile;
    const nextName =
      patch.name !== undefined ? patch.name.trim() || patch.name : profile.name;
    return {
      ...profile,
      name: nextName,
      avatarId: patch.avatarId ?? profile.avatarId,
      ageTier: patch.ageTier ?? profile.ageTier,
    };
  });

  // Never mutate or erase progressByTier entries for other age tiers.
  return {
    ...state,
    profiles,
    updatedAt: ts,
  };
}

export function deleteChildProfile(state: AppState, profileId: string): AppState {
  const remainingProfiles = state.profiles.filter((p) => p.id !== profileId);
  if (remainingProfiles.length === state.profiles.length) return state;

  const prefix = `${profileId}:`;
  const nextProgressByTier: Record<TierProgressKey, TierProgress> = {};
  for (const [key, value] of Object.entries(state.progressByTier)) {
    if (!key.startsWith(prefix)) {
      nextProgressByTier[key as TierProgressKey] = value;
    }
  }

  const nextDailyUsage: Record<string, DailyUsage> = {};
  for (const [id, usage] of Object.entries(state.dailyUsageByProfile)) {
    if (id !== profileId) {
      nextDailyUsage[id] = usage;
    }
  }

  const nextActiveId =
    state.activeProfileId === profileId
      ? (remainingProfiles[0]?.id ?? null)
      : state.activeProfileId;

  return {
    ...state,
    profiles: remainingProfiles,
    activeProfileId: nextActiveId,
    progressByTier: nextProgressByTier,
    dailyUsageByProfile: nextDailyUsage,
    updatedAt: nowIsoString(),
  };
}

export function setActiveProfile(state: AppState, profileId: string): AppState {
  if (!state.profiles.some((p) => p.id === profileId)) {
    return state;
  }
  if (state.activeProfileId === profileId) {
    return state;
  }
  return {
    ...state,
    activeProfileId: profileId,
    updatedAt: nowIsoString(),
  };
}

export function getTierProgress(
  state: AppState,
  profileId: string,
  ageTier: AgeTier,
): TierProgress {
  const key = tierKey(profileId, ageTier);
  return state.progressByTier[key] ?? createEmptyTierProgress(state.updatedAt);
}

export function completeLevel(
  state: AppState,
  profileId: string,
  ageTier: AgeTier,
  regionId: RegionId,
  levelNumber: number,
): {
  nextState: AppState;
  newlyUnlockedSticker: RegionId | null;
  newlyUnlockedRegion: RegionId | null;
} {
  const levelsPerRegion = getLevelsPerRegion(ageTier);
  if (levelNumber < 1 || levelNumber > levelsPerRegion) {
    return {
      nextState: state,
      newlyUnlockedSticker: null,
      newlyUnlockedRegion: null,
    };
  }

  const ts = nowIsoString();
  const key = tierKey(profileId, ageTier);
  const prevProgress = state.progressByTier[key] ?? createEmptyTierProgress(ts);
  const regionKey = String(regionId);
  const prevLevels = prevProgress.completedLevels[regionKey] ?? [];
  const nextLevelsSet = new Set<number>(prevLevels);
  nextLevelsSet.add(levelNumber);
  const nextLevels = Array.from(nextLevelsSet).sort((a, b) => a - b);

  let allLevelsDone = true;
  for (let lvl = 1; lvl <= levelsPerRegion; lvl++) {
    if (!nextLevelsSet.has(lvl)) {
      allLevelsDone = false;
      break;
    }
  }

  let newlyUnlockedSticker: RegionId | null = null;
  let newlyUnlockedRegion: RegionId | null = null;
  let nextUnlockedStickers = prevProgress.unlockedStickers;

  if (allLevelsDone && !prevProgress.unlockedStickers.includes(regionId)) {
    nextUnlockedStickers = [...prevProgress.unlockedStickers, regionId].sort(
      (a, b) => a - b,
    );
    newlyUnlockedSticker = regionId;
    if (regionId < 10) {
      newlyUnlockedRegion = (regionId + 1) as RegionId;
    }
  }

  const nextProgress: TierProgress = {
    ...prevProgress,
    completedLevels: {
      ...prevProgress.completedLevels,
      [regionKey]: nextLevels,
    },
    unlockedStickers: nextUnlockedStickers,
    updatedAt: ts,
  };

  return {
    nextState: {
      ...state,
      progressByTier: {
        ...state.progressByTier,
        [key]: nextProgress,
      },
      updatedAt: ts,
    },
    newlyUnlockedSticker,
    newlyUnlockedRegion,
  };
}

export function getUnlockedRegions(
  state: AppState,
  profileId: string,
  ageTier: AgeTier,
): RegionId[] {
  if (state.settings.unlockAllRegions) {
    return [...ALL_REGION_IDS];
  }

  const progress = getTierProgress(state, profileId, ageTier);
  const unlocked = new Set<RegionId>([1]);

  for (const stickerRegion of progress.unlockedStickers) {
    unlocked.add(stickerRegion);
    if (stickerRegion < 10) {
      unlocked.add((stickerRegion + 1) as RegionId);
    }
  }

  return Array.from(unlocked).sort((a, b) => a - b);
}

export function saveStickerBoard(
  state: AppState,
  profileId: string,
  ageTier: AgeTier,
  placements: StickerPlacement[],
): AppState {
  const ts = nowIsoString();
  const key = tierKey(profileId, ageTier);
  const prevProgress = state.progressByTier[key] ?? createEmptyTierProgress(ts);

  const nextProgress: TierProgress = {
    ...prevProgress,
    stickerBoard: placements.map((p) => ({ ...p })),
    updatedAt: ts,
  };

  return {
    ...state,
    progressByTier: {
      ...state.progressByTier,
      [key]: nextProgress,
    },
    updatedAt: ts,
  };
}

export function recordPlaySeconds(
  state: AppState,
  profileId: string,
  seconds: number,
  todayIsoDate: string,
): AppState {
  if (seconds <= 0) return state;
  const current = getEffectiveDailyUsage(state, profileId, todayIsoDate);
  const nextUsage: DailyUsage = {
    date: todayIsoDate,
    secondsUsed: current.secondsUsed + seconds,
    bonusMinutes: current.bonusMinutes,
  };

  return {
    ...state,
    dailyUsageByProfile: {
      ...state.dailyUsageByProfile,
      [profileId]: nextUsage,
    },
    updatedAt: nowIsoString(),
  };
}

export function getRemainingDailySeconds(
  state: AppState,
  profileId: string,
  todayIsoDate: string,
): number | null {
  if (state.settings.dailyLimitMinutes === 0) {
    return null;
  }
  const usage = getEffectiveDailyUsage(state, profileId, todayIsoDate);
  const totalAllowedSeconds =
    (state.settings.dailyLimitMinutes + usage.bonusMinutes) * 60;
  return Math.max(0, totalAllowedSeconds - usage.secondsUsed);
}

export function isDailyLimitReached(
  state: AppState,
  profileId: string,
  todayIsoDate: string,
): boolean {
  const remaining = getRemainingDailySeconds(state, profileId, todayIsoDate);
  return remaining !== null && remaining <= 0;
}

export function extendDailyLimit(
  state: AppState,
  profileId: string,
  extraMinutes: number,
  todayIsoDate: string,
): AppState {
  const current = getEffectiveDailyUsage(state, profileId, todayIsoDate);
  const nextUsage: DailyUsage = {
    date: todayIsoDate,
    secondsUsed: current.secondsUsed,
    bonusMinutes: current.bonusMinutes + Math.max(0, extraMinutes),
  };

  return {
    ...state,
    dailyUsageByProfile: {
      ...state.dailyUsageByProfile,
      [profileId]: nextUsage,
    },
    updatedAt: nowIsoString(),
  };
}

export function resetDailyLimit(
  state: AppState,
  profileId: string,
  todayIsoDate: string,
): AppState {
  return {
    ...state,
    dailyUsageByProfile: {
      ...state.dailyUsageByProfile,
      [profileId]: {
        date: todayIsoDate,
        secondsUsed: 0,
        bonusMinutes: 0,
      },
    },
    updatedAt: nowIsoString(),
  };
}

function extractAgeTierFromKey(key: TierProgressKey): AgeTier | null {
  const idx = key.lastIndexOf(':');
  if (idx === -1) return null;
  const candidate = key.slice(idx + 1);
  if (
    candidate === '1-2' ||
    candidate === '3-4' ||
    candidate === '5-6' ||
    candidate === '7-8' ||
    candidate === '9-10'
  ) {
    return candidate;
  }
  return null;
}

function mergeTierProgress(
  local: TierProgress,
  cloud: TierProgress,
  ageTier: AgeTier | null,
): TierProgress {
  const completedLevels: Record<string, number[]> = {};
  const regionKeys = new Set<string>([
    ...Object.keys(local.completedLevels),
    ...Object.keys(cloud.completedLevels),
  ]);

  const stickersSet = new Set<RegionId>([
    ...local.unlockedStickers,
    ...cloud.unlockedStickers,
  ]);
  const levelsPerRegion = ageTier ? getLevelsPerRegion(ageTier) : null;

  for (const rKey of regionKeys) {
    const mergedSet = new Set<number>([
      ...(local.completedLevels[rKey] ?? []),
      ...(cloud.completedLevels[rKey] ?? []),
    ]);
    completedLevels[rKey] = Array.from(mergedSet).sort((a, b) => a - b);

    if (levelsPerRegion !== null) {
      const regionNum = Number(rKey);
      if (Number.isInteger(regionNum) && regionNum >= 1 && regionNum <= 10) {
        let allDone = true;
        for (let lvl = 1; lvl <= levelsPerRegion; lvl++) {
          if (!mergedSet.has(lvl)) {
            allDone = false;
            break;
          }
        }
        if (allDone) {
          stickersSet.add(regionNum as RegionId);
        }
      }
    }
  }

  const unlockedStickers = Array.from(stickersSet).sort((a, b) => a - b);

  const localTs = parseTimestamp(local.updatedAt);
  const cloudTs = parseTimestamp(cloud.updatedAt);
  const useLocalBoard = localTs >= cloudTs;
  const stickerBoard = (useLocalBoard ? local.stickerBoard : cloud.stickerBoard).map(
    (p) => ({ ...p }),
  );
  const updatedAt = localTs >= cloudTs ? local.updatedAt : cloud.updatedAt;

  return {
    completedLevels,
    unlockedStickers,
    stickerBoard,
    updatedAt,
  };
}

function mergeDailyUsage(local: DailyUsage, cloud: DailyUsage): DailyUsage {
  if (local.date === cloud.date) {
    return {
      date: local.date,
      secondsUsed: Math.max(local.secondsUsed, cloud.secondsUsed),
      bonusMinutes: Math.max(local.bonusMinutes, cloud.bonusMinutes),
    };
  }
  return local.date > cloud.date ? { ...local } : { ...cloud };
}

export function mergeAppStates(local: AppState, cloud: AppState): AppState {
  const localNewer = parseTimestamp(local.updatedAt) >= parseTimestamp(cloud.updatedAt);

  // Union profiles by id, preferring newer root state's metadata on id collision
  const profileMap = new Map<string, ChildProfile>();
  const firstProfiles = localNewer ? cloud.profiles : local.profiles;
  const secondProfiles = localNewer ? local.profiles : cloud.profiles;
  for (const p of firstProfiles) {
    profileMap.set(p.id, { ...p });
  }
  for (const p of secondProfiles) {
    profileMap.set(p.id, { ...p });
  }
  const mergedProfiles = Array.from(profileMap.values());

  // Union progressByTier
  const mergedProgressByTier: Record<TierProgressKey, TierProgress> = {};
  const tierKeys = new Set<string>([
    ...Object.keys(local.progressByTier),
    ...Object.keys(cloud.progressByTier),
  ]);
  for (const key of tierKeys) {
    const tKey = key as TierProgressKey;
    const lProg = local.progressByTier[tKey];
    const cProg = cloud.progressByTier[tKey];
    if (lProg && cProg) {
      mergedProgressByTier[tKey] = mergeTierProgress(
        lProg,
        cProg,
        extractAgeTierFromKey(tKey),
      );
    } else if (lProg) {
      mergedProgressByTier[tKey] = {
        ...lProg,
        completedLevels: { ...lProg.completedLevels },
        unlockedStickers: [...lProg.unlockedStickers],
        stickerBoard: lProg.stickerBoard.map((p) => ({ ...p })),
      };
    } else if (cProg) {
      mergedProgressByTier[tKey] = {
        ...cProg,
        completedLevels: { ...cProg.completedLevels },
        unlockedStickers: [...cProg.unlockedStickers],
        stickerBoard: cProg.stickerBoard.map((p) => ({ ...p })),
      };
    }
  }

  // Union dailyUsageByProfile
  const mergedDailyUsage: Record<string, DailyUsage> = {};
  const usageKeys = new Set<string>([
    ...Object.keys(local.dailyUsageByProfile),
    ...Object.keys(cloud.dailyUsageByProfile),
  ]);
  for (const pid of usageKeys) {
    const lUsage = local.dailyUsageByProfile[pid];
    const cUsage = cloud.dailyUsageByProfile[pid];
    if (lUsage && cUsage) {
      mergedDailyUsage[pid] = mergeDailyUsage(lUsage, cUsage);
    } else if (lUsage) {
      mergedDailyUsage[pid] = { ...lUsage };
    } else if (cUsage) {
      mergedDailyUsage[pid] = { ...cUsage };
    }
  }

  const profileIdSet = new Set(mergedProfiles.map((p) => p.id));
  let activeProfileId: string | null = null;
  if (local.activeProfileId && profileIdSet.has(local.activeProfileId)) {
    activeProfileId = local.activeProfileId;
  } else if (cloud.activeProfileId && profileIdSet.has(cloud.activeProfileId)) {
    activeProfileId = cloud.activeProfileId;
  } else {
    activeProfileId = mergedProfiles[0]?.id ?? null;
  }

  const newestSettings = localNewer ? local.settings : cloud.settings;
  const newestLanguage = localNewer ? local.language : cloud.language;
  const newestUpdatedAt = localNewer ? local.updatedAt : cloud.updatedAt;

  return {
    version: Math.max(local.version, cloud.version),
    profiles: mergedProfiles,
    activeProfileId,
    language: newestLanguage,
    progressByTier: mergedProgressByTier,
    dailyUsageByProfile: mergedDailyUsage,
    settings: {
      ...newestSettings,
      audio: { ...newestSettings.audio },
    },
    updatedAt: newestUpdatedAt,
  };
}
