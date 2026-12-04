import type { ElementId } from '../data/lore';
import { haptics } from './haptics';
import { nativeStorage } from './nativeStorage';

export interface AudioSettings {
  muted: boolean;
  masterVolume: number; // 0..1
  bgmVolume: number; // 0..1
  sfxVolume: number; // 0..1
  unlocked: boolean;
  bossMode: boolean;
}

type AudioListener = () => void;

const AUDIO_STORAGE_KEY = 'aethernia_audio_settings_v1';

// D Dorian scale frequencies (Hz) for mystical fantasy harp & pad
const D_DORIAN_HARP = [
  293.66, // D4
  329.63, // E4
  349.23, // F4
  440.0,  // A4
  493.88, // B4
  523.25, // C5
  587.33, // D5
  440.0,  // A4
  392.0,  // G4
  349.23, // F4
  329.63, // E4
  440.0,  // A4
  523.25, // C5
  493.88, // B4
  440.0,  // A4
  349.23, // F4
];

const D_DORIAN_CHORDS: number[][] = [
  [146.83, 220.0, 261.63], // Dm7 (D3, A3, C4)
  [130.81, 196.0, 246.94], // Cmaj7 (C3, G3, B3)
  [196.0, 246.94, 293.66], // G (G3, B3, D4)
  [220.0, 261.63, 329.63], // Am (A3, C4, E4)
];

function loadAudioSettings(): Pick<AudioSettings, 'muted' | 'masterVolume' | 'bgmVolume' | 'sfxVolume'> {
  try {
    const raw = localStorage.getItem(AUDIO_STORAGE_KEY);
    if (!raw) return { muted: false, masterVolume: 0.75, bgmVolume: 0.45, sfxVolume: 0.8 };
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      muted: Boolean(parsed.muted),
      masterVolume: typeof parsed.masterVolume === 'number' ? Math.max(0, Math.min(1, parsed.masterVolume)) : 0.75,
      bgmVolume: typeof parsed.bgmVolume === 'number' ? Math.max(0, Math.min(1, parsed.bgmVolume)) : 0.45,
      sfxVolume: typeof parsed.sfxVolume === 'number' ? Math.max(0, Math.min(1, parsed.sfxVolume)) : 0.8,
    };
  } catch {
    return { muted: false, masterVolume: 0.75, bgmVolume: 0.45, sfxVolume: 0.8 };
  }
}

const AUDIO_PATHS = {
  bgmMain: './assets/audio/bgm_main.mp3',
  bgmBoss: './assets/audio/bgm_boss.mp3',
  sfxMagicAttack: './assets/audio/sfx_magic_attack.mp3',
  sfxUltimateGacha: './assets/audio/sfx_ultimate_gacha.mp3',
} as const;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private bgmFilter: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  // Real MP3 Audio Players with automatic Web Audio API Fallback
  private bgmMainAudio: HTMLAudioElement | null = null;
  private bgmBossAudio: HTMLAudioElement | null = null;
  private bgmMainFailed = false;
  private bgmBossFailed = false;
  private sfxMagicTemplate: HTMLAudioElement | null = null;
  private sfxUltGachaTemplate: HTMLAudioElement | null = null;
  private sfxMagicFailed = false;
  private sfxUltGachaFailed = false;
  private activeSfxInstances = new Set<HTMLAudioElement>();
  private audioElementsInitialized = false;

  private listeners = new Set<AudioListener>();
  private settings: AudioSettings;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private lastAttackAt = 0;
  private lastMagicSfxAt = 0;

  constructor() {
    const saved = loadAudioSettings();
    this.settings = {
      ...saved,
      unlocked: false,
      bossMode: false,
    };
  }

  private initHtmlAudio(): void {
    if (this.audioElementsInitialized || typeof window === 'undefined' || typeof Audio === 'undefined') {
      return;
    }
    this.audioElementsInitialized = true;

    this.bgmMainAudio = new Audio(AUDIO_PATHS.bgmMain);
    this.bgmMainAudio.loop = true;
    this.bgmMainAudio.preload = 'auto';
    this.bgmMainAudio.addEventListener('error', () => {
      this.bgmMainFailed = true;
      if (this.settings.unlocked && !this.settings.bossMode) {
        this.startSynthBgmLoop();
      }
    });

    this.bgmBossAudio = new Audio(AUDIO_PATHS.bgmBoss);
    this.bgmBossAudio.loop = true;
    this.bgmBossAudio.preload = 'auto';
    this.bgmBossAudio.addEventListener('error', () => {
      this.bgmBossFailed = true;
      if (this.settings.unlocked && this.settings.bossMode) {
        this.startSynthBgmLoop();
      }
    });

    this.sfxMagicTemplate = new Audio(AUDIO_PATHS.sfxMagicAttack);
    this.sfxMagicTemplate.preload = 'auto';
    this.sfxMagicTemplate.addEventListener('error', () => {
      this.sfxMagicFailed = true;
    });

    this.sfxUltGachaTemplate = new Audio(AUDIO_PATHS.sfxUltimateGacha);
    this.sfxUltGachaTemplate.preload = 'auto';
    this.sfxUltGachaTemplate.addEventListener('error', () => {
      this.sfxUltGachaFailed = true;
    });

    this.applyHtmlAudioVolumes();
  }

  private getEffectiveBgmVolume(): number {
    return this.settings.muted
      ? 0
      : Math.max(0, Math.min(1, this.settings.masterVolume * this.settings.bgmVolume));
  }

  private getEffectiveSfxVolume(): number {
    return this.settings.muted
      ? 0
      : Math.max(0, Math.min(1, this.settings.masterVolume * this.settings.sfxVolume));
  }

  private applyHtmlAudioVolumes(): void {
    const bgmVol = this.getEffectiveBgmVolume();
    const sfxVol = this.getEffectiveSfxVolume();
    if (this.bgmMainAudio) {
      this.bgmMainAudio.volume = bgmVol;
      this.bgmMainAudio.muted = this.settings.muted;
    }
    if (this.bgmBossAudio) {
      this.bgmBossAudio.volume = bgmVol;
      this.bgmBossAudio.muted = this.settings.muted;
    }
    this.activeSfxInstances.forEach((inst) => {
      inst.volume = sfxVol;
      inst.muted = this.settings.muted;
    });
  }

  private playOverlappingMp3Sfx(template: HTMLAudioElement | null, failed: boolean): boolean {
    if (this.settings.muted) return true; // Muted: treat as handled silently
    this.initHtmlAudio();
    if (failed || !template) return false;
    try {
      const clone = template.cloneNode(true) as HTMLAudioElement;
      clone.volume = this.getEffectiveSfxVolume();
      clone.muted = this.settings.muted;
      this.activeSfxInstances.add(clone);
      const cleanup = () => {
        this.activeSfxInstances.delete(clone);
      };
      clone.addEventListener('ended', cleanup, { once: true });
      clone.addEventListener('error', cleanup, { once: true });
      const playPromise = clone.play();
      if (playPromise) {
        playPromise.catch(() => {
          cleanup();
        });
      }
      return true;
    } catch {
      return false;
    }
  }

  subscribe = (listener: AudioListener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): AudioSettings => {
    return this.settings;
  };

  private emit(): void {
    this.settings = { ...this.settings };
    nativeStorage.setItem(
      AUDIO_STORAGE_KEY,
      JSON.stringify({
        muted: this.settings.muted,
        masterVolume: this.settings.masterVolume,
        bgmVolume: this.settings.bgmVolume,
        sfxVolume: this.settings.sfxVolume,
      }),
    );
    this.listeners.forEach((l) => l());
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.bgmGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      // Warm 800Hz Lowpass Filter for BGM
      this.bgmFilter = this.ctx.createBiquadFilter();
      this.bgmFilter.type = 'lowpass';
      this.bgmFilter.frequency.value = 800;
      this.bgmFilter.Q.value = 0.7;

      this.bgmFilter.connect(this.bgmGain);
      this.bgmGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Pre-generate 0.5s white noise buffer for blade slashes & explosions
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.5);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;

      this.applyGains();
    }
    return this.ctx;
  }

  private applyGains(): void {
    this.applyHtmlAudioVolumes();
    if (!this.ctx || !this.masterGain || !this.bgmGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const master = this.settings.muted ? 0 : this.settings.masterVolume;
    this.masterGain.gain.setTargetAtTime(master, now, 0.02);
    this.bgmGain.gain.setTargetAtTime(this.settings.bgmVolume, now, 0.02);
    this.sfxGain.gain.setTargetAtTime(this.settings.sfxVolume, now, 0.02);
  }

  unlockAudio(): void {
    this.initHtmlAudio();
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume();
    }
    if (!this.settings.unlocked) {
      this.settings.unlocked = true;
      this.emit();
    }
    this.startBgmLoop();
  }

  toggleMute(): void {
    this.unlockAudio();
    this.settings.muted = !this.settings.muted;
    this.applyGains();
    this.emit();
  }

  setMasterVolume(val: number): void {
    this.unlockAudio();
    this.settings.masterVolume = Math.max(0, Math.min(1, val));
    if (this.settings.masterVolume > 0 && this.settings.muted) this.settings.muted = false;
    this.applyGains();
    this.emit();
  }

  setBgmVolume(val: number): void {
    this.unlockAudio();
    this.settings.bgmVolume = Math.max(0, Math.min(1, val));
    this.applyGains();
    this.emit();
  }

  setSfxVolume(val: number): void {
    this.unlockAudio();
    this.settings.sfxVolume = Math.max(0, Math.min(1, val));
    this.applyGains();
    this.emit();
  }

  setBossMode(isBoss: boolean): void {
    if (this.settings.bossMode === isBoss) return;
    this.settings.bossMode = isBoss;
    this.emit();
    if (this.settings.unlocked) {
      this.stopBgmLoop();
      this.startBgmLoop();
    }
  }

  // =========================================================================
  // BGM Audio Player (Real MP3 Loop + Web Audio API Fallback)
  // =========================================================================

  startBgmLoop(): void {
    this.initHtmlAudio();
    const wantBoss = this.settings.bossMode;
    const activeAudio = wantBoss ? this.bgmBossAudio : this.bgmMainAudio;
    const inactiveAudio = wantBoss ? this.bgmMainAudio : this.bgmBossAudio;
    const activeFailed = wantBoss ? this.bgmBossFailed : this.bgmMainFailed;

    if (inactiveAudio && !inactiveAudio.paused) {
      inactiveAudio.pause();
      inactiveAudio.currentTime = 0;
    }

    if (activeAudio && !activeFailed) {
      this.stopSynthBgmLoop();
      activeAudio.volume = this.getEffectiveBgmVolume();
      activeAudio.muted = this.settings.muted;
      if (activeAudio.paused) {
        const p = activeAudio.play();
        if (p) {
          p.catch(() => {
            // Browser blocked autoplay or asset error -> silently fall back to Web Audio synth
            if (this.ctx?.state === 'running') {
              this.startSynthBgmLoop();
            }
          });
        }
      }
      return;
    }

    // Fallback to procedural D Dorian Web Audio API BGM
    this.startSynthBgmLoop();
  }

  private startSynthBgmLoop(): void {
    if (this.bgmTimer !== null) return;
    const stepMs = this.settings.bossMode ? 225 : 290;
    this.bgmTimer = window.setInterval(() => {
      this.tickBgmStep();
    }, stepMs);
  }

  private stopSynthBgmLoop(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  stopBgmLoop(): void {
    this.stopSynthBgmLoop();
    if (this.bgmMainAudio && !this.bgmMainAudio.paused) {
      this.bgmMainAudio.pause();
    }
    if (this.bgmBossAudio && !this.bgmBossAudio.paused) {
      this.bgmBossAudio.pause();
    }
  }

  private tickBgmStep(): void {
    if (!this.ctx || !this.bgmFilter || this.ctx.state !== 'running' || this.settings.muted) return;
    const now = this.ctx.currentTime;
    const stepIdx = this.bgmStep % 16;

    // 1. Harp Arpeggio Note (Triangle wave)
    const freq = D_DORIAN_HARP[stepIdx];
    const harpOsc = this.ctx.createOscillator();
    const harpGain = this.ctx.createGain();
    harpOsc.type = 'triangle';
    harpOsc.frequency.setValueAtTime(freq, now);

    const harpPeak = this.settings.bossMode ? 0.14 : 0.11;
    harpGain.gain.setValueAtTime(0.001, now);
    harpGain.gain.linearRampToValueAtTime(harpPeak, now + 0.015);
    harpGain.gain.exponentialRampToValueAtTime(0.0008, now + (this.settings.bossMode ? 0.36 : 0.55));

    harpOsc.connect(harpGain);
    harpGain.connect(this.bgmFilter);
    harpOsc.start(now);
    harpOsc.stop(now + 0.6);

    // 2. Soft Background Pad Chord every 4 steps (Sine wave)
    if (stepIdx % 4 === 0) {
      const chord = D_DORIAN_CHORDS[Math.floor(stepIdx / 4) % D_DORIAN_CHORDS.length];
      chord.forEach((cFreq) => {
        if (!this.ctx || !this.bgmFilter) return;
        const padOsc = this.ctx.createOscillator();
        const padGain = this.ctx.createGain();
        padOsc.type = 'sine';
        padOsc.frequency.setValueAtTime(cFreq, now);

        padGain.gain.setValueAtTime(0.001, now);
        padGain.gain.linearRampToValueAtTime(0.06, now + 0.12);
        padGain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);

        padOsc.connect(padGain);
        padGain.connect(this.bgmFilter);
        padOsc.start(now);
        padOsc.stop(now + 1.3);
      });
    }

    // 3. Subtle rhythmic bass pulse during Boss Battles
    if (this.settings.bossMode && stepIdx % 2 === 0) {
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bassOsc.type = 'triangle';
      bassOsc.frequency.setValueAtTime(stepIdx % 4 === 0 ? 73.42 : 110.0, now);
      bassGain.gain.setValueAtTime(0.14, now);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      bassOsc.connect(bassGain);
      bassGain.connect(this.bgmFilter);
      bassOsc.start(now);
      bassOsc.stop(now + 0.18);
    }

    this.bgmStep += 1;
  }

  // =========================================================================
  // Procedural SFX Functions (100% Web Audio API)
  // =========================================================================

  /** Short soft UI click: Triangle wave 600Hz -> 900Hz, 0.05s */
  playClick(): void {
    haptics.lightTap();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.settings.muted) return;
    if (ctx.state === 'suspended') void ctx.resume();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(900, now + 0.05);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /** Classic RPG Twin Chime: B5 (987.77Hz) -> E6 (1318.51Hz) */
  playReward(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.settings.muted) return;
    if (ctx.state === 'suspended') void ctx.resume();

    const now = ctx.currentTime;
    const notes = [
      { freq: 987.77, start: 0, dur: 0.22 },    // B5
      { freq: 1318.51, start: 0.1, dur: 0.42 }, // E6
    ];

    notes.forEach(({ freq, start, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + start);

      gain.gain.setValueAtTime(0.001, now + start);
      gain.gain.linearRampToValueAtTime(0.24, now + start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.02);
    });
  }

  /** Combat Skill & Elemental Reaction SFX: Real MP3 overlapping playback with Web Audio fallback */
  playMagicSkill(element: ElementId = 'fire'): void {
    const nowMs = Date.now();
    if (nowMs - this.lastMagicSfxAt < 110) return;
    this.lastMagicSfxAt = nowMs;

    if (this.playOverlappingMp3Sfx(this.sfxMagicTemplate, this.sfxMagicFailed)) {
      return;
    }
    this.playAttack(element);
  }

  /** Attack & Skill SFX: Filtered White Noise slash + Elemental tone */
  playAttack(element: ElementId = 'fire'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.noiseBuffer || this.settings.muted || ctx.state !== 'running') return;

    const nowMs = Date.now();
    if (nowMs - this.lastAttackAt < 120) return;
    this.lastAttackAt = nowMs;

    const now = ctx.currentTime;

    // 1. Filtered White Noise blade slash
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(element === 'lightning' ? 2800 : 1400, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.11);
    filter.Q.value = 1.6;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.18, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.sfxGain);
    noise.start(now);
    noise.stop(now + 0.13);

    // 2. Elemental Tone Layer
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    let startF = 240;
    let endF = 110;
    let type: OscillatorType = 'triangle';
    let dur = 0.14;

    if (element === 'fire') {
      type = 'sawtooth';
      startF = 190;
      endF = 85;
    } else if (element === 'lightning') {
      type = 'square';
      startF = 1150;
      endF = 440;
      dur = 0.09;
    } else if (element === 'light') {
      type = 'sine';
      startF = 880;
      endF = 660;
      dur = 0.22;
    } else if (element === 'dark') {
      type = 'triangle';
      startF = 260;
      endF = 130;
      dur = 0.22;
    } else if (element === 'water' || element === 'ice') {
      type = 'sine';
      startF = 760;
      endF = 520;
    } else if (element === 'wind') {
      type = 'triangle';
      startF = 560;
      endF = 380;
    }

    osc.type = type;
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(endF, now + dur);

    oGain.gain.setValueAtTime(0.11, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(oGain);
    oGain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /** Weakness Break: Crystal shatter sound */
  playBreak(): void {
    haptics.mediumImpact();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.noiseBuffer || this.settings.muted || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    // Sparkling glass/crystal shards
    const shardFreqs = [1760, 2349, 2960, 1396, 3520];
    shardFreqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const t = now + idx * 0.028;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.72, t + 0.16);
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.2);
    });

    // High-pass crack burst
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2600;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.22, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    noise.connect(hp);
    hp.connect(ng);
    ng.connect(this.sfxGain);
    noise.start(now);
    noise.stop(now + 0.18);
  }

  /** 5★ Ultimate SFX: Real MP3 (sfx_ultimate_gacha.mp3) with 2-Stage Web Audio fallback */
  playUltimate5Star(): void {
    if (this.playOverlappingMp3Sfx(this.sfxUltGachaTemplate, this.sfxUltGachaFailed)) {
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.noiseBuffer || this.settings.muted) return;
    if (ctx.state === 'suspended') void ctx.resume();

    const now = ctx.currentTime;

    // Stage 1 (0.0s -> 1.1s): Rising harmonic power charge synced to 2D Cut-in
    const chargeOsc = ctx.createOscillator();
    const chargeOsc2 = ctx.createOscillator();
    const chargeGain = ctx.createGain();

    chargeOsc.type = 'sine';
    chargeOsc2.type = 'triangle';
    chargeOsc.frequency.setValueAtTime(180, now);
    chargeOsc.frequency.exponentialRampToValueAtTime(980, now + 1.08);
    chargeOsc2.frequency.setValueAtTime(270, now);
    chargeOsc2.frequency.exponentialRampToValueAtTime(1470, now + 1.08);

    chargeGain.gain.setValueAtTime(0.001, now);
    chargeGain.gain.linearRampToValueAtTime(0.22, now + 0.95);
    chargeGain.gain.exponentialRampToValueAtTime(0.001, now + 1.12);

    chargeOsc.connect(chargeGain);
    chargeOsc2.connect(chargeGain);
    chargeGain.connect(this.sfxGain);
    chargeOsc.start(now);
    chargeOsc2.start(now);
    chargeOsc.stop(now + 1.14);
    chargeOsc2.stop(now + 1.14);

    // Stage 2 (1.1s -> 1.65s): Heavy Sub-Bass Explosion + Radiant Impact
    const hitTime = now + 1.08;
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(110, hitTime);
    subOsc.frequency.exponentialRampToValueAtTime(34, hitTime + 0.5);
    subGain.gain.setValueAtTime(0.45, hitTime);
    subGain.gain.exponentialRampToValueAtTime(0.001, hitTime + 0.55);
    subOsc.connect(subGain);
    subGain.connect(this.sfxGain);
    subOsc.start(hitTime);
    subOsc.stop(hitTime + 0.58);

    const boom = ctx.createBufferSource();
    boom.buffer = this.noiseBuffer;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1200, hitTime);
    lp.frequency.exponentialRampToValueAtTime(180, hitTime + 0.42);
    const bGain = ctx.createGain();
    bGain.gain.setValueAtTime(0.32, hitTime);
    bGain.gain.exponentialRampToValueAtTime(0.001, hitTime + 0.45);
    boom.connect(lp);
    lp.connect(bGain);
    bGain.connect(this.sfxGain);
    boom.start(hitTime);
    boom.stop(hitTime + 0.46);
  }

  /** Gacha Pull SFX: Real MP3 for 5★ pulls (with Web Audio fallback), Arpeggio for 3★/4★ */
  playGachaPull(highestRarity: 3 | 4 | 5): void {
    if (highestRarity === 5 && this.playOverlappingMp3Sfx(this.sfxUltGachaTemplate, this.sfxUltGachaFailed)) {
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.settings.muted) return;
    if (ctx.state === 'suspended') void ctx.resume();

    const now = ctx.currentTime;
    const arp = [293.66, 349.23, 440.0, 523.25, 587.33]; // D4 F4 A4 C5 D5
    arp.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const t = now + idx * 0.065;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.24);
    });

    const finaleTime = now + arp.length * 0.065 + 0.04;
    const chord =
      highestRarity === 5
        ? [587.33, 739.99, 880.0, 1174.66, 1760.0] // Grand D Major 5★ Fanfare!
        : highestRarity === 4
          ? [587.33, 880.0, 1046.5] // 4★ Chord
          : [440.0]; // 3★ Single note

    const sustain = highestRarity === 5 ? 1.25 : highestRarity === 4 ? 0.65 : 0.35;

    chord.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const t = finaleTime + (highestRarity === 5 ? idx * 0.035 : 0);
      osc.type = highestRarity === 5 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(highestRarity === 5 ? 0.18 : 0.16, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, t + sustain);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + sustain + 0.05);
    });
  }
}

export const soundEngine = new SoundEngine();
