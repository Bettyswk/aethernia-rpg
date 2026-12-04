---
name: aethernia-core
description: >
  Core architecture rules and invariants for the Aethernia vertical mobile Fantasy Idle RPG:
  Phaser 3 version lock, strict separation of Battle vs Exploration modes, per-UID Native
  Preferences save system with backward-compatible fallbacks, and midnight-blue/gold Thai UI
  standards. Load before making any architectural, gameplay, or save-state changes in Aethernia.
---

# Aethernia Core Architecture & Project Rules

## 1. Engine Lock (Phaser 3 Only)
- **Mandatory**: Aethernia is pinned to **Phaser 3** (`"phaser"` in `package.json`).
- **NEVER** upgrade to Phaser 4 or introduce Phaser 4-only APIs/configs.
- Always clean up `Phaser.Game` instances inside React `useEffect` cleanup to prevent duplicate canvases under React StrictMode.

## 2. Strict 2-Mode Separation
Keep `[สนามรบ]` and `[ผจญภัย]` strictly separated — **never mix or overlay UI from one mode onto the other**:
- **แท็บ `[สนามรบ]` (`BattleHubView.tsx` + `BattleScene.ts`)**:
  - 4-hero auto-battle party, HSR-style vertical `ActionOrderBar`, AFK chest, combat speed (`1x / 2x / 3x`), Ultimate cut-in overlay, and `BattleReportModal` (MVP + DMG/Tank/Heal bars).
- **แท็บ `[ผจญภัย]` (`AdventureView.tsx` + `ExplorationScene.ts`)**:
  - Fullscreen 2.5D top-down zone exploration with single-character MC (Male/Female via `McAvatar` & `McProfileModal`), `world_map.png` popup, mini-radar, A* quest auto-pathing, chests, Astral Anchors, Rune Switches, and Energy Gates.

## 3. Save System & Backward Compatibility
- All saves are stored **per UID** (`aethernia_save_<uid>`) via `nativeStorage` (`@capacitor/preferences` on native Android with automatic one-time migration and cache-clear restoration to/from `localStorage`) plus JSON Export/Import support.
- **Safe Fallback Rule**: Every new field added to `PersistedGameState` in `src/context/GameContext.tsx` MUST provide a defensive fallback during load/migration (`?? 0`, `?? []`, `?? false`, `?? {}`, `?? 120`, etc.) so existing UID saves never crash or lose progress.
- Keep world lore consistent with `src/data/lore.ts`: **4 Factions**, **8 Elements**, and **7 Paths**.

## 4. Theme & Thai Localization Standards
- Maintain the **midnight-blue & gold ornate fantasy theme** (AFK Journey / Honkai: Star Rail aesthetic).
- **Thai Typography**: Always apply `leading-relaxed` on Thai headings, labels, buttons, badges, and body text so upper/lower Thai vowels and tone marks are never clipped.
