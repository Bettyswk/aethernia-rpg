import { nativeStorage } from './nativeStorage';

export type GraphicsQuality = 'low' | 'medium' | 'high' | 'custom';
export type TargetFps = 30 | 60;
export type ResolutionScale = 0.75 | 1.0 | 1.5;
export type ParticleDensity = 'off' | 'low' | 'full';
export type DamageTextMode = 'all' | 'crit_only' | 'hidden';
export type ColorGradingPreset = 'midnight' | 'solar' | 'vivid';

export interface PerformanceSettings {
  graphicsQuality: GraphicsQuality;
  targetFps: TargetFps;
  resolutionScale: ResolutionScale;
  particleDensity: ParticleDensity;
  bloomGlow: boolean;
  glassBlur: boolean;
  cameraShake: boolean;
  cutinEnabled: boolean;
  damageTextMode: DamageTextMode;
  colorGrading: ColorGradingPreset;
  brightness: number; // 80..120
  hapticsEnabled: boolean;
}

const PERF_STORAGE_KEY = 'aethernia_perf_settings_v2';
const LEGACY_PERF_KEY = 'aethernia_perf_settings_v1';

type PerfListener = () => void;

const PRESET_VALUES: Record<
  'low' | 'medium' | 'high',
  Omit<
    PerformanceSettings,
    'graphicsQuality' | 'colorGrading' | 'brightness' | 'damageTextMode' | 'cutinEnabled' | 'hapticsEnabled'
  >
> = {
  low: {
    targetFps: 30,
    resolutionScale: 0.75,
    particleDensity: 'off',
    bloomGlow: false,
    glassBlur: false,
    cameraShake: false,
  },
  medium: {
    targetFps: 60,
    resolutionScale: 1.0,
    particleDensity: 'low',
    bloomGlow: true,
    glassBlur: true,
    cameraShake: true,
  },
  high: {
    targetFps: 60,
    resolutionScale: 1.5,
    particleDensity: 'full',
    bloomGlow: true,
    glassBlur: true,
    cameraShake: true,
  },
};

export const DEFAULT_PERFORMANCE_SETTINGS: PerformanceSettings = {
  graphicsQuality: 'high',
  ...PRESET_VALUES.high,
  cutinEnabled: true,
  damageTextMode: 'all',
  colorGrading: 'midnight',
  brightness: 100,
  hapticsEnabled: true,
};

function loadPerfSettings(): PerformanceSettings {
  try {
    const raw = localStorage.getItem(PERF_STORAGE_KEY) ?? localStorage.getItem(LEGACY_PERF_KEY);
    if (!raw) return { ...DEFAULT_PERFORMANCE_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<PerformanceSettings>;
    const graphicsQuality: GraphicsQuality =
      parsed.graphicsQuality === 'low' ||
      parsed.graphicsQuality === 'medium' ||
      parsed.graphicsQuality === 'high' ||
      parsed.graphicsQuality === 'custom'
        ? parsed.graphicsQuality
        : 'high';

    const base = graphicsQuality === 'custom' ? PRESET_VALUES.high : PRESET_VALUES[graphicsQuality];

    const targetFps: TargetFps = parsed.targetFps === 30 ? 30 : parsed.targetFps === 60 ? 60 : base.targetFps;
    const resolutionScale: ResolutionScale =
      parsed.resolutionScale === 0.75 || parsed.resolutionScale === 1.0 || parsed.resolutionScale === 1.5
        ? parsed.resolutionScale
        : base.resolutionScale;
    const particleDensity: ParticleDensity =
      parsed.particleDensity === 'off' || parsed.particleDensity === 'low' || parsed.particleDensity === 'full'
        ? parsed.particleDensity
        : base.particleDensity;
    const bloomGlow = typeof parsed.bloomGlow === 'boolean' ? parsed.bloomGlow : base.bloomGlow;
    const glassBlur = typeof parsed.glassBlur === 'boolean' ? parsed.glassBlur : base.glassBlur;
    const cameraShake = typeof parsed.cameraShake === 'boolean' ? parsed.cameraShake : base.cameraShake;
    const cutinEnabled = typeof parsed.cutinEnabled === 'boolean' ? parsed.cutinEnabled : true;
    const damageTextMode: DamageTextMode =
      parsed.damageTextMode === 'all' ||
      parsed.damageTextMode === 'crit_only' ||
      parsed.damageTextMode === 'hidden'
        ? parsed.damageTextMode
        : 'all';
    const colorGrading: ColorGradingPreset =
      parsed.colorGrading === 'midnight' ||
      parsed.colorGrading === 'solar' ||
      parsed.colorGrading === 'vivid'
        ? parsed.colorGrading
        : 'midnight';
    const brightness =
      typeof parsed.brightness === 'number' && Number.isFinite(parsed.brightness)
        ? Math.max(80, Math.min(120, Math.round(parsed.brightness)))
        : 100;

    const hapticsEnabled =
      typeof parsed.hapticsEnabled === 'boolean' ? parsed.hapticsEnabled : true;

    return {
      graphicsQuality,
      targetFps,
      resolutionScale,
      particleDensity,
      bloomGlow,
      glassBlur,
      cameraShake,
      cutinEnabled,
      damageTextMode,
      colorGrading,
      brightness,
      hapticsEnabled,
    };
  } catch {
    return { ...DEFAULT_PERFORMANCE_SETTINGS };
  }
}

function applyDomAttributes(s: PerformanceSettings): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-graphics', s.graphicsQuality);
  document.documentElement.setAttribute('data-glass-blur', s.glassBlur ? 'on' : 'off');
  document.documentElement.setAttribute('data-bloom', s.bloomGlow ? 'on' : 'off');
}

/** Computes the live CSS filter string for Color Grading & Brightness. */
export function computeColorFilterCss(colorGrading: ColorGradingPreset, brightness: number): string {
  const b = Math.max(80, Math.min(120, brightness)) / 100;
  const parts: string[] = [];
  if (Math.abs(b - 1) > 0.005) {
    parts.push(`brightness(${b.toFixed(2)})`);
  }
  if (colorGrading === 'solar') {
    parts.push('sepia(0.14)', 'saturate(1.14)', 'contrast(1.04)');
  } else if (colorGrading === 'vivid') {
    parts.push('saturate(1.24)', 'contrast(1.06)');
  }
  return parts.length > 0 ? parts.join(' ') : 'none';
}

class PerformanceSettingsStore {
  private settings: PerformanceSettings;
  private listeners = new Set<PerfListener>();

  constructor() {
    this.settings = loadPerfSettings();
    applyDomAttributes(this.settings);
  }

  subscribe = (listener: PerfListener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): PerformanceSettings => this.settings;

  private commit(next: PerformanceSettings): void {
    this.settings = next;
    applyDomAttributes(next);
    nativeStorage.setItem(PERF_STORAGE_KEY, JSON.stringify(next));
    this.listeners.forEach((l) => l());
  }

  setGraphicsQuality(quality: GraphicsQuality): void {
    if (quality === 'custom') {
      this.commit({ ...this.settings, graphicsQuality: 'custom' });
      return;
    }
    const preset = PRESET_VALUES[quality];
    this.commit({
      ...this.settings,
      graphicsQuality: quality,
      ...preset,
    });
  }

  setTargetFps(fps: TargetFps): void {
    if (this.settings.targetFps === fps) return;
    this.commit({ ...this.settings, graphicsQuality: 'custom', targetFps: fps });
  }

  setResolutionScale(scale: ResolutionScale): void {
    if (this.settings.resolutionScale === scale) return;
    this.commit({ ...this.settings, graphicsQuality: 'custom', resolutionScale: scale });
  }

  setParticleDensity(density: ParticleDensity): void {
    if (this.settings.particleDensity === density) return;
    this.commit({ ...this.settings, graphicsQuality: 'custom', particleDensity: density });
  }

  setBloomGlow(enabled: boolean): void {
    if (this.settings.bloomGlow === enabled) return;
    this.commit({ ...this.settings, graphicsQuality: 'custom', bloomGlow: enabled });
  }

  setGlassBlur(enabled: boolean): void {
    if (this.settings.glassBlur === enabled) return;
    this.commit({ ...this.settings, graphicsQuality: 'custom', glassBlur: enabled });
  }

  setCameraShake(enabled: boolean): void {
    if (this.settings.cameraShake === enabled) return;
    this.commit({ ...this.settings, graphicsQuality: 'custom', cameraShake: enabled });
  }

  setCutinEnabled(enabled: boolean): void {
    if (this.settings.cutinEnabled === enabled) return;
    this.commit({ ...this.settings, cutinEnabled: enabled });
  }

  setDamageTextMode(mode: DamageTextMode): void {
    if (this.settings.damageTextMode === mode) return;
    this.commit({ ...this.settings, graphicsQuality: 'custom', damageTextMode: mode });
  }

  setColorGrading(preset: ColorGradingPreset): void {
    if (this.settings.colorGrading === preset) return;
    this.commit({ ...this.settings, colorGrading: preset });
  }

  setBrightness(brightness: number): void {
    const clamped = Math.max(80, Math.min(120, Math.round(brightness)));
    if (this.settings.brightness === clamped) return;
    this.commit({ ...this.settings, brightness: clamped });
  }

  setHapticsEnabled(enabled: boolean): void {
    if (this.settings.hapticsEnabled === enabled) return;
    this.commit({ ...this.settings, hapticsEnabled: enabled });
  }
}

export const performanceSettings = new PerformanceSettingsStore();
