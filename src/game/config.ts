import Phaser from 'phaser';
import { performanceSettings } from '../utils/performanceSettings';
import { BattleScene } from './scenes/BattleScene';
import { ExplorationScene } from './scenes/ExplorationScene';

function supportsWebGL(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl')),
    );
  } catch {
    return false;
  }
}

export function getEffectiveRenderScale(): number {
  const { resolutionScale } = performanceSettings.getSnapshot();
  const userScale = resolutionScale || 1.0;
  // Cap effective DPR at 2.0 to prevent 3x/4x high-DPI mobile screens from overworking the GPU
  const rawDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const cappedDpr = Math.min(2.0, Math.max(1.0, rawDpr));
  return Math.min(2.0, Math.max(0.75, userScale * Math.min(1.35, cappedDpr / 1.5)));
}

export function createPhaserConfig(
  parent: HTMLElement,
  initialMode: 'battle' | 'explore' = 'battle',
): Phaser.Types.Core.GameConfig {
  const { targetFps } = performanceSettings.getSnapshot();
  const effectiveScale = getEffectiveRenderScale();

  const baseW = 480;
  const baseH = initialMode === 'explore' ? 840 : 360;
  const renderW = Math.round(baseW * effectiveScale);
  const renderH = Math.round(baseH * effectiveScale);

  return {
    type: supportsWebGL() ? Phaser.WEBGL : Phaser.AUTO,
    parent,
    width: renderW,
    height: renderH,
    transparent: initialMode !== 'explore',
    antialias: true,
    pixelArt: false,
    roundPixels: false,
    render: {
      pixelArt: false,
      antialias: true,
      roundPixels: false,
      powerPreference: 'high-performance',
      batchSize: 2048,
    },
    fps: {
      target: targetFps,
      min: 20,
      smoothStep: true,
    },
    scale: {
      mode: initialMode === 'explore' ? Phaser.Scale.ENVELOP : Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: renderW,
      height: renderH,
    },
    scene: initialMode === 'explore' ? [ExplorationScene, BattleScene] : [BattleScene, ExplorationScene],
  };
}
