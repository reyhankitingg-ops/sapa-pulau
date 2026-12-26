import { useCallback, useEffect, useRef, useState, type JSX, type PointerEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';
import { audioManager } from '../../audio/audioManager';
import type { MiniGameProps } from '../../components/GameShell';
import type { BilingualText } from '../../types/game';

export type SkyPhase = 'dawn' | 'morning' | 'noon' | 'sunset' | 'night';

interface ClockSkyPayload {
  targetHour: number;
  targetMinute: 0 | 15 | 30 | 45;
  routine: BilingualText;
}

export function getSkyPhase(hour: number): SkyPhase {
  const normalized = ((Math.floor(hour) % 24) + 24) % 24;
  if (normalized >= 5 && normalized <= 6) return 'dawn';
  if (normalized >= 7 && normalized <= 10) return 'morning';
  if (normalized >= 11 && normalized <= 15) return 'noon';
  if (normalized >= 16 && normalized <= 18) return 'sunset';
  return 'night';
}

export function isClockMatch(
  currentHour: number,
  currentMin: number,
  targetHour: number,
  targetMin: number,
): boolean {
  const ch = ((Math.floor(currentHour) % 24) + 24) % 24;
  const th = ((Math.floor(targetHour) % 24) + 24) % 24;
  const cm = ((Math.floor(currentMin) % 60) + 60) % 60;
  const tm = ((Math.floor(targetMin) % 60) + 60) % 60;
  return ch === th && cm === tm;
}

function formatClockTime(hour: number, minute: number): string {
  const hh = String(((hour % 24) + 24) % 24).padStart(2, '0');
  const mm = String(((minute % 60) + 60) % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

function getInitialClockTime(targetHour: number, targetMinute: number): {
  hour: number;
  minute: number;
} {
  if (isClockMatch(12, 0, targetHour, targetMinute)) {
    return { hour: 9, minute: 0 };
  }
  return { hour: 12, minute: 0 };
}

const SKY_VISUALS: Record<
  SkyPhase,
  {
    gradient: string;
    label: BilingualText;
    textColor: string;
    isNight: boolean;
  }
> = {
  dawn: {
    gradient: 'linear-gradient(180deg, #7D8EB5 0%, #DF9B8C 52%, #F6D29E 100%)',
    label: { id: 'Fajar', en: 'Dawn' },
    textColor: '#2F2A26',
    isNight: false,
  },
  morning: {
    gradient: 'linear-gradient(180deg, #88BBD6 0%, #CBE5EE 60%, #FAF1D6 100%)',
    label: { id: 'Pagi', en: 'Morning' },
    textColor: '#2F2A26',
    isNight: false,
  },
  noon: {
    gradient: 'linear-gradient(180deg, #6EA7C8 0%, #B4D9EB 65%, #EAF4F7 100%)',
    label: { id: 'Siang', en: 'Noon' },
    textColor: '#2F2A26',
    isNight: false,
  },
  sunset: {
    gradient: 'linear-gradient(180deg, #6E6A96 0%, #D9856A 55%, #F2C47E 100%)',
    label: { id: 'Senja', en: 'Sunset' },
    textColor: '#FFFDF8',
    isNight: false,
  },
  night: {
    gradient: 'linear-gradient(180deg, #25324C 0%, #394A6B 65%, #51617D 100%)',
    label: { id: 'Malam', en: 'Night' },
    textColor: '#FFFDF8',
    isNight: true,
  },
};

export function ClockSkyGame({
  level,
  language,
  onComplete,
}: MiniGameProps): JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const payload = level.payload as unknown as ClockSkyPayload;
  const { targetHour, targetMinute, routine } = payload;
  const isId = language === 'id';

  const initial = getInitialClockTime(targetHour, targetMinute);
  const [hour, setHour] = useState(initial.hour);
  const [minute, setMinute] = useState(initial.minute);
  const [completed, setCompleted] = useState(false);

  const completedRef = useRef(false);
  const draggingRef = useRef(false);
  const languageRef = useRef(language);
  languageRef.current = language;

  // Reset strictly on level.id (never on language switch)
  useEffect(() => {
    const start = getInitialClockTime(targetHour, targetMinute);
    setHour(start.hour);
    setMinute(start.minute);
    setCompleted(false);
    completedRef.current = false;
    draggingRef.current = false;
  }, [level.id, targetHour, targetMinute]);

  const applyTime = useCallback(
    (nextHourRaw: number, nextMinuteRaw: number) => {
      if (completedRef.current) return;
      audioManager.unlock();

      let h = nextHourRaw;
      let m = nextMinuteRaw;
      while (m >= 60) {
        m -= 60;
        h += 1;
      }
      while (m < 0) {
        m += 60;
        h -= 1;
      }
      h = ((h % 24) + 24) % 24;

      setHour(h);
      setMinute(m);

      if (isClockMatch(h, m, targetHour, targetMinute)) {
        completedRef.current = true;
        setCompleted(true);
        audioManager.playSfx('success');
        const activeLang = languageRef.current;
        void audioManager.speak({
          text:
            activeLang === 'id'
              ? `Tepat pukul ${formatClockTime(targetHour, targetMinute)}! ${routine.id}`
              : `Exactly ${formatClockTime(targetHour, targetMinute)}! ${routine.en}`,
          lang: activeLang,
        });
        onComplete();
      } else {
        audioManager.playSfx('tap');
      }
    },
    [targetHour, targetMinute, routine.id, routine.en, onComplete],
  );

  const handleClockPointer = useCallback(
    (e: PointerEvent<SVGSVGElement>) => {
      if (completedRef.current) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      const radius = Math.min(rect.width, rect.height) / 2;

      const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      const deg = ((rawDeg % 360) + 360) % 360;

      if (dist < radius * 0.55) {
        // Inner ring adjusts the hour hand while keeping AM/PM half
        const h12 = Math.round(deg / 30) % 12;
        const isPm = hour >= 12;
        const nextHour = isPm ? (h12 === 0 ? 12 : h12 + 12) : h12;
        if (nextHour !== hour) {
          applyTime(nextHour, minute);
        }
      } else {
        // Outer ring snaps minute hand to 0, 15, 30, 45
        const snappedMin = ((Math.round(deg / 90) % 4) * 15) as 0 | 15 | 30 | 45;
        if (snappedMin !== minute) {
          applyTime(hour, snappedMin);
        }
      }
    },
    [hour, minute, applyTime],
  );

  const skyPhase = getSkyPhase(hour);
  const skyVisual = SKY_VISUALS[skyPhase];

  // Hand angles (degrees clockwise from 12 o'clock)
  const minuteAngle = minute * 6;
  const hourAngle = ((hour % 12) + minute / 60) * 30;

  // Celestial arc position in the window (sun during 5..18, moon during night)
  const celestialProgress = skyVisual.isNight
    ? ((hour >= 19 ? hour - 19 : hour + 5) / 10)
    : Math.max(0, Math.min(1, (hour - 5) / 13));
  const celestialX = 28 + celestialProgress * 164;
  const celestialY = 92 - Math.sin(celestialProgress * Math.PI) * 58;

  return (
    <div
      data-testid="clock-sky-stage"
      className="w-full max-w-3xl mx-auto flex flex-col items-center gap-5 px-3 py-2"
    >
      {/* Target Routine Card */}
      <div
        className="w-full rounded-[26px] border-2 px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3"
        style={{
          backgroundColor: 'var(--color-card)',
          borderColor: completed ? 'var(--color-success)' : 'var(--color-border)',
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        <div className="text-center sm:text-left">
          <span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--color-ink-soft)' }}>
            {isId ? 'Kegiatan Hari Ini' : "Today's Routine"}
          </span>
          <p
            className="text-base sm:text-lg font-bold"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--color-ink)' }}
          >
            {routine[language]}
          </p>
        </div>
        <div
          className="shrink-0 px-4 py-2 rounded-2xl border-2 text-xl sm:text-2xl font-extrabold"
          style={{
            backgroundColor: completed ? '#E8F3EE' : '#FFF9ED',
            borderColor: completed ? 'var(--color-success)' : 'var(--color-sun)',
            color: completed ? 'var(--color-success)' : 'var(--color-accent)',
            fontFamily: 'var(--font-display)',
          }}
        >
          {formatClockTime(targetHour, targetMinute)}
        </div>
      </div>

      {/* Main Split: Analog Clock + Living Sky Window */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        {/* Interactive SVG Analog Clock */}
        <div
          className="rounded-[32px] border-2 p-5 flex flex-col items-center justify-center gap-3"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: completed ? 'var(--color-success)' : 'var(--color-border)',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          <svg
            data-testid="clock-face"
            viewBox="0 0 240 240"
            className="w-56 h-56 sm:w-60 sm:h-60 touch-none select-none cursor-pointer"
            role="img"
            aria-label={
              isId
                ? `Jam analog menunjukkan pukul ${formatClockTime(hour, minute)}`
                : `Analog clock showing ${formatClockTime(hour, minute)}`
            }
            onPointerDown={(e) => {
              draggingRef.current = true;
              handleClockPointer(e);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current) {
                handleClockPointer(e);
              }
            }}
            onPointerUp={() => {
              draggingRef.current = false;
            }}
            onPointerCancel={() => {
              draggingRef.current = false;
            }}
          >
            {/* Wooden Rim */}
            <circle cx="120" cy="120" r="112" fill="#B5835A" />
            <circle cx="120" cy="120" r="102" fill="#FFFDF8" stroke="#E6DDD0" strokeWidth="2" />

            {/* 12 Hour Markers & Numbers */}
            {Array.from({ length: 12 }, (_, idx) => {
              const num = idx === 0 ? 12 : idx;
              const angleRad = ((idx * 30 - 90) * Math.PI) / 180;
              const x1 = 120 + Math.cos(angleRad) * 90;
              const y1 = 120 + Math.sin(angleRad) * 90;
              const x2 = 120 + Math.cos(angleRad) * 97;
              const y2 = 120 + Math.sin(angleRad) * 97;
              const tx = 120 + Math.cos(angleRad) * 76;
              const ty = 120 + Math.sin(angleRad) * 76;
              return (
                <g key={num}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={num % 3 === 0 ? '#D97757' : '#8C7A68'}
                    strokeWidth={num % 3 === 0 ? 3.5 : 2}
                    strokeLinecap="round"
                  />
                  <text
                    x={tx}
                    y={ty + 5}
                    textAnchor="middle"
                    fill="#2F2A26"
                    fontSize="14"
                    fontWeight="700"
                  >
                    {num}
                  </text>
                </g>
              );
            })}

            {/* Hour Hand */}
            <g transform={`rotate(${hourAngle} 120 120)`}>
              <line
                x1="120"
                y1="120"
                x2="120"
                y2="68"
                stroke="#2F2A26"
                strokeWidth="7"
                strokeLinecap="round"
              />
            </g>

            {/* Minute Hand */}
            <g transform={`rotate(${minuteAngle} 120 120)`}>
              <line
                x1="120"
                y1="120"
                x2="120"
                y2="46"
                stroke="#D97757"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </g>

            {/* Center Cap */}
            <circle cx="120" cy="120" r="8" fill="#E9B85B" stroke="#2F2A26" strokeWidth="2.5" />
          </svg>

          {/* Current Digital Time Readout */}
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-base font-extrabold"
            style={{
              backgroundColor: 'var(--color-bg)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-ink)',
              fontFamily: 'var(--font-display)',
            }}
          >
            <span>{formatClockTime(hour, minute)}</span>
            <span className="text-xs font-bold" style={{ color: 'var(--color-ink-soft)' }}>
              • {skyVisual.label[language]}
            </span>
          </div>
        </div>

        {/* Living Sky Window */}
        <div
          data-testid="clock-sky-window"
          data-sky-phase={skyPhase}
          data-hour={String(hour)}
          data-minute={String(minute)}
          className="rounded-[32px] border-4 p-4 flex flex-col justify-between overflow-hidden relative min-h-[240px]"
          style={{
            background: skyVisual.gradient,
            borderColor: '#8C6239',
            boxShadow: 'var(--shadow-soft)',
            transition: prefersReducedMotion ? undefined : 'background 0.5s ease',
          }}
        >
          {/* Sky Phase Badge */}
          <div className="relative z-10 flex items-center justify-between">
            <span
              className="px-3 py-1 rounded-full text-xs font-extrabold backdrop-blur-sm"
              style={{
                backgroundColor: skyVisual.isNight
                  ? 'rgba(255, 253, 248, 0.16)'
                  : 'rgba(255, 253, 248, 0.72)',
                color: skyVisual.textColor,
              }}
            >
              {skyVisual.label[language]}
            </span>
            <span
              className="px-3 py-1 rounded-full text-xs font-bold"
              style={{
                backgroundColor: skyVisual.isNight
                  ? 'rgba(255, 253, 248, 0.16)'
                  : 'rgba(255, 253, 248, 0.72)',
                color: skyVisual.textColor,
              }}
            >
              {formatClockTime(hour, minute)}
            </span>
          </div>

          {/* Celestial Scene SVG */}
          <svg
            viewBox="0 0 220 150"
            className="w-full h-40 overflow-visible"
            aria-hidden="true"
          >
            {/* Stars at Night */}
            {skyVisual.isNight && (
              <g fill="#FFF9DC" opacity="0.9">
                <circle cx="32" cy="28" r="2" />
                <circle cx="72" cy="18" r="1.5" />
                <circle cx="118" cy="30" r="2.2" />
                <circle cx="164" cy="22" r="1.6" />
                <circle cx="192" cy="40" r="2" />
                <circle cx="52" cy="52" r="1.4" />
              </g>
            )}

            {/* Sun or Crescent Moon */}
            <motion.g
              animate={{ x: celestialX, y: celestialY }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.05 }
                  : { type: 'spring', stiffness: 120, damping: 18 }
              }
            >
              {skyVisual.isNight ? (
                <g>
                  <circle cx="0" cy="0" r="15" fill="#F9EBC7" />
                  <circle cx="6" cy="-4" r="13" fill="#324362" />
                </g>
              ) : (
                <g>
                  <circle cx="0" cy="0" r="22" fill="#FFF3C4" opacity="0.35" />
                  <circle
                    cx="0"
                    cy="0"
                    r="15"
                    fill={skyPhase === 'sunset' || skyPhase === 'dawn' ? '#F4A261' : '#F4C95D'}
                  />
                </g>
              )}
            </motion.g>

            {/* Distant Nusantara Island Hills */}
            <path
              d="M -10 150 Q 45 98 110 124 Q 168 102 230 150 Z"
              fill={skyVisual.isNight ? '#273A3D' : '#6B9080'}
              opacity="0.88"
            />
            <path
              d="M -10 150 Q 75 118 155 134 Q 198 122 230 150 Z"
              fill={skyVisual.isNight ? '#1E2D31' : '#537868'}
            />
          </svg>

          {/* Wooden Window Mullion Bar */}
          <div
            aria-hidden="true"
            className="w-full h-2 rounded-full"
            style={{ backgroundColor: 'rgba(140, 98, 57, 0.55)' }}
          />
        </div>
      </div>

      {/* Crisp Hour & 15-Minute Adjustment Buttons */}
      <div className="w-full flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        <button
          type="button"
          data-testid="clock-hour-minus"
          disabled={completed}
          onClick={() => applyTime(hour - 1, minute)}
          className="touch-tier-3 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border-2 text-sm font-bold cursor-pointer disabled:opacity-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-ink)',
          }}
        >
          <Minus className="w-4 h-4" />
          <span>{isId ? '1 Jam' : '1 Hr'}</span>
        </button>

        <button
          type="button"
          data-testid="clock-hour-plus"
          disabled={completed}
          onClick={() => applyTime(hour + 1, minute)}
          className="touch-tier-3 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border-2 text-sm font-bold cursor-pointer disabled:opacity-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
          style={{
            backgroundColor: 'var(--color-accent)',
            borderColor: 'var(--color-accent)',
            color: '#FFFDF8',
          }}
        >
          <Plus className="w-4 h-4" />
          <span>{isId ? '1 Jam' : '1 Hr'}</span>
        </button>

        <button
          type="button"
          data-testid="clock-min-minus"
          disabled={completed}
          onClick={() => applyTime(hour, minute - 15)}
          className="touch-tier-3 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border-2 text-sm font-bold cursor-pointer disabled:opacity-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
          style={{
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-ink)',
          }}
        >
          <Minus className="w-4 h-4" />
          <span>{isId ? '15 Mnt' : '15 Min'}</span>
        </button>

        <button
          type="button"
          data-testid="clock-min-plus"
          disabled={completed}
          onClick={() => applyTime(hour, minute + 15)}
          className="touch-tier-3 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border-2 text-sm font-bold cursor-pointer disabled:opacity-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97757]/60"
          style={{
            backgroundColor: 'var(--color-sea)',
            borderColor: 'var(--color-sea)',
            color: '#FFFDF8',
          }}
        >
          <Plus className="w-4 h-4" />
          <span>{isId ? '15 Mnt' : '15 Min'}</span>
        </button>
      </div>
    </div>
  );
}
