---
name: aethernia-react-perf
description: >
  React, TypeScript, and Phaser 3 bridge performance standards for Aethernia: preventing
  per-frame React re-renders, throttling exploration/combat state sync, maintaining BattleScene
  object pools, DPR capping, lazy-loaded modals, and mandatory TypeScript/Vite verification gates.
---

# Aethernia React, TypeScript & Phaser Performance

## 1. Prevent Unnecessary React Re-renders (Throttled Bridge)
- **Never** push 60 FPS Phaser `update()` values (e.g., live walking coordinates, continuous HP interpolation, particle ticks) directly into React state every frame.
- Route Phaser ↔ React state through lightweight external stores (`combatEngine.ts`, `explorationBridge.ts`, `performanceSettings.ts`) consumed via `useSyncExternalStore`.
- In `explorationBridge.ts`, throttle pure coordinate updates (~10 Hz / `>= 100ms` & `>= 6px` delta) while emitting immediately only when discrete interaction states change (`nearbyEnemy`, `nearbyChest`, `nearbyAnchor`, `nearbySwitch`).

## 2. Phaser 3 Rendering & Memory Performance
- **Renderer**: Use `Phaser.WEBGL` (with safe fallback to `Phaser.AUTO`) and `powerPreference: 'high-performance'` in `src/game/config.ts`.
- **DPR Cap**: Cap effective Device Pixel Ratio at `<= 2.0`, scaled by the user's `resolutionScale` (`0.75x / 1.0x / 1.5x`) and `targetFps` (`30 / 60`) from `SettingsModal`.
- **Object Pooling**: Keep and extend object pools in `src/game/scenes/BattleScene.ts` (`damageTextPool` for floating damage numbers and `hitSparkPool` for hit/break particles) instead of creating and destroying game objects on every hit at `2x / 3x` speed.

## 3. Code Splitting & Production Minification
- Lazy-load large modal views (`CodexModal`, `ArtifactDungeonModal`, `AstralLabyrinthModal`, `GachaCinematicOverlay`, `ShopModal`, `AchievementsModal`, `ResonanceCrystalModal`, `MailboxModal`, `EventsHubModal`, `BattleReportModal`) with `React.lazy` and `<Suspense fallback={null}>` to minimize startup RAM on mobile.
- Keep `vite.config.ts` configured with `esbuild` minification, production stripping of `console` and `debugger`, and vendor chunk splitting (`phaser`, `lucide-react`).

## 4. Mandatory Verification Gate
After every code change, verify both commands exit with code `0`:
```bash
npx tsc --noEmit
npm run build
```
(On Windows PowerShell, use `npm.cmd run build`, which runs `tsc --noEmit && vite build`.)
