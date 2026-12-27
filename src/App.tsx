import { useEffect, useMemo, useRef, useState, type JSX } from 'react';
import { MotionConfig } from 'framer-motion';
import { AppProvider, useApp } from './context/AppContext';
import { audioManager } from './audio/audioManager';
import { WelcomeScreen } from './pages/WelcomeScreen';
import { IslandMapPage, type PuzzleLaunchTarget } from './pages/IslandMapPage';
import { StickerBookPage } from './pages/StickerBookPage';
import { ParentCornerPage } from './pages/ParentCornerPage';
import { UnifiedPuzzlePlayer } from './games/puzzles/UnifiedPuzzlePlayer';
import {
  resolveIslandLevelPuzzle,
  resolvePuzzleTarget,
} from './engine/nusantaraPuzzleCatalog';
import { ParentGateModal } from './components/ParentGateModal';
import { GentleSleepOverlay } from './components/GentleSleepOverlay';
import { StickerUnlockModal } from './components/StickerUnlockModal';
import { getLevelsPerRegion } from './engine/levelGenerator';
import type { AppState, RegionId } from './types/game';

type Screen =
  | { name: 'welcome' }
  | { name: 'map' }
  | { name: 'stickers' }
  | { name: 'play'; regionId: RegionId; levelNumber: number }
  | { name: 'puzzle'; target: PuzzleLaunchTarget }
  | { name: 'parent' };

function AppRouter(): JSX.Element {
  const {
    state,
    activeProfile,
    language,
    isLimitReached,
    setTimerPaused,
    completeCurrentLevel,
  } = useApp();
  const [screen, setScreen] = useState<Screen>(() =>
    state.profiles.length > 0 && activeProfile ? { name: 'map' } : { name: 'welcome' },
  );
  const [parentGateOpen, setParentGateOpen] = useState(false);
  const [unlockedStickerModal, setUnlockedStickerModal] = useState<RegionId | null>(null);
  const [completedPuzzles, setCompletedPuzzles] = useState<Record<string, number>>({});
  const [lastFocusedRegionId, setLastFocusedRegionId] = useState<RegionId | null>(null);

  // Pause daily play timer inside Parent Corner, Welcome Screen, or while Parent Gate is open;
  // resume automatically on Map, Stickers, and Puzzles.
  useEffect(() => {
    const shouldPause =
      screen.name === 'parent' || screen.name === 'welcome' || parentGateOpen;
    setTimerPaused(shouldPause);
  }, [screen.name, parentGateOpen, setTimerPaused]);

  const audioUnlockedRef = useRef(false);
  const bgmEnabledRef = useRef(state.settings.audio.bgm);
  bgmEnabledRef.current = state.settings.audio.bgm;

  useEffect(() => {
    audioManager.setChannels(state.settings.audio);
  }, [
    state.settings.audio.voice,
    state.settings.audio.bgm,
    state.settings.audio.sfx,
  ]);

  useEffect(() => {
    if (!audioUnlockedRef.current) return;
    if (state.settings.audio.bgm) {
      audioManager.startBgm();
    } else {
      audioManager.stopBgm();
    }
  }, [state.settings.audio.bgm]);

  useEffect(() => {
    const handleFirstPointer = () => {
      audioUnlockedRef.current = true;
      audioManager.unlock();
      if (bgmEnabledRef.current) {
        audioManager.startBgm();
      }
    };
    window.addEventListener('pointerdown', handleFirstPointer, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstPointer);
      if (audioUnlockedRef.current) {
        audioManager.stopBgm();
      }
    };
  }, []);

  useEffect(() => {
    if (state.profiles.length === 0 && screen.name !== 'welcome') {
      setScreen({ name: 'welcome' });
    }
  }, [state.profiles.length, screen.name]);

  const prevProfileIdRef = useRef<string | null>(activeProfile?.id ?? null);
  useEffect(() => {
    const nextProfileId = activeProfile?.id ?? null;
    if (
      prevProfileIdRef.current !== null &&
      nextProfileId !== prevProfileIdRef.current &&
      (screen.name === 'play' || screen.name === 'stickers' || screen.name === 'puzzle')
    ) {
      setScreen({ name: 'map' });
    }
    prevProfileIdRef.current = nextProfileId;
  }, [activeProfile?.id, screen.name]);

  const activeAgeTier = activeProfile?.ageTier ?? '3-4';
  const playRegionId = screen.name === 'play' ? screen.regionId : null;
  const playLevelNumber = screen.name === 'play' ? screen.levelNumber : null;

  const resolvedIslandPuzzle = useMemo(() => {
    if (playRegionId === null || playLevelNumber === null) return null;
    const maxLevels = getLevelsPerRegion(activeAgeTier);
    if (playLevelNumber < 1 || playLevelNumber > maxLevels) return null;
    return resolveIslandLevelPuzzle(activeAgeTier, playRegionId, playLevelNumber);
  }, [activeAgeTier, playRegionId, playLevelNumber]);

  const showSleepOverlay =
    isLimitReached && screen.name !== 'parent' && screen.name !== 'welcome';

  let content: JSX.Element;
  if (screen.name === 'welcome') {
    content = <WelcomeScreen onEnterMap={() => setScreen({ name: 'map' })} />;
  } else if (screen.name === 'stickers') {
    content = <StickerBookPage onBack={() => setScreen({ name: 'map' })} />;
  } else if (screen.name === 'play' && resolvedIslandPuzzle) {
    const rId = screen.regionId;
    const lvlNum = screen.levelNumber;
    const maxLevels = getLevelsPerRegion(activeAgeTier);
    const hasNextLevel = lvlNum < maxLevels;
    const hasNextRegion = rId < 10;
    const nextTarget: { regionId: RegionId; levelNumber: number } | null = hasNextLevel
      ? { regionId: rId, levelNumber: lvlNum + 1 }
      : hasNextRegion
        ? { regionId: (rId + 1) as RegionId, levelNumber: 1 }
        : null;
    content = (
      <UnifiedPuzzlePlayer
        key={`${activeAgeTier}-r${rId}-l${lvlNum}`}
        resolved={resolvedIslandPuzzle}
        language={language}
        onExit={() => {
          setLastFocusedRegionId(rId);
          setScreen({ name: 'map' });
        }}
        onNext={
          nextTarget
            ? () => {
                setLastFocusedRegionId(nextTarget.regionId);
                setScreen({
                  name: 'play',
                  regionId: nextTarget.regionId,
                  levelNumber: nextTarget.levelNumber,
                });
              }
            : () => {
                setLastFocusedRegionId(rId);
                setScreen({ name: 'map' });
              }
        }
        onComplete={(stars) => {
          setCompletedPuzzles((prev) => ({
            ...prev,
            [resolvedIslandPuzzle.spec.id]: Math.max(prev[resolvedIslandPuzzle.spec.id] ?? 0, stars),
          }));
          const res = completeCurrentLevel(rId, lvlNum);
          if (res.newlyUnlockedSticker !== null) {
            const nextReg = res.newlyUnlockedSticker < 10 ? ((res.newlyUnlockedSticker + 1) as RegionId) : res.newlyUnlockedSticker;
            setLastFocusedRegionId(nextReg);
            setUnlockedStickerModal(res.newlyUnlockedSticker);
          } else {
            setLastFocusedRegionId(rId);
          }
        }}
      />
    );
  } else if (screen.name === 'puzzle') {
    const resolved = resolvePuzzleTarget(screen.target);
    if (resolved) {
      content = (
        <UnifiedPuzzlePlayer
          resolved={resolved}
          language={language}
          onExit={() => setScreen({ name: 'map' })}
          onComplete={(stars) => {
            setCompletedPuzzles((prev) => ({
              ...prev,
              [screen.target.id]: Math.max(prev[screen.target.id] ?? 0, stars),
            }));
          }}
        />
      );
    } else {
      content = (
        <IslandMapPage
          onPlayLevel={(regionId, levelNumber) =>
            setScreen({ name: 'play', regionId, levelNumber })
          }
          onPlayPuzzle={(target) => setScreen({ name: 'puzzle', target })}
          completedPuzzles={completedPuzzles}
          initialFocusedRegionId={lastFocusedRegionId}
          onOpenStickers={() => setScreen({ name: 'stickers' })}
          onOpenParent={() => setParentGateOpen(true)}
          onSwitchProfile={() => setScreen({ name: 'welcome' })}
        />
      );
    }
  } else if (screen.name === 'parent') {
    content = <ParentCornerPage onBack={() => setScreen({ name: 'map' })} />;
  } else {
    content = (
      <IslandMapPage
        onPlayLevel={(regionId, levelNumber) =>
          setScreen({ name: 'play', regionId, levelNumber })
        }
        onPlayPuzzle={(target) => setScreen({ name: 'puzzle', target })}
        completedPuzzles={completedPuzzles}
        initialFocusedRegionId={lastFocusedRegionId}
        onOpenStickers={() => setScreen({ name: 'stickers' })}
        onOpenParent={() => setParentGateOpen(true)}
        onSwitchProfile={() => setScreen({ name: 'welcome' })}
      />
    );
  }

  return (
    <>
      {content}
      {showSleepOverlay && (
        <GentleSleepOverlay
          onOpenParentGate={() => setParentGateOpen(true)}
          onProfileSwitched={() => setScreen({ name: 'map' })}
        />
      )}
      <StickerUnlockModal
        regionId={unlockedStickerModal}
        language={language}
        onPlaceOnCanvas={() => {
          setUnlockedStickerModal(null);
          setScreen({ name: 'stickers' });
        }}
        onClose={() => {
          const finishedRegion = unlockedStickerModal;
          setUnlockedStickerModal(null);
          if (finishedRegion !== null && finishedRegion < 10) {
            const nextReg = (finishedRegion + 1) as RegionId;
            setLastFocusedRegionId(nextReg);
            setScreen({ name: 'play', regionId: nextReg, levelNumber: 1 });
          } else {
            setScreen({ name: 'map' });
          }
        }}
      />
      <ParentGateModal
        open={parentGateOpen}
        language={language}
        onPass={() => {
          setParentGateOpen(false);
          setScreen({ name: 'parent' });
        }}
        onCancel={() => setParentGateOpen(false)}
      />
    </>
  );
}

export function App({ initialState }: { initialState?: AppState } = {}): JSX.Element {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider initialState={initialState}>
        <AppRouter />
      </AppProvider>
    </MotionConfig>
  );
}

export default App;
