import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import type { ElementId, WeaponType } from '../data/lore';
import { haptics } from './haptics';
import { nativeStorage } from './nativeStorage';

export type BgmTrackId =
  | 'bgm_title'
  | 'bgm_main'
  | 'bgm_explore'
  | 'bgm_battle'
  | 'bgm_boss'
  | 'bgm_match3'
  | 'bgm_lorelei_aria';

export type RealSfxId =
  | 'sfx_ui_click'
  | 'sfx_gacha_5star'
  | 'sfx_match3_combo'
  | 'sfx_skill_ice_shatter'
  | 'sfx_skill_harp_buff'
  | 'sfx_skill_void_scythe'
  | 'sfx_skill_time_clock'
  | 'sfx_skill_paint_wind'
  | 'sfx_skill_gun_lightning'
  | 'sfx_skill_heavy_fire'
  | 'sfx_magic_attack'
  | 'sfx_ultimate_gacha'
  | 'sfx_ult_sirius';

export type SfxId = RealSfxId | 'sfx_chest_open' | 'sfx_reward' | 'sfx_interact';

export interface BgmTrackMeta {
  id: BgmTrackId;
  titleTh: string;
  titleEn: string;
  sceneTh: string;
  fileUrl: string;
  hasRealFile: boolean;
  hasLyrics?: boolean;
}

export const BGM_TRACK_LIST: BgmTrackMeta[] = [
  {
    id: 'bgm_title',
    titleTh: 'โหมโรงแห่งเอเธอร์เนีย',
    titleEn: 'Aethernia Overture',
    sceneTh: 'หน้าจอเริ่มต้น (Title)',
    fileUrl: './assets/audio/bgm_title.mp3',
    hasRealFile: true,
  },
  {
    id: 'bgm_main',
    titleTh: 'บทเพลงแห่งหอคอยดารา',
    titleEn: 'Astral Sanctum Theme',
    sceneTh: 'เมนูหลัก & กาชา',
    fileUrl: './assets/audio/bgm_main.mp3',
    hasRealFile: true,
  },
  {
    id: 'bgm_explore',
    titleTh: 'เส้นทางผู้บันทึกประวัติศาสตร์',
    titleEn: 'Chronicle of the Wilds',
    sceneTh: 'ฉากสำรวจโลก (Exploration)',
    fileUrl: './assets/audio/bgm_explore.mp3',
    hasRealFile: true,
  },
  {
    id: 'bgm_battle',
    titleTh: 'สมรภูมิแสงดารา',
    titleEn: 'Starlight Skirmish',
    sceneTh: 'สนามรบทั่วไป (Battle)',
    fileUrl: './assets/audio/bgm_battle.mp3',
    hasRealFile: true,
  },
  {
    id: 'bgm_boss',
    titleTh: 'ศึกชี้ชะตาจ้าวอสูร',
    titleEn: 'Eclipse of the Sovereign',
    sceneTh: 'ศึกบอส / หอคอย / มังกรโลก',
    fileUrl: './assets/audio/bgm_boss.mp3',
    hasRealFile: true,
  },
  {
    id: 'bgm_match3',
    titleTh: 'เทศกาลอัญมณีดาราจักร',
    titleEn: 'Starlight Gem Festival',
    sceneTh: 'มินิเกมเรียงเพชร (Match-3)',
    fileUrl: './assets/audio/bgm_match3.mp3',
    hasRealFile: true,
  },
  {
    id: 'bgm_lorelei_aria',
    titleTh: 'บทเพลงไซเรนแห่งดาราจมสมุทร',
    titleEn: 'Siren of the Sunken Stars',
    sceneTh: 'ด่านทดลองลอเรไล / อาณาเขตทะเลลึก',
    fileUrl: './assets/audio/bgm_lorelei_aria.mp3',
    hasRealFile: true,
    hasLyrics: true,
  },
];

export const BGM_TRACK_MAP: Record<BgmTrackId, BgmTrackMeta> = Object.fromEntries(
  BGM_TRACK_LIST.map((t) => [t.id, t]),
) as Record<BgmTrackId, BgmTrackMeta>;

/** Verified registry of real MP3 SFX files present in public/assets/audio/ */
export const REAL_SFX_REGISTRY: Record<RealSfxId, string> = {
  sfx_ui_click: './assets/audio/sfx_ui_click.mp3',
  sfx_gacha_5star: './assets/audio/sfx_gacha_5star.mp3',
  sfx_match3_combo: './assets/audio/sfx_match3_combo.mp3',
  sfx_skill_ice_shatter: './assets/audio/sfx_skill_ice_shatter.mp3',
  sfx_skill_harp_buff: './assets/audio/sfx_skill_harp_buff.mp3',
  sfx_skill_void_scythe: './assets/audio/sfx_skill_void_scythe.mp3',
  sfx_skill_time_clock: './assets/audio/sfx_skill_time_clock.mp3',
  sfx_skill_paint_wind: './assets/audio/sfx_skill_paint_wind.mp3',
  sfx_skill_gun_lightning: './assets/audio/sfx_skill_gun_lightning.mp3',
  sfx_skill_heavy_fire: './assets/audio/sfx_skill_heavy_fire.mp3',
  sfx_magic_attack: './assets/audio/sfx_magic_attack.mp3',
  sfx_ultimate_gacha: './assets/audio/sfx_ultimate_gacha.mp3',
  sfx_ult_sirius: './assets/audio/sfx_ult_sirius.mp3',
};

export const LORELEI_SONG_LYRICS = {
  titleEn: 'Siren of the Sunken Stars',
  titleTh: 'บทเพลงไซเรนแห่งดาราจมสมุทร (เพลงประจำตัว ลอเรไล)',
  storyTh:
    'ณ ก้นบึ้งมหาสมุทรเยือกแข็งใต้หอคอยดารา ลอเรไลเคยขับขานบทเพลงนำทางให้แก่เหล่ากะลาสีผู้หลงทางในคืนไร้จันทร์ แต่เมื่อดาวตกสุริยคราสตกลงสู่ท้องทะเลและแช่แข็งอาณาจักรของเธอ เสียงเพลงของไซเรนจึงกลายเป็นอาณาเขตแห่งกาลเวลาที่คอยปกป้องเศษเสี้ยวแห่งดวงดาวที่จมอยู่ใต้เกลียวคลื่นตลอดกาล...',
  verses: [
    {
      en: 'Beneath the frost where fallen starlight sleeps,\nA silver tide remembers every vow.\nThrough crystal waves the sunken ocean keeps\nThe fading echo of the heavens now.',
      th: 'ณ ใต้ผืนน้ำแข็งที่แสงดาวร่วงหล่นหลับใหล\nกระแสน้ำสีเงินยังคงจดจำทุกคำมั่นสัญญา\nผ่านเกลียวคลื่นผลึกแก้ว มหาสมุทรเบื้องลึกเก็บรักษา\nเสียงสะท้อนอันแผ่วเบาของฟากฟ้าเอาไว้ตราบจนวันนี้',
    },
    {
      en: 'Oh, hear my aria across the frozen deep,\nLet every tempest bow before the sea.\nNo shadow wakes the constellations I keep—\nIn abyssal frost, the stars are safe with me.',
      th: 'โอ้ จงสดับฟังบทเพลงของข้าก้องผ่านห้วงลึกเยือกแข็ง\nให้พายุทุกสายสยบยอมต่อหน้าท้องทะเล\nไม่มีเงามืดใดจะปลุกหมู่ดาวที่ข้าพิทักษ์ไว้ได้—\nท่ามกลางเหมันต์แห่งห้วงสมุทร ดวงดาวจะปลอดภัยเคียงข้างข้า',
    },
  ],
};

export interface ProceduralAudioSettings {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  bgmVolume: number; // 0..1
  sfxVolume: number; // 0..1
  currentBgm: BgmTrackId | null;
  jukeboxPlaying: boolean;
  unlocked: boolean;
}

type Listener = () => void;

const STORAGE_KEY = 'aethernia_procedural_audio_v1';

function loadSettings(): Pick<
  ProceduralAudioSettings,
  'bgmEnabled' | 'sfxEnabled' | 'bgmVolume' | 'sfxVolume'
> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { bgmEnabled: true, sfxEnabled: true, bgmVolume: 0.5, sfxVolume: 0.8 };
    }
    const parsed = JSON.parse(raw) as Partial<ProceduralAudioSettings>;
    return {
      bgmEnabled: parsed.bgmEnabled !== false,
      sfxEnabled: parsed.sfxEnabled !== false,
      bgmVolume:
        typeof parsed.bgmVolume === 'number' && Number.isFinite(parsed.bgmVolume)
          ? Math.max(0, Math.min(1, parsed.bgmVolume))
          : 0.5,
      sfxVolume:
        typeof parsed.sfxVolume === 'number' && Number.isFinite(parsed.sfxVolume)
          ? Math.max(0, Math.min(1, parsed.sfxVolume))
          : 0.8,
    };
  } catch {
    return { bgmEnabled: true, sfxEnabled: true, bgmVolume: 0.5, sfxVolume: 0.8 };
  }
}

/**
 * Hybrid Audio Manager for Aethernia:
 * - Plays real verified MP3 BGM tracks with smooth 700ms dual-deck crossfade.
 * - Decodes real MP3 SFX into Web Audio AudioBuffers for zero-latency Android playback + pitch scaling.
 * - Automatically falls back to Web Audio API synth ONLY for sounds without an MP3 file (zero 404s).
 * - Unlocks AudioContext on first user gesture and pauses/resumes BGM via @capacitor/app appStateChange.
 */
class HybridAudioEngine {
  private ctx: AudioContext | null = null;
  private sfxBus: GainNode | null = null;
  private sfxBuffers = new Map<RealSfxId, AudioBuffer>();
  private sfxInFlight = new Map<RealSfxId, Promise<AudioBuffer | null>>();
  private sfxFailed = new Set<RealSfxId>();
  private lastPlayedAt = new Map<string, number>();

  // Dual HTMLAudioElement decks for smooth BGM crossfade
  private activeDeck: HTMLAudioElement | null = null;
  private fadingDeck: HTMLAudioElement | null = null;
  private crossfadeTimer: number | null = null;
  private pendingBgm: BgmTrackId | null = null;
  private appInBackground = false;
  private lifecycleBound = false;

  private settings: ProceduralAudioSettings;
  private listeners = new Set<Listener>();

  constructor() {
    const saved = loadSettings();
    this.settings = {
      ...saved,
      currentBgm: null,
      jukeboxPlaying: false,
      unlocked: false,
    };
    this.bindLifecycleListeners();
  }

  private bindLifecycleListeners(): void {
    if (this.lifecycleBound || typeof window === 'undefined') return;
    this.lifecycleBound = true;

    const handleFirstGesture = () => {
      this.unlock();
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('touchstart', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('touchstart', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });

    // Web visibility fallback
    document.addEventListener('visibilitychange', () => {
      this.handleAppActiveChange(!document.hidden);
    });

    // Native Android lifecycle via @capacitor/app
    if (Capacitor.isNativePlatform()) {
      try {
        void CapApp.addListener('appStateChange', ({ isActive }) => {
          this.handleAppActiveChange(isActive);
        });
      } catch {
        // Ignore in non-native environments
      }
    }
  }

  private handleAppActiveChange(isActive: boolean): void {
    this.appInBackground = !isActive;
    if (!isActive) {
      if (this.activeDeck && !this.activeDeck.paused) {
        this.activeDeck.pause();
      }
      if (this.fadingDeck && !this.fadingDeck.paused) {
        this.fadingDeck.pause();
      }
      if (this.ctx && this.ctx.state === 'running') {
        void this.ctx.suspend().catch(() => {});
      }
    } else {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      if (this.settings.unlocked && this.settings.bgmEnabled && this.settings.bgmVolume > 0 && this.activeDeck) {
        this.activeDeck.volume = this.getEffectiveBgmGain();
        void this.activeDeck.play().catch(() => {});
      }
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = this.getEffectiveSfxBusGain();
      this.sfxBus.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended' && !this.appInBackground) {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Squared slider-to-gain curve per audio-design skill (true silence at 0) */
  private getEffectiveBgmGain(): number {
    if (!this.settings.bgmEnabled || this.settings.bgmVolume <= 0) return 0;
    const v = this.settings.bgmVolume;
    return Math.min(1, v * v * 0.72);
  }

  private getEffectiveSfxBusGain(): number {
    if (!this.settings.sfxEnabled || this.settings.sfxVolume <= 0) return 0;
    const v = this.settings.sfxVolume;
    return Math.min(1, v * v);
  }

  private syncBusVolumes(): void {
    if (this.sfxBus && this.ctx) {
      this.sfxBus.gain.setTargetAtTime(this.getEffectiveSfxBusGain(), this.ctx.currentTime, 0.02);
    }
    if (this.activeDeck) {
      const target = this.getEffectiveBgmGain();
      this.activeDeck.volume = target;
      if (target <= 0.001) {
        this.activeDeck.pause();
      } else if (this.settings.unlocked && !this.appInBackground && this.activeDeck.paused) {
        void this.activeDeck.play().catch(() => {});
      }
    }
  }

  private commit(next: ProceduralAudioSettings, persist = true): void {
    this.settings = next;
    if (persist) {
      nativeStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          bgmEnabled: next.bgmEnabled,
          sfxEnabled: next.sfxEnabled,
          bgmVolume: next.bgmVolume,
          sfxVolume: next.sfxVolume,
        }),
      );
    }
    this.syncBusVolumes();
    this.listeners.forEach((l) => l());
  }

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): ProceduralAudioSettings => this.settings;

  unlock(): void {
    this.ensureContext();
    if (!this.settings.unlocked) {
      this.commit({ ...this.settings, unlocked: true }, false);
    }
    if (this.pendingBgm) {
      const track = this.pendingBgm;
      this.pendingBgm = null;
      this.playBgm(track, { force: true });
    } else if (this.activeDeck && this.settings.bgmEnabled && this.settings.bgmVolume > 0 && !this.appInBackground) {
      this.activeDeck.volume = this.getEffectiveBgmGain();
      void this.activeDeck.play().catch(() => {});
    }
  }

  setBgmEnabled(enabled: boolean): void {
    this.commit({ ...this.settings, bgmEnabled: enabled });
    if (enabled && this.settings.currentBgm && !this.activeDeck) {
      this.playBgm(this.settings.currentBgm, { force: true });
    }
  }

  setSfxEnabled(enabled: boolean): void {
    this.commit({ ...this.settings, sfxEnabled: enabled });
  }

  setBgmVolume(vol: number): void {
    const clamped = Math.max(0, Math.min(1, vol));
    this.commit({
      ...this.settings,
      bgmVolume: clamped,
      bgmEnabled: clamped > 0 ? true : this.settings.bgmEnabled,
    });
  }

  setSfxVolume(vol: number): void {
    const clamped = Math.max(0, Math.min(1, vol));
    this.commit({
      ...this.settings,
      sfxVolume: clamped,
      sfxEnabled: clamped > 0 ? true : this.settings.sfxEnabled,
    });
  }

  toggleMuteAll(): void {
    const anyOn = this.settings.bgmEnabled || this.settings.sfxEnabled;
    this.commit({
      ...this.settings,
      bgmEnabled: !anyOn,
      sfxEnabled: !anyOn,
    });
  }

  // =========================================================================
  // BGM Crossfade Engine (7 Verified Real MP3 Tracks)
  // =========================================================================
  playBgm(trackId: BgmTrackId, opts?: { force?: boolean; isJukebox?: boolean }): void {
    const isJukebox = Boolean(opts?.isJukebox);
    if (!isJukebox && this.settings.jukeboxPlaying && !opts?.force) {
      return; // Respect manual Jukebox selection until user stops it
    }
    if (this.settings.currentBgm === trackId && !opts?.force && this.activeDeck && !this.activeDeck.paused) {
      return;
    }

    const meta = BGM_TRACK_MAP[trackId];
    if (!meta) return;

    this.commit(
      {
        ...this.settings,
        currentBgm: trackId,
        jukeboxPlaying: isJukebox ? true : this.settings.jukeboxPlaying && !opts?.force,
      },
      false,
    );

    if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
    if (!this.settings.unlocked) {
      this.pendingBgm = trackId;
      return;
    }

    const targetVol = this.getEffectiveBgmGain();
    const nextDeck = new Audio(meta.fileUrl);
    nextDeck.loop = true;
    nextDeck.preload = 'auto';
    nextDeck.volume = 0;

    if (this.crossfadeTimer !== null) {
      window.clearInterval(this.crossfadeTimer);
      this.crossfadeTimer = null;
    }
    if (this.fadingDeck) {
      this.fadingDeck.pause();
      this.fadingDeck.src = '';
      this.fadingDeck = null;
    }

    const prevDeck = this.activeDeck;
    this.fadingDeck = prevDeck;
    this.activeDeck = nextDeck;

    if (targetVol > 0.001 && !this.appInBackground) {
      void nextDeck.play().catch(() => {
        this.pendingBgm = trackId;
      });
    }

    const prevStartVol = prevDeck ? prevDeck.volume : 0;
    const steps = 20; // 20 × 35ms = 700ms crossfade
    let step = 0;

    this.crossfadeTimer = window.setInterval(() => {
      step += 1;
      const t = Math.min(1, step / steps);
      const liveTarget = this.getEffectiveBgmGain();
      if (this.activeDeck === nextDeck) {
        nextDeck.volume = Math.max(0, Math.min(1, liveTarget * t));
      }
      if (prevDeck) {
        prevDeck.volume = Math.max(0, Math.min(1, prevStartVol * (1 - t)));
      }
      if (t >= 1) {
        if (this.crossfadeTimer !== null) {
          window.clearInterval(this.crossfadeTimer);
          this.crossfadeTimer = null;
        }
        if (prevDeck) {
          prevDeck.pause();
          prevDeck.src = '';
        }
        if (this.fadingDeck === prevDeck) {
          this.fadingDeck = null;
        }
      }
    }, 35);
  }

  stopJukebox(): void {
    this.commit({ ...this.settings, jukeboxPlaying: false }, false);
  }

  // =========================================================================
  // Low-Latency AudioBuffer SFX Loader & Player + Synth Fallback
  // =========================================================================
  private loadSfxBuffer(id: RealSfxId): Promise<AudioBuffer | null> {
    if (this.sfxBuffers.has(id)) return Promise.resolve(this.sfxBuffers.get(id)!);
    if (this.sfxFailed.has(id)) return Promise.resolve(null);
    const existing = this.sfxInFlight.get(id);
    if (existing) return existing;

    const ctx = this.ensureContext();
    if (!ctx) return Promise.resolve(null);
    const url = REAL_SFX_REGISTRY[id];

    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((arr) => ctx.decodeAudioData(arr))
      .then((buf) => {
        this.sfxBuffers.set(id, buf);
        this.sfxInFlight.delete(id);
        return buf;
      })
      .catch(() => {
        this.sfxFailed.add(id);
        this.sfxInFlight.delete(id);
        return null;
      });

    this.sfxInFlight.set(id, promise);
    return promise;
  }

  private isThrottled(key: string, minGapMs: number): boolean {
    const now = performance.now();
    const prev = this.lastPlayedAt.get(key) ?? 0;
    if (now - prev < minGapMs) return true;
    this.lastPlayedAt.set(key, now);
    return false;
  }

  private playBufferSfx(
    id: RealSfxId,
    opts?: { playbackRate?: number; gain?: number; minGapMs?: number; fallback?: () => void },
  ): void {
    if (!this.settings.sfxEnabled || this.settings.sfxVolume <= 0 || this.appInBackground) return;
    if (this.isThrottled(id, opts?.minGapMs ?? 45)) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) {
      opts?.fallback?.();
      return;
    }

    const cached = this.sfxBuffers.get(id);
    if (cached) {
      this.playDecodedBuffer(ctx, cached, opts?.playbackRate ?? 1.0, opts?.gain ?? 0.85);
      return;
    }

    // Trigger lazy decode for subsequent plays; play crisp fallback immediately on first tap
    void this.loadSfxBuffer(id).then((buf) => {
      if (buf && !opts?.fallback) {
        this.playDecodedBuffer(ctx, buf, opts?.playbackRate ?? 1.0, opts?.gain ?? 0.85);
      }
    });
    opts?.fallback?.();
  }

  private playDecodedBuffer(
    ctx: AudioContext,
    buffer: AudioBuffer,
    playbackRate: number,
    gainScale: number,
  ): void {
    if (!this.sfxBus) return;
    const src = ctx.createBufferSource();
    const g = ctx.createGain();
    src.buffer = buffer;
    src.playbackRate.value = Math.max(0.5, Math.min(2.0, playbackRate));
    g.gain.value = Math.max(0, Math.min(1.2, gainScale));
    src.connect(g);
    g.connect(this.sfxBus);
    src.start(0);
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType,
    gainPeak: number,
    delaySec = 0,
  ): void {
    if (!this.settings.sfxEnabled || this.settings.sfxVolume <= 0 || this.appInBackground) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.015, durationSec * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  // =========================================================================
  // Public SFX Methods (Wired to Real MP3s + Synth Fallback)
  // =========================================================================

  /** Crisp UI button tap -> sfx_ui_click.mp3 */
  playUiTap(): void {
    haptics.lightTap();
    this.playBufferSfx('sfx_ui_click', {
      playbackRate: 0.98 + Math.random() * 0.04,
      gain: 0.72,
      minGapMs: 40,
      fallback: () => this.playTone(620, 880, 0.065, 'triangle', 0.14),
    });
  }

  /** Match-3 combo chime -> sfx_match3_combo.mp3 with rising pitch per combo! */
  playMatch3Combo(comboCount = 1): void {
    const clampedCombo = Math.max(1, Math.min(10, comboCount));
    const rate = Math.min(1.65, 1.0 + (clampedCombo - 1) * 0.085);
    if (clampedCombo >= 2) haptics.lightTap();
    this.playBufferSfx('sfx_match3_combo', {
      playbackRate: rate,
      gain: 0.85,
      minGapMs: 55,
      fallback: () => {
        const base = 523.25 * rate;
        this.playTone(base, base * 1.25, 0.12, 'triangle', 0.18);
      },
    });
  }

  /** Hero Skill & Ultimate SFX mapped across all 25 heroes by heroId, element, and weaponType */
  playHeroSkillSfx(
    heroId: string,
    element: ElementId,
    weaponType?: WeaponType,
    isUltimate = false,
  ): void {
    const id = heroId.toLowerCase();
    let sfx: RealSfxId;

    if (id === 'astrea') {
      if (isUltimate) {
        this.playAstreaUltimateSfx();
        return;
      }
      sfx = 'sfx_skill_gun_lightning';
    } else if (id === 'aurora') {
      sfx = 'sfx_skill_time_clock';
    } else if (id === 'cassandra' || id === 'lorelei') {
      sfx = 'sfx_skill_ice_shatter';
    } else if (
      id === 'seraphine' ||
      id === 'lyra' ||
      id === 'sylphia' ||
      id === 'lilith' ||
      id === 'aurelia'
    ) {
      sfx = 'sfx_skill_harp_buff';
    } else if (id === 'raven' || id === 'mordred' || id === 'vesper') {
      sfx = 'sfx_skill_void_scythe';
    } else if (id === 'iris' || id === 'fenris' || id === 'orion') {
      sfx = 'sfx_skill_paint_wind';
    } else if (
      id === 'kai' ||
      id === 'electra' ||
      id === 'timmy' ||
      id === 'serena' ||
      id === 'roland'
    ) {
      sfx = 'sfx_skill_gun_lightning';
    } else if (
      id === 'kyle' ||
      id === 'caleb' ||
      id === 'gustav' ||
      id === 'luciana' ||
      id === 'vulcan' ||
      id === 'mia'
    ) {
      sfx = 'sfx_skill_heavy_fire';
    } else if (element === 'ice' || element === 'water') {
      sfx = 'sfx_skill_ice_shatter';
    } else if (element === 'dark') {
      sfx = 'sfx_skill_void_scythe';
    } else if (element === 'wind') {
      sfx = 'sfx_skill_paint_wind';
    } else if (element === 'lightning' || weaponType === 'ranged') {
      sfx = 'sfx_skill_gun_lightning';
    } else if (element === 'light') {
      sfx = 'sfx_skill_harp_buff';
    } else if (element === 'fire' || element === 'earth' || weaponType === 'greatsword') {
      sfx = 'sfx_skill_heavy_fire';
    } else {
      sfx = 'sfx_magic_attack';
    }

    if (isUltimate) haptics.mediumImpact();
    const jitter = (isUltimate ? 0.96 : 0.98) + Math.random() * 0.05;
    this.playBufferSfx(sfx, {
      playbackRate: jitter,
      gain: isUltimate ? 0.95 : 0.78,
      minGapMs: 65,
      fallback: () => this.playAttack(isUltimate),
    });
  }

  /** Basic Attack / Critical Hit -> sfx_magic_attack.mp3 */
  playAttack(isCrit = false): void {
    if (isCrit) haptics.mediumImpact();
    this.playBufferSfx('sfx_magic_attack', {
      playbackRate: isCrit ? 1.12 + Math.random() * 0.05 : 0.95 + Math.random() * 0.08,
      gain: isCrit ? 0.85 : 0.6,
      minGapMs: 70,
      fallback: () => {
        if (isCrit) {
          this.playTone(540, 140, 0.11, 'sawtooth', 0.22);
          this.playTone(1046, 1568, 0.14, 'triangle', 0.18, 0.03);
        } else {
          this.playTone(360, 130, 0.085, 'triangle', 0.15);
        }
      },
    });
  }

  /** Astrea MYTHIC Ultimate SFX (sfx_ult_astrea.mp3 if added, else Mythic Celestial Harmonic Synth) */
  playAstreaUltimateSfx(): void {
    if (!this.settings.sfxEnabled || this.settings.sfxVolume <= 0 || this.appInBackground) return;
    if (this.isThrottled('sfx_ult_astrea', 200)) return;
    haptics.mediumImpact();
    // Play cosmic harmonic chord + laser sweep immediately (zero 404 when sfx_ult_astrea.mp3 is not on disk)
    this.playBufferSfx('sfx_gacha_5star', {
      playbackRate: 0.92,
      gain: 0.85,
      minGapMs: 180,
      fallback: () => {
        const notes = [293.66, 440, 587.33, 880, 1174.66, 1760];
        notes.forEach((f, idx) => {
          this.playTone(f, f * 1.06, 0.48, idx % 2 === 0 ? 'triangle' : 'sine', 0.2, idx * 0.055);
        });
      },
    });
    this.playTone(180, 960, 0.38, 'sawtooth', 0.16, 0.05);
    this.playTone(1318.5, 2637, 0.55, 'sine', 0.18, 0.18);
  }

  /** Dramatic Ultimate Activation burst -> sfx_ultimate_gacha.mp3 */
  playUltimate(): void {
    haptics.mediumImpact();
    this.playBufferSfx('sfx_ultimate_gacha', {
      playbackRate: 1.0,
      gain: 0.9,
      minGapMs: 120,
      fallback: () => {
        this.playTone(220, 880, 0.28, 'sawtooth', 0.2);
        this.playTone(440, 1320, 0.34, 'triangle', 0.22, 0.08);
        this.playTone(659.25, 1318.5, 0.4, 'sine', 0.18, 0.15);
      },
    });
  }

  /** MYTHIC Sirius Ultimate SFX -> sfx_ult_sirius.mp3 with Void Eclipse synth fallback */
  playSiriusUltimateSfx(): void {
    haptics.heavyImpact();
    this.playBufferSfx('sfx_ult_sirius', {
      playbackRate: 1.0,
      gain: 0.95,
      minGapMs: 250,
      fallback: () => {
        this.playBufferSfx('sfx_skill_void_scythe', {
          playbackRate: 0.82,
          gain: 0.9,
          fallback: () => {
            this.playTone(180, 620, 0.35, 'sawtooth', 0.22);
            this.playTone(311.13, 932.33, 0.45, 'triangle', 0.2, 0.08);
          },
        });
      },
    });
  }

  /** Gacha 4★ / 5★ Fanfare -> sfx_gacha_5star.mp3 for 5★ */
  playGachaReveal(rarity: 3 | 4 | 5): void {
    if (rarity === 5) {
      haptics.mediumImpact();
      this.playBufferSfx('sfx_gacha_5star', {
        playbackRate: 1.0,
        gain: 0.95,
        minGapMs: 150,
        fallback: () => {
          [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
            this.playTone(f, f * 1.02, 0.32, 'triangle', 0.22, idx * 0.075);
          });
        },
      });
    } else if (rarity === 4) {
      this.playBufferSfx('sfx_ultimate_gacha', {
        playbackRate: 1.15,
        gain: 0.72,
        minGapMs: 120,
        fallback: () => {
          [440, 554.37, 659.25, 880].forEach((f, idx) => {
            this.playTone(f, f, 0.22, 'triangle', 0.18, idx * 0.065);
          });
        },
      });
    } else {
      this.playBufferSfx('sfx_ui_click', {
        playbackRate: 1.1,
        gain: 0.6,
        minGapMs: 60,
        fallback: () => this.playTone(480, 620, 0.1, 'sine', 0.12),
      });
    }
  }

  /** Chest Open / Reward / Achievement chime (Procedural Synth — zero 404) */
  playReward(): void {
    if (this.isThrottled('sfx_reward', 90)) return;
    this.playTone(587.33, 587.33, 0.12, 'triangle', 0.18, 0);
    this.playTone(880, 880, 0.16, 'triangle', 0.2, 0.08);
    this.playTone(1174.66, 1174.66, 0.24, 'sine', 0.22, 0.16);
  }

  /** Exploration Chest Open sparkle (Procedural Synth — zero 404) */
  playChestOpen(): void {
    if (this.isThrottled('sfx_chest_open', 140)) return;
    haptics.lightTap();
    this.playTone(440, 659.25, 0.11, 'triangle', 0.18, 0);
    this.playTone(659.25, 880, 0.14, 'triangle', 0.2, 0.07);
    this.playTone(1046.5, 1318.5, 0.24, 'sine', 0.22, 0.14);
  }

  /** Exploration Anchor / Rune Switch / Portal interaction (Procedural Synth — zero 404) */
  playInteract(): void {
    if (this.isThrottled('sfx_interact', 120)) return;
    haptics.lightTap();
    this.playTone(523.25, 783.99, 0.12, 'sine', 0.16, 0);
    this.playTone(783.99, 1046.5, 0.16, 'triangle', 0.14, 0.06);
  }
}

export const audioEngine = new HybridAudioEngine();
