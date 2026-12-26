import { useCallback, useEffect, useMemo, useRef, useState, type JSX } from 'react';
import { motion, useReducedMotion, type PanInfo } from 'framer-motion';
import { Check } from 'lucide-react';
import { NusantaraArt } from '../../components/illustrations/NusantaraArt';
import { audioManager } from '../../audio/audioManager';
import { isPagePointInViewportRect, pagePointToViewport } from './dragGeometry';
import type { MiniGameProps } from '../../components/GameShell';
import type { BilingualText } from '../../types/game';

type WoodenShapeKind = 'circle' | 'triangle' | 'square' | 'trapezoid' | 'semicircle';

interface WoodenSlot {
  id: string;
  shape: WoodenShapeKind;
  colorHex: string;
}

interface WoodenShapesPayload {
  landmarkName: BilingualText;
  landmarkArtKey: string;
  slots: WoodenSlot[];
}

const SHAPE_LABELS: Record<WoodenShapeKind, BilingualText> = {
  circle: { id: 'Lingkaran', en: 'Circle' },
  triangle: { id: 'Segitiga', en: 'Triangle' },
  square: { id: 'Persegi', en: 'Square' },
  trapezoid: { id: 'Trapesium', en: 'Trapezoid' },
  semicircle: { id: 'Setengah Lingkaran', en: 'Semicircle' },
};

const IDLE_HINT_MS = 6000;
const SNAP_MARGIN_PX = 40;

function WoodenShapeSvg({
  shape,
  colorHex,
  outlineOnly = false,
}: {
  shape: WoodenShapeKind;
  colorHex: string;
  outlineOnly?: boolean;
}): JSX.Element {
  const fill = outlineOnly ? 'rgba(230, 221, 208, 0.38)' : colorHex;
  const stroke = outlineOnly ? '#B8A996' : '#2F2A26';
  const strokeDash = outlineOnly ? '5 4' : undefined;
  const strokeOpacity = outlineOnly ? 0.9 : 0.18;

  return (
    <svg
      viewBox="0 0 80 80"
      className="w-14 h-14 sm:w-16 sm:h-16 pointer-events-none"
      aria-hidden="true"
    >
      {shape === 'circle' && (
        <circle
          cx="40"
          cy="40"
          r="28"
          fill={fill}
          stroke={stroke}
          strokeWidth="3"
          strokeDasharray={strokeDash}
          strokeOpacity={strokeOpacity}
        />
      )}
      {shape === 'square' && (
        <rect
          x="14"
          y="14"
          width="52"
          height="52"
          rx="10"
          fill={fill}
          stroke={stroke}
          strokeWidth="3"
          strokeDasharray={strokeDash}
          strokeOpacity={strokeOpacity}
        />
      )}
      {shape === 'triangle' && (
        <polygon
          points="40,12 68,66 12,66"
          strokeLinejoin="round"
          fill={fill}
          stroke={stroke}
          strokeWidth="3"
          strokeDasharray={strokeDash}
          strokeOpacity={strokeOpacity}
        />
      )}
      {shape === 'trapezoid' && (
        <polygon
          points="22,18 58,18 70,64 10,64"
          strokeLinejoin="round"
          fill={fill}
          stroke={stroke}
          strokeWidth="3"
          strokeDasharray={strokeDash}
          strokeOpacity={strokeOpacity}
        />
      )}
      {shape === 'semicircle' && (
        <path
          d="M 12 56 A 28 28 0 0 1 68 56 Z"
          strokeLinejoin="round"
          fill={fill}
          stroke={stroke}
          strokeWidth="3"
          strokeDasharray={strokeDash}
          strokeOpacity={strokeOpacity}
        />
      )}
      {!outlineOnly && (
        <circle cx="30" cy="30" r="4" fill="#FFFDF8" opacity="0.32" />
      )}
    </svg>
  );
}

export function WoodenShapesGame({
  level,
  language,
  onComplete,
}: MiniGameProps): JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const payload = level.payload as unknown as WoodenShapesPayload;
  const { landmarkName, landmarkArtKey, slots = [] } = payload;

  const [filledSlotIds, setFilledSlotIds] = useState<string[]>([]);
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [nudgedSlotId, setNudgedSlotId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [interactionTick, setInteractionTick] = useState(0);

  const completedRef = useRef(false);
  const slotRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const justDraggedRef = useRef(false);
  const timersRef = useRef<Set<number>>(new Set());

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, ms);
    timersRef.current.add(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current.clear();
  }, []);

  // Deterministic tray order distinct from slot order
  const trayPieces = useMemo(() => {
    if (slots.length <= 1) return slots;
    const shift = Math.max(1, (level.regionId + level.levelNumber) % slots.length);
    return [...slots.slice(shift), ...slots.slice(0, shift)];
  }, [slots, level.regionId, level.levelNumber]);

  // Reset ONLY when switching to a different level.id
  useEffect(() => {
    clearAllTimers();
    setFilledSlotIds([]);
    setSelectedPieceId(null);
    setNudgedSlotId(null);
    setShowHint(false);
    setInteractionTick(0);
    completedRef.current = false;
  }, [level.id, clearAllTimers]);

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  // Gentle idle hint after > 6 seconds
  useEffect(() => {
    if (completedRef.current || filledSlotIds.length >= slots.length) {
      setShowHint(false);
      return;
    }

    setShowHint(false);
    const id = window.setTimeout(() => {
      timersRef.current.delete(id);
      if (!completedRef.current) {
        setShowHint(true);
      }
    }, IDLE_HINT_MS);
    timersRef.current.add(id);

    return () => {
      window.clearTimeout(id);
      timersRef.current.delete(id);
    };
  }, [level.id, filledSlotIds.length, slots.length, interactionTick]);

  const nextHintSlot = useMemo(
    () => slots.find((s) => !filledSlotIds.includes(s.id)) ?? null,
    [slots, filledSlotIds],
  );

  const attemptPlace = useCallback(
    (piece: WoodenSlot, targetSlot: WoodenSlot) => {
      if (completedRef.current) return;
      if (filledSlotIds.includes(targetSlot.id)) return;

      audioManager.unlock();
      setShowHint(false);
      setInteractionTick((t) => t + 1);

      if (piece.shape === targetSlot.shape) {
        const nextFilled = [...filledSlotIds, targetSlot.id];
        setFilledSlotIds(nextFilled);
        setSelectedPieceId(null);

        audioManager.playSfx('success');
        void audioManager.speak({
          text: SHAPE_LABELS[targetSlot.shape][language],
          lang: language,
        });

        if (nextFilled.length >= slots.length && slots.length > 0 && !completedRef.current) {
          completedRef.current = true;
          onComplete();
        }
      } else {
        audioManager.playSfx('gentle-nudge');
        setNudgedSlotId(targetSlot.id);
        scheduleTimer(() => {
          setNudgedSlotId((prev) => (prev === targetSlot.id ? null : prev));
        }, 480);
      }
    },
    [filledSlotIds, language, slots.length, onComplete, scheduleTimer],
  );

  const handlePieceClick = (piece: WoodenSlot) => {
    if (justDraggedRef.current) return;
    if (filledSlotIds.includes(piece.id) || completedRef.current) return;

    audioManager.unlock();
    audioManager.playSfx('tap');
    setShowHint(false);
    setInteractionTick((t) => t + 1);
    setSelectedPieceId(piece.id);
  };

  const handleSlotClick = (slot: WoodenSlot) => {
    if (filledSlotIds.includes(slot.id) || completedRef.current) return;
    if (!selectedPieceId) {
      audioManager.unlock();
      audioManager.playSfx('tap');
      setShowHint(false);
      setInteractionTick((t) => t + 1);
      return;
    }

    const piece = slots.find((s) => s.id === selectedPieceId);
    if (piece) {
      attemptPlace(piece, slot);
    }
  };

  const handlePieceDragEnd = (piece: WoodenSlot, info: PanInfo) => {
    const moved = Math.hypot(info.offset.x, info.offset.y);
    if (moved < 12) return;

    justDraggedRef.current = true;
    scheduleTimer(() => {
      justDraggedRef.current = false;
    }, 150);

    // Find closest unfilled slot within generous magnetic snap margin
    const viewportPoint = pagePointToViewport(info.point);
    let matchedSlot: WoodenSlot | null = null;
    let bestDist = Infinity;

    for (const slot of slots) {
      if (filledSlotIds.includes(slot.id)) continue;
      const el = slotRefs.current[slot.id];
      if (!el) continue;

      const rect = el.getBoundingClientRect();
      if (isPagePointInViewportRect(info.point, rect, SNAP_MARGIN_PX)) {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(viewportPoint.x - cx, viewportPoint.y - cy);
        if (dist < bestDist) {
          bestDist = dist;
          matchedSlot = slot;
        }
      }
    }

    if (matchedSlot) {
      attemptPlace(piece, matchedSlot);
    }
  };

  return (
    <div
      data-testid="wooden-shapes-stage"
      className="w-full max-w-2xl mx-auto flex flex-col items-center justify-center gap-6 px-3 py-4"
    >
      {/* Landmark Silhouette Board */}
      <div
        className="w-full rounded-[32px] border-2 p-5 sm:p-6 flex flex-col items-center gap-4"
        style={{
          backgroundColor: 'var(--color-card)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        <div className="flex items-center gap-3">
          <NusantaraArt artKey={landmarkArtKey} className="w-16 h-16 sm:w-20 sm:h-20" />
          <div className="text-left">
            <h2
              className="text-lg sm:text-xl font-bold"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--color-ink)' }}
            >
              {landmarkName[language]}
            </h2>
            <p className="text-xs sm:text-sm font-semibold" style={{ color: 'var(--color-ink-soft)' }}>
              {language === 'id'
                ? 'Pilih atau seret balok kayu ke bentuk yang sama'
                : 'Tap or drag each wooden block to its matching shape'}
            </p>
          </div>
        </div>

        {/* Target Slots */}
        <div className="w-full flex flex-wrap items-center justify-center gap-4 pt-1">
          {slots.map((slot) => {
            const isFilled = filledSlotIds.includes(slot.id);
            const isHinted = showHint && nextHintSlot?.id === slot.id;
            const isNudged = nudgedSlotId === slot.id;

            return (
              <motion.button
                key={slot.id}
                ref={(el) => {
                  slotRefs.current[slot.id] = el;
                }}
                type="button"
                data-testid={`shape-slot-${slot.id}`}
                data-shape={slot.shape}
                data-filled={isFilled ? 'true' : 'false'}
                data-hint={isHinted ? 'true' : 'false'}
                aria-label={`${SHAPE_LABELS[slot.shape][language]} ${
                  isFilled
                    ? language === 'id'
                      ? 'sudah terpasang'
                      : 'placed'
                    : language === 'id'
                      ? 'slot kosong'
                      : 'empty slot'
                }`}
                onClick={() => handleSlotClick(slot)}
                animate={
                  isNudged && !prefersReducedMotion
                    ? { x: [0, -7, 7, -4, 0] }
                    : isFilled && !prefersReducedMotion
                      ? { scale: [0.92, 1.06, 1] }
                      : isHinted && !prefersReducedMotion
                        ? { scale: [1, 1.06, 1] }
                        : { x: 0, scale: 1 }
                }
                transition={
                  (isNudged || isFilled) && !prefersReducedMotion
                    ? { duration: 0.42, ease: 'easeInOut' }
                    : isHinted && !prefersReducedMotion
                      ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
                      : { type: 'spring', stiffness: 280, damping: 20 }
                }
                className="touch-tier-2 relative flex flex-col items-center justify-center p-3 rounded-[24px] border-3 cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
                style={{
                  backgroundColor: isFilled
                    ? '#F3F8F5'
                    : isHinted
                      ? '#FFF9ED'
                      : 'var(--color-bg)',
                  borderColor: isFilled
                    ? 'var(--color-success)'
                    : isHinted
                      ? 'var(--color-sun)'
                      : isNudged
                        ? 'var(--color-accent)'
                        : 'var(--color-border)',
                  boxShadow: isHinted
                    ? '0 0 0 5px rgba(233, 184, 91, 0.35)'
                    : undefined,
                  minWidth: '92px',
                  minHeight: '92px',
                }}
              >
                <WoodenShapeSvg
                  shape={slot.shape}
                  colorHex={slot.colorHex}
                  outlineOnly={!isFilled}
                />
                {isFilled && (
                  <span
                    className="absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center border-2"
                    style={{
                      backgroundColor: 'var(--color-success)',
                      borderColor: '#FFFDF8',
                      color: '#FFFDF8',
                    }}
                    aria-hidden="true"
                  >
                    <Check className="w-4 h-4" strokeWidth={3} />
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Wooden Blocks Tray */}
      <div className="w-full flex flex-wrap items-center justify-center gap-4">
        {trayPieces.map((piece) => {
          const isPlaced = filledSlotIds.includes(piece.id);
          const isSelected = selectedPieceId === piece.id;
          const isHinted = showHint && nextHintSlot?.id === piece.id;

          return (
            <motion.button
              key={piece.id}
              type="button"
              data-testid={`shape-piece-${piece.id}`}
              data-shape={piece.shape}
              data-selected={isSelected ? 'true' : 'false'}
              data-placed={isPlaced ? 'true' : 'false'}
              data-hint={isHinted ? 'true' : 'false'}
              disabled={isPlaced}
              aria-label={SHAPE_LABELS[piece.shape][language]}
              drag={!isPlaced && !prefersReducedMotion}
              dragSnapToOrigin
              dragElastic={0.18}
              onDragEnd={(_, info) => handlePieceDragEnd(piece, info)}
              onClick={() => handlePieceClick(piece)}
              whileHover={isPlaced || prefersReducedMotion ? undefined : { scale: 1.05 }}
              whileTap={isPlaced || prefersReducedMotion ? undefined : { scale: 0.94 }}
              animate={
                isHinted && !prefersReducedMotion
                  ? { scale: [1, 1.07, 1] }
                  : isSelected && !prefersReducedMotion
                    ? { y: -6, scale: 1.04 }
                    : { y: 0, scale: 1 }
              }
              transition={
                isHinted && !prefersReducedMotion
                  ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
                  : { type: 'spring', stiffness: 280, damping: 20 }
              }
              className="touch-tier-2 flex flex-col items-center justify-center gap-1 p-3 rounded-[24px] border-3 cursor-pointer disabled:opacity-35 disabled:cursor-default focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
              style={{
                backgroundColor: isSelected
                  ? '#FFF5E4'
                  : isHinted
                    ? '#FFF9ED'
                    : 'var(--color-card)',
                borderColor: isSelected
                  ? 'var(--color-accent)'
                  : isHinted
                    ? 'var(--color-sun)'
                    : 'var(--color-border)',
                boxShadow: isSelected
                  ? '0 8px 20px rgba(217, 119, 87, 0.25)'
                  : isHinted
                    ? '0 0 0 5px rgba(233, 184, 91, 0.35)'
                    : 'var(--shadow-soft)',
                minWidth: '92px',
                minHeight: '92px',
              }}
            >
              <WoodenShapeSvg shape={piece.shape} colorHex={piece.colorHex} />
              <span
                className="text-xs font-bold pointer-events-none"
                style={{ color: 'var(--color-ink)' }}
              >
                {SHAPE_LABELS[piece.shape][language]}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
