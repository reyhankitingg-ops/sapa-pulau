import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render } from '@testing-library/react';
import { AppProvider, useApp, type AppContextValue } from '../AppContext';
import { addChildProfile, completeLevel, createInitialAppState } from '../../storage/progressLogic';
import * as storageAdapter from '../../storage/localStorageAdapter';
import * as cloudSyncAdapter from '../../storage/cloudflareSyncAdapter';

describe('AppContext persistence under React.StrictMode', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('skips persistence on no-op selectProfile and persists once on real mutations under StrictMode', () => {
    const saveSpy = vi.spyOn(storageAdapter, 'saveLocalState');
    const dirtySpy = vi.spyOn(storageAdapter, 'markPendingSync');

    const initial = addChildProfile(createInitialAppState('2026-12-25T08:00:00.000Z'), {
      id: 'child-1',
      name: 'Bima',
      avatarId: 'orangutan',
      ageTier: '3-4',
    });

    let ctx!: AppContextValue;
    function Probe() {
      ctx = useApp();
      return null;
    }

    render(
      <React.StrictMode>
        <AppProvider initialState={initial}>
          <Probe />
        </AppProvider>
      </React.StrictMode>,
    );

    // No-op selectProfile on already-active profile should NOT persist or mark dirty
    act(() => {
      ctx.selectProfile('child-1');
    });
    expect(saveSpy).not.toHaveBeenCalled();
    expect(dirtySpy).not.toHaveBeenCalled();
    expect(storageAdapter.hasPendingSync()).toBe(false);

    // Real mutation should persist exactly once even under React.StrictMode
    act(() => {
      ctx.setLanguage('en');
    });
    expect(saveSpy).toHaveBeenCalledTimes(1);
    expect(dirtySpy).toHaveBeenCalledTimes(1);
    expect(dirtySpy).toHaveBeenCalledWith(true);
    expect(storageAdapter.hasPendingSync()).toBe(true);

    // replaceMergedState should persist once and clear dirty flag
    saveSpy.mockClear();
    dirtySpy.mockClear();
    act(() => {
      ctx.replaceMergedState(initial);
    });
    expect(saveSpy).toHaveBeenCalledTimes(1);
    expect(dirtySpy).toHaveBeenCalledTimes(1);
    expect(dirtySpy).toHaveBeenCalledWith(false);
    expect(storageAdapter.hasPendingSync()).toBe(false);
  });

  it('Important Finding #5: preserves concurrent local mutations during an in-flight syncWithCloud and keeps pending sync dirty', async () => {
    const initial = addChildProfile(createInitialAppState('2026-12-25T08:00:00.000Z'), {
      id: 'child-1',
      name: 'Bima',
      avatarId: 'orangutan',
      ageTier: '3-4',
    });

    const cloudStateWithLevel2 = completeLevel(
      initial,
      'child-1',
      '3-4',
      1,
      2,
    ).nextState;

    let resolveSync!: (value: { merged: typeof initial; synced: boolean }) => void;
    const syncPromise = new Promise<{ merged: typeof initial; synced: boolean }>((resolve) => {
      resolveSync = resolve;
    });
    vi.spyOn(cloudSyncAdapter, 'syncStateWithCloud').mockReturnValue(syncPromise);

    let ctx!: AppContextValue;
    function Probe() {
      ctx = useApp();
      return null;
    }

    render(
      <AppProvider initialState={initial}>
        <Probe />
      </AppProvider>,
    );

    // Start async sync with cloud (in-flight)
    let inFlight!: Promise<{ merged: typeof initial; synced: boolean }>;
    act(() => {
      inFlight = ctx.syncWithCloud();
    });

    // While sync is in-flight, child completes Region 1 Level 1 locally
    act(() => {
      ctx.completeCurrentLevel(1, 1);
    });

    // Cloud sync completes returning only cloud Level 2 (captured before local Level 1)
    await act(async () => {
      resolveSync({ merged: cloudStateWithLevel2, synced: true });
      await inFlight;
    });

    // Both Level 1 (local concurrent mutation) and Level 2 (cloud) must be preserved!
    expect(ctx.state.progressByTier['child-1:3-4'].completedLevels['1']).toEqual([1, 2]);
    // Pending sync flag must remain dirty so Level 1 will be pushed on next sync!
    expect(storageAdapter.hasPendingSync()).toBe(true);
  });
});
