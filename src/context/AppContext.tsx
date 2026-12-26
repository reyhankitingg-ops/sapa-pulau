import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type JSX,
} from 'react';
import type {
  AgeTier,
  AppState,
  ChildProfile,
  Language,
  ParentSettings,
  RegionId,
  StickerPlacement,
} from '../types/game';
import {
  addChildProfile,
  completeLevel,
  deleteChildProfile,
  extendDailyLimit,
  getRemainingDailySeconds,
  getTodayLocalDate,
  isDailyLimitReached,
  mergeAppStates,
  recordPlaySeconds,
  resetDailyLimit,
  saveStickerBoard,
  setActiveProfile,
  updateChildProfile,
} from '../storage/progressLogic';
import {
  hasPendingSync,
  loadLocalState,
  markPendingSync,
  saveLocalState,
} from '../storage/localStorageAdapter';
import { syncStateWithCloud } from '../storage/cloudflareSyncAdapter';

export interface AppContextValue {
  state: AppState;
  activeProfile: ChildProfile | null;
  language: Language;
  isLimitReached: boolean;
  remainingSeconds: number | null;
  setLanguage: (lang: Language) => void;
  addProfile: (input: { name: string; avatarId: string; ageTier: AgeTier }) => void;
  updateProfile: (
    profileId: string,
    patch: Partial<Pick<ChildProfile, 'name' | 'avatarId' | 'ageTier'>>,
  ) => void;
  deleteProfile: (profileId: string) => void;
  selectProfile: (profileId: string) => void;
  completeCurrentLevel: (
    regionId: RegionId,
    levelNumber: number,
  ) => {
    newlyUnlockedSticker: RegionId | null;
    newlyUnlockedRegion: RegionId | null;
  };
  saveActiveStickerBoard: (placements: StickerPlacement[], ageTier?: AgeTier) => void;
  updateSettings: (patch: Partial<ParentSettings>) => void;
  extendTodayLimit: (profileId: string, extraMinutes?: number) => void;
  resetTodayLimit: (profileId: string) => void;
  setTimerPaused: (paused: boolean) => void;
  replaceMergedState: (merged: AppState, baseMutationSeq?: number) => void;
  syncWithCloud: () => Promise<{ merged: AppState; synced: boolean }>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({
  children,
  initialState,
}: {
  children: React.ReactNode;
  initialState?: AppState;
}): JSX.Element {
  const [state, setState] = useState<AppState>(() => initialState ?? loadLocalState());
  const [timerPaused, setTimerPaused] = useState<boolean>(false);
  const stateRef = useRef<AppState>(state);
  stateRef.current = state;
  const mutationSeqRef = useRef<number>(0);

  const commitState = useCallback((updater: (prev: AppState) => AppState) => {
    const prev = stateRef.current;
    const next = updater(prev);
    if (next === prev) {
      return;
    }
    mutationSeqRef.current += 1;
    stateRef.current = next;
    setState(next);
    saveLocalState(next);
    markPendingSync(true);
  }, []);

  const activeProfile = useMemo<ChildProfile | null>(() => {
    if (!state.activeProfileId) return null;
    return state.profiles.find((p) => p.id === state.activeProfileId) ?? null;
  }, [state.profiles, state.activeProfileId]);

  const today = getTodayLocalDate();

  const remainingSeconds = useMemo<number | null>(() => {
    if (!activeProfile) return null;
    return getRemainingDailySeconds(state, activeProfile.id, today);
  }, [state, activeProfile, today]);

  const isLimitReached = useMemo<boolean>(() => {
    if (!activeProfile) return false;
    return isDailyLimitReached(state, activeProfile.id, today);
  }, [state, activeProfile, today]);

  // 1-second gentle daily play timer
  const activeProfileId = activeProfile?.id ?? null;
  const dailyLimitMinutes = state.settings.dailyLimitMinutes;

  useEffect(() => {
    if (!activeProfileId || timerPaused || dailyLimitMinutes <= 0) {
      return;
    }

    const intervalId = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return;
      }
      const currentDate = getTodayLocalDate();
      const prev = stateRef.current;
      if (isDailyLimitReached(prev, activeProfileId, currentDate)) {
        return;
      }
      const next = recordPlaySeconds(prev, activeProfileId, 1, currentDate);
      if (next === prev) {
        return;
      }
      mutationSeqRef.current += 1;
      stateRef.current = next;
      setState(next);
      saveLocalState(next);
      markPendingSync(true);
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [activeProfileId, timerPaused, dailyLimitMinutes]);

  const setLanguage = useCallback(
    (lang: Language) => {
      commitState((prev) => ({
        ...prev,
        language: lang,
        updatedAt: new Date().toISOString(),
      }));
    },
    [commitState],
  );

  const addProfile = useCallback(
    (input: { name: string; avatarId: string; ageTier: AgeTier }) => {
      commitState((prev) => addChildProfile(prev, input));
    },
    [commitState],
  );

  const updateProfile = useCallback(
    (
      profileId: string,
      patch: Partial<Pick<ChildProfile, 'name' | 'avatarId' | 'ageTier'>>,
    ) => {
      commitState((prev) => updateChildProfile(prev, profileId, patch));
    },
    [commitState],
  );

  const deleteProfile = useCallback(
    (profileId: string) => {
      commitState((prev) => deleteChildProfile(prev, profileId));
    },
    [commitState],
  );

  const selectProfile = useCallback(
    (profileId: string) => {
      commitState((prev) => setActiveProfile(prev, profileId));
    },
    [commitState],
  );

  const completeCurrentLevel = useCallback(
    (regionId: RegionId, levelNumber: number) => {
      const current = stateRef.current;
      const profile = current.activeProfileId
        ? current.profiles.find((p) => p.id === current.activeProfileId) ?? null
        : null;
      if (!profile) {
        return { newlyUnlockedSticker: null, newlyUnlockedRegion: null };
      }

      const result = completeLevel(
        current,
        profile.id,
        profile.ageTier,
        regionId,
        levelNumber,
      );
      if (result.nextState !== current) {
        mutationSeqRef.current += 1;
        stateRef.current = result.nextState;
        setState(result.nextState);
        saveLocalState(result.nextState);
        markPendingSync(true);
      }

      return {
        newlyUnlockedSticker: result.newlyUnlockedSticker,
        newlyUnlockedRegion: result.newlyUnlockedRegion,
      };
    },
    [],
  );

  const saveActiveStickerBoard = useCallback(
    (placements: StickerPlacement[], ageTier?: AgeTier) => {
      commitState((prev) => {
        const profile = prev.activeProfileId
          ? prev.profiles.find((p) => p.id === prev.activeProfileId) ?? null
          : null;
        if (!profile) return prev;
        return saveStickerBoard(prev, profile.id, ageTier ?? profile.ageTier, placements);
      });
    },
    [commitState],
  );

  const updateSettings = useCallback(
    (patch: Partial<ParentSettings>) => {
      commitState((prev) => ({
        ...prev,
        language: patch.defaultLanguage ?? prev.language,
        settings: {
          ...prev.settings,
          ...patch,
          audio: patch.audio
            ? { ...prev.settings.audio, ...patch.audio }
            : prev.settings.audio,
        },
        updatedAt: new Date().toISOString(),
      }));
    },
    [commitState],
  );

  const extendTodayLimit = useCallback(
    (profileId: string, extraMinutes = 15) => {
      commitState((prev) =>
        extendDailyLimit(prev, profileId, extraMinutes, getTodayLocalDate()),
      );
    },
    [commitState],
  );

  const resetTodayLimit = useCallback(
    (profileId: string) => {
      commitState((prev) => resetDailyLimit(prev, profileId, getTodayLocalDate()));
    },
    [commitState],
  );

  const replaceMergedState = useCallback(
    (merged: AppState, baseMutationSeq?: number) => {
      const hasConcurrentLocalMutation =
        baseMutationSeq !== undefined &&
        mutationSeqRef.current !== baseMutationSeq;
      const reconciled = mergeAppStates(stateRef.current, merged);
      stateRef.current = reconciled;
      setState(reconciled);
      saveLocalState(reconciled);
      markPendingSync(hasConcurrentLocalMutation);
    },
    [],
  );

  const syncWithCloud = useCallback(async () => {
    const startSeq = mutationSeqRef.current;
    const result = await syncStateWithCloud(stateRef.current, {
      skipLocalWrite: true,
    });
    if (result.synced) {
      replaceMergedState(result.merged, startSeq);
      return { merged: stateRef.current, synced: true };
    }
    return { merged: stateRef.current, synced: false };
  }, [replaceMergedState]);

  // Optional non-blocking sync when returning online with pending local changes
  useEffect(() => {
    const handleOnline = () => {
      if (!hasPendingSync()) return;
      void syncWithCloud();
    };
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('online', handleOnline);
    };
  }, [syncWithCloud]);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      activeProfile,
      language: state.language,
      isLimitReached,
      remainingSeconds,
      setLanguage,
      addProfile,
      updateProfile,
      deleteProfile,
      selectProfile,
      completeCurrentLevel,
      saveActiveStickerBoard,
      updateSettings,
      extendTodayLimit,
      resetTodayLimit,
      setTimerPaused,
      replaceMergedState,
      syncWithCloud,
    }),
    [
      state,
      activeProfile,
      isLimitReached,
      remainingSeconds,
      setLanguage,
      addProfile,
      updateProfile,
      deleteProfile,
      selectProfile,
      completeCurrentLevel,
      saveActiveStickerBoard,
      updateSettings,
      extendTodayLimit,
      resetTodayLimit,
      replaceMergedState,
      syncWithCloud,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
