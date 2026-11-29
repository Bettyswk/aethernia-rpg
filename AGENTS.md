# Aethernia — Project Rules & Architecture Guide (`AGENTS.md`)

> **Aethernia** is a mobile-first vertical **Fantasy Idle RPG** built with a hybrid **React + Phaser 3** architecture.

---

## 1. Tech Stack & Rendering Rules

- **Build Tool**: Vite + TypeScript (strict mode)
- **UI Layer**: React + Tailwind CSS
  - Handles HUD, currency counters, upgrade panels, party management, modals, and menus.
  - Designed **Mobile-First (Portrait / Vertical)** — centered mobile viewport container (`max-w-[430px]`, `100dvh`) split into:
    - **Top Half**: Phaser 3 Pixel Art Auto-Battle Canvas
    - **Bottom Half**: React Idle Upgrade & Management UI
- **Game Engine (Battle Scene)**: **Phaser 3**
  - **Mandatory Pixel Art Configuration**:
    ```ts
    render: {
      pixelArt: true,
      antialias: false,
      roundPixels: true,
    }
    ```
  - Always set `pixelArt: true` in the Phaser game config so sprites, tiles, and placeholder pixel graphics scale cleanly with nearest-neighbor filtering.
  - Apply `image-rendering: pixelated` on the canvas element.
- **State Bridge (Phaser ↔ React)**:
  - Keep 60 FPS combat physics, movement, hit effects, and particle animations inside Phaser 3 scenes.
  - Synchronize game economy and progression state (gold, wave, hero ATK, upgrade costs, DPS) with React through a lightweight reactive store / event bridge (`src/game/gameState.ts`) without triggering unnecessary per-frame React re-renders.

---

## 2. World Theme & Game Design Pillars

All heroes, enemies, skills, items, and UI themes in **Aethernia** follow this core fantasy framework:

### 4 Factions (4 ฝ่าย)
1. **Solarion Dominion (จักรวรรดิสุริยะ)** — Radiant knights, paladins, and golden citadels.
2. **Sylvan Concord (ภาคีพงไพร)** — Ancient spirits, rangers, and nature-bound druids.
3. **Astral Sanctum (หอคอยดารา)** — Arcane scholars, rune-smiths, and starlight mages.
4. **Umbral Covenant (พันธสัญญาเงา)** — Shadow assassins, duskblades, and void-touched warriors.

### 8 Elements (8 ธาตุ)
1. **Fire (ไฟ)**
2. **Water (น้ำ)**
3. **Wind (ลม)**
4. **Earth (ดิน)**
5. **Lightning (สายฟ้า)**
6. **Ice (น้ำแข็ง)**
7. **Light (แสง)**
8. **Dark (มืด)**

### 7 Paths (7 วิถี)
1. **Vanguard (วิถีผู้พิทักษ์)** — Frontline tanks & damage mitigation
2. **Striker (วิถีผู้ทำลาย)** — Melee single-target / bruiser DPS
3. **Marksman (วิถีศรสังหาร)** — Ranged physical precision DPS
4. **Arcanist (วิถีจอมเวท)** — Elemental AoE & burst magic
5. **Reaver (วิถีเงาสังหาร)** — High-speed critical & assassin specialists
6. **Sovereign (วิถีราชันย์)** — Buffs, auras, and team synergy amplifiers
7. **Warden (วิถีผู้เยียวยา)** — Healing, shields, and battlefield control

---

## 3. Project Structure

```text
src/
├── main.tsx                # React entry point
├── App.tsx                 # Mobile-first split-screen layout (Battle + Upgrade UI)
├── index.css               # Tailwind CSS + pixel-art canvas styles
├── data/
│   └── lore.ts             # Definitions for 4 Factions, 8 Elements, 7 Paths & starter party
├── game/
│   ├── gameState.ts        # Shared reactive state bridge (Gold, ATK, Wave, Upgrades)
│   ├── config.ts           # Phaser 3 configuration (pixelArt: true)
│   └── scenes/
│       └── BattleScene.ts  # Auto-battle scene (3 heroes vs monsters + coin drops)
└── components/
    ├── BattleCanvas.tsx    # React wrapper mounting/destroying the Phaser 3 instance
    └── UpgradePanel.tsx    # Bottom-half Idle RPG upgrade controls & party info
```

---

## 4. Development Guidelines for Agents

1. **Preserve Mobile-First Portrait Proportions**: Always keep the game playable cleanly in a vertical mobile frame (`9:16` / `max-w-[430px]`) on both mobile and desktop screens.
2. **Pixel Art First**: Never disable `pixelArt: true` in Phaser config. Use crisp pixel-aligned coordinates and avoid blurry scaling.
3. **Clean Phaser Lifecycle**: Always destroy the `Phaser.Game` instance in React's `useEffect` cleanup to prevent duplicate canvases in React StrictMode.
4. **Lore Consistency**: When adding new heroes, monsters, equipment, or upgrades, tag them using the **4 Factions**, **8 Elements**, and **7 Paths** defined in `src/data/lore.ts`.
