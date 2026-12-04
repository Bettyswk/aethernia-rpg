import { haptics } from './haptics';
import { nativeStorage } from './nativeStorage';

export interface ProceduralAudioSettings {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  bgmVolume: number; // 0..1
  sfxVolume: number; // 0..1
}

type Listener = () => void;

const STORAGE_KEY = 'aethernia_procedural_audio_v1';

function loadSettings(): ProceduralAudioSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { bgmEnabled: true, sfxEnabled: true, bgmVolume: 0.45, sfxVolume: 0.8 };
    }
    const parsed = JSON.parse(raw) as Partial<ProceduralAudioSettings>;
    return {
      bgmEnabled: parsed.bgmEnabled !== false,
      sfxEnabled: parsed.sfxEnabled !== false,
      bgmVolume:
        typeof parsed.bgmVolume === 'number' && Number.isFinite(parsed.bgmVolume)
          ? Math.max(0, Math.min(1, parsed.bgmVolume))
          : 0.45,
      sfxVolume:
        typeof parsed.sfxVolume === 'number' && Number.isFinite(parsed.sfxVolume)
          ? Math.max(0, Math.min(1, parsed.sfxVolume))
          : 0.8,
    };
  } catch {
    return { bgmEnabled: true, sfxEnabled: true, bgmVolume: 0.45, sfxVolume: 0.8 };
  }
}

/**
 * Zero-dependency Procedural Web Audio RPG SFX Engine.
 * Synthesizes crisp UI taps, sword/magic attacks, critical hits, ultimate bursts,
 * 4★/5★ gacha reveals, and reward chimes with no external audio files required.
 */
class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private settings: ProceduralAudioSettings = loadSettings();
  private listeners = new Set<Listener>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private commit(next: ProceduralAudioSettings): void {
    this.settings = next;
    nativeStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    this.listeners.forEach((l) => l());
  }

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): ProceduralAudioSettings => this.settings;

  setBgmEnabled(enabled: boolean): void {
    this.commit({ ...this.settings, bgmEnabled: enabled });
  }

  setSfxEnabled(enabled: boolean): void {
    this.commit({ ...this.settings, sfxEnabled: enabled });
  }

  setBgmVolume(vol: number): void {
    const clamped = Math.max(0, Math.min(1, vol));
    this.commit({ ...this.settings, bgmVolume: clamped, bgmEnabled: clamped > 0 ? true : this.settings.bgmEnabled });
  }

  setSfxVolume(vol: number): void {
    const clamped = Math.max(0, Math.min(1, vol));
    this.commit({ ...this.settings, sfxVolume: clamped, sfxEnabled: clamped > 0 ? true : this.settings.sfxEnabled });
  }

  private getEffectiveSfxGain(base = 0.2): number {
    if (!this.settings.sfxEnabled || this.settings.sfxVolume <= 0) return 0;
    return base * this.settings.sfxVolume;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType,
    gainPeak: number,
    delaySec = 0,
  ): void {
    const gainVal = this.getEffectiveSfxGain(gainPeak);
    if (gainVal <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + Math.min(0.015, durationSec * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  /** Crisp UI button tap */
  playUiTap(): void {
    haptics.lightTap();
    this.playTone(620, 880, 0.065, 'triangle', 0.14);
  }

  /** Attack / Critical Hit slash */
  playAttack(isCrit = false): void {
    if (isCrit) {
      haptics.mediumImpact();
      this.playTone(540, 140, 0.11, 'sawtooth', 0.22);
      this.playTone(1046, 1568, 0.14, 'triangle', 0.18, 0.03);
    } else {
      this.playTone(360, 130, 0.085, 'triangle', 0.15);
    }
  }

  /** Dramatic Ultimate Activation burst */
  playUltimate(): void {
    haptics.mediumImpact();
    this.playTone(220, 880, 0.28, 'sawtooth', 0.2);
    this.playTone(440, 1320, 0.34, 'triangle', 0.22, 0.08);
    this.playTone(659.25, 1318.5, 0.4, 'sine', 0.18, 0.15);
  }

  /** Gacha 4★ / 5★ Fanfare */
  playGachaReveal(rarity: 3 | 4 | 5): void {
    if (rarity === 5) {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
        this.playTone(f, f * 1.02, 0.32, 'triangle', 0.22, idx * 0.075);
      });
    } else if (rarity === 4) {
      [440, 554.37, 659.25, 880].forEach((f, idx) => {
        this.playTone(f, f, 0.22, 'triangle', 0.18, idx * 0.065);
      });
    } else {
      this.playTone(480, 620, 0.1, 'sine', 0.12);
    }
  }

  /** Reward / Chest / Achievement chime */
  playReward(): void {
    this.playTone(587.33, 587.33, 0.12, 'triangle', 0.18, 0);
    this.playTone(880, 880, 0.16, 'triangle', 0.2, 0.08);
    this.playTone(1174.66, 1174.66, 0.24, 'sine', 0.22, 0.16);
  }
}

export const audioEngine = new ProceduralAudioEngine();
