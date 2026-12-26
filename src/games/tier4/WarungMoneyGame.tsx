import { useCallback, useEffect, useRef, useState, type JSX } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, RotateCcw } from 'lucide-react';
import { NusantaraArt } from '../../components/illustrations/NusantaraArt';
import { audioManager } from '../../audio/audioManager';
import type { MiniGameProps } from '../../components/GameShell';
import type { VocabItem } from '../../data/vocabulary';

interface WarungMoneyPayload {
  mode: 'pay' | 'change';
  items: { food: VocabItem; qty: number }[];
  totalPrice: number;
  paidAmount: number;
  expectedAmount: number;
  denominations: number[];
}

function formatRupiah(amount: number): string {
  const formatted = Math.abs(Math.round(amount))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${amount < 0 ? '-' : ''}Rp${formatted}`;
}

function getDenomStyle(denom: number): {
  bg: string;
  border: string;
  ink: string;
  isCoin: boolean;
} {
  switch (denom) {
    case 500:
      return { bg: '#FBECC8', border: '#D9A74A', ink: '#5E4212', isCoin: true };
    case 1000:
      return { bg: '#E8F0E5', border: '#6B9080', ink: '#2F463B', isCoin: false };
    case 2000:
      return { bg: '#EFEBE4', border: '#9C8F7E', ink: '#3F372E', isCoin: false };
    case 5000:
      return { bg: '#F8E3CE', border: '#D97757', ink: '#6B3420', isCoin: false };
    case 10000:
      return { bg: '#ECE4F2', border: '#9478AB', ink: '#453157', isCoin: false };
    default:
      return { bg: '#FFF9ED', border: '#C9B18F', ink: '#2F2A26', isCoin: false };
  }
}

export function WarungMoneyGame({
  level,
  language,
  onComplete,
}: MiniGameProps): JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const payload = level.payload as unknown as WarungMoneyPayload;
  const { mode, items, totalPrice, paidAmount, expectedAmount, denominations } = payload;
  const isId = language === 'id';

  const [placedBills, setPlacedBills] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<'idle' | 'under' | 'over' | 'done'>('idle');
  const [nudged, setNudged] = useState(false);
  const [completed, setCompleted] = useState(false);

  const completedRef = useRef(false);
  const timersRef = useRef<Set<number>>(new Set());
  const languageRef = useRef(language);
  languageRef.current = language;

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

  // Reset strictly on level.id (never on language switch)
  useEffect(() => {
    clearAllTimers();
    setPlacedBills([]);
    setFeedback('idle');
    setNudged(false);
    setCompleted(false);
    completedRef.current = false;
  }, [level.id, clearAllTimers]);

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  const currentTotal = placedBills.reduce((sum, val) => sum + val, 0);

  const handleAddDenom = (denom: number) => {
    if (completedRef.current) return;
    audioManager.unlock();
    audioManager.playSfx('tap');
    setPlacedBills((prev) => [...prev, denom]);
    setFeedback('idle');
  };

  const handleRemoveBill = (index: number) => {
    if (completedRef.current) return;
    audioManager.unlock();
    audioManager.playSfx('tap');
    setPlacedBills((prev) => prev.filter((_, i) => i !== index));
    setFeedback('idle');
  };

  const handleClearTray = () => {
    if (completedRef.current || placedBills.length === 0) return;
    audioManager.unlock();
    audioManager.playSfx('tap');
    setPlacedBills([]);
    setFeedback('idle');
  };

  const handleConfirm = () => {
    if (completedRef.current) return;
    audioManager.unlock();

    if (currentTotal === expectedAmount) {
      completedRef.current = true;
      setCompleted(true);
      setFeedback('done');
      audioManager.playSfx('success');
      const activeLang = languageRef.current;
      void audioManager.speak({
        text:
          activeLang === 'id'
            ? `Pas sekali! ${formatRupiah(expectedAmount)}. Terima kasih sudah berbelanja di warung!`
            : `Exact match! ${formatRupiah(expectedAmount)}. Thank you for visiting the market!`,
        lang: activeLang,
      });
      onComplete();
      return;
    }

    audioManager.playSfx('gentle-nudge');
    setFeedback(currentTotal > expectedAmount ? 'over' : 'under');
    setNudged(true);
    scheduleTimer(() => {
      setNudged(false);
    }, 460);
  };

  const feedbackText =
    feedback === 'done'
      ? isId
        ? 'Pas sekali! Transaksi warung selesai dengan ramah.'
        : 'Exact match! Market counter complete.'
      : feedback === 'over'
        ? isId
          ? 'Uangnya kelebihan sedikit — ketuk uang di nampan untuk mengambilnya kembali.'
          : 'A little too much — tap a bill on the tray to remove it.'
        : feedback === 'under'
          ? isId
            ? 'Masih kurang sedikit — tambahkan koin atau uang kertas lagi.'
            : 'A little short — add a bit more Rupiah.'
          : mode === 'pay'
            ? isId
              ? 'Ketuk koin atau uang kertas untuk membayar pesanan.'
              : 'Tap coins or bills to pay for the order.'
            : isId
              ? 'Siapkan uang kembalian yang pas untuk pembeli.'
              : 'Count the exact change to return to the customer.';

  return (
    <div
      data-testid="warung-money-stage"
      data-mode={mode}
      className="w-full max-w-2xl mx-auto flex flex-col items-center gap-5 px-3 py-2"
    >
      {/* Nusantara Warung Counter & Order Slip */}
      <div
        className="w-full rounded-[28px] border-2 p-4 sm:p-5 space-y-4"
        style={{
          backgroundColor: 'var(--color-card)',
          borderColor: completed ? 'var(--color-success)' : 'var(--color-border)',
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        {/* Bamboo Awning Accent Header */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
          <span
            className="text-xs sm:text-sm font-extrabold uppercase tracking-wider px-3 py-1 rounded-full"
            style={{
              backgroundColor: mode === 'pay' ? '#FFF3DC' : '#EAF3F7',
              color: mode === 'pay' ? '#9C522E' : '#3E6B80',
            }}
          >
            {mode === 'pay'
              ? isId
                ? 'Bayar Pesanan'
                : 'Pay for Order'
              : isId
                ? 'Hitung Kembalian'
                : 'Give Change'}
          </span>
          <span
            className="text-xs sm:text-sm font-bold"
            style={{ color: 'var(--color-ink-soft)' }}
          >
            {isId ? 'Nota Warung' : 'Order Slip'}
          </span>
        </div>

        {/* Ordered Snacks */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {items.map(({ food, qty }) => {
            const unitPrice = food.priceRupiah ?? 2000;
            const lineTotal = unitPrice * qty;
            return (
              <div
                key={food.id}
                className="flex items-center gap-3 rounded-2xl p-3 border"
                style={{
                  backgroundColor: 'var(--color-bg)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div className="shrink-0 w-14 h-14 rounded-xl flex items-center justify-center bg-[#FFFDF8] border" style={{ borderColor: 'var(--color-border)' }}>
                  <NusantaraArt artKey={food.artKey} className="w-12 h-12" />
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className="text-sm sm:text-base font-bold truncate"
                    style={{ fontFamily: 'var(--font-display)', color: 'var(--color-ink)' }}
                  >
                    {food.label[language]}
                  </p>
                  <p className="text-xs font-semibold" style={{ color: 'var(--color-ink-soft)' }}>
                    {qty > 1
                      ? `${qty} × ${formatRupiah(unitPrice)} = ${formatRupiah(lineTotal)}`
                      : formatRupiah(unitPrice)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Totals Summary */}
        <div
          className="rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 border"
          style={{
            backgroundColor: '#FFF9ED',
            borderColor: '#E9D6B0',
          }}
        >
          <div className="flex flex-col">
            <span className="text-xs font-bold" style={{ color: 'var(--color-ink-soft)' }}>
              {isId ? 'Total Harga' : 'Total Price'}
            </span>
            <span
              className="text-lg sm:text-xl font-extrabold"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--color-ink)' }}
            >
              {formatRupiah(totalPrice)}
            </span>
          </div>

          {mode === 'change' && (
            <>
              <div className="flex flex-col">
                <span className="text-xs font-bold" style={{ color: 'var(--color-ink-soft)' }}>
                  {isId ? 'Uang Pembeli' : 'Customer Paid'}
                </span>
                <span
                  className="text-lg sm:text-xl font-extrabold"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--color-sea)' }}
                >
                  {formatRupiah(paidAmount)}
                </span>
              </div>

              <div className="flex flex-col">
                <span className="text-xs font-bold" style={{ color: 'var(--color-ink-soft)' }}>
                  {isId ? 'Kembalian' : 'Change Due'}
                </span>
                <span
                  className="text-lg sm:text-xl font-extrabold"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--color-accent)' }}
                >
                  {completed ? formatRupiah(expectedAmount) : '?'}
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Payment / Change Tray */}
      <motion.div
        data-testid="warung-tray"
        data-current-total={String(currentTotal)}
        animate={nudged && !prefersReducedMotion ? { x: [0, -8, 8, -4, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
        className="w-full rounded-[28px] border-2 p-4 space-y-3"
        style={{
          backgroundColor: completed ? '#E8F3EE' : 'var(--color-card)',
          borderColor: completed
            ? 'var(--color-success)'
            : nudged
              ? 'var(--color-accent)'
              : 'var(--color-border)',
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-bold" style={{ color: 'var(--color-ink-soft)' }}>
            {mode === 'pay'
              ? isId
                ? 'Nampan Bayar'
                : 'Payment Tray'
              : isId
                ? 'Nampan Kembalian'
                : 'Change Tray'}
          </span>
          <span
            className="text-lg font-extrabold"
            style={{
              fontFamily: 'var(--font-display)',
              color: completed ? 'var(--color-success)' : 'var(--color-ink)',
            }}
          >
            {formatRupiah(currentTotal)}
          </span>
        </div>

        {/* Placed Bills/Coins */}
        <div
          className="min-h-[68px] rounded-2xl border-2 border-dashed p-3 flex flex-wrap items-center justify-center gap-2"
          style={{
            backgroundColor: 'var(--color-bg)',
            borderColor: 'var(--color-border)',
          }}
        >
          {placedBills.length === 0 ? (
            <span className="text-sm font-medium" style={{ color: 'var(--color-ink-soft)' }}>
              {isId ? 'Nampan masih kosong' : 'Tray is empty'}
            </span>
          ) : (
            placedBills.map((denom, idx) => {
              const style = getDenomStyle(denom);
              return (
                <button
                  key={`${denom}-${idx}`}
                  type="button"
                  data-testid={`warung-placed-${idx}`}
                  disabled={completed}
                  onClick={() => handleRemoveBill(idx)}
                  aria-label={
                    isId
                      ? `Ambil kembali ${formatRupiah(denom)}`
                      : `Remove ${formatRupiah(denom)}`
                  }
                  className={`touch-tier-3 inline-flex items-center justify-center px-3.5 py-2 border-2 text-sm font-extrabold cursor-pointer transition-transform active:scale-95 disabled:opacity-75 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60 ${
                    style.isCoin ? 'rounded-full' : 'rounded-xl'
                  }`}
                  style={{
                    backgroundColor: style.bg,
                    borderColor: style.border,
                    color: style.ink,
                    fontFamily: 'var(--font-display)',
                  }}
                >
                  {formatRupiah(denom)}
                </button>
              );
            })
          )}
        </div>

        <p
          className="text-sm font-semibold text-center"
          style={{
            color:
              feedback === 'done'
                ? 'var(--color-success)'
                : feedback === 'over' || feedback === 'under'
                  ? 'var(--color-accent)'
                  : 'var(--color-ink-soft)',
          }}
        >
          {feedbackText}
        </p>
      </motion.div>

      {/* Tactile Pastel Rupiah Wallet */}
      <div className="w-full flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        {denominations.map((denom) => {
          const style = getDenomStyle(denom);
          return (
            <motion.button
              key={denom}
              type="button"
              data-testid={`warung-denom-${denom}`}
              disabled={completed}
              onClick={() => handleAddDenom(denom)}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              className={`touch-tier-3 inline-flex items-center justify-center px-4 py-3 border-2 text-sm sm:text-base font-extrabold cursor-pointer disabled:opacity-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60 ${
                style.isCoin ? 'rounded-full min-w-[68px]' : 'rounded-2xl min-w-[96px]'
              }`}
              style={{
                backgroundColor: style.bg,
                borderColor: style.border,
                color: style.ink,
                fontFamily: 'var(--font-display)',
                boxShadow: 'var(--shadow-soft)',
              }}
            >
              +{formatRupiah(denom)}
            </motion.button>
          );
        })}
      </div>

      {/* Action Buttons: Clear & Confirm */}
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          data-testid="warung-clear-btn"
          disabled={completed || placedBills.length === 0}
          onClick={handleClearTray}
          className="touch-tier-3 inline-flex items-center gap-2 px-4 py-2.5 rounded-full border-2 text-sm font-bold cursor-pointer disabled:opacity-45 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-ink)',
          }}
        >
          <RotateCcw className="w-4 h-4" />
          <span>{isId ? 'Kosongkan' : 'Clear'}</span>
        </button>

        <button
          type="button"
          data-testid="warung-confirm-btn"
          disabled={completed}
          onClick={handleConfirm}
          className="touch-tier-3 inline-flex items-center gap-2 px-6 py-3 rounded-full border-2 text-base font-bold cursor-pointer disabled:opacity-55 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
          style={{
            backgroundColor: 'var(--color-accent)',
            borderColor: 'var(--color-accent)',
            color: '#FFFDF8',
          }}
        >
          <Check className="w-5 h-5" />
          <span>
            {mode === 'pay'
              ? isId
                ? 'Bayar'
                : 'Pay'
              : isId
                ? 'Beri Kembalian'
                : 'Give Change'}
          </span>
        </button>
      </div>
    </div>
  );
}
