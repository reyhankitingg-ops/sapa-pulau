import { useEffect, useMemo, useState, type JSX } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Lightbulb, RotateCcw, Sparkles, Star } from 'lucide-react';
import { audioManager } from '../../audio/audioManager';
import { NusantaraBackdrop } from '../../components/NusantaraBackdrop';
import type { Language } from '../../types/game';
import type { IqPuzzleSpec } from './iqPuzzleLevels';

// === 1. WAKE THE SUN (Ages 1-2) ===
function WakeSunPuzzle({
  isId,
  onWin,
}: {
  isId: boolean;
  onWin: () => void;
}): JSX.Element {
  const [clouds, setClouds] = useState([true, true, true]);
  const awake = clouds.every((c) => !c);

  const dismissCloud = (idx: number) => {
    audioManager.unlock();
    audioManager.playSfx('pop');
    setClouds((prev) => {
      const next = prev.map((c, i) => (i === idx ? false : c));
      if (next.every((c) => !c)) {
        audioManager.playSfx('celebrate');
        window.setTimeout(onWin, 1000);
      }
      return next;
    });
  };

  return (
    <div
      className="relative flex-1 w-full flex flex-col items-center justify-center transition-colors duration-700 overflow-hidden"
      style={{
        background: awake
          ? 'linear-gradient(180deg, #3DB8F5 0%, #9BE5FA 58%, #349C65 100%)'
          : 'linear-gradient(180deg, #3C566E 0%, #6D889E 58%, #356347 100%)',
      }}
    >
      {/* Nusantara Cultural Scenery lights up when the sun wakes! */}
      <div className={`absolute inset-0 transition-opacity duration-700 ${awake ? 'opacity-90' : 'opacity-25'}`}>
        <NusantaraBackdrop scene="borobudur-bromo" className="w-full h-full" />
      </div>

      {/* Sun + Tap-away Mega Mendung Clouds */}
      <div className="relative z-10 w-72 h-72 flex items-center justify-center">
        <motion.div
          animate={awake ? { scale: [1, 1.15, 1], rotate: [0, 8, -8, 0] } : { scale: 0.9 }}
          transition={{ duration: 1.8, repeat: Infinity }}
          className="w-36 h-36 rounded-full flex items-center justify-center text-6xl shadow-2xl border-4 border-white"
          style={{ background: 'radial-gradient(circle, #FFF59D 0%, #FFCA3A 100%)' }}
        >
          {awake ? '☀️' : '😴'}
        </motion.div>

        {clouds.map((visible, i) => {
          const offsets = [
            '-top-2 -left-4',
            'top-10 -right-6',
            'bottom-6 left-4',
          ];
          return (
            <AnimatePresence key={i}>
              {visible && (
                <motion.button
                  type="button"
                  initial={{ scale: 1, opacity: 1 }}
                  exit={{ x: i === 1 ? 220 : -220, opacity: 0, scale: 0.5 }}
                  whileTap={{ scale: 0.88 }}
                  onClick={() => dismissCloud(i)}
                  className={`absolute ${offsets[i]} px-7 py-5 rounded-full bg-[#DCE6EE] border-4 border-white shadow-xl text-5xl cursor-pointer touch-tier-1`}
                  aria-label={isId ? `Singkirkan awan ${i + 1}` : `Move cloud ${i + 1}`}
                >
                  ☁️
                </motion.button>
              )}
            </AnimatePresence>
          );
        })}
      </div>

      {/* Blooming garden below */}
      <div className="flex items-center gap-6 text-5xl mt-8">
        {['🌷', '🌻', '🌺', '🦋'].map((em, i) => (
          <motion.span
            key={i}
            animate={awake ? { y: [0, -14, 0], scale: [1, 1.2, 1] } : { scale: 0.7, opacity: 0.5 }}
            transition={{ duration: 1.4 + i * 0.2, repeat: Infinity }}
          >
            {em}
          </motion.span>
        ))}
      </div>
    </div>
  );
}

// === 2. HIDDEN CHICK BRAIN-OUT RIDDLE (Ages 3-4) ===
function HiddenChickPuzzle({
  isId,
  onWin,
}: {
  isId: boolean;
  onWin: () => void;
}): JSX.Element {
  const [openedBaskets, setOpenedBaskets] = useState<number[]>([]);
  const [hatLifted, setHatLifted] = useState(false);

  const tapBasket = (idx: number) => {
    audioManager.unlock();
    audioManager.playSfx('gentle-nudge');
    if (!openedBaskets.includes(idx)) setOpenedBaskets((p) => [...p, idx]);
  };

  const liftHat = () => {
    if (hatLifted) return;
    audioManager.unlock();
    audioManager.playSfx('celebrate');
    setHatLifted(true);
    void audioManager.speak({
      text: isId ? 'Ciap ciap! Ketemu di bawah topi petani!' : 'Cheep cheep! Found under the farmer hat!',
      lang: isId ? 'id' : 'en',
    });
    window.setTimeout(onWin, 950);
  };

  return (
    <div
      className="relative flex-1 w-full flex flex-col items-center justify-around py-8 px-4"
      style={{ background: 'linear-gradient(180deg, #88DCFF 0%, #D9F7BE 62%, #59C168 100%)' }}
    >
      {/* Sneaky wiggling farmer's hat on wooden fence! */}
      <div className="relative flex flex-col items-center">
        <AnimatePresence>
          {hatLifted && (
            <motion.div
              initial={{ scale: 0.2, y: 15 }}
              animate={{ scale: 1.3, y: -10 }}
              className="text-7xl mb-2"
            >
              🐥
            </motion.div>
          )}
        </AnimatePresence>
        <motion.button
          type="button"
          animate={hatLifted ? { y: -80, rotate: -25, opacity: 0.3 } : { rotate: [-4, 4, -4] }}
          transition={{ duration: 1.4, repeat: hatLifted ? 0 : Infinity }}
          onClick={liftHat}
          className="px-7 py-4 rounded-3xl bg-[#FFE066] border-4 border-white shadow-xl text-6xl cursor-pointer touch-tier-2"
          aria-label={isId ? 'Topi Petani' : 'Farmer Hat'}
        >
          👒
        </motion.button>
        <span className="mt-2 px-3 py-1 rounded-full bg-white/85 text-xs font-bold text-[#1F2E3D]">
          {hatLifted
            ? isId
              ? 'Ciap-ciap! Ketemu!'
              : 'Cheep-cheep! Found!'
            : isId
              ? 'Hmm, kok ada yang goyang-goyang?'
              : 'Hmm, something is wiggling!'}
        </span>
      </div>

      {/* 3 Decoy Baskets */}
      <div className="flex items-center justify-center gap-4 sm:gap-8">
        {[0, 1, 2].map((idx) => {
          const empty = openedBaskets.includes(idx);
          return (
            <motion.button
              key={idx}
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => tapBasket(idx)}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl border-4 border-white shadow-lg flex flex-col items-center justify-center cursor-pointer"
              style={{ backgroundColor: empty ? '#E5EEF4' : '#FFB87A' }}
            >
              <span className="text-4xl sm:text-5xl">{empty ? '💨' : '🧺'}</span>
              <span className="text-xs font-bold text-[#1F2E3D] mt-1">
                {empty ? (isId ? 'Kosong!' : 'Empty!') : `#${idx + 1}`}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

// === 3. KANCIL & CROCODILE BRIDGE (Smooth 2D Illustrated Swimming Crocs + Parabolic Hop-by-Hop Animation!) ===
function IllustratedCrocodile({
  aligned,
  dipped,
  stepNum,
  flip,
}: {
  aligned: boolean;
  dipped: boolean;
  stepNum: number;
  flip: boolean;
}): JSX.Element {
  return (
    <motion.div
      animate={{
        y: dipped ? 12 : [0, -3, 0],
        scaleY: dipped ? 0.88 : 1,
      }}
      transition={dipped ? { type: 'spring', stiffness: 320, damping: 14 } : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      className="relative w-44 h-16 sm:w-52 sm:h-18 flex items-center justify-center"
    >
      {/* Water splash ring when Kancil lands on this crocodile! */}
      <AnimatePresence>
        {dipped && (
          <motion.div
            initial={{ scale: 0.5, opacity: 0.9 }}
            animate={{ scale: 1.55, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="pointer-events-none absolute inset-x-4 bottom-0 h-8 rounded-full border-4 border-white/90"
          />
        )}
      </AnimatePresence>

      <svg
        viewBox="0 0 210 74"
        className="w-full h-full drop-shadow-[0_6px_8px_rgba(8,66,78,0.35)]"
        style={{ transform: flip ? 'scaleX(-1)' : undefined }}
      >
        {/* Shimmering turquoise water ripple under croc */}
        <ellipse cx="105" cy="58" rx="92" ry="12" fill="rgba(255,255,255,0.28)" />
        {/* Swishing scalloped tail */}
        <path
          d="M16 42 Q34 26 58 34 L58 54 Q30 56 12 46 Z"
          fill="#2A8C4F"
          stroke="#195E34"
          strokeWidth="3"
        />
        {/* Main ridged green crocodile body */}
        <path
          d="M46 34 Q95 16 146 30 Q176 30 196 40 Q202 48 188 54 L50 54 Q38 48 46 34 Z"
          fill={aligned ? '#38B868' : '#2C9956'}
          stroke="#195E34"
          strokeWidth="3"
        />
        {/* Lighter cream-yellow belly */}
        <path d="M58 50 Q120 56 184 50 L180 55 Q120 60 58 54 Z" fill="#E8F5B2" />
        {/* Cute bumpy dorsal scales along back */}
        <path
          d="M58 29 Q66 20 74 27 Q84 18 94 25 Q106 16 116 24 Q128 18 138 26"
          fill="none"
          stroke="#1B6638"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        {/* Playful cartoon teeth */}
        <path d="M154 48 L158 54 L162 48 L167 54 L172 48 L178 53 L183 48" fill="#FFFFFF" stroke="#195E34" strokeWidth="1.5" />
        {/* Protruding friendly crocodile eyes */}
        <circle cx="146" cy="24" r="9" fill="#38B868" stroke="#195E34" strokeWidth="2.5" />
        <circle cx="148" cy="24" r="5.5" fill="#FFFFFF" />
        <circle cx="150" cy="24" r="2.8" fill="#1F2E3D" />
        {/* Nostril bump at snout tip */}
        <circle cx="187" cy="39" r="3" fill="#195E34" />
      </svg>

      {/* Glowing stepping stone badge on the crocodile's back! */}
      <span
        className={`absolute top-1.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-xs font-extrabold border-2 border-white shadow ${
          aligned ? 'bg-[#FFE066] text-[#2B2108]' : 'bg-white/90 text-[#198457]'
        }`}
      >
        {aligned ? `${stepNum} ✓` : '👆'}
      </span>
    </motion.div>
  );
}

function IllustratedKancil({
  hopping,
  happy,
}: {
  hopping: boolean;
  happy: boolean;
}): JSX.Element {
  return (
    <motion.div
      animate={
        happy
          ? { y: [0, -10, 0], rotate: [-4, 4, -4] }
          : hopping
            ? { scaleY: [1, 1.15, 0.9, 1] }
            : { y: [0, -3, 0] }
      }
      transition={{ duration: happy ? 0.65 : 1.4, repeat: Infinity }}
      className="w-16 h-16 sm:w-18 sm:h-18 drop-shadow-[0_6px_8px_rgba(31,46,61,0.3)]"
    >
      <svg viewBox="0 0 90 90" className="w-full h-full">
        {/* Cute brown deer body & white fawn spots */}
        <ellipse cx="44" cy="60" rx="22" ry="15" fill="#C97B3A" stroke="#7A4217" strokeWidth="3" />
        <circle cx="34" cy="56" r="3.5" fill="#FFF3D6" />
        <circle cx="44" cy="54" r="3" fill="#FFF3D6" />
        <circle cx="52" cy="59" r="3.2" fill="#FFF3D6" />
        {/* Nimble legs */}
        <line x1="32" y1="70" x2="30" y2="84" stroke="#7A4217" strokeWidth="5" strokeLinecap="round" />
        <line x1="54" y1="70" x2="58" y2="84" stroke="#7A4217" strokeWidth="5" strokeLinecap="round" />
        {/* Fluffy white tail */}
        <ellipse cx="21" cy="54" rx="6" ry="4" fill="#FFFDF5" />
        {/* Head & big alert mouse-deer ears */}
        <ellipse cx="52" cy="18" rx="6" ry="13" transform="rotate(-18 52 18)" fill="#C97B3A" stroke="#7A4217" strokeWidth="2.5" />
        <ellipse cx="66" cy="19" rx="6" ry="13" transform="rotate(16 66 19)" fill="#C97B3A" stroke="#7A4217" strokeWidth="2.5" />
        <ellipse cx="59" cy="36" rx="17" ry="15" fill="#D98C47" stroke="#7A4217" strokeWidth="3" />
        {/* Cream muzzle + dark nose */}
        <ellipse cx="67" cy="41" rx="9" ry="7" fill="#FFF0D4" />
        <ellipse cx="73" cy="39" rx="3.2" ry="2.2" fill="#3B2110" />
        {/* Big bright eye */}
        <circle cx="58" cy="33" r="5" fill="#FFFFFF" />
        <circle cx="60" cy="33" r="3" fill="#1F2E3D" />
        <circle cx="61" cy="31.5" r="1.2" fill="#FFFFFF" />
        {/* Cheerful smile */}
        <path d="M64 43 Q68 47 72 43" fill="none" stroke="#5E3012" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </motion.div>
  );
}

function KancilCrocsPuzzle({
  isId,
  onWin,
}: {
  isId: boolean;
  onWin: () => void;
}): JSX.Element {
  const [linedUp, setLinedUp] = useState([false, false, false]);
  // hopStep: 0 = bottom bank, 1 = on croc 3 (bottom), 2 = on croc 2 (mid), 3 = on croc 1 (top), 4 = cucumber garden!
  const [hopStep, setHopStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [dippedCroc, setDippedCroc] = useState<number | null>(null);
  const allReady = linedUp.every(Boolean);
  const crossing = hopStep > 0;

  const alignCroc = (idx: number) => {
    if (linedUp[idx] || crossing) return;
    audioManager.unlock();
    audioManager.playSfx('pop');
    setLinedUp((prev) => prev.map((v, i) => (i === idx ? true : v)));
  };

  const hopAcross = () => {
    if (crossing) return;
    audioManager.unlock();
    if (!allReady) {
      audioManager.playSfx('gentle-nudge');
      return;
    }

    const counts = isId ? ['Satu!', 'Dua!', 'Tiga!', 'Hore!'] : ['One!', 'Two!', 'Three!', 'Yay!'];
    // Smooth 4-arc hop sequence across Croc 3 -> Croc 2 -> Croc 1 -> Far Bank!
    const steps: { delay: number; step: 1 | 2 | 3 | 4; crocIdx: number | null; text: string }[] = [
      { delay: 80, step: 1, crocIdx: 2, text: counts[0] },
      { delay: 560, step: 2, crocIdx: 1, text: counts[1] },
      { delay: 1040, step: 3, crocIdx: 0, text: counts[2] },
      { delay: 1520, step: 4, crocIdx: null, text: counts[3] },
    ];

    for (const s of steps) {
      window.setTimeout(() => {
        setHopStep(s.step);
        setDippedCroc(s.crocIdx);
        audioManager.playSfx(s.step === 4 ? 'celebrate' : 'pop');
        void audioManager.speak({ text: s.text, lang: isId ? 'id' : 'en' });
        if (s.crocIdx !== null) {
          window.setTimeout(() => setDippedCroc((cur) => (cur === s.crocIdx ? null : cur)), 320);
        }
        if (s.step === 4) {
          window.setTimeout(onWin, 850);
        }
      }, s.delay);
    }
  };

  // Vertical target positions (percentage from top of river stage) for Kancil's parabolic hops!
  const kancilTopPct =
    hopStep === 0 ? 84 : hopStep === 1 ? 66 : hopStep === 2 ? 46 : hopStep === 3 ? 26 : 5;

  return (
    <div
      className="relative flex-1 w-full flex flex-col justify-between overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #4CC4F0 0%, #1CA9C9 35%, #1180A1 100%)' }}
    >
      {/* Animated flowing river currents & floating lotus lily pads */}
      <svg
        viewBox="0 0 400 500"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-40"
        aria-hidden="true"
      >
        <g stroke="#B8F5FF" strokeWidth="3.5" strokeLinecap="round" fill="none">
          <path d="M20 140 Q70 130 120 140 T220 140">
            <animateTransform attributeName="transform" type="translate" values="-30 0; 60 0; -30 0" dur="5.5s" repeatCount="indefinite" />
          </path>
          <path d="M160 250 Q210 240 260 250 T360 250">
            <animateTransform attributeName="transform" type="translate" values="30 0; -60 0; 30 0" dur="6.5s" repeatCount="indefinite" />
          </path>
          <path d="M40 355 Q95 345 150 355 T260 355">
            <animateTransform attributeName="transform" type="translate" values="-20 0; 50 0; -20 0" dur="5s" repeatCount="indefinite" />
          </path>
        </g>
        {/* Floating green lily pads */}
        <circle cx="48" cy="195" r="14" fill="#38C97E" opacity="0.65" />
        <circle cx="352" cy="305" r="16" fill="#38C97E" opacity="0.65" />
      </svg>

      {/* Far Bank: Lush Cucumber Garden */}
      <div className="relative z-10 mx-3 mt-2 px-5 py-3 rounded-3xl bg-gradient-to-b from-[#5CD469] to-[#3AA84D] border-4 border-white shadow-lg flex items-center justify-between">
        <span className="text-2xl sm:text-3xl">🥒🌿🥒</span>
        <span
          className="text-sm sm:text-base font-bold text-white drop-shadow"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {isId ? 'Kebun Mentimun!' : 'Cucumber Garden!'}
        </span>
        <span className="text-2xl">{hopStep === 4 ? '🎉✨' : '🌻'}</span>
      </div>

      {/* Center River Arena: 3 Swimming Illustrated Crocodiles */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-evenly py-2">
        {[0, 1, 2].map((idx) => {
          const ready = linedUp[idx];
          const swimX = idx === 0 ? [-85, -35, -85] : idx === 1 ? [85, 35, 85] : [-78, -28, -78];
          return (
            <motion.button
              key={idx}
              type="button"
              animate={ready ? { x: 0 } : { x: swimX }}
              transition={
                ready
                  ? { type: 'spring', stiffness: 190, damping: 16 }
                  : { duration: 3.4 + idx * 0.45, repeat: Infinity, ease: 'easeInOut' }
              }
              onClick={() => alignCroc(idx)}
              className="cursor-pointer focus:outline-none"
              aria-label={isId ? `Buaya ${idx + 1}` : `Crocodile ${idx + 1}`}
            >
              <IllustratedCrocodile
                aligned={ready}
                dipped={dippedCroc === idx}
                stepNum={3 - idx}
                flip={idx === 1}
              />
            </motion.button>
          );
        })}
      </div>

      {/* Animated Hopping Si Kancil Character! */}
      <motion.div
        animate={{
          top: `${kancilTopPct}%`,
          scale: crossing && hopStep < 4 ? [1, 1.24, 0.94, 1] : 1,
        }}
        transition={{
          top: { type: 'spring', stiffness: 170, damping: 16 },
          scale: { duration: 0.42 },
        }}
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 z-20"
      >
        <IllustratedKancil hopping={crossing && hopStep < 4} happy={hopStep === 4} />
      </motion.div>

      {/* Near Bank: Launch Action Button */}
      <div className="relative z-10 mx-3 mb-3 px-4 py-3 rounded-3xl bg-gradient-to-b from-[#66D46F] to-[#42AF50] border-4 border-white shadow-lg flex items-center justify-center">
        {!crossing ? (
          <motion.button
            type="button"
            animate={allReady ? { scale: [1, 1.06, 1] } : undefined}
            transition={{ duration: 0.9, repeat: Infinity }}
            onClick={hopAcross}
            className={`px-6 py-2.5 rounded-2xl text-base sm:text-lg font-bold flex items-center gap-2.5 cursor-pointer ${
              allReady ? 'btn-toy-coral' : 'bg-white/90 text-[#1F2E3D] shadow'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <span>
              {allReady
                ? isId
                  ? '🦌 Lompat Menyeberang!'
                  : '🦌 Hop Across!'
                : isId
                  ? `Ketuk 3 Buaya Biar Berbaris! (${linedUp.filter(Boolean).length}/3)`
                  : `Tap 3 Crocs to Line Up! (${linedUp.filter(Boolean).length}/3)`}
            </span>
          </motion.button>
        ) : (
          <span
            className="text-white font-bold text-base sm:text-lg drop-shadow"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {hopStep < 4
              ? isId
                ? `Hup! Lompatan ${hopStep} dari 3...`
                : `Boing! Hop ${hopStep} of 3...`
              : isId
                ? 'Hore! Si Kancil sampai di kebun mentimun!'
                : 'Yay! Kancil reached the cucumber garden!'}
          </span>
        )}
      </div>
    </div>
  );
}

// === 4. RICE TERRACE BAMBOO WATER PIPES (Ages 7-8) ===
// Tile types: 'straight' (connects 0,2 at rot 0), 'elbow' (connects 1,2 at rot 0 -> Right & Down)
type PipeShape = 'straight' | 'elbow';
interface PipeTile {
  shape: PipeShape;
  rot: number; // 0, 1, 2, 3 (×90 deg clockwise)
}

function getPipePorts(tile: PipeTile): number[] {
  // 0=N, 1=E, 2=S, 3=W
  const base = tile.shape === 'straight' ? [0, 2] : [1, 2];
  return base.map((p) => (p + tile.rot) % 4);
}

function traceWaterPath(grid: PipeTile[]): Set<number> {
  // Water enters cell 0 from West (port 3) and must exit cell 8 to East (port 1)
  const wet = new Set<number>();
  const queue: { idx: number; fromPort: number }[] = [{ idx: 0, fromPort: 3 }];
  const dirs = [
    { dr: -1, dc: 0, opp: 2 }, // 0 N
    { dr: 0, dc: 1, opp: 3 },  // 1 E
    { dr: 1, dc: 0, opp: 0 },  // 2 S
    { dr: 0, dc: -1, opp: 1 }, // 3 W
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (wet.has(cur.idx)) continue;
    const ports = getPipePorts(grid[cur.idx]);
    if (!ports.includes(cur.fromPort)) continue;
    wet.add(cur.idx);

    const r = Math.floor(cur.idx / 3);
    const c = cur.idx % 3;
    for (const p of ports) {
      const nr = r + dirs[p].dr;
      const nc = c + dirs[p].dc;
      if (nr >= 0 && nr < 3 && nc >= 0 && nc < 3) {
        const nIdx = nr * 3 + nc;
        if (!wet.has(nIdx)) {
          queue.push({ idx: nIdx, fromPort: dirs[p].opp });
        }
      }
    }
  }
  return wet;
}

const INITIAL_PIPES: PipeTile[] = [
  { shape: 'straight', rot: 0 }, // solved: rot 1 (W-E)
  { shape: 'elbow', rot: 0 },    // solved: rot 1 (S-W)
  { shape: 'elbow', rot: 3 },    // decor
  { shape: 'elbow', rot: 2 },    // decor
  { shape: 'straight', rot: 1 }, // solved: rot 0 (N-S)
  { shape: 'straight', rot: 0 }, // decor
  { shape: 'straight', rot: 1 }, // decor
  { shape: 'elbow', rot: 1 },    // solved: rot 3 (N-E)
  { shape: 'straight', rot: 0 }, // solved: rot 1 (W-E)
];

function BambooPipesPuzzle({
  isId,
  onWin,
}: {
  isId: boolean;
  onWin: () => void;
}): JSX.Element {
  const [grid, setGrid] = useState<PipeTile[]>(() => INITIAL_PIPES.map((t) => ({ ...t })));
  const [won, setWon] = useState(false);

  const wet = useMemo(() => traceWaterPath(grid), [grid]);

  const rotateTile = (idx: number) => {
    if (won) return;
    audioManager.unlock();
    audioManager.playSfx('tap');
    const next = grid.map((t, i) => (i === idx ? { ...t, rot: (t.rot + 1) % 4 } : t));
    setGrid(next);
    const nextWet = traceWaterPath(next);
    if (nextWet.has(8) && getPipePorts(next[8]).includes(1)) {
      setWon(true);
      audioManager.playSfx('celebrate');
      window.setTimeout(onWin, 900);
    }
  };

  return (
    <div
      className="flex-1 w-full flex flex-col items-center justify-center p-4 gap-4"
      style={{ background: 'linear-gradient(180deg, #6FD0FF 0%, #8EE59E 55%, #3EA84D 100%)' }}
    >
      <div className="flex items-center justify-between w-full max-w-sm px-2 text-sm font-bold text-[#1F2E3D]">
        <span className="px-3 py-1 rounded-full bg-white/90 shadow">💧 {isId ? 'Mata Air' : 'Spring'}</span>
        <span className="px-3 py-1 rounded-full bg-white/90 shadow">
          {won ? '⚙️✨' : '⚙️'} {isId ? 'Kincir Desa' : 'Waterwheel'}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-[28px] bg-[#2D7A43] border-4 border-white shadow-2xl">
        {grid.map((tile, idx) => {
          const isWet = wet.has(idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => rotateTile(idx)}
              className="w-22 h-22 sm:w-26 sm:h-26 rounded-2xl bg-[#FFFDF5] border-3 border-[#BCE3F7] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              aria-label={`Pipe ${idx + 1}`}
            >
              <motion.svg
                animate={{ rotate: tile.rot * 90 }}
                transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                viewBox="0 0 100 100"
                className="w-full h-full"
              >
                {tile.shape === 'straight' ? (
                  <>
                    <rect x="36" y="0" width="28" height="100" rx="4" fill="#B57B3C" />
                    <rect x="42" y="0" width="16" height="100" fill={isWet ? '#29C2E8' : '#E5D3B3'} />
                  </>
                ) : (
                  <>
                    <path d="M50 100 L50 50 L100 50" stroke="#B57B3C" strokeWidth="28" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M50 100 L50 50 L100 50" stroke={isWet ? '#29C2E8' : '#E5D3B3'} strokeWidth="16" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </>
                )}
              </motion.svg>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// === 5. FRUIT LOGIC SCALE (Ages 7-8) ===
function FruitLogicScalePuzzle({
  isId,
  onWin,
}: {
  isId: boolean;
  onWin: () => void;
}): JSX.Element {
  // Left pan = 1 Watermelon (3) + 1 Pineapple (2) = 5
  const [rightItems, setRightItems] = useState<{ emoji: string; weight: number }[]>([]);
  const [won, setWon] = useState(false);

  const rightWeight = rightItems.reduce((acc, it) => acc + it.weight, 0);
  const tilt = Math.max(-16, Math.min(16, (rightWeight - 5) * 4.5));

  const addWeight = (emoji: string, weight: number) => {
    if (won) return;
    audioManager.unlock();
    audioManager.playSfx('pop');
    const next = [...rightItems, { emoji, weight }];
    setRightItems(next);
    const sum = next.reduce((acc, it) => acc + it.weight, 0);
    if (sum === 5) {
      setWon(true);
      audioManager.playSfx('celebrate');
      window.setTimeout(onWin, 900);
    } else if (sum > 5) {
      audioManager.playSfx('gentle-nudge');
    }
  };

  return (
    <div
      className="flex-1 w-full flex flex-col items-center justify-around p-4"
      style={{ background: 'linear-gradient(180deg, #FFE49E 0%, #FFB87A 55%, #59C168 100%)' }}
    >
      {/* Logic Legend */}
      <div className="flex flex-wrap items-center justify-center gap-3 px-4 py-2 rounded-3xl bg-white/95 shadow-lg border-3 border-white text-sm sm:text-base font-bold text-[#1F2E3D]">
        <span>🍉 = 3 🥭</span>
        <span>·</span>
        <span>🍍 = 2 🥭</span>
      </div>

      {/* Animated Seesaw */}
      <div className="relative w-full max-w-md h-44 flex flex-col items-center justify-end">
        <motion.div
          animate={{ rotate: tilt }}
          transition={{ type: 'spring', stiffness: 180, damping: 16 }}
          className="w-full h-4 rounded-full bg-[#B36B2C] border-2 border-[#7A4415] flex items-end justify-between px-4 relative"
        >
          {/* Left Pan */}
          <div className="-translate-y-4 px-3 py-2 rounded-2xl bg-white/95 border-3 border-[#FFCA3A] shadow-md text-3xl flex items-center gap-1">
            <span>🍉</span>
            <span>🍍</span>
          </div>
          {/* Right Pan */}
          <button
            type="button"
            onClick={() => {
              if (!won && rightItems.length > 0) {
                audioManager.playSfx('tap');
                setRightItems((p) => p.slice(0, -1));
              }
            }}
            className="-translate-y-4 min-w-[100px] min-h-[54px] px-3 py-2 rounded-2xl bg-white/95 border-3 border-[#2CB67D] shadow-md text-2xl flex flex-wrap items-center justify-center gap-0.5 cursor-pointer"
          >
            {rightItems.length === 0 ? (
              <span className="text-xs font-bold text-[#4F657A]">?</span>
            ) : (
              rightItems.map((it, idx) => <span key={idx}>{it.emoji}</span>)
            )}
          </button>
        </motion.div>
        <div className="w-0 h-0 border-l-[24px] border-r-[24px] border-b-[42px] border-l-transparent border-r-transparent border-b-[#8C5320]" />
      </div>

      {/* Choice buttons */}
      <div className="flex items-center justify-center gap-3">
        {[
          { emoji: '🥭', label: isId ? '+1 Mangga' : '+1 Mango', w: 1 },
          { emoji: '🍍', label: isId ? '+1 Nanas' : '+1 Pineapple', w: 2 },
          { emoji: '🍉', label: isId ? '+1 Semangka' : '+1 Melon', w: 3 },
        ].map((btn) => (
          <button
            key={btn.emoji}
            type="button"
            onClick={() => addWeight(btn.emoji, btn.w)}
            className="btn-toy-cloud px-4 py-3 rounded-2xl flex flex-col items-center cursor-pointer"
          >
            <span className="text-3xl">{btn.emoji}</span>
            <span className="text-xs font-bold mt-1">{btn.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// === 6. TEMPLE LIGHT MIRRORS (Ages 9-10) ===
function TempleMirrorsPuzzle({
  isId,
  onWin,
}: {
  isId: boolean;
  onWin: () => void;
}): JSX.Element {
  // 3 mirrors along optical path:
  // Sun enters (0,0) heading East -> hits M1 at (0,2): needs '\' to bounce South -> hits M2 at (2,2): needs '/' to bounce West -> hits M3 at (2,0): needs '\' to bounce North -> hits Gem at (1,0)!
  const [mirrors, setMirrors] = useState<('/' | '\\')[]>(['/', '\\', '/']);
  const [won, setWon] = useState(false);

  const solved = mirrors[0] === '\\' && mirrors[1] === '/' && mirrors[2] === '\\';

  const toggleMirror = (idx: number) => {
    if (won) return;
    audioManager.unlock();
    audioManager.playSfx('tap');
    const next = mirrors.map((m, i) => (i === idx ? (m === '/' ? '\\' : '/') : m));
    setMirrors(next);
    if (next[0] === '\\' && next[1] === '/' && next[2] === '\\') {
      setWon(true);
      audioManager.playSfx('celebrate');
      window.setTimeout(onWin, 950);
    }
  };

  // Compute live beam SVG polyline points
  const beamPoints: string[] = ['20,50', '250,50'];
  if (mirrors[0] === '\\') {
    beamPoints.push('250,250');
    if (mirrors[1] === '/') {
      beamPoints.push('50,250');
      if (mirrors[2] === '\\') {
        beamPoints.push('50,150'); // Hits Lotus Gem!
      } else {
        beamPoints.push('50,295');
      }
    } else {
      beamPoints.push('295,250');
    }
  } else {
    beamPoints.push('250,5');
  }

  return (
    <div
      className="flex-1 w-full flex flex-col items-center justify-center p-4 gap-4"
      style={{ background: 'linear-gradient(180deg, #3D3B7A 0%, #685DA8 55%, #B88B58 100%)' }}
    >
      <div className="relative w-[300px] h-[300px] sm:w-[340px] sm:h-[340px] rounded-[28px] bg-[#2D2A54] border-4 border-[#FFCA3A] shadow-2xl overflow-hidden">
        {/* Live Golden Sunbeam SVG */}
        <svg viewBox="0 0 300 300" className="absolute inset-0 w-full h-full pointer-events-none">
          <polyline
            points={beamPoints.join(' ')}
            fill="none"
            stroke="#FFCA3A"
            strokeWidth="12"
            strokeOpacity="0.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points={beamPoints.join(' ')}
            fill="none"
            stroke="#FFF7B2"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Sun Source (0,0) */}
        <div className="absolute left-3 top-5 text-3xl">☀️</div>

        {/* Stone Pillar Obstacle (center) */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-2xl bg-[#6E677F] border-2 border-[#A29BB3] flex items-center justify-center text-2xl">
          🗿
        </div>

        {/* Lotus Gem Goal (1,0) */}
        <motion.div
          animate={solved ? { scale: [1, 1.35, 1.15] } : undefined}
          className="absolute left-4 top-[128px] w-14 h-14 rounded-full flex items-center justify-center text-3xl"
          style={{
            backgroundColor: solved ? '#FFCA3A' : 'rgba(255,255,255,0.14)',
            boxShadow: solved ? '0 0 28px #FFE066' : 'none',
          }}
        >
          💎
        </motion.div>

        {/* 3 Interactive Stone Mirrors */}
        {[
          { idx: 0, pos: 'right-4 top-4' },
          { idx: 1, pos: 'right-4 bottom-4' },
          { idx: 2, pos: 'left-4 bottom-4' },
        ].map(({ idx, pos }) => (
          <button
            key={idx}
            type="button"
            onClick={() => toggleMirror(idx)}
            className={`absolute ${pos} w-16 h-16 rounded-2xl bg-white/15 hover:bg-white/25 border-2 border-[#7FD8FF] flex items-center justify-center cursor-pointer active:scale-90`}
            aria-label={`Mirror ${idx + 1}`}
          >
            <motion.div
              animate={{ rotate: mirrors[idx] === '/' ? -45 : 45 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="w-12 h-2.5 rounded-full bg-[#99F0FF] shadow-[0_0_12px_#7FD8FF]"
            />
          </button>
        ))}
      </div>

      <p className="text-xs sm:text-sm font-bold text-white/95">
        {isId ? 'Ketuk 3 cermin biru untuk memutar sudut pantulannya!' : 'Tap the 3 blue mirrors to rotate their angle!'}
      </p>
    </div>
  );
}

// === 7. CLASSIC RIVER CROSSING IQ: TIGER, KANCIL & BANANA (Ages 9-10) ===
type RiverItem = 'tiger' | 'kancil' | 'banana';
type Bank = 'left' | 'right';

function RiverCrossingPuzzle({
  isId,
  onWin,
}: {
  isId: boolean;
  onWin: () => void;
}): JSX.Element {
  const [boatBank, setBoatBank] = useState<Bank>('left');
  const [positions, setPositions] = useState<Record<RiverItem, Bank>>({
    tiger: 'left',
    kancil: 'left',
    banana: 'left',
  });
  const [passenger, setPassenger] = useState<RiverItem | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [won, setWon] = useState(false);

  const meta: Record<RiverItem, { emoji: string; label: { id: string; en: string } }> = {
    tiger: { emoji: '🐯', label: { id: 'Harimau', en: 'Tiger' } },
    kancil: { emoji: '🦌', label: { id: 'Kancil', en: 'Kancil' } },
    banana: { emoji: '🍌', label: { id: 'Pisang', en: 'Banana' } },
  };

  const togglePassenger = (item: RiverItem) => {
    if (won || positions[item] !== boatBank) return;
    audioManager.unlock();
    audioManager.playSfx('tap');
    setWarning(null);
    setPassenger((prev) => (prev === item ? null : item));
  };

  const sailAcross = () => {
    if (won) return;
    audioManager.unlock();
    const nextBank: Bank = boatBank === 'left' ? 'right' : 'left';
    const nextPositions = { ...positions };
    if (passenger) nextPositions[passenger] = nextBank;

    // Check safety of the bank the Farmer is LEAVING (boatBank)!
    const leftBehind = (['tiger', 'kancil', 'banana'] as RiverItem[]).filter(
      (it) => nextPositions[it] === boatBank
    );
    if (leftBehind.includes('tiger') && leftBehind.includes('kancil')) {
      audioManager.playSfx('gentle-nudge');
      setWarning(
        isId
          ? 'Bahaya! Harimau tidak boleh ditinggal berdua dengan Kancil!'
          : 'Careful! Tiger cannot stay alone with Kancil!'
      );
      return;
    }
    if (leftBehind.includes('kancil') && leftBehind.includes('banana')) {
      audioManager.playSfx('gentle-nudge');
      setWarning(
        isId
          ? 'Ups! Kancil nanti memakan Pisang kalau ditinggal berdua!'
          : 'Oops! Kancil will eat the Banana if left alone!'
      );
      return;
    }

    audioManager.playSfx('sail');
    setWarning(null);
    setBoatBank(nextBank);
    setPositions(nextPositions);
    setPassenger(null);

    if (
      nextPositions.tiger === 'right' &&
      nextPositions.kancil === 'right' &&
      nextPositions.banana === 'right'
    ) {
      setWon(true);
      audioManager.playSfx('celebrate');
      window.setTimeout(onWin, 900);
    }
  };

  return (
    <div
      className="flex-1 w-full flex flex-col justify-between p-4 gap-3"
      style={{ background: 'linear-gradient(180deg, #6FD0FF 0%, #26B8D4 55%, #168CA8 100%)' }}
    >
      {warning && (
        <div className="mx-auto px-4 py-2 rounded-full bg-[#FF6E42] text-white text-xs sm:text-sm font-bold shadow-lg text-center">
          ⚠️ {warning}
        </div>
      )}

      <div className="flex-1 grid grid-cols-3 gap-2 items-center max-w-xl w-full mx-auto">
        {/* Left Bank */}
        <div className="h-full min-h-[210px] rounded-3xl bg-[#54C461] border-4 border-white p-3 flex flex-col items-center justify-center gap-2.5 shadow-lg">
          <span className="text-xs font-bold text-white uppercase">
            {isId ? 'Tepi Kiri' : 'Left Bank'}
          </span>
          {(['tiger', 'kancil', 'banana'] as RiverItem[])
            .filter((it) => positions[it] === 'left' && passenger !== it)
            .map((it) => (
              <button
                key={it}
                type="button"
                disabled={boatBank !== 'left'}
                onClick={() => togglePassenger(it)}
                className="btn-toy-cloud w-full py-2 px-2 rounded-2xl flex flex-col items-center disabled:opacity-55 cursor-pointer"
              >
                <span className="text-3xl">{meta[it].emoji}</span>
                <span className="text-[11px] font-bold">{meta[it].label[isId ? 'id' : 'en']}</span>
              </button>
            ))}
        </div>

        {/* Center River & Boat */}
        <div className="flex flex-col items-center justify-center gap-3">
          <motion.div
            animate={{ x: boatBank === 'left' ? -18 : 18 }}
            transition={{ type: 'spring', stiffness: 180, damping: 18 }}
            className="w-full rounded-3xl bg-[#C97B3E] border-4 border-white p-3 text-center shadow-xl"
          >
            <div className="text-3xl flex items-center justify-center gap-2">
              <span>🧑‍🌾</span>
              {passenger && (
                <button
                  type="button"
                  onClick={() => setPassenger(null)}
                  className="bg-white/30 rounded-xl px-1.5 cursor-pointer"
                  title={isId ? 'Turunkan' : 'Unload'}
                >
                  {meta[passenger].emoji}
                </button>
              )}
            </div>
            <div className="text-[11px] font-bold text-white mt-1">
              {isId ? 'Perahu Pinisi' : 'Pinisi Boat'}
            </div>
          </motion.div>

          <button
            type="button"
            onClick={sailAcross}
            className="btn-toy-sun px-4 py-3 rounded-2xl text-sm font-bold cursor-pointer w-full"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {boatBank === 'left'
              ? isId
                ? 'Seberang ➔'
                : 'Sail Right ➔'
              : isId
                ? '⬅ Kembali'
                : '⬅ Sail Left'}
          </button>
        </div>

        {/* Right Bank */}
        <div className="h-full min-h-[210px] rounded-3xl bg-[#54C461] border-4 border-white p-3 flex flex-col items-center justify-center gap-2.5 shadow-lg">
          <span className="text-xs font-bold text-white uppercase">
            {isId ? 'Tepi Kanan' : 'Right Bank'}
          </span>
          {(['tiger', 'kancil', 'banana'] as RiverItem[])
            .filter((it) => positions[it] === 'right' && passenger !== it)
            .map((it) => (
              <button
                key={it}
                type="button"
                disabled={boatBank !== 'right'}
                onClick={() => togglePassenger(it)}
                className="btn-toy-cloud w-full py-2 px-2 rounded-2xl flex flex-col items-center disabled:opacity-55 cursor-pointer"
              >
                <span className="text-3xl">{meta[it].emoji}</span>
                <span className="text-[11px] font-bold">{meta[it].label[isId ? 'id' : 'en']}</span>
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}

// === MAIN IQ PUZZLE STAGE WRAPPER ===
export function IqPuzzleStage({
  puzzle,
  language,
  onExit,
  onNext,
  onComplete,
}: {
  puzzle: IqPuzzleSpec;
  language: Language;
  onExit: () => void;
  onNext?: () => void;
  onComplete: () => void;
}): JSX.Element {
  const isId = language === 'id';
  const [hintStage, setHintStage] = useState<0 | 1 | 2>(0);
  const [stuckNudge, setStuckNudge] = useState(false);
  const [won, setWon] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  // Auto-pulse the Hint lightbulb if player hasn't solved after 15 seconds
  useEffect(() => {
    if (won || hintStage > 0) {
      setStuckNudge(false);
      return;
    }
    const timer = window.setTimeout(() => setStuckNudge(true), 15000);
    return () => window.clearTimeout(timer);
  }, [won, hintStage, puzzle.id, resetKey]);

  const handleWin = () => {
    setWon(true);
    setHintStage(0);
    setStuckNudge(false);
    onComplete();
  };

  return (
    <div className="relative w-full h-[100dvh] flex flex-col overflow-hidden select-none bg-[#5CC8FF]">
      {/* Vibrant Top Bar */}
      <div className="relative z-20 flex items-center justify-between gap-2 px-3 pt-3 pb-2 max-w-2xl w-full mx-auto">
        <button
          type="button"
          onClick={() => {
            audioManager.playSfx('tap');
            onExit();
          }}
          className="btn-toy-cloud w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer"
          aria-label={isId ? 'Kembali' : 'Back'}
        >
          <Home className="w-6 h-6 text-[#FF6E42]" />
        </button>

        <div className="flex-1 text-center px-3 py-2 rounded-3xl bg-white/95 border-3 border-white shadow-md">
          <div className="text-xs font-bold uppercase tracking-wide text-[#FF6E42]">
            🧠 {isId ? 'Teka-teki IQ' : 'IQ Brain Puzzle'} · {puzzle.title[language]}
          </div>
          <div
            className="text-xs sm:text-sm font-bold text-[#1F2E3D] leading-snug mt-0.5"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {puzzle.question[language]}
          </div>
        </div>

        <div className="flex items-center gap-1.5 relative">
          <motion.button
            type="button"
            animate={
              stuckNudge && hintStage === 0 && !won
                ? { scale: [1, 1.15, 1], rotate: [0, -8, 8, 0] }
                : undefined
            }
            transition={{ duration: 1.1, repeat: Infinity }}
            onClick={() => {
              audioManager.playSfx('tap');
              setStuckNudge(false);
              const nextStage: 0 | 1 | 2 = hintStage === 0 ? 1 : hintStage === 1 ? 2 : 0;
              setHintStage(nextStage);
              if (nextStage === 1) {
                void audioManager.speak({ text: puzzle.hint[language], lang: language });
              } else if (nextStage === 2) {
                void audioManager.speak({ text: puzzle.solution[language], lang: language });
              }
            }}
            className="btn-toy-sun w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer relative"
            aria-label={isId ? 'Petunjuk' : 'Hint'}
          >
            <Lightbulb className="w-6 h-6" />
            {stuckNudge && hintStage === 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#FF6E42] border-2 border-white" />
            )}
          </motion.button>
          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('tap');
              setWon(false);
              setHintStage(0);
              setStuckNudge(false);
              setResetKey((k) => k + 1);
            }}
            className="btn-toy-cloud w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer"
            aria-label={isId ? 'Ulangi' : 'Restart'}
          >
            <RotateCcw className="w-5 h-5 text-[#18A4BC]" />
          </button>
        </div>
      </div>

      {/* Stuck Auto-Nudge Banner */}
      <AnimatePresence>
        {stuckNudge && hintStage === 0 && !won && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onClick={() => {
              audioManager.playSfx('tap');
              setStuckNudge(false);
              setHintStage(1);
              void audioManager.speak({ text: puzzle.hint[language], lang: language });
            }}
            className="absolute top-24 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-full bg-[#FFE066] text-[#2B2108] text-xs sm:text-sm font-bold shadow-lg border-2 border-white cursor-pointer whitespace-nowrap"
          >
            💡 {isId ? 'Lagi stuck? Ketuk untuk Petunjuk!' : 'Stuck? Tap for a Hint!'}
          </motion.button>
        )}
      </AnimatePresence>

      {/* 2-Stage Progressive Hint Drawer */}
      <AnimatePresence>
        {hintStage > 0 && !won && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-24 left-1/2 -translate-x-1/2 z-30 max-w-md w-[92%] px-4 py-3 rounded-3xl bg-[#FFF7CC] border-3 border-white shadow-xl text-center space-y-2"
          >
            <div className="text-sm font-bold text-[#2B2108]">
              {hintStage === 1
                ? `💡 ${puzzle.hint[language]}`
                : `🔑 ${puzzle.solution[language]}`}
            </div>
            <div className="flex items-center justify-center gap-2">
              {hintStage === 1 && (
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('tap');
                    setHintStage(2);
                    void audioManager.speak({ text: puzzle.solution[language], lang: language });
                  }}
                  className="px-3 py-1 rounded-full text-xs font-bold bg-[#FF6E42] text-white shadow-sm cursor-pointer"
                >
                  {isId ? 'Masih stuck? Lihat Solusi →' : 'Still stuck? Show Solution →'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setHintStage(0)}
                className="px-3 py-1 rounded-full text-xs font-bold bg-white text-[#4F657A] shadow-sm cursor-pointer"
              >
                {isId ? 'Tutup' : 'Close'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Puzzle Body */}
      <div key={`${puzzle.id}-${resetKey}`} className="flex-1 flex flex-col">
        {puzzle.kind === 'wake-sun' && <WakeSunPuzzle isId={isId} onWin={handleWin} />}
        {puzzle.kind === 'hidden-chick' && <HiddenChickPuzzle isId={isId} onWin={handleWin} />}
        {puzzle.kind === 'kancil-crocs' && <KancilCrocsPuzzle isId={isId} onWin={handleWin} />}
        {puzzle.kind === 'bamboo-pipes' && <BambooPipesPuzzle isId={isId} onWin={handleWin} />}
        {puzzle.kind === 'fruit-logic-scale' && (
          <FruitLogicScalePuzzle isId={isId} onWin={handleWin} />
        )}
        {puzzle.kind === 'temple-mirrors' && <TempleMirrorsPuzzle isId={isId} onWin={handleWin} />}
        {puzzle.kind === 'river-crossing' && <RiverCrossingPuzzle isId={isId} onWin={handleWin} />}
      </div>

      {/* Win Modal */}
      <AnimatePresence>
        {won && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-40 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(20, 68, 86, 0.55)', backdropFilter: 'blur(6px)' }}
          >
            <motion.div
              initial={{ scale: 0.75, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-sm rounded-[34px] bg-white p-7 text-center shadow-2xl border-4 border-[#FFE066] space-y-4"
            >
              <div className="flex items-center justify-center gap-2">
                {[0, 1, 2].map((i) => (
                  <Star key={i} className="w-11 h-11" fill="#FFCA3A" color="#D99B00" />
                ))}
              </div>
              <h2
                className="text-3xl font-bold text-[#1F2E3D]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {isId ? 'Jenius! Otak Encer!' : 'Genius! Brilliant!'}
              </h2>
              <p className="text-sm font-semibold text-[#4F657A]">
                {isId
                  ? 'Teka-teki IQ berhasil dipecahkan dengan cerdas!'
                  : 'You solved this brain teaser like a true master!'}
              </p>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('tap');
                    setWon(false);
                    setResetKey((k) => k + 1);
                  }}
                  className="btn-toy-sun flex-1 py-3.5 rounded-2xl text-base font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>{isId ? 'Ulangi' : 'Replay'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('tap');
                    (onNext ?? onExit)();
                  }}
                  className="btn-toy-mint flex-1 py-3.5 rounded-2xl text-base font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>{isId ? 'Lanjut!' : 'Next!'}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
