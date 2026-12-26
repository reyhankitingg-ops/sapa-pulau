export type SfxKind =
  | 'tap'
  | 'pop'
  | 'success'
  | 'gentle-nudge'
  | 'celebrate'
  | 'sail';

const ANGKLUNG_PENTATONIC_HZ = [
  261.63, // C4
  293.66, // D4
  329.63, // E4
  392.0, // G4
  440.0, // A4
  523.25, // C5
] as const;

let audioCtx: AudioContext | null = null;
let bgmGainNode: GainNode | null = null;
let bgmIntervalId: ReturnType<typeof setInterval> | null = null;
let bgmNoteStep = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }

  if (audioCtx) {
    return audioCtx;
  }

  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!Ctx) {
    return null;
  }

  try {
    audioCtx = new Ctx();
    return audioCtx;
  } catch {
    return null;
  }
}

export function unlockAudioContext(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {
      // Ignore autoplay resume errors prior to user gesture
    });
  }
}

function playTone(
  ctx: AudioContext,
  opts: {
    freqStart: number;
    freqEnd?: number;
    duration: number;
    delay?: number;
    gain: number;
    type?: OscillatorType;
    destination?: AudioNode;
  }
): void {
  try {
    const start = ctx.currentTime + (opts.delay ?? 0);
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = opts.type ?? 'sine';
    osc.frequency.setValueAtTime(opts.freqStart, start);
    if (opts.freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, opts.freqEnd),
        start + opts.duration
      );
    }

    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(opts.gain, start + Math.min(0.02, opts.duration * 0.25));
    env.gain.exponentialRampToValueAtTime(0.0001, start + opts.duration);

    osc.connect(env);
    env.connect(opts.destination ?? ctx.destination);

    osc.start(start);
    osc.stop(start + opts.duration + 0.02);
  } catch {
    // Never throw in restricted or headless audio environments
  }
}

export function playSfx(kind: SfxKind): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  switch (kind) {
    case 'tap':
      playTone(ctx, { freqStart: 520, freqEnd: 440, duration: 0.075, gain: 0.11, type: 'sine' });
      break;
    case 'pop':
      playTone(ctx, { freqStart: 340, freqEnd: 680, duration: 0.095, gain: 0.13, type: 'sine' });
      break;
    case 'success':
      playTone(ctx, { freqStart: 523.25, duration: 0.18, delay: 0, gain: 0.12, type: 'triangle' });
      playTone(ctx, { freqStart: 659.25, duration: 0.22, delay: 0.09, gain: 0.12, type: 'triangle' });
      playTone(ctx, { freqStart: 783.99, duration: 0.28, delay: 0.18, gain: 0.13, type: 'sine' });
      break;
    case 'gentle-nudge':
      // Soft wooden marimba tap — zero harsh buzzer
      playTone(ctx, { freqStart: 293.66, freqEnd: 261.63, duration: 0.14, gain: 0.08, type: 'sine' });
      break;
    case 'celebrate': {
      const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        playTone(ctx, {
          freqStart: freq,
          duration: 0.26,
          delay: idx * 0.08,
          gain: 0.11,
          type: 'triangle',
        });
      });
      break;
    }
    case 'sail':
      playTone(ctx, { freqStart: 261.63, duration: 0.45, delay: 0, gain: 0.08, type: 'sine' });
      playTone(ctx, { freqStart: 392.0, duration: 0.45, delay: 0.08, gain: 0.07, type: 'triangle' });
      break;
  }
}

export function playAngklungNote(noteIndex: number): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  const normalized =
    ((Math.floor(noteIndex) % ANGKLUNG_PENTATONIC_HZ.length) + ANGKLUNG_PENTATONIC_HZ.length) %
    ANGKLUNG_PENTATONIC_HZ.length;
  const baseFreq = ANGKLUNG_PENTATONIC_HZ[normalized];

  // Bamboo angklung shake: 3 soft rhythmic wooden pulses + octave harmonic
  [0, 0.055, 0.11].forEach((offset, idx) => {
    const gain = idx === 0 ? 0.13 : idx === 1 ? 0.1 : 0.07;
    playTone(ctx, {
      freqStart: baseFreq,
      duration: 0.18,
      delay: offset,
      gain,
      type: 'triangle',
    });
    playTone(ctx, {
      freqStart: baseFreq * 2,
      duration: 0.12,
      delay: offset,
      gain: gain * 0.35,
      type: 'sine',
    });
  });
}

function clampVolume(volume: number): number {
  if (!Number.isFinite(volume)) return 0;
  return Math.max(0, Math.min(1, volume));
}

export function startProceduralBgm(volume = 0.2): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const targetVol = clampVolume(volume);

  if (bgmIntervalId !== null && bgmGainNode) {
    setProceduralBgmVolume(targetVol);
    return;
  }

  try {
    bgmGainNode = ctx.createGain();
    bgmGainNode.gain.setValueAtTime(targetVol, ctx.currentTime);
    bgmGainNode.connect(ctx.destination);

    // Gentle Nusantara pentatonic motif (C4, D4, E4, G4, A4, C5)
    const motif = [0, 2, 3, 4, 3, 2, 1, 3, 5, 4, 3, 2];
    bgmNoteStep = 0;

    const triggerNote = () => {
      if (!audioCtx || !bgmGainNode || audioCtx.state === 'suspended') return;
      const idx = motif[bgmNoteStep % motif.length];
      bgmNoteStep += 1;
      const freq = ANGKLUNG_PENTATONIC_HZ[idx];
      playTone(audioCtx, {
        freqStart: freq,
        duration: 1.15,
        gain: 0.22,
        type: 'sine',
        destination: bgmGainNode,
      });
    };

    triggerNote();
    bgmIntervalId = setInterval(triggerNote, 1450);
  } catch {
    stopProceduralBgm();
  }
}

export function setProceduralBgmVolume(volume: number): void {
  if (!audioCtx || !bgmGainNode) return;
  const targetVol = clampVolume(volume);
  try {
    if (typeof bgmGainNode.gain.setTargetAtTime === 'function') {
      bgmGainNode.gain.setTargetAtTime(targetVol, audioCtx.currentTime, 0.08);
    } else {
      bgmGainNode.gain.value = targetVol;
    }
  } catch {
    // Ignore gain ramp errors in mocked contexts
  }
}

export function stopProceduralBgm(): void {
  if (bgmIntervalId !== null) {
    clearInterval(bgmIntervalId);
    bgmIntervalId = null;
  }
  if (bgmGainNode) {
    try {
      bgmGainNode.disconnect();
    } catch {
      // Ignore disconnect errors
    }
    bgmGainNode = null;
  }
}
