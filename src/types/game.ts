export type AgeTier = '1-2' | '3-4' | '5-6' | '7-8' | '9-10';

export type Language = 'id' | 'en';

export type RegionId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type MiniGameType =
  | 'tap-greet'
  | 'peek-a-boo'
  | 'color-bubbles'
  | 'feed-animal'
  | 'wooden-shapes'
  | 'angklung-rhythm'
  | 'sand-tracing'
  | 'fruit-balance'
  | 'pattern-train'
  | 'warung-money'
  | 'clock-sky'
  | 'story-builder'
  | 'fraction-martabak'
  | 'island-expedition'
  | 'coding-maze';

export type TierProgressKey = `${string}:${AgeTier}`;

export interface ChildProfile {
  id: string;
  name: string;
  avatarId: string;
  ageTier: AgeTier;
  createdAt: string;
}

export interface StickerPlacement {
  regionId: RegionId;
  x: number;
  y: number;
  scale: number;
}

export interface TierProgress {
  completedLevels: Record<string, number[]>;
  unlockedStickers: RegionId[];
  stickerBoard: StickerPlacement[];
  updatedAt: string;
}

export interface DailyUsage {
  date: string;
  secondsUsed: number;
  bonusMinutes: number;
}

export interface ParentSettings {
  defaultLanguage: Language;
  unlockAllRegions: boolean;
  dailyLimitMinutes: 0 | 15 | 20 | 30;
  audio: {
    voice: boolean;
    bgm: boolean;
    sfx: boolean;
  };
}

export interface AppState {
  version: number;
  profiles: ChildProfile[];
  activeProfileId: string | null;
  language: Language;
  progressByTier: Record<TierProgressKey, TierProgress>;
  dailyUsageByProfile: Record<string, DailyUsage>;
  settings: ParentSettings;
  updatedAt: string;
}

export interface BilingualText {
  id: string;
  en: string;
}

export interface LevelConfig {
  id: string;
  ageTier: AgeTier;
  regionId: RegionId;
  levelNumber: number;
  gameType: MiniGameType;
  difficulty: number;
  seed: number;
  title: BilingualText;
  instruction: BilingualText;
  instructionAudioKey: string;
  payload: Record<string, unknown>;
}
