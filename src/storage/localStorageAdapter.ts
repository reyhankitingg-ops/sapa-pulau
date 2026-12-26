import type { AppState } from '../types/game';
import { createInitialAppState } from './progressLogic';

export const STORAGE_KEY = 'sapa_pulau_state_v1';
export const DIRTY_KEY = 'sapa_pulau_pending_sync_v1';

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Storage may be unavailable in restricted contexts
  }
  return null;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function loadLocalState(): AppState {
  const storage = getStorage();
  if (!storage) return createInitialAppState();

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createInitialAppState();

    const parsed = JSON.parse(raw) as Partial<AppState> | null;
    if (!isPlainObject(parsed) || !Array.isArray(parsed.profiles)) {
      return createInitialAppState();
    }

    const fallback = createInitialAppState();
    const rawSettings = isPlainObject(parsed.settings) ? parsed.settings : undefined;
    const rawAudio = isPlainObject(rawSettings?.audio) ? rawSettings.audio : undefined;

    return {
      version: typeof parsed.version === 'number' ? parsed.version : fallback.version,
      profiles: parsed.profiles,
      activeProfileId:
        typeof parsed.activeProfileId === 'string' ? parsed.activeProfileId : null,
      language: parsed.language === 'en' ? 'en' : 'id',
      progressByTier: isPlainObject(parsed.progressByTier)
        ? (parsed.progressByTier as AppState['progressByTier'])
        : {},
      dailyUsageByProfile: isPlainObject(parsed.dailyUsageByProfile)
        ? (parsed.dailyUsageByProfile as AppState['dailyUsageByProfile'])
        : {},
      settings: {
        defaultLanguage:
          rawSettings?.defaultLanguage === 'en'
            ? 'en'
            : fallback.settings.defaultLanguage,
        unlockAllRegions: Boolean(rawSettings?.unlockAllRegions),
        dailyLimitMinutes:
          rawSettings?.dailyLimitMinutes === 15 ||
          rawSettings?.dailyLimitMinutes === 20 ||
          rawSettings?.dailyLimitMinutes === 30
            ? rawSettings.dailyLimitMinutes
            : 0,
        audio: {
          voice:
            typeof rawAudio?.voice === 'boolean'
              ? rawAudio.voice
              : fallback.settings.audio.voice,
          bgm:
            typeof rawAudio?.bgm === 'boolean'
              ? rawAudio.bgm
              : fallback.settings.audio.bgm,
          sfx:
            typeof rawAudio?.sfx === 'boolean'
              ? rawAudio.sfx
              : fallback.settings.audio.sfx,
        },
      },
      updatedAt:
        typeof parsed.updatedAt === 'string' ? parsed.updatedAt : fallback.updatedAt,
    };
  } catch {
    return createInitialAppState();
  }
}

export function saveLocalState(state: AppState): void {
  const storage = getStorage();
  if (!storage) return;

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or private-mode errors gracefully
  }
}

export function markPendingSync(dirty: boolean): void {
  const storage = getStorage();
  if (!storage) return;

  try {
    if (dirty) {
      storage.setItem(DIRTY_KEY, '1');
    } else {
      storage.removeItem(DIRTY_KEY);
    }
  } catch {
    // Ignore storage access errors
  }
}

export function hasPendingSync(): boolean {
  const storage = getStorage();
  if (!storage) return false;

  try {
    return storage.getItem(DIRTY_KEY) === '1';
  } catch {
    return false;
  }
}
