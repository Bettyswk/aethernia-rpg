import { useEffect, useRef, useSyncExternalStore } from 'react';
import Phaser from 'phaser';
import { createPhaserConfig } from '../game/config';
import { performanceSettings } from '../utils/performanceSettings';

export function BattleCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const perf = useSyncExternalStore(performanceSettings.subscribe, performanceSettings.getSnapshot);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const game = new Phaser.Game(createPhaserConfig(container));

    return () => {
      game.destroy(true);
    };
  }, [perf.graphicsQuality, perf.targetFps]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full overflow-hidden [&_canvas]:!image-rendering-auto"
      style={{ imageRendering: 'auto' }}
      aria-label="Aethernia HD Auto-Battle Scene"
    />
  );
}
