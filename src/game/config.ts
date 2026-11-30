import Phaser from 'phaser';
import { performanceSettings } from '../utils/performanceSettings';
import { BattleScene } from './scenes/BattleScene';

export function createPhaserConfig(parent: HTMLElement): Phaser.Types.Core.GameConfig {
  const { targetFps } = performanceSettings.getSnapshot();
  return {
    type: Phaser.AUTO,
    parent,
    width: 240,
    height: 160,
    backgroundColor: '#090d1f',
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    render: {
      pixelArt: true,
      antialias: false,
      roundPixels: true,
    },
    fps: {
      target: targetFps,
      min: 20,
      smoothStep: true,
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [BattleScene],
  };
}
