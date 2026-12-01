import { useEffect, useRef, useSyncExternalStore } from 'react';
import Phaser from 'phaser';
import { createPhaserConfig } from '../game/config';
import { performanceSettings } from '../utils/performanceSettings';

interface BattleCanvasProps {
  mode?: 'battle' | 'explore';
}

export function BattleCanvas({ mode = 'battle' }: BattleCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const perf = useSyncExternalStore(performanceSettings.subscribe, performanceSettings.getSnapshot);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const game = new Phaser.Game(createPhaserConfig(container, mode));
    gameRef.current = game;

    return () => {
      gameRef.current = null;
      game.destroy(true);
    };
  }, [mode, perf.resolutionScale, perf.particleDensity, perf.targetFps]);

  // Smoothly switch between BattleScene and ExplorationScene without destroying WebGL context
  useEffect(() => {
    const game = gameRef.current;
    if (!game) return;
    const targetKey = mode === 'explore' ? 'ExplorationScene' : 'BattleScene';
    const otherKey = mode === 'explore' ? 'BattleScene' : 'ExplorationScene';

    if (game.scene.isActive(otherKey)) {
      game.scene.stop(otherKey);
    }
    if (!game.scene.isActive(targetKey)) {
      game.scene.start(targetKey);
    }
  }, [mode]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full overflow-hidden [&_canvas]:!image-rendering-auto"
      style={{ imageRendering: 'auto' }}
      aria-label={mode === 'explore' ? 'Aethernia Zone Exploration Scene' : 'Aethernia HD Auto-Battle Scene'}
    />
  );
}
