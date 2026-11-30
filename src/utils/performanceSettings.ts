export type GraphicsQuality = 'low' | 'medium' | 'high';
export type TargetFps = 30 | 60;

export interface PerformanceSettings {
  graphicsQuality: GraphicsQuality;
  targetFps: TargetFps;
}

const PERF_STORAGE_KEY = 'aethernia_perf_settings_v1';

type PerfListener = () => void;

function loadPerfSettings(): PerformanceSettings {
  try {
    const raw = localStorage.getItem(PERF_STORAGE_KEY);
    if (!raw) return { graphicsQuality: 'high', targetFps: 60 };
    const parsed = JSON.parse(raw) as Partial<PerformanceSettings>;
    const graphicsQuality: GraphicsQuality =
      parsed.graphicsQuality === 'low' ||
      parsed.graphicsQuality === 'medium' ||
      parsed.graphicsQuality === 'high'
        ? parsed.graphicsQuality
        : 'high';
    const targetFps: TargetFps = parsed.targetFps === 30 ? 30 : 60;
    return { graphicsQuality, targetFps };
  } catch {
    return { graphicsQuality: 'high', targetFps: 60 };
  }
}

function applyDomGraphicsAttribute(quality: GraphicsQuality): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-graphics', quality);
  }
}

class PerformanceSettingsStore {
  private settings: PerformanceSettings;
  private listeners = new Set<PerfListener>();

  constructor() {
    this.settings = loadPerfSettings();
    applyDomGraphicsAttribute(this.settings.graphicsQuality);
  }

  subscribe = (listener: PerfListener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): PerformanceSettings => this.settings;

  private commit(next: PerformanceSettings): void {
    this.settings = next;
    applyDomGraphicsAttribute(next.graphicsQuality);
    try {
      localStorage.setItem(PERF_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
    this.listeners.forEach((l) => l());
  }

  setGraphicsQuality(quality: GraphicsQuality): void {
    if (this.settings.graphicsQuality === quality) return;
    this.commit({ ...this.settings, graphicsQuality: quality });
  }

  setTargetFps(fps: TargetFps): void {
    if (this.settings.targetFps === fps) return;
    this.commit({ ...this.settings, targetFps: fps });
  }
}

export const performanceSettings = new PerformanceSettingsStore();
