import { useEffect, useRef, useState, type JSX } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Anchor, Check, Compass } from 'lucide-react';
import type { MiniGameProps } from '../../components/GameShell';
import { NusantaraArt } from '../../components/illustrations/NusantaraArt';
import { audioManager } from '../../audio/audioManager';
import { getRegionById } from '../../data/regions';
import type { BilingualText, RegionId } from '../../types/game';

export interface ExpeditionChoice {
  id: string;
  label: BilingualText;
  artKey: string;
}

export interface ExpeditionChallenge {
  id: string;
  regionId: RegionId;
  prompt: BilingualText;
  choices: ExpeditionChoice[];
  answerId: string;
  category: 'fauna' | 'landmark' | 'instrument' | 'geography';
}

interface IslandExpeditionPayload {
  harbors: {
    id: string;
    challenge: ExpeditionChallenge;
  }[];
}

const CATEGORY_LABELS: Record<ExpeditionChallenge['category'], BilingualText> = {
  fauna: { id: 'Satwa Nusantara', en: 'Nusantara Wildlife' },
  landmark: { id: 'Ikon Daerah', en: 'Regional Landmark' },
  instrument: { id: 'Alat Musik', en: 'Traditional Music' },
  geography: { id: 'Budaya & Kuliner', en: 'Culture & Heritage' },
};

const HARBOR_X_PERCENT = [18, 50, 82] as const;

export function IslandExpeditionGame({
  level,
  language,
  onComplete,
}: MiniGameProps): JSX.Element {
  const payload = level.payload as unknown as IslandExpeditionPayload;
  const prefersReducedMotion = useReducedMotion();
  const isId = language === 'id';
  const region = getRegionById(level.regionId);

  const [activeHarborIdx, setActiveHarborIdx] = useState(0);
  const [solvedHarborIds, setSolvedHarborIds] = useState<string[]>([]);
  const [nudgedChoiceId, setNudgedChoiceId] = useState<string | null>(null);

  const completedRef = useRef(false);
  const nudgeTimerRef = useRef<number | null>(null);

  // Reset strictly when level.id changes so mid-level language switches preserve progress
  useEffect(() => {
    setActiveHarborIdx(0);
    setSolvedHarborIds([]);
    setNudgedChoiceId(null);
    completedRef.current = false;
    if (nudgeTimerRef.current !== null) {
      window.clearTimeout(nudgeTimerRef.current);
      nudgeTimerRef.current = null;
    }
  }, [level.id]);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (nudgeTimerRef.current !== null) {
        window.clearTimeout(nudgeTimerRef.current);
      }
    };
  }, []);

  const currentHarbor = payload.harbors[activeHarborIdx] ?? payload.harbors[0];
  const challenge = currentHarbor?.challenge;

  const handleSelectChoice = (choice: ExpeditionChoice) => {
    if (completedRef.current || !currentHarbor || !challenge) return;
    audioManager.unlock();

    if (choice.id === challenge.answerId) {
      setNudgedChoiceId(null);
      if (nudgeTimerRef.current !== null) {
        window.clearTimeout(nudgeTimerRef.current);
        nudgeTimerRef.current = null;
      }

      const nextSolved = solvedHarborIds.includes(currentHarbor.id)
        ? solvedHarborIds
        : [...solvedHarborIds, currentHarbor.id];
      setSolvedHarborIds(nextSolved);

      void audioManager.speak({
        text: choice.label[language],
        lang: language,
      });

      if (nextSolved.length >= payload.harbors.length) {
        completedRef.current = true;
        audioManager.playSfx('celebrate');
        onComplete();
      } else {
        audioManager.playSfx('sail');
        setActiveHarborIdx((prev) => Math.min(payload.harbors.length - 1, prev + 1));
      }
      return;
    }

    // Gentle nudge on wrong choice; solved harbors remain untouched
    audioManager.playSfx('gentle-nudge');
    setNudgedChoiceId(choice.id);
    if (nudgeTimerRef.current !== null) {
      window.clearTimeout(nudgeTimerRef.current);
    }
    nudgeTimerRef.current = window.setTimeout(() => {
      setNudgedChoiceId(null);
      nudgeTimerRef.current = null;
    }, 1800);
  };

  const boatLeftPercent =
    HARBOR_X_PERCENT[Math.min(activeHarborIdx, HARBOR_X_PERCENT.length - 1)] ?? 50;

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-4 px-2">
      {/* Interactive Regional Pinisi Expedition Map */}
      <div
        className="w-full rounded-3xl p-4 sm:p-5 border relative overflow-hidden"
        style={{
          backgroundColor: '#EAF3F7',
          borderColor: '#C4DCE7',
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4" style={{ color: '#2F5C73' }} aria-hidden="true" />
            <span
              className="text-xs sm:text-sm font-bold"
              style={{ fontFamily: 'var(--font-display)', color: '#2F5C73' }}
            >
              {region.name[language]}
            </span>
          </div>
          <span
            className="text-xs font-bold px-2.5 py-1 rounded-full bg-white/80 tabular-nums"
            style={{ color: '#2F5C73' }}
          >
            {isId
              ? `Pelabuhan ${solvedHarborIds.length}/${payload.harbors.length}`
              : `Harbors ${solvedHarborIds.length}/${payload.harbors.length}`}
          </span>
        </div>

        {/* Sailing Route Track */}
        <div className="relative h-28 sm:h-32 w-full">
          {/* Dashed wave route line */}
          <svg
            viewBox="0 0 100 40"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M 18 28 Q 34 16 50 26 T 82 24"
              fill="none"
              stroke="#7BA7BC"
              strokeWidth="1.2"
              strokeDasharray="2.5 2.5"
            />
          </svg>

          {/* Harbor Pins */}
          {payload.harbors.map((harbor, idx) => {
            const isSolved = solvedHarborIds.includes(harbor.id);
            const isActive = idx === activeHarborIdx;
            const leftPct = HARBOR_X_PERCENT[idx] ?? 50;
            return (
              <div
                key={harbor.id}
                data-testid={`expedition-harbor-${idx}`}
                data-solved={String(isSolved)}
                data-active={String(isActive)}
                className="absolute bottom-2 -translate-x-1/2 flex flex-col items-center gap-1"
                style={{ left: `${leftPct}%` }}
              >
                <div
                  className="w-10 h-10 rounded-full border-2 flex items-center justify-center font-bold text-sm transition-colors"
                  style={{
                    backgroundColor: isSolved
                      ? '#6B9080'
                      : isActive
                        ? '#E9B85B'
                        : '#FFFDF8',
                    borderColor: isSolved
                      ? '#4E6E60'
                      : isActive
                        ? '#C89635'
                        : '#7BA7BC',
                    color: isSolved ? '#FFFDF8' : '#2F2A26',
                  }}
                >
                  {isSolved ? (
                    <Check className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Anchor className="w-4 h-4" aria-hidden="true" />
                  )}
                </div>
                <span
                  className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/85 whitespace-nowrap"
                  style={{ color: '#2F2A26' }}
                >
                  {isId ? `Pelabuhan ${idx + 1}` : `Harbor ${idx + 1}`}
                </span>
              </div>
            );
          })}

          {/* Sailing Pinisi Boat */}
          <motion.div
            data-testid="expedition-boat"
            data-harbor-index={String(activeHarborIdx)}
            className="absolute top-0 -translate-x-1/2 pointer-events-none"
            animate={{ left: `${boatLeftPercent}%` }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 140, damping: 18 }
            }
          >
            <NusantaraArt artKey="culture_pinisi" className="w-14 h-14 sm:w-16 sm:h-16" />
          </motion.div>
        </div>
      </div>

      {/* Active Harbor Clue Card */}
      {challenge && (
        <div
          className="w-full rounded-3xl p-5 border space-y-4"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-xs font-bold px-3 py-1 rounded-full"
              style={{ backgroundColor: '#FDF3D7', color: '#7A5610' }}
            >
              {CATEGORY_LABELS[challenge.category][language]}
            </span>
            <span className="text-xs font-semibold" style={{ color: 'var(--color-ink-soft)' }}>
              {isId
                ? `Tantangan ${activeHarborIdx + 1} dari ${payload.harbors.length}`
                : `Clue ${activeHarborIdx + 1} of ${payload.harbors.length}`}
            </span>
          </div>

          <p
            data-testid="expedition-prompt"
            className="text-base sm:text-lg font-bold leading-snug"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--color-ink)' }}
          >
            {challenge.prompt[language]}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {challenge.choices.map((choice) => {
              const isNudged = nudgedChoiceId === choice.id;
              return (
                <motion.button
                  key={choice.id}
                  type="button"
                  data-testid={`expedition-choice-${choice.id}`}
                  onClick={() => handleSelectChoice(choice)}
                  animate={
                    isNudged && !prefersReducedMotion
                      ? { x: [0, -6, 6, -4, 4, 0] }
                      : { x: 0 }
                  }
                  transition={{ duration: 0.3 }}
                  className="touch-tier-3 rounded-2xl p-3.5 border flex flex-col items-center justify-center gap-2 text-center transition-colors hover:border-[#D97757] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E9B85B]"
                  style={{
                    backgroundColor: isNudged ? '#FDF3D7' : '#FAF6EE',
                    borderColor: isNudged ? '#E9B85B' : 'var(--color-border)',
                  }}
                >
                  <NusantaraArt artKey={choice.artKey} className="w-16 h-16" />
                  <span
                    className="text-sm sm:text-base font-bold leading-tight"
                    style={{ fontFamily: 'var(--font-display)', color: 'var(--color-ink)' }}
                  >
                    {choice.label[language]}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* Gentle Nudge Feedback */}
      <div className="min-h-[28px] text-center" aria-live="polite">
        {nudgedChoiceId !== null && (
          <p
            data-testid="expedition-feedback"
            className="text-sm font-semibold px-4 py-1 rounded-full inline-block"
            style={{ backgroundColor: '#FDF3D7', color: '#7A5610' }}
          >
            {isId
              ? 'Belum tepat, ayo baca petunjuknya sekali lagi pelan-pelan!'
              : 'Not quite that one—let’s read the harbor clue once more!'}
          </p>
        )}
      </div>
    </div>
  );
}
