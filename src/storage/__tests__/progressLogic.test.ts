import { describe, expect, it } from 'vitest';
import {
  addChildProfile,
  completeLevel,
  createInitialAppState,
  deleteChildProfile,
  extendDailyLimit,
  getRemainingDailySeconds,
  getTierProgress,
  getTodayLocalDate,
  getUnlockedRegions,
  isDailyLimitReached,
  mergeAppStates,
  recordPlaySeconds,
  resetDailyLimit,
  saveStickerBoard,
  setActiveProfile,
  tierKey,
  updateChildProfile,
} from '../progressLogic';
import type { RegionId } from '../../types/game';

describe('progressLogic', () => {
  describe('tierKey and date helpers', () => {
    it('formats tierKey as profileId:ageTier', () => {
      expect(tierKey('child-1', '3-4')).toBe('child-1:3-4');
      expect(tierKey('child-2', '9-10')).toBe('child-2:9-10');
    });

    it('formats getTodayLocalDate as YYYY-MM-DD in local time', () => {
      const date = new Date(2026, 11, 25, 14, 30, 0); // Dec 25, 2026 local
      expect(getTodayLocalDate(date)).toBe('2026-12-25');
      const jan = new Date(2026, 0, 5, 8, 0, 0); // Jan 5, 2026 local
      expect(getTodayLocalDate(jan)).toBe('2026-01-05');
    });
  });

  describe('sticker and region unlock cadence', () => {
    it('for 3-4 tier: 4/5 levels does NOT unlock sticker; level 5 unlocks sticker 1 and Region 2', () => {
      let state = createInitialAppState('2026-12-25T08:00:00.000Z');
      state = addChildProfile(state, {
        id: 'child-a',
        name: 'Bima',
        avatarId: 'orangutan',
        ageTier: '3-4',
      });

      for (let lvl = 1; lvl <= 4; lvl++) {
        const res = completeLevel(state, 'child-a', '3-4', 1, lvl);
        state = res.nextState;
        expect(res.newlyUnlockedSticker).toBeNull();
        expect(res.newlyUnlockedRegion).toBeNull();
      }

      expect(getTierProgress(state, 'child-a', '3-4').unlockedStickers).toEqual([]);
      expect(getUnlockedRegions(state, 'child-a', '3-4')).toEqual([1]);

      const finalRes = completeLevel(state, 'child-a', '3-4', 1, 5);
      state = finalRes.nextState;
      expect(finalRes.newlyUnlockedSticker).toBe(1);
      expect(finalRes.newlyUnlockedRegion).toBe(2);
      expect(getTierProgress(state, 'child-a', '3-4').unlockedStickers).toEqual([1]);
      expect(getUnlockedRegions(state, 'child-a', '3-4')).toEqual([1, 2]);

      // Replaying level 5 does not re-trigger newly unlocked notifications
      const replayRes = completeLevel(state, 'child-a', '3-4', 1, 5);
      expect(replayRes.newlyUnlockedSticker).toBeNull();
      expect(replayRes.newlyUnlockedRegion).toBeNull();
    });

    it('for 5-6 tier: 9/10 levels does NOT unlock sticker; level 10 unlocks sticker 1 and Region 2', () => {
      let state = createInitialAppState('2026-12-25T08:00:00.000Z');
      state = addChildProfile(state, {
        id: 'child-b',
        name: 'Sari',
        avatarId: 'cenderawasih',
        ageTier: '5-6',
      });

      for (let lvl = 1; lvl <= 9; lvl++) {
        const res = completeLevel(state, 'child-b', '5-6', 1, lvl);
        state = res.nextState;
        expect(res.newlyUnlockedSticker).toBeNull();
        expect(res.newlyUnlockedRegion).toBeNull();
      }

      expect(getTierProgress(state, 'child-b', '5-6').unlockedStickers).toEqual([]);
      expect(getUnlockedRegions(state, 'child-b', '5-6')).toEqual([1]);

      const finalRes = completeLevel(state, 'child-b', '5-6', 1, 10);
      state = finalRes.nextState;
      expect(finalRes.newlyUnlockedSticker).toBe(1);
      expect(finalRes.newlyUnlockedRegion).toBe(2);
      expect(getTierProgress(state, 'child-b', '5-6').unlockedStickers).toEqual([1]);
      expect(getUnlockedRegions(state, 'child-b', '5-6')).toEqual([1, 2]);
    });

    it('completing Region 10 unlocks sticker 10 and no Region 11', () => {
      let state = createInitialAppState('2026-12-25T08:00:00.000Z');
      state = addChildProfile(state, {
        id: 'child-c',
        name: 'Ayu',
        avatarId: 'komodo',
        ageTier: '1-2',
      });

      for (let lvl = 1; lvl <= 4; lvl++) {
        state = completeLevel(state, 'child-c', '1-2', 10, lvl).nextState;
      }
      const res = completeLevel(state, 'child-c', '1-2', 10, 5);
      expect(res.newlyUnlockedSticker).toBe(10);
      expect(res.newlyUnlockedRegion).toBeNull();
    });
  });

  describe('Review Focus #2: age-tier switch isolation', () => {
    it('preserves progress, stickers, and sticker board placements across ageTier switches', () => {
      let state = createInitialAppState('2026-12-25T08:00:00.000Z');
      state = addChildProfile(state, {
        id: 'child-1',
        name: 'Raka',
        avatarId: 'orangutan',
        ageTier: '3-4',
      });

      // Complete Region 1 in '3-4'
      for (let lvl = 1; lvl <= 5; lvl++) {
        state = completeLevel(state, 'child-1', '3-4', 1, lvl).nextState;
      }

      // Save sticker board placement in '3-4'
      state = saveStickerBoard(state, 'child-1', '3-4', [
        { regionId: 1, x: 40, y: 50, scale: 1 },
      ]);

      // Switch profile ageTier to '5-6'
      state = updateChildProfile(state, 'child-1', { ageTier: '5-6' });
      const activeAfterSwitch = state.profiles.find((p) => p.id === 'child-1')!;
      expect(activeAfterSwitch.ageTier).toBe('5-6');

      const progress56 = getTierProgress(state, 'child-1', '5-6');
      expect(progress56.unlockedStickers).toEqual([]);
      expect(progress56.stickerBoard).toEqual([]);
      expect(getUnlockedRegions(state, 'child-1', '5-6')).toEqual([1]);

      // Switch back to '3-4'
      state = updateChildProfile(state, 'child-1', { ageTier: '3-4' });
      const progress34 = getTierProgress(state, 'child-1', '3-4');
      expect(progress34.unlockedStickers).toEqual([1]);
      expect(progress34.completedLevels['1']).toEqual([1, 2, 3, 4, 5]);
      expect(progress34.stickerBoard).toEqual([{ regionId: 1, x: 40, y: 50, scale: 1 }]);
      expect(getUnlockedRegions(state, 'child-1', '3-4')).toEqual([1, 2]);
    });
  });

  describe('Review Focus #4: offline union conflict merge', () => {
    it('merges profiles, completed levels, unlocked stickers, newest sticker board, and daily usage without dropping offline completions', () => {
      const base = createInitialAppState('2026-12-25T08:00:00.000Z');

      // Local device: child-1 completed Region 2 offline + added child-local + saved newer sticker board
      let local = addChildProfile(base, {
        id: 'child-1',
        name: 'Nadia',
        avatarId: 'jalak',
        ageTier: '3-4',
      });
      local = addChildProfile(local, {
        id: 'child-local',
        name: 'Tama',
        avatarId: 'komodo',
        ageTier: '1-2',
      });
      for (let lvl = 1; lvl <= 5; lvl++) {
        local = completeLevel(local, 'child-1', '3-4', 2, lvl).nextState;
      }
      local = saveStickerBoard(local, 'child-1', '3-4', [
        { regionId: 2, x: 70, y: 30, scale: 1.2 },
      ]);
      local = {
        ...local,
        progressByTier: {
          ...local.progressByTier,
          [tierKey('child-1', '3-4')]: {
            ...local.progressByTier[tierKey('child-1', '3-4')],
            updatedAt: '2026-12-25T12:00:00.000Z',
          },
        },
      };
      local = recordPlaySeconds(local, 'child-1', 300, '2026-12-25');

      // Cloud device: child-1 completed Region 1 + added child-cloud + saved older sticker board
      let cloud = addChildProfile(base, {
        id: 'child-1',
        name: 'Nadia',
        avatarId: 'jalak',
        ageTier: '3-4',
      });
      cloud = addChildProfile(cloud, {
        id: 'child-cloud',
        name: 'Putri',
        avatarId: 'tarsius',
        ageTier: '5-6',
      });
      for (let lvl = 1; lvl <= 5; lvl++) {
        cloud = completeLevel(cloud, 'child-1', '3-4', 1, lvl).nextState;
      }
      cloud = saveStickerBoard(cloud, 'child-1', '3-4', [
        { regionId: 1, x: 10, y: 20, scale: 1 },
      ]);
      cloud = {
        ...cloud,
        progressByTier: {
          ...cloud.progressByTier,
          [tierKey('child-1', '3-4')]: {
            ...cloud.progressByTier[tierKey('child-1', '3-4')],
            updatedAt: '2026-12-25T10:00:00.000Z',
          },
        },
      };
      cloud = recordPlaySeconds(cloud, 'child-1', 450, '2026-12-25');
      cloud = extendDailyLimit(cloud, 'child-1', 15, '2026-12-25');

      const merged = mergeAppStates(local, cloud);

      // Union of profiles
      const profileIds = merged.profiles.map((p) => p.id).sort();
      expect(profileIds).toEqual(['child-1', 'child-cloud', 'child-local']);

      // Union of completed levels & unlocked stickers for child-1:3-4
      const tier = getTierProgress(merged, 'child-1', '3-4');
      expect(tier.completedLevels['1']).toEqual([1, 2, 3, 4, 5]);
      expect(tier.completedLevels['2']).toEqual([1, 2, 3, 4, 5]);
      expect(tier.unlockedStickers).toEqual([1, 2]);

      // Newest sticker board wins (local 12:00 > cloud 10:00)
      expect(tier.stickerBoard).toEqual([{ regionId: 2, x: 70, y: 30, scale: 1.2 }]);

      // Daily usage union keeps max secondsUsed and max bonusMinutes on matching date
      expect(merged.dailyUsageByProfile['child-1']).toEqual({
        date: '2026-12-25',
        secondsUsed: 450,
        bonusMinutes: 15,
      });
    });

    it('unlocks region sticker when split offline completions across devices finish all levels in a region', () => {
      const base = addChildProfile(createInitialAppState('2026-12-25T08:00:00.000Z'), {
        id: 'child-1',
        name: 'Nadia',
        avatarId: 'jalak',
        ageTier: '3-4',
      });
      let local = base;
      for (const lvl of [1, 2, 3]) {
        local = completeLevel(local, 'child-1', '3-4', 1, lvl).nextState;
      }
      let cloud = base;
      for (const lvl of [4, 5]) {
        cloud = completeLevel(cloud, 'child-1', '3-4', 1, lvl).nextState;
      }

      const merged = mergeAppStates(local, cloud);
      const tier = getTierProgress(merged, 'child-1', '3-4');
      expect(tier.completedLevels['1']).toEqual([1, 2, 3, 4, 5]);
      expect(tier.unlockedStickers).toEqual([1]);
      expect(getUnlockedRegions(merged, 'child-1', '3-4')).toEqual([1, 2]);
    });
  });

  describe('Review Focus #5: daily timer rollover and sibling independence', () => {
    it('tracks daily limit per child, supports +15m extension, calendar rollover, and manual reset', () => {
      let state = createInitialAppState('2026-12-25T08:00:00.000Z');
      state = {
        ...state,
        settings: {
          ...state.settings,
          dailyLimitMinutes: 15,
        },
      };
      state = addChildProfile(state, {
        id: 'child-a',
        name: 'Alya',
        avatarId: 'orangutan',
        ageTier: '3-4',
      });
      state = addChildProfile(state, {
        id: 'child-b',
        name: 'Budi',
        avatarId: 'komodo',
        ageTier: '5-6',
      });

      // Record 900 seconds (15 minutes) for Child A on 2026-12-25
      state = recordPlaySeconds(state, 'child-a', 900, '2026-12-25');

      expect(isDailyLimitReached(state, 'child-a', '2026-12-25')).toBe(true);
      expect(getRemainingDailySeconds(state, 'child-a', '2026-12-25')).toBe(0);

      // Sibling Child B is unaffected
      expect(isDailyLimitReached(state, 'child-b', '2026-12-25')).toBe(false);
      expect(getRemainingDailySeconds(state, 'child-b', '2026-12-25')).toBe(900);

      // Extending Child A by +15 min clears limit reached
      const extended = extendDailyLimit(state, 'child-a', 15, '2026-12-25');
      expect(isDailyLimitReached(extended, 'child-a', '2026-12-25')).toBe(false);
      expect(getRemainingDailySeconds(extended, 'child-a', '2026-12-25')).toBe(900);

      // Next calendar day resets automatically
      expect(isDailyLimitReached(state, 'child-a', '2026-12-26')).toBe(false);
      expect(getRemainingDailySeconds(state, 'child-a', '2026-12-26')).toBe(900);

      // Manual resetDailyLimit clears today's usage
      const reset = resetDailyLimit(state, 'child-a', '2026-12-25');
      expect(isDailyLimitReached(reset, 'child-a', '2026-12-25')).toBe(false);
      expect(getRemainingDailySeconds(reset, 'child-a', '2026-12-25')).toBe(900);
    });

    it('returns null remaining seconds and false limit reached when dailyLimitMinutes is 0', () => {
      let state = createInitialAppState('2026-12-25T08:00:00.000Z');
      state = addChildProfile(state, {
        id: 'child-a',
        name: 'Alya',
        avatarId: 'orangutan',
        ageTier: '3-4',
      });
      state = recordPlaySeconds(state, 'child-a', 5000, '2026-12-25');
      expect(getRemainingDailySeconds(state, 'child-a', '2026-12-25')).toBeNull();
      expect(isDailyLimitReached(state, 'child-a', '2026-12-25')).toBe(false);
    });
  });

  describe('Mode Bebas and profile management', () => {
    it('unlocks all 10 regions when settings.unlockAllRegions is true', () => {
      let state = createInitialAppState('2026-12-25T08:00:00.000Z');
      state = addChildProfile(state, {
        id: 'child-1',
        name: 'Dina',
        avatarId: 'penyu',
        ageTier: '3-4',
      });
      state = {
        ...state,
        settings: {
          ...state.settings,
          unlockAllRegions: true,
        },
      };

      const expected: RegionId[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      expect(getUnlockedRegions(state, 'child-1', '3-4')).toEqual(expected);
    });

    it('supports setActiveProfile and deleteChildProfile cleanup', () => {
      let state = createInitialAppState('2026-12-25T08:00:00.000Z');
      state = addChildProfile(state, {
        id: 'child-1',
        name: 'Alya',
        avatarId: 'orangutan',
        ageTier: '3-4',
      });
      state = addChildProfile(state, {
        id: 'child-2',
        name: 'Budi',
        avatarId: 'komodo',
        ageTier: '5-6',
      });

      state = setActiveProfile(state, 'child-1');
      expect(state.activeProfileId).toBe('child-1');

      state = completeLevel(state, 'child-1', '3-4', 1, 1).nextState;
      state = recordPlaySeconds(state, 'child-1', 60, '2026-12-25');

      state = deleteChildProfile(state, 'child-1');
      expect(state.profiles.map((p) => p.id)).toEqual(['child-2']);
      expect(state.activeProfileId).toBe('child-2');
      expect(state.progressByTier[tierKey('child-1', '3-4')]).toBeUndefined();
      expect(state.dailyUsageByProfile['child-1']).toBeUndefined();
    });
  });
});
