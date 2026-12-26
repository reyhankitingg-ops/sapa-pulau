import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { REGIONS } from '../../data/regions';
import { LETTERS_AZ, VOCAB_ITEMS } from '../../data/vocabulary';
import { BGM_TRACKS, buildCoreAudioManifest } from '../audioManifest';
import { AudioManager } from '../audioManager';
import * as sfxEngine from '../sfxEngine';

class MockSpeechSynthesisUtterance {
  text: string;
  lang = '';
  rate = 1;
  pitch = 1;
  volume = 1;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;

  constructor(text: string) {
    this.text = text;
  }
}

describe('audioManifest', () => {
  it('builds a bilingual core manifest with >= 140 clips using Sulafat and Vindemiatrix', () => {
    const manifest = buildCoreAudioManifest();

    expect(manifest.length).toBeGreaterThanOrEqual(140);

    const idClips = manifest.filter((clip) => clip.lang === 'id');
    const enClips = manifest.filter((clip) => clip.lang === 'en');
    expect(idClips.length).toBeGreaterThan(0);
    expect(enClips.length).toBe(idClips.length);

    // Default warm female voice Sulafat and calm/bedtime Vindemiatrix
    expect(manifest.some((clip) => clip.voice === 'Sulafat')).toBe(true);
    expect(manifest.some((clip) => clip.voice === 'Vindemiatrix')).toBe(true);
    for (const clip of manifest) {
      expect(['Sulafat', 'Vindemiatrix']).toContain(clip.voice);
      expect(clip.text.trim().length).toBeGreaterThan(0);
      expect(clip.style.trim().length).toBeGreaterThan(0);
    }

    const keys = new Set(manifest.map((clip) => `${clip.lang}:${clip.key}`));

    // All 10 region sticker facts in both languages
    for (const region of REGIONS) {
      expect(keys.has(`id:${region.stickerAudioKey}`)).toBe(true);
      expect(keys.has(`en:${region.stickerAudioKey}`)).toBe(true);
    }

    // Ages 1-4 vocabulary + onomatopoeia sound cues
    for (const item of VOCAB_ITEMS) {
      expect(keys.has(`id:${item.audioKey}`)).toBe(true);
      expect(keys.has(`en:${item.audioKey}`)).toBe(true);
      expect(keys.has(`id:${item.audioKey}_cue`)).toBe(true);
      expect(keys.has(`en:${item.audioKey}_cue`)).toBe(true);
    }

    // Letters A-Z
    for (const letter of LETTERS_AZ) {
      expect(keys.has(`id:${letter.audioKey}`)).toBe(true);
      expect(keys.has(`en:${letter.audioKey}`)).toBe(true);
    }

    // Unified counting & numbers 0-10 (matches FeedAnimalGame, FruitBalanceGame, and SandTracingGame)
    for (let n = 0; n <= 10; n += 1) {
      expect(keys.has(`id:number_${n}`)).toBe(true);
      expect(keys.has(`en:number_${n}`)).toBe(true);
    }
    expect(keys.has('id:count_1')).toBe(false);
    expect(keys.has('en:count_1')).toBe(false);

    // Core game instructions & gentle praise
    expect(keys.has('id:instr_tap_greet')).toBe(true);
    expect(keys.has('en:instr_tap_greet')).toBe(true);
    expect(keys.has('id:praise_hebat')).toBe(true);
    expect(keys.has('en:praise_hebat')).toBe(true);

    // Bedtime cues specifically use Vindemiatrix
    const bedtimeClips = manifest.filter((clip) => clip.key.startsWith('bedtime_'));
    expect(bedtimeClips.length).toBeGreaterThanOrEqual(2);
    for (const clip of bedtimeClips) {
      expect(clip.voice).toBe('Vindemiatrix');
    }
  });

  it('defines calm acoustic Nusantara BGM_TRACKS targeting lyria-4', () => {
    expect(BGM_TRACKS.length).toBeGreaterThanOrEqual(1);
    for (const track of BGM_TRACKS) {
      expect(track.model).toBe('lyria-4');
      expect(track.filename.endsWith('.mp3')).toBe(true);
      expect(track.prompt.toLowerCase()).toMatch(/nusantara|gamelan|angklung|acoustic|calm/);
    }
  });
});

describe('AudioManager', () => {
  let speakMock: ReturnType<typeof vi.fn>;
  let cancelMock: ReturnType<typeof vi.fn>;
  let originalSpeechSynthesis: SpeechSynthesis | undefined;
  let originalUtterance: typeof SpeechSynthesisUtterance | undefined;

  beforeEach(() => {
    originalSpeechSynthesis = window.speechSynthesis;
    originalUtterance = globalThis.SpeechSynthesisUtterance;

    speakMock = vi.fn((utterance: MockSpeechSynthesisUtterance) => {
      // Trigger onend asynchronously to mimic real speech playback
      setTimeout(() => {
        utterance.onend?.();
      }, 10);
    });
    cancelMock = vi.fn();

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: {
        speak: speakMock,
        cancel: cancelMock,
        paused: false,
        pending: false,
        speaking: false,
      },
    });

    (globalThis as unknown as { SpeechSynthesisUtterance: unknown }).SpeechSynthesisUtterance =
      MockSpeechSynthesisUtterance;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: originalSpeechSynthesis,
    });
    (globalThis as unknown as { SpeechSynthesisUtterance: unknown }).SpeechSynthesisUtterance =
      originalUtterance;
  });

  it('falls back cleanly to Web Speech API (id-ID, rate 0.88) when Audio.play rejects with NotAllowedError', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(
      new DOMException('Autoplay blocked', 'NotAllowedError')
    );

    const manager = new AudioManager();
    await expect(
      manager.speak({ key: 'missing_clip', text: 'Kucing', lang: 'id' })
    ).resolves.toBeUndefined();

    expect(speakMock).toHaveBeenCalledTimes(1);
    const spokenUtterance = speakMock.mock.calls[0][0] as MockSpeechSynthesisUtterance;
    expect(spokenUtterance.text).toBe('Kucing');
    expect(spokenUtterance.lang).toBe('id-ID');
    expect(spokenUtterance.rate).toBe(0.88);
  });

  it('falls back cleanly to Web Speech API (en-US, rate 0.88) when MP3 fails to load', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) {
      queueMicrotask(() => {
        this.dispatchEvent(new Event('error'));
      });
      return Promise.resolve();
    });

    const manager = new AudioManager();
    await expect(
      manager.speak({ key: 'missing_clip', text: 'Hello Island', lang: 'en' })
    ).resolves.toBeUndefined();

    expect(speakMock).toHaveBeenCalledTimes(1);
    const spokenUtterance = speakMock.mock.calls[0][0] as MockSpeechSynthesisUtterance;
    expect(spokenUtterance.text).toBe('Hello Island');
    expect(spokenUtterance.lang).toBe('en-US');
    expect(spokenUtterance.rate).toBe(0.88);
  });

  it('suppresses speech, SFX, and BGM when all channels are muted', async () => {
    const sfxSpy = vi.spyOn(sfxEngine, 'playSfx').mockImplementation(() => {});
    const angklungSpy = vi.spyOn(sfxEngine, 'playAngklungNote').mockImplementation(() => {});
    const bgmStartSpy = vi.spyOn(sfxEngine, 'startProceduralBgm').mockImplementation(() => {});
    const mediaPlaySpy = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();

    const manager = new AudioManager();
    manager.setChannels({ voice: false, bgm: false, sfx: false });

    expect(manager.getChannels()).toEqual({ voice: false, bgm: false, sfx: false });

    await manager.speak({ key: 'vocab_orangutan', text: 'Orangutan', lang: 'id' });
    manager.playSfx('tap');
    manager.playAngklung(0);
    manager.startBgm();

    expect(speakMock).not.toHaveBeenCalled();
    expect(mediaPlaySpy).not.toHaveBeenCalled();
    expect(sfxSpy).not.toHaveBeenCalled();
    expect(angklungSpy).not.toHaveBeenCalled();
    expect(bgmStartSpy).not.toHaveBeenCalled();
    expect(manager.getBgmVolume()).toBe(0);
  });

  it('ducks active BGM volume from 0.2 to 0.06 during speech and restores to 0.2 afterward', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(
      new DOMException('NotAllowedError', 'NotAllowedError')
    );
    const setVolSpy = vi.spyOn(sfxEngine, 'setProceduralBgmVolume').mockImplementation(() => {});
    vi.spyOn(sfxEngine, 'startProceduralBgm').mockImplementation(() => {});

    let releaseSpeech: () => void = () => {};
    speakMock.mockImplementation((utterance: MockSpeechSynthesisUtterance) => {
      releaseSpeech = () => utterance.onend?.();
    });

    const manager = new AudioManager();
    manager.startBgm();
    expect(manager.getBgmVolume()).toBeCloseTo(0.2, 5);

    const speechPromise = manager.speak({ text: 'Halo Nusantara', lang: 'id' });

    // Wait a tick for speech to start and BGM to duck
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(manager.getBgmVolume()).toBeCloseTo(0.06, 5);
    expect(setVolSpy).toHaveBeenCalledWith(0.06);

    releaseSpeech();
    await speechPromise;

    expect(manager.getBgmVolume()).toBeCloseTo(0.2, 5);
    expect(setVolSpy).toHaveBeenLastCalledWith(0.2);
  });

  it('pauses active MP3 voice playback when stopSpeech() or muting voice is called mid-playback', async () => {
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});

    const manager = new AudioManager();
    const firstSpeech = manager.speak({ key: 'vocab_orangutan', text: 'Orangutan', lang: 'id' });
    expect(playSpy).toHaveBeenCalledTimes(1);

    manager.stopSpeech();
    await firstSpeech;
    expect(pauseSpy).toHaveBeenCalled();

    pauseSpy.mockClear();
    const secondSpeech = manager.speak({ key: 'vocab_gajah', text: 'Gajah', lang: 'id' });
    manager.setChannels({ voice: false, bgm: true, sfx: true });
    await secondSpeech;
    expect(pauseSpy).toHaveBeenCalled();
  });

  it('stops procedural BGM when unlock() succeeds in starting MP3 BGM after initial autoplay block', async () => {
    const startProceduralSpy = vi
      .spyOn(sfxEngine, 'startProceduralBgm')
      .mockImplementation(() => {});
    const stopProceduralSpy = vi
      .spyOn(sfxEngine, 'stopProceduralBgm')
      .mockImplementation(() => {});
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockRejectedValueOnce(new DOMException('Autoplay blocked', 'NotAllowedError'))
      .mockResolvedValueOnce();

    const manager = new AudioManager();
    manager.startBgm();

    // Let initial rejected play() settle and trigger procedural fallback
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(startProceduralSpy).toHaveBeenCalledTimes(1);
    expect(stopProceduralSpy).not.toHaveBeenCalled();

    // User gesture unlocks audio and retries MP3 BGM which now succeeds
    manager.unlock();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(playSpy).toHaveBeenCalledTimes(2);
    expect(stopProceduralSpy).toHaveBeenCalledTimes(1);
  });
});
