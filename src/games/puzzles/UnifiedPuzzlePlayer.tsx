import type { JSX } from 'react';
import type { ResolvedPuzzleSpec } from '../../engine/nusantaraPuzzleCatalog';
import type { Language } from '../../types/game';
import { CutTheRopeCanvas } from '../physics/CutTheRopeCanvas';
import { IqPuzzleStage } from '../iq/IqPuzzleStage';
import { PullThePinCanvas } from './PullThePinCanvas';
import { SlideBoatPuzzle } from './SlideBoatPuzzle';
import { DrawBridgeCanvas } from './DrawBridgeCanvas';
import { WaterSortPuzzle } from './WaterSortPuzzle';
import { SokobanCandiPuzzle } from './SokobanCandiPuzzle';
import { UntangleRopePuzzle } from './UntangleRopePuzzle';
import { BabySoundPlayGame } from './BabySoundPlayGame';
import { WorksheetPuzzleStage } from './WorksheetPuzzleStage';

export function UnifiedPuzzlePlayer({
  resolved,
  language,
  onExit,
  onComplete,
}: {
  resolved: ResolvedPuzzleSpec;
  language: Language;
  onExit: () => void;
  onComplete: (starsEarned: number) => void;
}): JSX.Element {
  switch (resolved.kind) {
    case 'baby-sound':
      return (
        <BabySoundPlayGame
          level={resolved.spec}
          language={language}
          onExit={onExit}
          onComplete={onComplete}
        />
      );
    case 'worksheet':
      return (
        <WorksheetPuzzleStage
          level={resolved.spec}
          language={language}
          onExit={onExit}
          onComplete={onComplete}
        />
      );
    case 'cut-the-rope':
      return (
        <CutTheRopeCanvas
          level={resolved.spec}
          language={language}
          onExit={onExit}
          onComplete={onComplete}
        />
      );
    case 'pull-the-pin':
      return (
        <PullThePinCanvas
          level={resolved.spec}
          language={language}
          onExit={onExit}
          onComplete={onComplete}
        />
      );
    case 'slide-boat':
      return (
        <SlideBoatPuzzle
          level={resolved.spec}
          language={language}
          onExit={onExit}
          onComplete={onComplete}
        />
      );
    case 'draw-bridge':
      return (
        <DrawBridgeCanvas
          level={resolved.spec}
          language={language}
          onExit={onExit}
          onComplete={onComplete}
        />
      );
    case 'water-sort':
      return (
        <WaterSortPuzzle
          level={resolved.spec}
          language={language}
          onExit={onExit}
          onComplete={onComplete}
        />
      );
    case 'sokoban':
      return (
        <SokobanCandiPuzzle
          level={resolved.spec}
          language={language}
          onExit={onExit}
          onComplete={onComplete}
        />
      );
    case 'untangle':
      return (
        <UntangleRopePuzzle
          level={resolved.spec}
          language={language}
          onExit={onExit}
          onComplete={onComplete}
        />
      );
    case 'iq-puzzle':
      return (
        <IqPuzzleStage
          puzzle={resolved.spec}
          language={language}
          onExit={onExit}
          onComplete={() => onComplete(3)}
        />
      );
  }
}
