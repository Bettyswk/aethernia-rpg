import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { createPhaserConfig } from '../game/config';

export function BattleCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const game = new Phaser.Game(createPhaserConfig(container));

    return () => {
      game.destroy(true);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pixel-canvas h-full w-full overflow-hidden bg-[#090d1f]"
      aria-label="Aethernia Auto-Battle Scene"
    />
  );
}
