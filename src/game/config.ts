import Phaser from 'phaser';
import { performanceSettings } from '../utils/performanceSettings';
import { BattleScene } from './scenes/BattleScene';
import { ExplorationScene } from './scenes/ExplorationScene';

export function createPhaserConfig(
  parent: HTMLElement,
  initialMode: 'battle' | 'explore' = 'battle',
): Phaser.Types.Core.GameConfig {
  const { targetFps, resolutionScale } = performanceSettings.getSnapshot();
  const scaleFactor = resolutionScale || 1.0;

  const baseW = 480;
  const baseH = initialMode === 'explore' ? 840 : 360;

  return {
    type: Phaser.AUTO,
    parent,
    width: Math.round(baseW * scaleFactor),
    height: Math.round(baseH * scaleFactor),
    transparent: initialMode !== 'explore',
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
      mode: initialMode === 'explore' ? Phaser.Scale.ENVELOP : Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: Math.round(baseW * scaleFactor),
      height: Math.round(baseH * scaleFactor),
    },
    scene: initialMode === 'explore' ? [ExplorationScene, BattleScene] : [BattleScene, ExplorationScene],
  };
}
