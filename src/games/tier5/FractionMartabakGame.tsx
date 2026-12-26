import { useEffect, useRef, useState, type JSX } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Eraser, UtensilsCrossed } from 'lucide-react';
import type { MiniGameProps } from '../../components/GameShell';
import { audioManager } from '../../audio/audioManager';
import type { BilingualText } from '../../types/game';

export type MartabakTopping = 'cokelat' | 'keju' | 'kacang';

export interface FractionOrder {
  topping: MartabakTopping;
  numerator: number;
  denominator: number;
}

interface FractionMartabakPayload {
  targetSlices: 2 | 3 | 4 | 6 | 8;
  allowEquivalent: boolean;
  orders: FractionOrder[];
}

const SLICE_OPTIONS = [2, 3, 4, 6, 8] as const;

const TOPPING_META: Record<
  MartabakTopping,
  {
    label: BilingualText;
    fill: string;
    accent: string;
    chipBg: string;
    textColor: string;
  }
> = {
  cokelat: {
    label: { id: 'Cokelat', en: 'Chocolate' },
    fill: '#6E4229',
    accent: '#4A2816',
    chipBg: '#F3E5DC',
    textColor: '#5B331D',
  },
  keju: {
    label: { id: 'Keju', en: 'Cheese' },
    fill: '#F1C65A',
    accent: '#D99E2B',
    chipBg: '#FDF3D7',
    textColor: '#7A5610',
  },
  kacang: {
    label: { id: 'Kacang', en: 'Peanut' },
    fill: '#C98A4B',
    accent: '#8E5A28',
    chipBg: '#F7E9D9',
    textColor: '#6D431A',
  },
};

export function evaluateFractionOrder(
  sliceCount: number,
  sliceToppings: (MartabakTopping | null)[],
  orders: FractionOrder[],
  allowEquivalent: boolean,
): boolean {
  if (!Number.isInteger(sliceCount) || sliceCount <= 0) return false;
  if (orders.length === 0) return false;
  if (sliceToppings.length < sliceCount) return false;

  const activeSlices = sliceToppings.slice(0, sliceCount);
  const orderedToppings = new Set<MartabakTopping>();

  for (const order of orders) {
    if (!Number.isInteger(order.denominator) || order.denominator <= 0) return false;
    if (!Number.isInteger(order.numerator) || order.numerator < 0) return false;
    orderedToppings.add(order.topping);

    const count = activeSlices.filter((t) => t === order.topping).length;

    if (allowEquivalent) {
      if ((order.numerator * sliceCount) % order.denominator !== 0) {
        return false;
      }
      if (count * order.denominator !== order.numerator * sliceCount) {
        return false;
      }
    } else {
      if (sliceCount !== order.denominator || count !== order.numerator) {
        return false;
      }
    }
  }

  // Reject slices painted with toppings that were not ordered
  for (const slice of activeSlices) {
    if (slice !== null && !orderedToppings.has(slice)) {
      return false;
    }
  }

  return true;
}

function buildWedgePath(
  cx: number,
  cy: number,
  radius: number,
  startAngleDeg: number,
  endAngleDeg: number,
): string {
  const startRad = ((startAngleDeg - 90) * Math.PI) / 180;
  const endRad = ((endAngleDeg - 90) * Math.PI) / 180;
  const x1 = cx + radius * Math.cos(startRad);
  const y1 = cy + radius * Math.sin(startRad);
  const x2 = cx + radius * Math.cos(endRad);
  const y2 = cy + radius * Math.sin(endRad);
  const largeArc = endAngleDeg - startAngleDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

function getWedgeMidpoint(
  cx: number,
  cy: number,
  radius: number,
  startAngleDeg: number,
  endAngleDeg: number,
): { x: number; y: number } {
  const midRad = (((startAngleDeg + endAngleDeg) / 2 - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(midRad),
    y: cy + radius * Math.sin(midRad),
  };
}

export function FractionMartabakGame({
  level,
  language,
  onComplete,
}: MiniGameProps): JSX.Element {
  const payload = level.payload as unknown as FractionMartabakPayload;
  const prefersReducedMotion = useReducedMotion();
  const isId = language === 'id';

  const initialBrush: MartabakTopping = payload.orders[0]?.topping ?? 'cokelat';

  const [sliceCount, setSliceCount] = useState<number>(2);
  const [sliceToppings, setSliceToppings] = useState<(MartabakTopping | null)[]>([null, null]);
  const [activeBrush, setActiveBrush] = useState<MartabakTopping | 'eraser'>(initialBrush);
  const [feedback, setFeedback] = useState<'none' | 'nudge' | 'success'>('none');

  const completedRef = useRef(false);
  const nudgeTimerRef = useRef<number | null>(null);

  // Reset state strictly when level.id changes so mid-level language switches preserve progress
  useEffect(() => {
    const firstTopping =
      (level.payload as unknown as FractionMartabakPayload).orders[0]?.topping ?? 'cokelat';
    setSliceCount(2);
    setSliceToppings([null, null]);
    setActiveBrush(firstTopping);
    setFeedback('none');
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

  const handleSelectSlices = (nextCount: number) => {
    if (completedRef.current) return;
    audioManager.unlock();
    audioManager.playSfx('tap');
    setSliceCount(nextCount);
    setSliceToppings(Array.from({ length: nextCount }, () => null));
    setFeedback('none');
  };

  const handleSelectBrush = (brush: MartabakTopping | 'eraser') => {
    if (completedRef.current) return;
    audioManager.unlock();
    audioManager.playSfx('tap');
    setActiveBrush(brush);
  };

  const handleToggleWedge = (index: number) => {
    if (completedRef.current) return;
    audioManager.unlock();
    audioManager.playSfx('pop');
    setFeedback('none');
    setSliceToppings((prev) => {
      const next = [...prev];
      if (activeBrush === 'eraser') {
        next[index] = null;
      } else {
        next[index] = prev[index] === activeBrush ? null : activeBrush;
      }
      return next;
    });
  };

  const handleServe = () => {
    if (completedRef.current) return;
    audioManager.unlock();

    const isValid = evaluateFractionOrder(
      sliceCount,
      sliceToppings,
      payload.orders,
      payload.allowEquivalent,
    );

    if (isValid) {
      completedRef.current = true;
      setFeedback('success');
      audioManager.playSfx('celebrate');
      onComplete();
      return;
    }

    audioManager.playSfx('gentle-nudge');
    setFeedback('nudge');
    if (nudgeTimerRef.current !== null) {
      window.clearTimeout(nudgeTimerRef.current);
    }
    nudgeTimerRef.current = window.setTimeout(() => {
      setFeedback((prev) => (prev === 'nudge' ? 'none' : prev));
      nudgeTimerRef.current = null;
    }, 2400);
  };

  const angleStep = 360 / sliceCount;

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-4 px-2">
      {/* Order Ticket */}
      <div
        className="w-full rounded-3xl p-4 sm:p-5 border"
        style={{
          backgroundColor: 'var(--color-card)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p
            className="text-sm sm:text-base font-bold"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--color-ink)' }}
          >
            {isId ? 'Pesanan Martabak Manis' : 'Sweet Martabak Order'}
          </p>
          {payload.allowEquivalent && (
            <span
              className="text-xs font-semibold px-3 py-1 rounded-full"
              style={{ backgroundColor: '#EAF3F7', color: '#2F5C73' }}
            >
              {isId ? 'Pecahan senilai diterima' : 'Equivalent fractions accepted'}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5">
          {payload.orders.map((order) => {
            const meta = TOPPING_META[order.topping];
            const currentCount = sliceToppings.filter((t) => t === order.topping).length;
            return (
              <div
                key={`${order.topping}-${order.numerator}-${order.denominator}`}
                data-testid={`martabak-order-${order.topping}`}
                className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border"
                style={{
                  backgroundColor: meta.chipBg,
                  borderColor: 'var(--color-border)',
                }}
              >
                <span
                  className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: meta.fill }}
                  aria-hidden="true"
                />
                <span
                  className="text-base sm:text-lg font-extrabold tabular-nums"
                  style={{ fontFamily: 'var(--font-display)', color: meta.textColor }}
                >
                  {order.numerator}/{order.denominator}
                </span>
                <span className="text-sm font-semibold" style={{ color: 'var(--color-ink)' }}>
                  {meta.label[language]}
                </span>
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/75 tabular-nums"
                  style={{ color: 'var(--color-ink-soft)' }}
                >
                  {currentCount}/{sliceCount}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Workspace: Slicer + Martabak Pan + Brush Palette */}
      <div className="w-full grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 items-center">
        {/* Circular Martabak Pan */}
        <div
          className="rounded-3xl p-4 sm:p-5 border flex flex-col items-center gap-4"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          {/* Slice Count Selector */}
          <div className="w-full flex flex-wrap items-center justify-center gap-2">
            <span
              className="text-xs sm:text-sm font-semibold mr-1"
              style={{ color: 'var(--color-ink-soft)' }}
            >
              {isId ? 'Potong jadi:' : 'Slice into:'}
            </span>
            {SLICE_OPTIONS.map((count) => {
              const active = sliceCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  data-testid={`martabak-slice-${count}`}
                  aria-pressed={active}
                  onClick={() => handleSelectSlices(count)}
                  className="touch-tier-3 px-3.5 py-2 rounded-2xl font-bold text-sm sm:text-base border transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E9B85B]"
                  style={{
                    fontFamily: 'var(--font-display)',
                    backgroundColor: active ? '#D97757' : '#FAF6EE',
                    color: active ? '#FFFDF8' : 'var(--color-ink)',
                    borderColor: active ? '#C36344' : 'var(--color-border)',
                  }}
                >
                  {count}
                </button>
              );
            })}
          </div>

          {/* Interactive SVG Pan */}
          <motion.div
            animate={
              feedback === 'nudge' && !prefersReducedMotion
                ? { x: [0, -6, 6, -4, 4, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.35 }}
            className="w-full max-w-[280px] aspect-square"
          >
            <svg
              viewBox="0 0 240 240"
              className="w-full h-full select-none"
              role="group"
              aria-label={isId ? 'Loyang Martabak Manis' : 'Sweet Martabak Pan'}
            >
              {/* Warm cast-iron pan rim */}
              <circle cx="120" cy="120" r="114" fill="#5C4D42" />
              {/* Crispy golden crust */}
              <circle cx="120" cy="120" r="106" fill="#C98A4B" />
              {/* Soft warm batter base */}
              <circle cx="120" cy="120" r="96" fill="#F6DF9F" />

              {Array.from({ length: sliceCount }, (_, idx) => {
                const startAngle = idx * angleStep;
                const endAngle = (idx + 1) * angleStep;
                const pathD = buildWedgePath(120, 120, 96, startAngle, endAngle);
                const topping = sliceToppings[idx] ?? null;
                const meta = topping ? TOPPING_META[topping] : null;
                const mid = getWedgeMidpoint(120, 120, 56, startAngle, endAngle);
                const dotA = getWedgeMidpoint(120, 120, 42, startAngle + 4, endAngle - 4);
                const dotB = getWedgeMidpoint(120, 120, 72, startAngle + 6, endAngle - 6);

                const sliceLabel = topping
                  ? isId
                    ? `Potongan ${idx + 1}, topping ${TOPPING_META[topping].label.id}`
                    : `Slice ${idx + 1}, ${TOPPING_META[topping].label.en} topping`
                  : isId
                    ? `Potongan ${idx + 1}, polos`
                    : `Slice ${idx + 1}, plain`;

                return (
                  <g
                    key={idx}
                    role="button"
                    tabIndex={0}
                    data-testid={`martabak-wedge-${idx}`}
                    data-topping={topping ?? 'plain'}
                    aria-label={sliceLabel}
                    onClick={() => handleToggleWedge(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleToggleWedge(idx);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <path
                      d={pathD}
                      fill={meta ? meta.fill : '#F6DF9F'}
                      stroke="#8C5A2B"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                    {meta ? (
                      <g pointerEvents="none">
                        <circle cx={mid.x} cy={mid.y} r="4.5" fill={meta.accent} opacity="0.85" />
                        <circle cx={dotA.x} cy={dotA.y} r="3.2" fill="#FFFDF8" opacity="0.55" />
                        <circle cx={dotB.x} cy={dotB.y} r="3.6" fill={meta.accent} opacity="0.75" />
                      </g>
                    ) : (
                      <text
                        x={mid.x}
                        y={mid.y + 4}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill="#8C6D46"
                        pointerEvents="none"
                      >
                        1/{sliceCount}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Center dot */}
              <circle cx="120" cy="120" r="4" fill="#8C5A2B" pointerEvents="none" />
            </svg>
          </motion.div>
        </div>

        {/* Topping Brush Palette + Serve Button */}
        <div
          className="rounded-3xl p-4 border flex flex-col gap-3 md:min-w-[200px]"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          <p
            className="text-xs sm:text-sm font-bold"
            style={{ color: 'var(--color-ink-soft)' }}
          >
            {isId ? 'Pilih Kuas Topping:' : 'Choose Topping Brush:'}
          </p>

          <div className="grid grid-cols-2 md:grid-cols-1 gap-2">
            {(['cokelat', 'keju', 'kacang'] as const).map((topping) => {
              const meta = TOPPING_META[topping];
              const selected = activeBrush === topping;
              return (
                <button
                  key={topping}
                  type="button"
                  data-testid={`martabak-brush-${topping}`}
                  aria-pressed={selected}
                  onClick={() => handleSelectBrush(topping)}
                  className="touch-tier-3 px-3.5 py-2.5 rounded-2xl border flex items-center gap-2.5 font-bold text-sm transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E9B85B]"
                  style={{
                    backgroundColor: selected ? meta.chipBg : '#FAF6EE',
                    borderColor: selected ? meta.fill : 'var(--color-border)',
                    borderWidth: selected ? '2px' : '1px',
                    color: 'var(--color-ink)',
                  }}
                >
                  <span
                    className="w-5 h-5 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: meta.fill }}
                    aria-hidden="true"
                  />
                  <span>{meta.label[language]}</span>
                </button>
              );
            })}

            <button
              type="button"
              data-testid="martabak-brush-eraser"
              aria-pressed={activeBrush === 'eraser'}
              onClick={() => handleSelectBrush('eraser')}
              className="touch-tier-3 px-3.5 py-2.5 rounded-2xl border flex items-center gap-2.5 font-bold text-sm transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E9B85B]"
              style={{
                backgroundColor: activeBrush === 'eraser' ? '#EFE8DC' : '#FAF6EE',
                borderColor: activeBrush === 'eraser' ? '#8C7A6B' : 'var(--color-border)',
                borderWidth: activeBrush === 'eraser' ? '2px' : '1px',
                color: 'var(--color-ink)',
              }}
            >
              <Eraser className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isId ? 'Hapus Topping' : 'Clear Slice'}</span>
            </button>
          </div>

          <button
            type="button"
            data-testid="martabak-serve-btn"
            onClick={handleServe}
            className="touch-tier-3 mt-1 w-full px-4 py-3 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E9B85B]"
            style={{
              fontFamily: 'var(--font-display)',
              backgroundColor: feedback === 'success' ? '#6B9080' : '#D97757',
              color: '#FFFDF8',
            }}
          >
            {feedback === 'success' ? (
              <Check className="w-5 h-5" aria-hidden="true" />
            ) : (
              <UtensilsCrossed className="w-5 h-5" aria-hidden="true" />
            )}
            <span>{isId ? 'Sajikan Martabak!' : 'Serve Martabak!'}</span>
          </button>
        </div>
      </div>

      {/* Gentle Feedback Banner */}
      <div className="min-h-[28px] text-center" aria-live="polite">
        {feedback === 'nudge' && (
          <p
            data-testid="martabak-feedback"
            className="text-sm font-semibold px-4 py-1 rounded-full inline-block"
            style={{ backgroundColor: '#FDF3D7', color: '#7A5610' }}
          >
            {isId
              ? 'Coba periksa lagi jumlah potongan dan pecahan toppingnya ya!'
              : 'Let’s double-check the slices and fraction toppings together!'}
          </p>
        )}
        {feedback === 'success' && (
          <p
            data-testid="martabak-feedback"
            className="text-sm font-semibold px-4 py-1 rounded-full inline-block"
            style={{ backgroundColor: '#E4F0EA', color: '#355A4A' }}
          >
            {isId
              ? 'Hebat! Pesanan martabak pecahanmu pas sekali!'
              : 'Wonderful! Your fraction martabak matches the order!'}
          </p>
        )}
      </div>
    </div>
  );
}
