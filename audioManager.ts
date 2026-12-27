import type { Language } from '../types/game';
import {
  playAngklungNote,
  playSfx as playSfxEngine,
  setProceduralBgmVolume,
  startProceduralBgm,
  stopProceduralBgm,
  unlockAudioContext,
  type SfxKind,
} from './sfxEngine';

export interface AudioChannels {
  voice: boolean;
  bgm: boolean;
  sfx: boolean;
}

const DEFAULT_BGM_VOLUME = 0.2;
const DUCKED_BGM_VOLUME = 0.06;
const WEB_SPEECH_RATE = 0.88;
const DEFAULT_BGM_SRC = '/audio/bgm/nusantara-calm.mp3';

export class AudioManager {
  private channels: AudioChannels = { voice: true, bgm: true, sfx: true };
  private bgmActive = false;
  private isSpeaking = false;
  private speechToken = 0;
  private bgmAudio: HTMLAudioElement | null = null;
  private activeVoiceAudio: HTMLAudioElement | null = null;
  private activeVoiceCleanup: (() => void) | null = null;

  unlock(): void {
    unlockAudioContext();
    if (this.bgmActive && this.channels.bgm && !this.bgmAudio) {
      this.beginBgmPlayback();
    }
  }

  setChannels(channels: AudioChannels): void {
    const prevBgm = this.channels.bgm;
    this.channels = {
      voice: Boolean(channels.voice),
      bgm: Boolean(channels.bgm),
      sfx: Boolean(channels.sfx),
    };

    if (!this.channels.voice) {
      this.stopSpeech();
    }

    if (!this.channels.bgm) {
      this.pauseBgmOutput();
    } else if (!prevBgm && this.bgmActive) {
      this.beginBgmPlayback();
    } else {
      this.applyBgmVolume();
    }
  }

  getChannels(): AudioChannels {
    return { ...this.channels };
  }

  getBgmVolume(): number {
    if (!this.bgmActive || !this.channels.bgm) {
      return 0;
    }
    return this.isSpeaking ? DUCKED_BGM_VOLUME : DEFAULT_BGM_VOLUME;
  }

  async speak(opts: { key?: string; text: string; lang: Language }): Promise<void> {
    if (!this.channels.voice) {
      return;
    }

    this.stopSpeech();
    const token = ++this.speechToken;
    this.isSpeaking = true;
    this.applyBgmVolume();

    try {
      let playedMp3 = false;
      if (opts.key) {
        playedMp3 = await this.tryPlayVoiceMp3(opts.lang, opts.key, token);
      }

      if (!playedMp3 && token === this.speechToken && this.channels.voice) {
        await this.speakWithWebSpeech(opts.text, opts.lang, token);
      }
    } catch {
      // Never throw unhandled rejections from audio playback
    } finally {
      if (token === this.speechToken) {
        this.isSpeaking = false;
        this.applyBgmVolume();
      }
    }
  }

  stopSpeech(): void {
    this.speechToken += 1;

    if (this.activeVoiceAudio) {
      try {
        this.activeVoiceAudio.pause();
        this.activeVoiceAudio.currentTime = 0;
      } catch {
        // Ignore media reset errors in mocked/jsdom environments
      }
      this.activeVoiceAudio = null;
    }

    if (this.activeVoiceCleanup) {
      this.activeVoiceCleanup();
      this.activeVoiceCleanup = null;
    }

    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speechSynthesis cancel errors
      }
    }

    if (this.isSpeaking) {
      this.isSpeaking = false;
      this.applyBgmVolume();
    }
  }

  playSfx(kind: SfxKind): void {
    if (!this.channels.sfx) return;
    playSfxEngine(kind);
  }

  playAngklung(noteIndex: number): void {
    if (!this.channels.sfx) return;
    playAngklungNote(noteIndex);
  }

  startBgm(): void {
    this.bgmActive = true;
    if (!this.channels.bgm) {
      return;
    }
    this.beginBgmPlayback();
  }

  stopBgm(): void {
    this.bgmActive = false;
    this.pauseBgmOutput();
  }

  private beginBgmPlayback(): void {
    if (!this.channels.bgm || !this.bgmActive) return;

    const targetVolume = this.getBgmVolume();
    if (typeof Audio === 'undefined') {
      startProceduralBgm(targetVolume);
      return;
    }

    try {
      if (!this.bgmAudio) {
        const audio = new Audio(DEFAULT_BGM_SRC);
        audio.loop = true;
        audio.volume = targetVolume;
        audio.addEventListener('error', () => {
          if (this.bgmAudio === audio) {
            this.bgmAudio = null;
          }
          if (this.bgmActive && this.channels.bgm) {
            startProceduralBgm(this.getBgmVolume());
          }
        });
        this.bgmAudio = audio;
      } else {
        this.bgmAudio.volume = targetVolume;
      }

      const audio = this.bgmAudio;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (this.bgmAudio === audio) {
              stopProceduralBgm();
            }
          })
          .catch(() => {
            // Autoplay lock or missing MP3: gracefully fall back to procedural BGM
            if (this.bgmAudio === audio) {
              this.bgmAudio = null;
            }
            if (this.bgmActive && this.channels.bgm) {
              startProceduralBgm(this.getBgmVolume());
            }
          });
      } else {
        stopProceduralBgm();
      }
    } catch {
      this.bgmAudio = null;
      startProceduralBgm(targetVolume);
    }
  }

  private pauseBgmOutput(): void {
    if (this.bgmAudio) {
      try {
        this.bgmAudio.pause();
      } catch {
        // Ignore pause errors
      }
      this.bgmAudio = null;
    }
    stopProceduralBgm();
  }

  private applyBgmVolume(): void {
    const vol = this.getBgmVolume();
    if (this.bgmAudio) {
      try {
        this.bgmAudio.volume = vol;
      } catch {
        // Ignore volume errors
      }
    }
    if (this.bgmActive && this.channels.bgm) {
      setProceduralBgmVolume(vol);
    }
  }

  private tryPlayVoiceMp3(lang: Language, key: string, token: number): Promise<boolean> {
    if (typeof Audio === 'undefined') {
      return Promise.resolve(false);
    }

    return new Promise<boolean>((resolve) => {
      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(ok);
      };

      const candidates = [`/audio/${lang}/${key}.mp3`, `/audio/${lang}/${key}.wav`];
      let idx = 0;
      const audio = new Audio();
      this.activeVoiceAudio = audio;

      const onEnded = () => {
        if (settled) return;
        finish(true);
      };
      const onError = () => {
        if (settled) return;
        idx += 1;
        if (idx < candidates.length && token === this.speechToken) {
          audio.src = candidates[idx];
          try {
            const retry = audio.play();
            if (retry && typeof retry.catch === 'function') {
              retry.catch(() => onError());
            }
          } catch {
            onError();
          }
          return;
        }
        finish(false);
      };

      const cleanup = () => {
        audio.removeEventListener('ended', onEnded);
        audio.removeEventListener('error', onError);
        if (this.activeVoiceAudio === audio) {
          this.activeVoiceAudio = null;
        }
        if (this.activeVoiceCleanup === cancelAndResolve) {
          this.activeVoiceCleanup = null;
        }
      };

      const cancelAndResolve = () => {
        try {
          audio.pause();
          audio.currentTime = 0;
        } catch {
          // Ignore media reset errors in mocked/jsdom environments
        }
        finish(true);
      };

      this.activeVoiceCleanup = cancelAndResolve;
      audio.addEventListener('ended', onEnded);
      audio.addEventListener('error', onError);
      audio.src = candidates[0];

      if (token !== this.speechToken) {
        finish(true);
        return;
      }

      try {
        const playResult = audio.play();
        if (playResult && typeof playResult.catch === 'function') {
          playResult.catch(() => {
            finish(false);
          });
        }
      } catch {
        finish(false);
      }
    });
  }

  private speakWithWebSpeech(text: string, lang: Language, token: number): Promise<void> {
    if (
      typeof window === 'undefined' ||
      !window.speechSynthesis ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      return Promise.resolve();
    }

    return new Promise<void>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        if (this.activeVoiceCleanup === cancelSpeak) {
          this.activeVoiceCleanup = null;
        }
        resolve();
      };

      const cancelSpeak = () => {
        finish();
      };

      if (token !== this.speechToken) {
        finish();
        return;
      }

      this.activeVoiceCleanup = cancelSpeak;

      try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang === 'id' ? 'id-ID' : 'en-US';
        utterance.rate = WEB_SPEECH_RATE;
        utterance.pitch = 1.05;
        utterance.onend = finish;
        utterance.onerror = finish;
        window.speechSynthesis.speak(utterance);
      } catch {
        finish();
      }
    });
  }
}

export const audioManager = new AudioManager();
