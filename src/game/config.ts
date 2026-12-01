import Phaser from 'phaser';
import { performanceSettings } from '../utils/performanceSettings';
import { BattleScene } from './scenes/BattleScene';

export function createPhaserConfig(parent: HTMLElement): Phaser.Types.Core.GameConfig {
  const { targetFps, graphicsQuality } = performanceSettings.getSnapshot();
  const dpr =
    typeof window !== 'undefined'
      ? graphicsQuality === 'low'
        ? 1
        : Math.min(2, window.devicePixelRatio || 1)
      : 1;

  // HD logical canvas (480x360) scaled by DPR (up to 960x720 in Medium/High) for crisp characters & smooth backgrounds
  const baseW = 480;
  const baseH = 360;

  return {
    type: Phaser.AUTO,
    parent,
    width: Math.round(baseW * dpr),
    height: Math.round(baseH * dpr),
    transparent: true,
    antialias: true,
    pixelArt: false,
    roundPixels: false,
    render: {
      pixelArt: false,
      antialias: true,
      roundPixels: false,
    },
    fps: {
      target: targetFps,
      min: 20,
      smoothStep: true,
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: Math.round(baseW * dpr),
      height: Math.round(baseH * dpr),
    },
    scene: [BattleScene],
  };
}
