---
name: aethernia-asset-pipeline
description: >
  Asset folder structure, sprite-sheet cropping/transparency processing standards, Image Preloader
  registration, and fallback rules for Aethernia. Use when adding characters, weapons, artifacts,
  enemies, UI textures, icons, or processing sprite sheets into public/assets/.
---

# Aethernia Asset Pipeline & Sprite Standards

## 1. Asset Directory Map (`public/assets/`)
Place every image/audio asset in its designated folder under `public/assets/`:
- `public/assets/characters/` — `{id}_cutin.png` (2D splash/portrait) & `{id}_pixel.png` (battle sprite)
- `public/assets/enemies/` — `boss_*.png` & `mob_*.png`
- `public/assets/weapons/` — `wpn_{id}.png`
- `public/assets/artifacts/` — `art_{set}_{slot}.png` (6 slots per set)
- `public/assets/mc/` — `mc_male_portrait.png`, `mc_male_sprite.png`, `mc_female_portrait.png`, `mc_female_sprite.png`
- `public/assets/map/` — `prop_*.png` (exploration world props: anchor, chest, crystal, ruin, shrine, tree)
- `public/assets/ui/` — frames, buttons, world map, NPC art, currency icons
- `public/assets/ui_textures/` — tiled textures, gauges, switches, ornate frames
- `public/assets/icons/` — resource & ticket icons
- `public/assets/backgrounds/` — `title_bg.png`, `bg_chapter1..4.png`
- `public/assets/audio/` — BGM & SFX `.mp3` files

## 2. Sprite Sheet Processing Standard
When slicing or cleaning sprite sheets:
1. Detect sprite **Bounding Boxes** from white/empty gutters cleanly.
2. Remove backgrounds using **edge-only Flood-Fill from the outer border** — **NEVER** do global color-key replacement that punches holes into white/bright highlights inside characters, armor, eyes, or weapons.
3. Apply **Auto-trim + consistent padding** so sprites align crisply without clipping.

## 3. Preloader, Fallbacks & Workspace Hygiene
- **Image Preloader**: Register all new key art/sprite/weapon paths in `src/utils/imagePreloader.ts` (and `src/data/upcomingAssets.ts` where applicable).
- **Graceful Fallbacks**: Every `<img>` or Phaser texture load MUST have an `onError` / `hasLoadedTexture()` fallback (SVG icon, Lucide icon, or procedural Phaser shape) so missing assets never break the UI or battle canvas.
- **No Temp Scripts Left Behind**: Always delete temporary Python/Node image-processing scripts from the repository root after asset extraction is complete (check with `git status` before committing).
