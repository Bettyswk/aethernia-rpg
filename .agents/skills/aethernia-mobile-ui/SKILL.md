---
name: aethernia-mobile-ui
description: >
  Vertical mobile-first UI layout, Anti-Web UX rules, and Graphics Tier compliance for Aethernia.
  Use when creating or editing HUDs, modals, menus, buttons, or overlays to preserve portrait
  safe areas, touch responsiveness, and Low/Medium/High graphics settings.
---

# Aethernia Mobile UI & Graphics Compliance

## 1. Portrait Layout & Anti-Web UX
- **Viewport Frame**: Design strictly for vertical portrait mobile (`max-w-[480px]`, `h-[100dvh]`).
- **Safe Areas**: Always respect notch and home-bar insets using `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)` on top bars, floating buttons, and scrollable bottom padding.
- **Anti-Web CSS (`src/index.css`)**:
  - Keep `user-select: none`, `-webkit-user-select: none`, `-webkit-touch-callout: none`, and `-webkit-tap-highlight-color: transparent` globally (re-enabling `user-select: text` only on `input, textarea`).
  - Keep `overscroll-behavior: none` and `touch-action: manipulation` to prevent pull-to-refresh, double-tap zoom, and 300ms tap delay.
- **Thai Text Safety**: Use `leading-relaxed` on Thai text elements to avoid clipping upper/lower vowels and tone marks.

## 2. Graphics Tier & Settings Compliance (`performanceSettings.ts`)
Every new modal, overlay, or effect MUST read `performanceSettings` (`useSyncExternalStore`) and respect all user toggles in `SettingsModal.tsx`:
- **Low Graphics Mode (`perf.graphicsQuality === 'low'`)**:
  - **MUST disable `backdrop-blur`** (`perf.graphicsQuality === 'low' ? '' : 'backdrop-blur-md'`).
  - Disable heavy shadows, particle decorations, and spin/shimmer animations.
- **Granular Effect Toggles**:
  - `perf.bloomGlow`: Gate additive glow / bloom overlays.
  - `perf.cameraShake`: Gate Phaser camera shake calls.
  - `perf.cutinEnabled`: Gate Ultimate cut-in overlay playback.
  - `perf.damageTextMode`: Respect `'all' | 'crit_only' | 'hidden'`.
  - `perf.hapticsEnabled`: Gate all vibration feedback via `src/utils/haptics.ts`.
  - `perf.colorGrading` & `perf.brightness`: Preserved at the root shell container.
