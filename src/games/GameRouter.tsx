import type { JSX } from 'react';
import { NusantaraArt } from '../components/illustrations/NusantaraArt';
import type { MiniGameProps } from '../components/GameShell';
import { TapGreetGame } from './tier1/TapGreetGame';
import { PeekABooGame } from './tier1/PeekABooGame';
import { ColorBubblesGame } from './tier1/ColorBubblesGame';
import { FeedAnimalGame } from './tier2/FeedAnimalGame';
import { WoodenShapesGame } from './tier2/WoodenShapesGame';
import { AngklungRhythmGame } from './tier2/AngklungRhythmGame';
import { SandTracingGame } from './tier3/SandTracingGame';
import { FruitBalanceGame } from './tier3/FruitBalanceGame';
import { PatternTrainGame } from './tier3/PatternTrainGame';
import { WarungMoneyGame } from './tier4/WarungMoneyGame';
import { ClockSkyGame } from './tier4/ClockSkyGame';
import { StoryBuilderGame } from './tier4/StoryBuilderGame';
import { FractionMartabakGame } from './tier5/FractionMartabakGame';
import { IslandExpeditionGame } from './tier5/IslandExpeditionGame';
import { CodingMazeGame } from './tier5/CodingMazeGame';

export function GameRouter(props: MiniGameProps): JSX.Element {
  const { level, language } = props;

  switch (level.gameType) {
    case 'tap-greet':
      return <TapGreetGame {...props} />;
    case 'peek-a-boo':
      return <PeekABooGame {...props} />;
    case 'color-bubbles':
      return <ColorBubblesGame {...props} />;
    case 'feed-animal':
      return <FeedAnimalGame {...props} />;
    case 'wooden-shapes':
      return <WoodenShapesGame {...props} />;
    case 'angklung-rhythm':
      return <AngklungRhythmGame {...props} />;
    case 'sand-tracing':
      return <SandTracingGame {...props} />;
    case 'fruit-balance':
      return <FruitBalanceGame {...props} />;
    case 'pattern-train':
      return <PatternTrainGame {...props} />;
    case 'warung-money':
      return <WarungMoneyGame {...props} />;
    case 'clock-sky':
      return <ClockSkyGame {...props} />;
    case 'story-builder':
      return <StoryBuilderGame {...props} />;
    case 'fraction-martabak':
      return <FractionMartabakGame {...props} />;
    case 'island-expedition':
      return <IslandExpeditionGame {...props} />;
    case 'coding-maze':
      return <CodingMazeGame {...props} />;
    default:
      return (
        <div
          className="w-full max-w-md mx-auto rounded-3xl p-8 border text-center space-y-4"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          <div className="flex justify-center">
            <NusantaraArt artKey="culture_pinisi" className="w-24 h-24" animate />
          </div>
          <h2
            className="text-xl font-bold"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--color-ink)' }}
          >
            {level.title[language]}
          </h2>
          <p className="text-sm" style={{ color: 'var(--color-ink-soft)' }}>
            {language === 'id'
              ? 'Permainan untuk tingkat usia ini sedang berlayar menuju pulaumu.'
              : 'This mini-game is sailing toward your island soon.'}
          </p>
        </div>
      );
  }
}
