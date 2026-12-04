import Phaser from 'phaser';
import type { ChapterId } from '../../data/enemies';
import type { ElementId } from '../../data/lore';
import {
  UPCOMING_ENEMY_SPRITES,
  UPCOMING_MAP_PROPS,
  UPCOMING_MC_ASSETS,
} from '../../data/upcomingAssets';
import { performanceSettings } from '../../utils/performanceSettings';
import { combatEngine } from '../combatEngine';
import { getEffectiveRenderScale } from '../config';
import {
  explorationBridge,
  ZONE_CONFIGS,
  ZONE_H,
  ZONE_W,
  type ZoneAnchorSpec,
  type ZoneChestSpec,
  type ZoneEnemySpec,
  type ZoneGateSpec,
  type ZoneObstacle,
  type ZoneSwitchSpec,
} from '../explorationBridge';

interface McVisualNode {
  gender: 'male' | 'female';
  container: Phaser.GameObjects.Container;
  bodyHolder: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image | null;
  fallbackGfx: Phaser.GameObjects.Graphics | null;
  lanternAura: Phaser.GameObjects.Ellipse;
  lanternCore: Phaser.GameObjects.Arc;
  lanternHalo: Phaser.GameObjects.Arc;
  facingLeft: boolean;
}

interface RoamingEnemyNode {
  spec: ZoneEnemySpec;
  container: Phaser.GameObjects.Container;
  aggroRing: Phaser.GameObjects.Ellipse;
  patrolPhase: number;
}

interface ChestVisualNode {
  spec: ZoneChestSpec;
  container: Phaser.GameObjects.Container;
  gfx: Phaser.GameObjects.Graphics | null;
  img: Phaser.GameObjects.Image | null;
  beacon: Phaser.GameObjects.Ellipse;
  label: Phaser.GameObjects.Text;
  opened: boolean;
}

interface AnchorVisualNode {
  spec: ZoneAnchorSpec;
  container: Phaser.GameObjects.Container;
  gfx: Phaser.GameObjects.Graphics;
  outerRing: Phaser.GameObjects.Ellipse;
  crystal: Phaser.GameObjects.Polygon | Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  unlocked: boolean;
}

interface SwitchVisualNode {
  spec: ZoneSwitchSpec;
  container: Phaser.GameObjects.Container;
  gfx: Phaser.GameObjects.Graphics;
  ring: Phaser.GameObjects.Ellipse;
  label: Phaser.GameObjects.Text;
  activated: boolean;
}

interface GateVisualNode {
  spec: ZoneGateSpec;
  container: Phaser.GameObjects.Container;
  gfx: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  open: boolean;
}

interface WaterGlint {
  rect: Phaser.GameObjects.Rectangle;
  baseX: number;
  phase: number;
}

const VIRTUAL_W = 480;
const VIRTUAL_H = 840;
const MOVE_SPEED = 185;

// A* Grid Constants
const CELL_SIZE = 40;
const GRID_COLS = Math.floor(ZONE_W / CELL_SIZE); // 30
const GRID_ROWS = Math.floor(ZONE_H / CELL_SIZE); // 35

const BIOME_PALETTES: Record<
  ChapterId,
  {
    meadowA: number;
    meadowB: number;
    roadBase: number;
    roadBrick: number;
    roadTrim: number;
    streamBase: number;
    streamEdge: number;
    streamGlint: number;
    sunRay: number;
    firefly: number;
  }
> = {
  1: {
    meadowA: 0x32261c,
    meadowB: 0x3f2f21,
    roadBase: 0x5c4734,
    roadBrick: 0x705841,
    roadTrim: 0xb48c55,
    streamBase: 0x164e63,
    streamEdge: 0x38bdf8,
    streamGlint: 0xfef08a,
    sunRay: 0xfde68a,
    firefly: 0xfef08a,
  },
  2: {
    meadowA: 0x153224,
    meadowB: 0x1e4532,
    roadBase: 0x3f4735,
    roadBrick: 0x525c44,
    roadTrim: 0x6ee7b7,
    streamBase: 0x0e5a68,
    streamEdge: 0x2dd4bf,
    streamGlint: 0xa7f3d0,
    sunRay: 0xd1fae5,
    firefly: 0x6ee7b7,
  },
  3: {
    meadowA: 0x172436,
    meadowB: 0x21324a,
    roadBase: 0x334155,
    roadBrick: 0x475569,
    roadTrim: 0x38bdf8,
    streamBase: 0x0c4a6e,
    streamEdge: 0x7dd3fc,
    streamGlint: 0xe0f2fe,
    sunRay: 0xbae6fd,
    firefly: 0x7dd3fc,
  },
  4: {
    meadowA: 0x241436,
    meadowB: 0x321c4a,
    roadBase: 0x3d2452,
    roadBrick: 0x4f3069,
    roadTrim: 0xf472b6,
    streamBase: 0x3b175c,
    streamEdge: 0xc084fc,
    streamGlint: 0xf5d0fe,
    sunRay: 0xf5d0fe,
    firefly: 0xf472b6,
  },
  5: {
    meadowA: 0x141b38,
    meadowB: 0x1e274d,
    roadBase: 0x26315e,
    roadBrick: 0x34437a,
    roadTrim: 0xfde047,
    streamBase: 0x1e1b4b,
    streamEdge: 0x818cf8,
    streamGlint: 0xfef08a,
    sunRay: 0xe0e7ff,
    firefly: 0xfde047,
  },
  6: {
    meadowA: 0x23142e,
    meadowB: 0x331c42,
    roadBase: 0x422645,
    roadBrick: 0x573255,
    roadTrim: 0xf59e0b,
    streamBase: 0x3b1236,
    streamEdge: 0xf59e0b,
    streamGlint: 0xfef08a,
    sunRay: 0xfde68a,
    firefly: 0xfbbf24,
  },
  7: {
    meadowA: 0x120924,
    meadowB: 0x1d1038,
    roadBase: 0x2c1654,
    roadBrick: 0x3b1d70,
    roadTrim: 0xfde047,
    streamBase: 0x240b42,
    streamEdge: 0xe879f9,
    streamGlint: 0xfef08a,
    sunRay: 0xf5d0fe,
    firefly: 0xfde047,
  },
  8: {
    meadowA: 0x091629,
    meadowB: 0x0f2440,
    roadBase: 0x192b4d,
    roadBrick: 0x243b66,
    roadTrim: 0x67e8f9,
    streamBase: 0x0c1e38,
    streamEdge: 0xc084fc,
    streamGlint: 0xe0f2fe,
    sunRay: 0xbae6fd,
    firefly: 0x67e8f9,
  },
};

export class ExplorationScene extends Phaser.Scene {
  private mcNode: McVisualNode | null = null;
  private enemyNodes: RoamingEnemyNode[] = [];
  private chestNodes: ChestVisualNode[] = [];
  private anchorNode: AnchorVisualNode | null = null;
  private switchNode: SwitchVisualNode | null = null;
  private gateNode: GateVisualNode | null = null;

  private obstacles: ZoneObstacle[] = [];
  private playerX = 600;
  private playerY = 1210;
  private moveTarget: { x: number; y: number } | null = null;
  private targetRing: Phaser.GameObjects.Ellipse | null = null;

  // Quest Auto-Pathing state
  private autoPathWaypoints: { x: number; y: number }[] = [];
  private autoPathGraphics: Phaser.GameObjects.Graphics | null = null;
  private autoPathDashOffset = 0;
  private lastHandledAutoPathSeq = 0;
  private lastHandledCancelSeq = 0;

  // Floating Virtual Joystick state (screen-space overlay)
  private pointerActive = false;
  private joyOriginX = 0;
  private joyOriginY = 0;
  private joyVecX = 0;
  private joyVecY = 0;
  private joyDragged = false;
  private joyBase: Phaser.GameObjects.Arc | null = null;
  private joyThumb: Phaser.GameObjects.Arc | null = null;

  private ambientDots: { dot: Phaser.GameObjects.Arc; vx: number; vy: number; phase: number }[] = [];
  private waterGlints: WaterGlint[] = [];
  private walkPhase = 0;
  private animPhase = 0;
  private frameAccumMs = 0;
  private bridgeSyncAccumMs = 0;
  private renderedChapter: ChapterId = 1;
  private lastDefeatedSig = '';
  private lastChestsSig = '';
  private lastAnchorsSig = '';
  private lastSwitchesSig = '';
  private lastMcGender: 'male' | 'female' = 'male';
  private engageCooldownMs = 0;

  // Ver 1.3: Starlight Companion Wisp & Interactive World Landmarks (Phaser 3)
  private wispX = 560;
  private wispY = 1190;
  private wispElement: ElementId = 'light';
  private wispContainer: Phaser.GameObjects.Container | null = null;
  private wispCore: Phaser.GameObjects.Arc | null = null;
  private wispHalo: Phaser.GameObjects.Arc | null = null;
  private wispArrow: Phaser.GameObjects.Triangle | null = null;
  private wispTrailDots: Phaser.GameObjects.Arc[] = [];
  private campfirePos = { x: 455, y: 1110 };
  private campfireFlame: Phaser.GameObjects.Arc | null = null;
  private merchantPos = { x: 745, y: 860 };
  private pillarSpecs: {
    puzzleId: string;
    index: number;
    element: ElementId;
    nameTh: string;
    x: number;
    y: number;
    color: number;
  }[] = [];

  constructor() {
    super('ExplorationScene');
  }

  preload(): void {
    this.load.on('loaderror', () => {
      // Missing optional PNGs fall back gracefully to handcrafted 2.5D graphics
    });

    // Preload MC sprites (/assets/mc/)
    const mcEntries: [string, string][] = [
      ['mc_male_sprite', UPCOMING_MC_ASSETS.maleSprite],
      ['mc_female_sprite', UPCOMING_MC_ASSETS.femaleSprite],
    ];
    mcEntries.forEach(([key, path]) => {
      if (!this.textures.exists(key)) {
        const rel = path.startsWith('/') ? `.${path}` : path;
        this.load.image(key, rel);
      }
    });

    // Preload optional painterly Map Props (/assets/map/)
    Object.entries(UPCOMING_MAP_PROPS).forEach(([id, path]) => {
      const key = `map_prop_${id}`;
      if (!this.textures.exists(key)) {
        const rel = path.startsWith('/') ? `.${path}` : path;
        this.load.image(key, rel);
      }
    });

    // Preload roaming enemy & boss sprites
    Object.entries(UPCOMING_ENEMY_SPRITES).forEach(([id, path]) => {
      const key = `enemy_${id}`;
      if (!this.textures.exists(key)) {
        const rel = path.startsWith('/') ? `.${path}` : path;
        this.load.image(key, rel);
      }
    });
  }

  private hasLoadedTexture(key: string): boolean {
    if (!this.textures.exists(key)) return false;
    const tex = this.textures.get(key);
    if (!tex || tex.key === '__MISSING') return false;
    const src = tex.getSourceImage() as { width?: number; height?: number } | null;
    return Boolean(src && (src.width ?? 0) > 1 && (src.height ?? 0) > 1);
  }

  create(): void {
    const { graphicsQuality, particleDensity, bloomGlow } =
      performanceSettings.getSnapshot();

    this.textures.each((tex: Phaser.Textures.Texture) => {
      if (tex.key !== '__DEFAULT' && tex.key !== '__MISSING') {
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }, this);

    const effectiveZoom = getEffectiveRenderScale();
    this.cameras.main.setZoom(effectiveZoom);
    this.cameras.main.setBounds(0, 0, ZONE_W, ZONE_H);

    const snap = explorationBridge.getSnapshot();
    this.renderedChapter = snap.chapter;
    this.playerX = snap.playerX;
    this.playerY = snap.playerY;
    this.engageCooldownMs = 900;
    this.lastDefeatedSig = snap.defeatedIds.join(',');
    this.lastChestsSig = snap.claimedChests.join(',');
    this.lastAnchorsSig = snap.unlockedAnchors.join(',');
    this.lastSwitchesSig = snap.activatedSwitches.join(',');
    this.lastMcGender = snap.mcGender;
    this.lastHandledAutoPathSeq = snap.pendingAutoPath?.seq ?? 0;
    this.lastHandledCancelSeq = snap.cancelAutoPathSeq;
    this.autoPathWaypoints = [];

    const effQuality: 'low' | 'medium' | 'high' =
      particleDensity === 'off' ? 'low' : particleDensity === 'low' ? 'medium' : 'high';

    this.buildPainterlyEnvironment(snap.chapter, effQuality);
    this.buildInteractables(
      snap.chapter,
      snap.claimedChests,
      snap.unlockedAnchors,
      snap.activatedSwitches,
      effQuality,
    );
    this.buildMainCharacter(snap.mcGender, effQuality);
    this.buildStarlightWisp(snap.wispElement ?? 'light', effQuality);
    this.buildVer13Landmarks(snap.chapter, snap.solvedPuzzles ?? [], effQuality);
    this.buildRoamingEnemies(snap.chapter, snap.defeatedIds, effQuality);
    this.buildAtmosphericVignette(graphicsQuality === 'low' ? 'low' : 'high');
    this.applyBloomMode(bloomGlow);
    this.setupControls(effectiveZoom);

    this.autoPathGraphics = this.add.graphics().setDepth(-8);

    if (this.mcNode) {
      this.cameras.main.startFollow(this.mcNode.container, true, 0.14, 0.14);
    } else {
      this.cameras.main.centerOn(this.playerX, this.playerY);
    }

    const cleanupExploration = () => {
      explorationBridge.commitPosition();
      explorationBridge.setAutoPathingStatus(false, null);
      this.tweens?.killAll();
      this.input?.removeAllListeners();
      this.enemyNodes = [];
      this.chestNodes = [];
      this.waterGlints = [];
      this.wispTrailDots = [];
      this.wispContainer = null;
      this.wispCore = null;
      this.wispHalo = null;
      this.wispArrow = null;
      this.campfireFlame = null;
      this.pillarSpecs = [];
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanupExploration);
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanupExploration);
  }

  private getWispHex(el: ElementId): number {
    const map: Record<ElementId, number> = {
      fire: 0xfb923c,
      water: 0x38bdf8,
      wind: 0x34d399,
      earth: 0xa3e635,
      lightning: 0xc084fc,
      ice: 0x67e8f9,
      light: 0xfde047,
      dark: 0xf472b6,
    };
    return map[el] ?? 0xfde047;
  }

  private buildStarlightWisp(element: ElementId, quality: 'low' | 'medium' | 'high'): void {
    this.wispElement = element;
    this.wispX = this.playerX - 34;
    this.wispY = this.playerY - 26;
    const color = this.getWispHex(element);

    const c = this.add.container(this.wispX, this.wispY).setDepth(Math.round(this.wispY) + 12);
    const halo = this.add.circle(0, 0, 14, color, quality === 'low' ? 0.16 : 0.28);
    const core = this.add.circle(0, 0, 5.5, color, 0.95).setStrokeStyle(1.5, 0xffffff, 0.9);
    const arrow = this.add.triangle(0, -18, 0, -5, 4, 4, -4, 4, 0xfef08a, 0.9).setVisible(false);
    c.add([halo, core, arrow]);

    this.wispContainer = c;
    this.wispCore = core;
    this.wispHalo = halo;
    this.wispArrow = arrow;

    // Soft trail orbs (reduced in low graphics)
    this.wispTrailDots = [];
    const trailCount = quality === 'low' ? 1 : 3;
    for (let i = 0; i < trailCount; i++) {
      const dot = this.add
        .circle(this.wispX, this.wispY, 3 - i * 0.6, color, 0.45 - i * 0.1)
        .setDepth(Math.round(this.wispY) + 8);
      this.wispTrailDots.push(dot);
    }
  }

  private buildVer13Landmarks(
    chapter: ChapterId,
    solvedPuzzles: string[],
    quality: 'low' | 'medium' | 'high',
  ): void {
    // 1. Starlight Campfire (Rest for +15% ATK & +15% DEF for 3 battles)
    this.campfirePos = { x: 455, y: 1110 };
    const campC = this.add
      .container(this.campfirePos.x, this.campfirePos.y)
      .setDepth(Math.round(this.campfirePos.y));
    const campGfx = this.add.graphics();
    campGfx.fillStyle(0xf97316, quality === 'low' ? 0.12 : 0.22);
    campGfx.fillEllipse(0, 6, 62, 30);
    campGfx.fillStyle(0x78350f, 1);
    campGfx.fillRoundedRect(-14, 2, 28, 7, 3);
    campGfx.fillRoundedRect(-12, -1, 24, 6, 3);
    const flame = this.add.circle(0, -6, 8, 0xfb923c, 0.92).setStrokeStyle(2, 0xfef08a, 0.9);
    const campLabel = this.add
      .text(0, 22, '🔥 แคมป์ไฟพักแรม', {
        fontFamily: 'Kanit, sans-serif',
        fontSize: '10px',
        color: '#fed7aa',
        stroke: '#020617',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    campC.add([campGfx, flame, campLabel]);
    this.campfireFlame = flame;

    // 2. Wandering Merchant (Daily deterministic random spot on the map)
    const daySeed = Math.floor(Date.now() / 86_400_000) + chapter;
    const spots = [
      { x: 745, y: 860 },
      { x: 440, y: 720 },
      { x: 760, y: 540 },
    ];
    this.merchantPos = spots[Math.abs(daySeed) % spots.length];
    const merchC = this.add
      .container(this.merchantPos.x, this.merchantPos.y)
      .setDepth(Math.round(this.merchantPos.y));
    const mGfx = this.add.graphics();
    mGfx.fillStyle(0xf59e0b, 0.18);
    mGfx.fillEllipse(0, 12, 54, 24);
    mGfx.fillStyle(0x312e81, 1);
    mGfx.fillRoundedRect(-16, -24, 32, 28, 6);
    mGfx.fillStyle(0xfbbf24, 1);
    mGfx.fillTriangle(-20, -22, 20, -22, 0, -38);
    const mLabel = this.add
      .text(0, 22, '🛒 พ่อค้าพเนจร', {
        fontFamily: 'Kanit, sans-serif',
        fontSize: '10px',
        color: '#fde68a',
        stroke: '#020617',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    merchC.add([mGfx, mLabel]);

    // 3. Elemental Pillars Puzzle (3 pillars: Fire -> Ice -> Lightning)
    const puzzleId = `z${chapter}_elemental_pillars`;
    const isSolved = solvedPuzzles.includes(puzzleId);
    this.pillarSpecs = [
      { puzzleId, index: 0, element: 'fire', nameTh: 'เสาธาตุไฟ (1)', x: 760, y: 1080, color: 0xf97316 },
      { puzzleId, index: 1, element: 'ice', nameTh: 'เสาธาตุน้ำแข็ง (2)', x: 835, y: 1080, color: 0x38bdf8 },
      { puzzleId, index: 2, element: 'lightning', nameTh: 'เสาธาตุสายฟ้า (3)', x: 910, y: 1080, color: 0xc084fc },
    ];
    this.pillarSpecs.forEach((p) => {
      const pc = this.add.container(p.x, p.y).setDepth(Math.round(p.y));
      const pg = this.add.graphics();
      pg.fillStyle(p.color, isSolved ? 0.35 : 0.2);
      pg.fillEllipse(0, 8, 38, 18);
      pg.fillStyle(0x1e293b, 1);
      pg.fillRoundedRect(-9, -28, 18, 34, 4);
      pg.lineStyle(2, p.color, isSolved ? 1 : 0.8);
      pg.strokeRoundedRect(-9, -28, 18, 34, 4);
      const orb = this.add.circle(0, -34, 5, p.color, isSolved ? 1 : 0.85);
      const pl = this.add
        .text(0, 20, isSolved ? '✓ ไขแล้ว' : p.nameTh, {
          fontFamily: 'Kanit, sans-serif',
          fontSize: '9px',
          color: '#e2e8f0',
          stroke: '#020617',
          strokeThickness: 3,
        })
        .setOrigin(0.5);
      pc.add([pg, orb, pl]);
    });
  }

  private buildPainterlyEnvironment(chapter: ChapterId, quality: 'low' | 'medium' | 'high'): void {
    const cfg = ZONE_CONFIGS[chapter];
    const pal = BIOME_PALETTES[chapter];
    this.obstacles = cfg.obstacles;
    this.waterGlints = [];

    const bg = this.add.graphics().setDepth(-100);
    // 1. Rich Painterly Base Ground
    bg.fillStyle(cfg.groundColor, 1);
    bg.fillRect(0, 0, ZONE_W, ZONE_H);

    // 2. Multi-Layered Organic Meadow / Stone Patches (Painterly AFK Journey feel)
    for (let i = 0; i < 38; i++) {
      const px = ((i * 211 + chapter * 97) % (ZONE_W - 140)) + 70;
      const py = ((i * 317 + chapter * 131) % (ZONE_H - 140)) + 70;
      const rx = 68 + ((i * 37) % 85);
      const ry = 42 + ((i * 29) % 55);
      bg.fillStyle(i % 2 === 0 ? pal.meadowA : pal.meadowB, 0.58);
      bg.fillEllipse(px, py, rx * 2, ry * 2);
    }

    // Subtle handcrafted grass tufts / stone flecks
    for (let i = 0; i < 75; i++) {
      const tx = ((i * 157 + chapter * 53) % (ZONE_W - 120)) + 60;
      const ty = ((i * 263 + chapter * 89) % (ZONE_H - 120)) + 60;
      bg.fillStyle(pal.roadTrim, 0.16);
      bg.fillCircle(tx, ty, 3 + (i % 3));
    }

    // 3. Shimmering Meandering Stream along Eastern/Western Scenic Edge
    const streamX = chapter % 2 === 1 ? 1110 : 90;
    bg.fillStyle(pal.streamBase, 0.86);
    bg.fillRoundedRect(streamX - 42, 420, 84, 880, 38);
    bg.lineStyle(3, pal.streamEdge, 0.45);
    bg.strokeRoundedRect(streamX - 42, 420, 84, 880, 38);
    if (quality !== 'low') {
      for (let i = 0; i < 14; i++) {
        const gy = 460 + i * 58;
        const gx = streamX + ((i % 3) - 1) * 14;
        const rect = this.add
          .rectangle(gx, gy, 24, 3, pal.streamGlint, 0.45)
          .setDepth(-95);
        this.waterGlints.push({ rect, baseX: gx, phase: i * 0.85 });
      }
    }

    // 4. Textured Cobblestone / Brick Adventure Roads
    bg.fillStyle(pal.roadBase, 0.92);
    bg.fillRoundedRect(530, 195, 140, 1060, 32);
    bg.fillRoundedRect(130, 920, 940, 78, 24);
    bg.fillRoundedRect(130, 480, 940, 78, 24);

    // Cobblestone slab details along main road
    bg.fillStyle(pal.roadBrick, 0.55);
    for (let y = 230; y < 1230; y += 34) {
      const offset = (Math.floor(y / 34) % 2) * 26;
      bg.fillRoundedRect(546 + offset, y, 42, 22, 6);
      bg.fillRoundedRect(606 - offset * 0.5, y + 6, 38, 18, 5);
    }
    // Side road paving stones
    for (let x = 160; x < 1030; x += 48) {
      bg.fillRoundedRect(x, 938, 32, 18, 5);
      bg.fillRoundedRect(x + 12, 964, 28, 16, 5);
      bg.fillRoundedRect(x, 496, 32, 18, 5);
      bg.fillRoundedRect(x + 12, 522, 28, 16, 5);
    }
    // Warm road border trim
    bg.lineStyle(2, pal.roadTrim, 0.35);
    bg.strokeRoundedRect(530, 195, 140, 1060, 32);

    // 5. Boss Sanctum Magic Plaza at North End
    bg.fillStyle(cfg.accentColor, 0.13);
    bg.fillCircle(600, 205, 134);
    bg.lineStyle(2.5, cfg.accentColor, 0.6);
    bg.strokeCircle(600, 205, 134);
    bg.lineStyle(1.5, cfg.accentColor, 0.38);
    bg.strokeCircle(600, 205, 96);

    // Glowing Energy Conduit Line from Rune Switch to Energy Gate
    bg.lineStyle(3, cfg.accentColor, 0.35);
    bg.lineBetween(cfg.runeSwitch.x, cfg.runeSwitch.y, cfg.runeSwitch.x, cfg.energyGate.y);
    bg.lineBetween(cfg.runeSwitch.x, cfg.energyGate.y, cfg.energyGate.x, cfg.energyGate.y);

    // 6. Dappled Sunlight / Starlight Shafts (Medium & High graphics)
    if (quality !== 'low') {
      const rays = this.add.graphics().setDepth(1450);
      rays.fillStyle(pal.sunRay, quality === 'high' ? 0.065 : 0.04);
      const rayXs = [180, 480, 760, 1020];
      rayXs.forEach((rx, idx) => {
        const ry = 260 + idx * 240;
        rays.fillPoints(
          [
            new Phaser.Geom.Point(rx - 55, ry - 220),
            new Phaser.Geom.Point(rx + 45, ry - 220),
            new Phaser.Geom.Point(rx + 145, ry + 260),
            new Phaser.Geom.Point(rx + 25, ry + 260),
          ],
          true,
        );
      });
    }

    // 7. Outer World Perimeter Border
    bg.lineStyle(14, 0x050811, 0.95);
    bg.strokeRect(18, 18, ZONE_W - 36, ZONE_H - 36);
    bg.lineStyle(2, cfg.accentColor, 0.45);
    bg.strokeRect(28, 28, ZONE_W - 56, ZONE_H - 56);

    // 8. Draw 2.5D Painterly Obstacles / Props (auto-uses /assets/map/*.png if present)
    cfg.obstacles.forEach((obs) => {
      const container = this.add.container(obs.x, obs.y).setDepth(Math.round(obs.y));
      const g = this.add.graphics();

      if (quality !== 'low') {
        g.fillStyle(0x020617, 0.48);
        g.fillEllipse(0, obs.h * 0.44, obs.w * 1.08, obs.h * 0.52);
      }

      const propKey =
        obs.kind === 'tree'
          ? 'map_prop_tree'
          : obs.kind === 'crystal'
            ? 'map_prop_crystal'
            : obs.kind === 'pillar'
              ? 'map_prop_ruin'
              : null;

      if (propKey && this.hasLoadedTexture(propKey)) {
        container.add(g);
        const img = this.add.image(0, -14, propKey).setOrigin(0.5, 0.55);
        const frame = this.textures.getFrame(propKey);
        const maxDim = Math.max(frame?.width || 96, frame?.height || 96);
        img.setScale((Math.max(obs.w, obs.h) * 1.15) / maxDim);
        container.add(img);
        return;
      }

      if (obs.kind === 'water') {
        g.fillStyle(pal.streamBase, 0.92);
        g.fillRoundedRect(-obs.w / 2, -obs.h / 2, obs.w, obs.h, 22);
        g.lineStyle(2.5, pal.streamEdge, 0.72);
        g.strokeRoundedRect(-obs.w / 2, -obs.h / 2, obs.w, obs.h, 22);
        g.fillStyle(pal.streamGlint, 0.3);
        g.fillEllipse(-16, -6, 28, 8);
        g.fillEllipse(20, 8, 22, 6);
      } else if (obs.kind === 'tree') {
        // Layered painterly fantasy oak tree
        g.fillStyle(0x451a03, 1);
        g.fillRoundedRect(-11, -8, 22, 36, 4);
        g.fillStyle(0x064e3b, 1);
        g.fillCircle(0, -24, 38);
        g.fillStyle(0x059669, 0.92);
        g.fillCircle(-14, -32, 24);
        g.fillCircle(14, -28, 22);
        g.fillStyle(0x34d399, 0.75);
        g.fillCircle(-4, -40, 18);
      } else if (obs.kind === 'crystal') {
        g.fillStyle(0x581c87, 0.95);
        g.lineStyle(2, 0xf472b6, 0.9);
        g.fillTriangle(0, -56, -24, 18, 24, 18);
        g.strokeTriangle(0, -56, -24, 18, 24, 18);
        g.fillStyle(0xf5d0fe, 0.42);
        g.fillTriangle(0, -50, -9, 14, 6, 14);
      } else {
        // 2.5D Ancient Ruin Pillar / Sanctum Wall with golden runes
        g.fillStyle(0x1e293b, 1);
        g.fillRoundedRect(-obs.w / 2, -obs.h / 2 - 20, obs.w, obs.h + 20, 9);
        g.fillStyle(0x334155, 1);
        g.fillRoundedRect(-obs.w / 2 + 4, -obs.h / 2 - 24, obs.w - 8, 19, 7);
        g.lineStyle(1.6, cfg.accentColor, 0.62);
        g.strokeRoundedRect(-obs.w / 2, -obs.h / 2 - 20, obs.w, obs.h + 20, 9);
      }

      container.add(g);
    });

    // 9. Atmospheric Fireflies / Stardust Motes (Medium & High graphics)
    this.ambientDots = [];
    const particleCount = quality === 'low' ? 0 : quality === 'medium' ? 18 : 36;
    for (let i = 0; i < particleCount; i++) {
      const dot = this.add
        .circle(
          Phaser.Math.Between(60, ZONE_W - 60),
          Phaser.Math.Between(60, ZONE_H - 60),
          Phaser.Math.FloatBetween(1.8, 3.4),
          pal.firefly,
          0.55,
        )
        .setDepth(1500);
      this.ambientDots.push({
        dot,
        vx: Phaser.Math.FloatBetween(-12, 12),
        vy: Phaser.Math.FloatBetween(-18, -5),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }

    // Tap-to-move destination indicator
    this.targetRing = this.add
      .ellipse(this.playerX, this.playerY, 36, 14, cfg.accentColor, 0.2)
      .setStrokeStyle(2, cfg.accentColor, 0.92)
      .setDepth(-5)
      .setVisible(false);
  }

  private buildAtmosphericVignette(quality: 'low' | 'medium' | 'high'): void {
    if (quality === 'low') return;
    // Soft dark screen-space vignette framing the 2.5D portrait world
    const vig = this.add.graphics().setScrollFactor(0).setDepth(1850);
    const edgeColor = 0x040711;
    // Top & bottom atmospheric feather
    vig.fillStyle(edgeColor, 0.36);
    vig.fillRect(0, 0, VIRTUAL_W, 56);
    vig.fillRect(0, VIRTUAL_H - 72, VIRTUAL_W, 72);
    vig.fillStyle(edgeColor, 0.16);
    vig.fillRect(0, 56, VIRTUAL_W, 42);
    vig.fillRect(0, VIRTUAL_H - 118, VIRTUAL_W, 46);
    // Left & right subtle side vignette
    vig.fillStyle(edgeColor, 0.22);
    vig.fillRect(0, 0, 18, VIRTUAL_H);
    vig.fillRect(VIRTUAL_W - 18, 0, 18, VIRTUAL_H);
  }

  private drawMcFallbackBody(g: Phaser.GameObjects.Graphics, gender: 'male' | 'female'): void {
    g.clear();
    const cloakColor = gender === 'female' ? 0x312e81 : 0x1e293b;
    const cloakHighlight = gender === 'female' ? 0x4f46e5 : 0x334155;
    const hairColor = gender === 'female' ? 0xf1f5f9 : 0x334155;
    const trimColor = 0xfbbf24;

    // Boots
    g.fillStyle(0x0f172a, 1);
    g.fillRoundedRect(-9, 10, 7, 8, 3);
    g.fillRoundedRect(2, 10, 7, 8, 3);

    // Flowing traveler cloak
    g.fillStyle(cloakColor, 1);
    g.fillTriangle(0, -14, -17, 13, 17, 13);
    g.fillStyle(cloakHighlight, 0.85);
    g.fillTriangle(0, -12, -10, 11, 10, 11);
    g.lineStyle(1.8, trimColor, 0.92);
    g.strokeTriangle(0, -14, -17, 13, 17, 13);

    // Golden scarf
    g.fillStyle(0xf59e0b, 1);
    g.fillRoundedRect(-10, -10, 20, 6, 3);

    // Female long hair silhouette behind head
    if (gender === 'female') {
      g.fillStyle(hairColor, 1);
      g.fillRoundedRect(-12, -26, 24, 20, 8);
    }

    // Head
    g.fillStyle(0xfde7d3, 1);
    g.fillCircle(0, -21, 9.5);

    // Hair crown
    g.fillStyle(hairColor, 1);
    g.fillEllipse(0, -26, 20, 11);

    // Golden Chronicler circlet
    g.lineStyle(1.8, 0xfde047, 1);
    g.lineBetween(-7, -25, 7, -25);
    g.fillStyle(0xfde047, 1);
    g.fillCircle(0, -26.5, 2.2);

    // Lantern staff held in right hand (will flip with bodyHolder.scaleX)
    g.lineStyle(2.5, 0x92400e, 1);
    g.lineBetween(13, -18, 16, 12);
    // Lantern frame hanging from staff tip
    g.fillStyle(0xfef08a, 1);
    g.fillRoundedRect(14, -15, 7, 9, 2);
    g.lineStyle(1.4, 0xf59e0b, 1);
    g.strokeRoundedRect(14, -15, 7, 9, 2);
  }

  private buildMainCharacter(gender: 'male' | 'female', quality: 'low' | 'medium' | 'high'): void {
    this.mcNode?.container.destroy();

    const container = this.add.container(this.playerX, this.playerY).setDepth(Math.round(this.playerY));

    // Grounded 2.5D Shadow
    const shadow = this.add.ellipse(0, 18, 38, 12, 0x020617, quality === 'low' ? 0.35 : 0.6);
    container.add(shadow);

    // Soft Warm Golden Lantern Aura on the ground
    const lanternAura = this.add.ellipse(16, 14, 110, 48, 0xfbbf24, quality === 'low' ? 0.08 : 0.16);
    container.add(lanternAura);

    // Subtle leader ring
    const ring = this.add
      .ellipse(0, 18, 44, 14, 0xfbbf24, 0.1)
      .setStrokeStyle(1.6, 0xfde047, 0.78);
    container.add(ring);

    const bodyHolder = this.add.container(0, 0);
    const spriteKey = gender === 'female' ? 'mc_female_sprite' : 'mc_male_sprite';
    let sprite: Phaser.GameObjects.Image | null = null;
    let fallbackGfx: Phaser.GameObjects.Graphics | null = null;

    if (this.hasLoadedTexture(spriteKey)) {
      const img = this.add.image(0, -10, spriteKey).setOrigin(0.5, 0.5);
      const frame = this.textures.getFrame(spriteKey);
      const maxDim = Math.max(frame?.width || 64, frame?.height || 64);
      img.setScale(66 / maxDim);
      bodyHolder.add(img);
      sprite = img;
    } else {
      fallbackGfx = this.add.graphics();
      this.drawMcFallbackBody(fallbackGfx, gender);
      bodyHolder.add(fallbackGfx);
    }

    // Warm Glowing Lantern Orb floating by MC's lantern hand
    const lanternHalo = this.add.circle(18, -11, 20, 0xfbbf24, quality === 'low' ? 0.14 : 0.24);
    const lanternCore = this.add.circle(18, -11, 5.5, 0xfef9c3, 0.95);
    bodyHolder.add([lanternHalo, lanternCore]);

    container.add(bodyHolder);

    this.mcNode = {
      gender,
      container,
      bodyHolder,
      sprite,
      fallbackGfx,
      lanternAura,
      lanternCore,
      lanternHalo,
      facingLeft: false,
    };
  }

  private applyBloomMode(enabled: boolean): void {
    const mode = enabled ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL;
    if (this.mcNode) {
      this.mcNode.lanternAura.setBlendMode(mode).setVisible(enabled);
      this.mcNode.lanternHalo.setBlendMode(mode).setAlpha(enabled ? 0.28 : 0.1);
    }
    if (this.anchorNode) {
      this.anchorNode.outerRing.setBlendMode(mode);
    }
    this.chestNodes.forEach((c) => {
      c.beacon.setBlendMode(mode);
    });
  }

  private drawChestGraphic(g: Phaser.GameObjects.Graphics, tier: ZoneChestSpec['tier'], opened: boolean): void {
    g.clear();
    const bodyColor =
      tier === 'precious' ? 0x92400e : tier === 'rare' ? 0x4c1d95 : 0x78350f;
    const trimColor =
      tier === 'precious' ? 0xfde047 : tier === 'rare' ? 0xc084fc : 0xfbbf24;

    g.fillStyle(0x020617, 0.5);
    g.fillEllipse(0, 12, 40, 14);
    g.fillStyle(opened ? 0x334155 : bodyColor, 1);
    g.fillRoundedRect(-17, -6, 34, 20, 4);
    g.lineStyle(2, opened ? 0x64748b : trimColor, 0.95);
    g.strokeRoundedRect(-17, -6, 34, 20, 4);

    if (opened) {
      g.fillStyle(0x0f172a, 0.95);
      g.fillRect(-14, -5, 28, 7);
      g.fillStyle(0x475569, 1);
      g.fillRoundedRect(-17, -18, 34, 11, 3);
      g.lineStyle(1.5, 0x94a3b8, 0.7);
      g.strokeRoundedRect(-17, -18, 34, 11, 3);
    } else {
      g.fillStyle(bodyColor, 1);
      g.fillRoundedRect(-18, -15, 36, 12, 5);
      g.lineStyle(2, trimColor, 1);
      g.strokeRoundedRect(-18, -15, 36, 12, 5);
      g.fillStyle(0xfef08a, 1);
      g.fillRect(-4, -7, 8, 7);
    }
  }

  private drawAnchorGraphic(g: Phaser.GameObjects.Graphics, unlocked: boolean): void {
    g.clear();
    g.fillStyle(0x020617, 0.55);
    g.fillEllipse(0, 18, 56, 20);
    g.fillStyle(0x1e293b, 1);
    g.fillEllipse(0, 12, 46, 16);
    g.lineStyle(2, unlocked ? 0x38bdf8 : 0x64748b, 0.9);
    g.strokeEllipse(0, 12, 46, 16);
    g.fillStyle(0x334155, 1);
    g.fillRoundedRect(-14, -4, 28, 18, 4);
  }

  private drawSwitchGraphic(g: Phaser.GameObjects.Graphics, activated: boolean): void {
    g.clear();
    const color = activated ? 0x34d399 : 0xa855f7;
    g.fillStyle(0x0f172a, 0.92);
    g.fillCircle(0, 0, 22);
    g.lineStyle(2.5, color, 0.95);
    g.strokeCircle(0, 0, 22);
    g.lineStyle(1.5, color, 0.7);
    g.strokeRect(-10, -10, 20, 20);
    g.fillStyle(color, activated ? 0.85 : 0.35);
    g.fillCircle(0, 0, 8);
  }

  private drawGateGraphic(g: Phaser.GameObjects.Graphics, spec: ZoneGateSpec, open: boolean): void {
    g.clear();
    if (open) {
      g.fillStyle(0x34d399, 0.16);
      g.fillRoundedRect(-spec.w / 2, -spec.h / 2, spec.w, spec.h, 8);
      g.lineStyle(1.5, 0x34d399, 0.5);
      g.strokeRoundedRect(-spec.w / 2, -spec.h / 2, spec.w, spec.h, 8);
      return;
    }

    g.fillStyle(0x7c3aed, 0.38);
    g.fillRoundedRect(-spec.w / 2, -spec.h / 2 - 20, spec.w, spec.h + 20, 8);
    g.lineStyle(2.5, 0xe879f9, 0.95);
    g.strokeRoundedRect(-spec.w / 2, -spec.h / 2 - 20, spec.w, spec.h + 20, 8);
    g.lineStyle(2, 0xf5d0fe, 0.85);
    g.lineBetween(-spec.w / 2 + 8, -16, spec.w / 2 - 8, -16);
    g.lineBetween(-spec.w / 2 + 8, -4, spec.w / 2 - 8, -4);
    g.lineBetween(-spec.w / 2 + 8, 8, spec.w / 2 - 8, 8);
  }

  private buildInteractables(
    chapter: ChapterId,
    claimedChests: string[],
    unlockedAnchors: string[],
    activatedSwitches: string[],
    quality: 'low' | 'medium' | 'high',
  ): void {
    const cfg = ZONE_CONFIGS[chapter];
    const hasChestSprite = this.hasLoadedTexture('map_prop_chest');
    const hasAnchorSprite = this.hasLoadedTexture('map_prop_anchor');

    // 1. Treasure Chests
    this.chestNodes.forEach((n) => n.container.destroy());
    this.chestNodes = [];
    cfg.chests.forEach((spec) => {
      const opened = claimedChests.includes(spec.id);
      const container = this.add.container(spec.x, spec.y).setDepth(Math.round(spec.y));
      const beaconColor =
        spec.tier === 'precious' ? 0xfde047 : spec.tier === 'rare' ? 0xc084fc : 0xfbbf24;
      const beacon = this.add
        .ellipse(0, 10, 56, 22, beaconColor, opened ? 0 : 0.16)
        .setStrokeStyle(1.6, beaconColor, opened ? 0 : 0.85);
      container.add(beacon);

      let gfx: Phaser.GameObjects.Graphics | null = null;
      let img: Phaser.GameObjects.Image | null = null;
      if (hasChestSprite) {
        if (quality !== 'low') {
          container.add(this.add.ellipse(0, 12, 42, 14, 0x020617, 0.5));
        }
        img = this.add.image(0, -6, 'map_prop_chest').setOrigin(0.5, 0.5);
        const frame = this.textures.getFrame('map_prop_chest');
        const maxDim = Math.max(frame?.width || 64, frame?.height || 64);
        img.setScale(48 / maxDim);
        if (opened) img.setAlpha(0.55).setTint(0x94a3b8);
        container.add(img);
      } else {
        gfx = this.add.graphics();
        this.drawChestGraphic(gfx, spec.tier, opened);
        container.add(gfx);
      }

      const label = this.add
        .text(0, -32, opened ? '✓ เปิดแล้ว' : '💎 หีบสมบัติ', {
          fontFamily: 'system-ui, sans-serif',
          fontSize: '9.5px',
          fontStyle: 'bold',
          color: opened ? '#94a3b8' : '#fde68a',
          stroke: '#020617',
          strokeThickness: 3,
        })
        .setOrigin(0.5);
      container.add(label);

      this.chestNodes.push({ spec, container, gfx, img, beacon, label, opened });
    });

    // 2. Astral Anchor
    this.anchorNode?.container.destroy();
    const anchorUnlocked = unlockedAnchors.includes(cfg.anchor.id);
    const aContainer = this.add.container(cfg.anchor.x, cfg.anchor.y).setDepth(Math.round(cfg.anchor.y));
    const outerRing = this.add
      .ellipse(0, 12, 82, 30, anchorUnlocked ? 0x38bdf8 : 0xfbbf24, anchorUnlocked ? 0.18 : 0.08)
      .setStrokeStyle(1.8, anchorUnlocked ? 0x38bdf8 : 0xfbbf24, 0.75);
    const aGfx = this.add.graphics();
    this.drawAnchorGraphic(aGfx, anchorUnlocked);

    let crystal: Phaser.GameObjects.Polygon | Phaser.GameObjects.Image;
    if (hasAnchorSprite) {
      const aImg = this.add.image(0, -28, 'map_prop_anchor').setOrigin(0.5, 0.5);
      const frame = this.textures.getFrame('map_prop_anchor');
      const maxDim = Math.max(frame?.width || 64, frame?.height || 64);
      aImg.setScale(64 / maxDim);
      if (!anchorUnlocked) aImg.setTint(0x94a3b8);
      crystal = aImg;
    } else {
      crystal = this.add
        .polygon(0, -28, [0, -24, 13, 0, 0, 22, -13, 0], anchorUnlocked ? 0x38bdf8 : 0x64748b, 0.95)
        .setStrokeStyle(2, anchorUnlocked ? 0xe0f2fe : 0xcbd5e1, 1);
    }

    const aLabel = this.add
      .text(0, -64, anchorUnlocked ? '✦ เสาวาร์ปดาราจักร (ปลดล็อกแล้ว)' : '✦ เสาวาร์ปดาราจักร', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: anchorUnlocked ? '#7dd3fc' : '#fde68a',
        stroke: '#020617',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    aContainer.add([outerRing, aGfx, crystal, aLabel]);
    this.anchorNode = {
      spec: cfg.anchor,
      container: aContainer,
      gfx: aGfx,
      outerRing,
      crystal,
      label: aLabel,
      unlocked: anchorUnlocked,
    };

    // 3. Rune Puzzle Switch
    this.switchNode?.container.destroy();
    const swActive = activatedSwitches.includes(cfg.runeSwitch.id);
    const sContainer = this.add
      .container(cfg.runeSwitch.x, cfg.runeSwitch.y)
      .setDepth(Math.round(cfg.runeSwitch.y) - 30);
    const sRing = this.add
      .ellipse(0, 0, 62, 46, swActive ? 0x34d399 : 0xa855f7, 0.15)
      .setStrokeStyle(1.8, swActive ? 0x34d399 : 0xc084fc, 0.85);
    const sGfx = this.add.graphics();
    this.drawSwitchGraphic(sGfx, swActive);
    const sLabel = this.add
      .text(0, -34, swActive ? '✓ ผนึกถูกปลดแล้ว' : '⚡ แท่นรูนเปิดประตูบอส', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '9.5px',
        fontStyle: 'bold',
        color: swActive ? '#6ee7b7' : '#e9d5ff',
        stroke: '#020617',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    sContainer.add([sRing, sGfx, sLabel]);
    this.switchNode = {
      spec: cfg.runeSwitch,
      container: sContainer,
      gfx: sGfx,
      ring: sRing,
      label: sLabel,
      activated: swActive,
    };

    // 4. Energy Gate blocking Boss Sanctum
    this.gateNode?.container.destroy();
    const gContainer = this.add
      .container(cfg.energyGate.x, cfg.energyGate.y)
      .setDepth(Math.round(cfg.energyGate.y));
    const gGfx = this.add.graphics();
    this.drawGateGraphic(gGfx, cfg.energyGate, swActive);
    const gLabel = this.add
      .text(
        0,
        -38,
        swActive ? '✓ ทางสู่เขตบอสเปิดแล้ว' : '🔒 ประตูพลังงาน (ต้องเหยียบแท่นรูนก่อน)',
        {
          fontFamily: 'system-ui, sans-serif',
          fontSize: '9.5px',
          fontStyle: 'bold',
          color: swActive ? '#6ee7b7' : '#f5d0fe',
          stroke: '#020617',
          strokeThickness: 3,
        },
      )
      .setOrigin(0.5);
    gContainer.add([gGfx, gLabel]);
    this.gateNode = {
      spec: cfg.energyGate,
      container: gContainer,
      gfx: gGfx,
      label: gLabel,
      open: swActive,
    };
  }

  private refreshInteractableStates(
    claimedChests: string[],
    unlockedAnchors: string[],
    activatedSwitches: string[],
  ): void {
    for (const node of this.chestNodes) {
      const nowOpen = claimedChests.includes(node.spec.id);
      if (nowOpen !== node.opened) {
        node.opened = nowOpen;
        if (node.gfx) this.drawChestGraphic(node.gfx, node.spec.tier, nowOpen);
        if (node.img) node.img.setAlpha(nowOpen ? 0.55 : 1).setTint(nowOpen ? 0x94a3b8 : 0xffffff);
        node.beacon.setVisible(!nowOpen);
        node.label
          .setText(nowOpen ? '✓ เปิดแล้ว' : '💎 หีบสมบัติ')
          .setColor(nowOpen ? '#94a3b8' : '#fde68a');
      }
    }

    if (this.anchorNode) {
      const nowUnlocked = unlockedAnchors.includes(this.anchorNode.spec.id);
      if (nowUnlocked !== this.anchorNode.unlocked) {
        this.anchorNode.unlocked = nowUnlocked;
        this.drawAnchorGraphic(this.anchorNode.gfx, nowUnlocked);
        this.anchorNode.outerRing
          .setFillStyle(0x38bdf8, 0.2)
          .setStrokeStyle(2, 0x38bdf8, 0.9);
        if (this.anchorNode.crystal instanceof Phaser.GameObjects.Polygon) {
          this.anchorNode.crystal.setFillStyle(0x38bdf8, 0.95).setStrokeStyle(2, 0xe0f2fe, 1);
        } else {
          this.anchorNode.crystal.clearTint();
        }
        this.anchorNode.label.setText('✦ เสาวาร์ปดาราจักร (ปลดล็อกแล้ว)').setColor('#7dd3fc');
      }
    }

    if (this.switchNode && this.gateNode) {
      const nowActive = activatedSwitches.includes(this.switchNode.spec.id);
      if (nowActive !== this.switchNode.activated) {
        this.switchNode.activated = nowActive;
        this.drawSwitchGraphic(this.switchNode.gfx, nowActive);
        this.switchNode.ring.setFillStyle(0x34d399, 0.18).setStrokeStyle(1.8, 0x34d399, 0.9);
        this.switchNode.label.setText('✓ ผนึกถูกปลดแล้ว').setColor('#6ee7b7');

        this.gateNode.open = nowActive;
        this.drawGateGraphic(this.gateNode.gfx, this.gateNode.spec, nowActive);
        this.gateNode.label.setText('✓ ทางสู่เขตบอสเปิดแล้ว').setColor('#6ee7b7');
      }
    }
  }

  private buildRoamingEnemies(
    chapter: ChapterId,
    defeatedIds: string[],
    quality: 'low' | 'medium' | 'high',
  ): void {
    this.enemyNodes.forEach((e) => e.container.destroy());
    this.enemyNodes = [];

    const cfg = ZONE_CONFIGS[chapter];
    const defeatedSet = new Set(defeatedIds);

    cfg.enemies.forEach((spec, idx) => {
      if (defeatedSet.has(spec.id)) return;

      const container = this.add.container(spec.x, spec.y).setDepth(Math.round(spec.y));
      const ringColor = spec.isBoss ? 0xf59e0b : 0xf43f5e;

      const aggroRing = this.add
        .ellipse(0, 16, spec.aggroRadius * 2, spec.aggroRadius * 0.9, ringColor, 0.1)
        .setStrokeStyle(1.6, ringColor, 0.55);
      const shadow = this.add.ellipse(
        0,
        18,
        spec.isBoss ? 68 : 42,
        spec.isBoss ? 18 : 12,
        0x020617,
        quality === 'low' ? 0.35 : 0.6,
      );
      container.add([aggroRing, shadow]);

      const texKey = `enemy_${spec.spriteKey}`;
      const size = spec.isBoss ? 98 : 60;
      if (this.hasLoadedTexture(texKey)) {
        const img = this.add.image(0, spec.isBoss ? -22 : -10, texKey).setOrigin(0.5, 0.5);
        const frame = this.textures.getFrame(texKey);
        const maxDim = Math.max(frame?.width || 64, frame?.height || 64);
        img.setScale(size / maxDim);
        container.add(img);
      } else {
        const fallback = this.add
          .circle(0, -10, spec.isBoss ? 28 : 18, ringColor, 0.85)
          .setStrokeStyle(2, 0xfef08a, 0.9);
        container.add(fallback);
      }

      const tag = this.add
        .text(0, spec.isBoss ? -74 : -46, spec.isBoss ? `👑 ${spec.nameTh}` : spec.nameTh, {
          fontFamily: 'system-ui, sans-serif',
          fontSize: spec.isBoss ? '11px' : '9.5px',
          fontStyle: 'bold',
          color: spec.isBoss ? '#fde047' : '#fecdd3',
          stroke: '#020617',
          strokeThickness: 3,
        })
        .setOrigin(0.5);
      container.add(tag);

      this.enemyNodes.push({
        spec,
        container,
        aggroRing,
        patrolPhase: idx * 1.7,
      });
    });
  }

  private clearAutoPath(): void {
    if (this.autoPathWaypoints.length > 0) {
      this.autoPathWaypoints = [];
      this.autoPathGraphics?.clear();
      explorationBridge.setAutoPathingStatus(false, null);
    }
  }

  private setupControls(dpr: number): void {
    this.joyBase = this.add
      .circle(0, 0, 34, 0x090e1c, 0.45)
      .setStrokeStyle(2, 0xfbbf24, 0.75)
      .setScrollFactor(0)
      .setDepth(2000)
      .setVisible(false);
    this.joyThumb = this.add
      .circle(0, 0, 15, 0xfde68a, 0.85)
      .setScrollFactor(0)
      .setDepth(2001)
      .setVisible(false);

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (combatEngine.isExternalPaused()) return;
      this.pointerActive = true;
      this.joyDragged = false;
      this.joyOriginX = pointer.x;
      this.joyOriginY = pointer.y;
      this.joyVecX = 0;
      this.joyVecY = 0;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.pointerActive || !pointer.isDown) return;
      const dx = pointer.x - this.joyOriginX;
      const dy = pointer.y - this.joyOriginY;
      const dist = Math.hypot(dx, dy);

      if (dist > 10) {
        this.joyDragged = true;
        this.moveTarget = null;
        this.targetRing?.setVisible(false);
        this.clearAutoPath();

        const maxR = 42 * dpr;
        const clampedDist = Math.min(dist, maxR);
        const nx = dx / dist;
        const ny = dy / dist;
        this.joyVecX = nx * (clampedDist / maxR);
        this.joyVecY = ny * (clampedDist / maxR);

        const camX = VIRTUAL_W / 2 + (this.joyOriginX - (VIRTUAL_W * dpr) / 2) / dpr;
        const camY = VIRTUAL_H / 2 + (this.joyOriginY - (VIRTUAL_H * dpr) / 2) / dpr;
        this.joyBase?.setPosition(camX, camY).setVisible(true);
        this.joyThumb
          ?.setPosition(camX + (nx * clampedDist) / dpr, camY + (ny * clampedDist) / dpr)
          .setVisible(true);
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.pointerActive) return;
      const wasTap = !this.joyDragged;
      this.pointerActive = false;
      this.joyVecX = 0;
      this.joyVecY = 0;
      this.joyBase?.setVisible(false);
      this.joyThumb?.setVisible(false);

      if (wasTap && !combatEngine.isExternalPaused()) {
        this.clearAutoPath();
        const wx = Phaser.Math.Clamp(pointer.worldX, 48, ZONE_W - 48);
        const wy = Phaser.Math.Clamp(pointer.worldY, 48, ZONE_H - 48);
        this.moveTarget = { x: wx, y: wy };
        this.targetRing?.setPosition(wx, wy + 12).setVisible(true);
      }
    });
  }

  private collidesWithObstacle(x: number, y: number): boolean {
    if (x < 44 || x > ZONE_W - 44 || y < 44 || y > ZONE_H - 44) return true;
    const r = 16;
    for (const obs of this.obstacles) {
      const halfW = obs.w / 2 + r;
      const halfH = obs.h / 2 + r;
      if (Math.abs(x - obs.x) < halfW && Math.abs(y - obs.y) < halfH) {
        return true;
      }
    }
    if (this.gateNode && !this.gateNode.open) {
      const g = this.gateNode.spec;
      if (Math.abs(x - g.x) < g.w / 2 + r && Math.abs(y - g.y) < g.h / 2 + r) {
        return true;
      }
    }
    return false;
  }

  private computeAStarPath(
    startX: number,
    startY: number,
    goalX: number,
    goalY: number,
  ): { x: number; y: number }[] {
    const startCol = Phaser.Math.Clamp(Math.floor(startX / CELL_SIZE), 1, GRID_COLS - 2);
    const startRow = Phaser.Math.Clamp(Math.floor(startY / CELL_SIZE), 1, GRID_ROWS - 2);
    let goalCol = Phaser.Math.Clamp(Math.floor(goalX / CELL_SIZE), 1, GRID_COLS - 2);
    let goalRow = Phaser.Math.Clamp(Math.floor(goalY / CELL_SIZE), 1, GRID_ROWS - 2);

    const isWalkable = (c: number, r: number): boolean => {
      if (c < 1 || c >= GRID_COLS - 1 || r < 1 || r >= GRID_ROWS - 1) return false;
      const wx = c * CELL_SIZE + CELL_SIZE / 2;
      const wy = r * CELL_SIZE + CELL_SIZE / 2;
      return !this.collidesWithObstacle(wx, wy);
    };

    if (!isWalkable(goalCol, goalRow)) {
      let found = false;
      for (let rad = 1; rad <= 3 && !found; rad++) {
        for (let dr = -rad; dr <= rad && !found; dr++) {
          for (let dc = -rad; dc <= rad && !found; dc++) {
            if (isWalkable(goalCol + dc, goalRow + dr)) {
              goalCol += dc;
              goalRow += dr;
              found = true;
            }
          }
        }
      }
    }

    const total = GRID_COLS * GRID_ROWS;
    const gScore = new Float32Array(total).fill(Infinity);
    const fScore = new Float32Array(total).fill(Infinity);
    const cameFrom = new Int32Array(total).fill(-1);
    const closed = new Uint8Array(total);

    const idxOf = (c: number, r: number) => r * GRID_COLS + c;
    const startIdx = idxOf(startCol, startRow);
    const goalIdx = idxOf(goalCol, goalRow);

    gScore[startIdx] = 0;
    fScore[startIdx] = Math.hypot(goalCol - startCol, goalRow - startRow);

    const open: number[] = [startIdx];
    const dirs = [
      [1, 0, 1],
      [-1, 0, 1],
      [0, 1, 1],
      [0, -1, 1],
      [1, 1, 1.414],
      [-1, 1, 1.414],
      [1, -1, 1.414],
      [-1, -1, 1.414],
    ];

    let iterations = 0;
    while (open.length > 0 && iterations < 1200) {
      iterations++;
      let bestPos = 0;
      let bestIdx = open[0];
      let bestF = fScore[bestIdx];
      for (let i = 1; i < open.length; i++) {
        const candidate = open[i];
        if (fScore[candidate] < bestF) {
          bestF = fScore[candidate];
          bestIdx = candidate;
          bestPos = i;
        }
      }

      if (bestIdx === goalIdx) {
        const raw: { x: number; y: number }[] = [];
        let cur = goalIdx;
        while (cur !== -1 && cur !== startIdx) {
          const c = cur % GRID_COLS;
          const r = Math.floor(cur / GRID_COLS);
          raw.push({ x: c * CELL_SIZE + CELL_SIZE / 2, y: r * CELL_SIZE + CELL_SIZE / 2 });
          cur = cameFrom[cur];
        }
        raw.reverse();
        if (raw.length > 0) {
          raw[raw.length - 1] = { x: goalX, y: goalY };
        }
        return raw;
      }

      open.splice(bestPos, 1);
      closed[bestIdx] = 1;
      const cc = bestIdx % GRID_COLS;
      const cr = Math.floor(bestIdx / GRID_COLS);

      for (const [dc, dr, cost] of dirs) {
        const nc = cc + dc;
        const nr = cr + dr;
        if (!isWalkable(nc, nr)) continue;
        if (dc !== 0 && dr !== 0 && (!isWalkable(cc + dc, cr) || !isWalkable(cc, cr + dr))) {
          continue;
        }
        const nIdx = idxOf(nc, nr);
        if (closed[nIdx]) continue;
        const tentativeG = gScore[bestIdx] + cost;
        if (tentativeG < gScore[nIdx]) {
          cameFrom[nIdx] = bestIdx;
          gScore[nIdx] = tentativeG;
          fScore[nIdx] = tentativeG + Math.hypot(goalCol - nc, goalRow - nr);
          if (!open.includes(nIdx)) open.push(nIdx);
        }
      }
    }

    return [{ x: goalX, y: goalY }];
  }

  private drawAutoPathTrail(): void {
    const g = this.autoPathGraphics;
    if (!g) return;
    g.clear();
    if (this.autoPathWaypoints.length === 0) return;

    const pts = [
      { x: this.playerX, y: this.playerY + 14 },
      ...this.autoPathWaypoints.map((p) => ({ x: p.x, y: p.y + 12 })),
    ];

    const dashLen = 14;
    const gapLen = 10;
    const cycle = dashLen + gapLen;

    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const segLen = Math.hypot(dx, dy);
      if (segLen < 2) continue;
      const ux = dx / segLen;
      const uy = dy / segLen;

      let dist = (this.autoPathDashOffset % cycle) - cycle;
      while (dist < segLen) {
        const d0 = Math.max(0, dist);
        const d1 = Math.min(segLen, dist + dashLen);
        if (d1 > d0) {
          g.lineStyle(5, 0x38bdf8, 0.25);
          g.lineBetween(a.x + ux * d0, a.y + uy * d0, a.x + ux * d1, a.y + uy * d1);
          g.lineStyle(2.4, 0xfde047, 0.92);
          g.lineBetween(a.x + ux * d0, a.y + uy * d0, a.x + ux * d1, a.y + uy * d1);
        }
        dist += cycle;
      }
    }

    const last = pts[pts.length - 1];
    const pulseR = 14 + Math.sin(this.animPhase * 4) * 3;
    g.lineStyle(2, 0xfde047, 0.9);
    g.strokeEllipse(last.x, last.y, pulseR * 2, pulseR * 0.9);
  }

  update(_time: number, delta: number): void {
    const { targetFps, particleDensity, bloomGlow } = performanceSettings.getSnapshot();
    const effQuality: 'low' | 'medium' | 'high' =
      particleDensity === 'off' ? 'low' : particleDensity === 'low' ? 'medium' : 'high';
    const minFrameMs = targetFps === 30 ? 33.3 : 16.0;
    this.frameAccumMs += delta;
    if (this.frameAccumMs < minFrameMs) return;
    const dtMs = this.frameAccumMs;
    this.frameAccumMs = 0;

    if (combatEngine.isExternalPaused()) return;

    this.applyBloomMode(bloomGlow);

    const snap = explorationBridge.getSnapshot();
    if (snap.chapter !== this.renderedChapter) {
      this.scene.restart();
      return;
    }

    // Live-switch MC Male/Female appearance if user changed gender in Profile Modal
    if (snap.mcGender !== this.lastMcGender) {
      this.lastMcGender = snap.mcGender;
      this.buildMainCharacter(snap.mcGender, effQuality);
      this.applyBloomMode(bloomGlow);
      if (this.mcNode) {
        this.cameras.main.startFollow(this.mcNode.container, true, 0.14, 0.14);
      }
    }

    // Live-sync defeated enemies (e.g., Reset Zone Monsters)
    const defeatedSig = snap.defeatedIds.join(',');
    if (defeatedSig !== this.lastDefeatedSig) {
      this.lastDefeatedSig = defeatedSig;
      this.buildRoamingEnemies(snap.chapter, snap.defeatedIds, effQuality);
    }

    // Live-sync interactable states
    const chestsSig = snap.claimedChests.join(',');
    const anchorsSig = snap.unlockedAnchors.join(',');
    const switchesSig = snap.activatedSwitches.join(',');
    if (
      chestsSig !== this.lastChestsSig ||
      anchorsSig !== this.lastAnchorsSig ||
      switchesSig !== this.lastSwitchesSig
    ) {
      this.lastChestsSig = chestsSig;
      this.lastAnchorsSig = anchorsSig;
      this.lastSwitchesSig = switchesSig;
      this.refreshInteractableStates(
        snap.claimedChests,
        snap.unlockedAnchors,
        snap.activatedSwitches,
      );
    }

    // Handle external Quest Auto-Pathing requests or cancellations
    if (snap.cancelAutoPathSeq !== this.lastHandledCancelSeq) {
      this.lastHandledCancelSeq = snap.cancelAutoPathSeq;
      this.autoPathWaypoints = [];
      this.autoPathGraphics?.clear();
    }
    if (snap.pendingAutoPath && snap.pendingAutoPath.seq !== this.lastHandledAutoPathSeq) {
      this.lastHandledAutoPathSeq = snap.pendingAutoPath.seq;
      this.moveTarget = null;
      this.targetRing?.setVisible(false);
      this.autoPathWaypoints = this.computeAStarPath(
        this.playerX,
        this.playerY,
        snap.pendingAutoPath.x,
        snap.pendingAutoPath.y,
      );
    }

    const dtSec = dtMs / 1000;
    this.animPhase += dtSec;
    if (this.engageCooldownMs > 0) this.engageCooldownMs -= dtMs;

    // Subtle crystal levitation on Astral Anchor
    if (this.anchorNode) {
      this.anchorNode.crystal.y = -28 + Math.sin(this.animPhase * 2.6) * 4.5;
    }

    // Shimmering water stream glints
    for (const glint of this.waterGlints) {
      glint.rect.x = glint.baseX + Math.sin(this.animPhase * 2 + glint.phase) * 6;
      glint.rect.alpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(this.animPhase * 3.2 + glint.phase));
    }

    // 1. Movement vector (Joystick > Auto-Pathing > Tap-to-Move)
    let vx = this.joyVecX;
    let vy = this.joyVecY;

    if (Math.hypot(vx, vy) < 0.05 && this.autoPathWaypoints.length > 0) {
      const wp = this.autoPathWaypoints[0];
      const dx = wp.x - this.playerX;
      const dy = wp.y - this.playerY;
      const dist = Math.hypot(dx, dy);
      if (dist < 18) {
        this.autoPathWaypoints.shift();
        if (this.autoPathWaypoints.length === 0) {
          this.autoPathGraphics?.clear();
          explorationBridge.setAutoPathingStatus(false, null);
        }
      } else {
        vx = dx / dist;
        vy = dy / dist;
      }
      this.autoPathDashOffset += dtSec * 42;
      this.drawAutoPathTrail();
    } else if (Math.hypot(vx, vy) < 0.05 && this.moveTarget) {
      const dx = this.moveTarget.x - this.playerX;
      const dy = this.moveTarget.y - this.playerY;
      const dist = Math.hypot(dx, dy);
      if (dist < 10) {
        this.moveTarget = null;
        this.targetRing?.setVisible(false);
      } else {
        vx = dx / dist;
        vy = dy / dist;
      }
    }

    const moving = Math.hypot(vx, vy) > 0.05;
    if (moving) {
      const nextX = this.playerX + vx * MOVE_SPEED * dtSec;
      const nextY = this.playerY + vy * MOVE_SPEED * dtSec;

      if (!this.collidesWithObstacle(nextX, this.playerY)) {
        this.playerX = nextX;
      }
      if (!this.collidesWithObstacle(this.playerX, nextY)) {
        this.playerY = nextY;
      }

      this.walkPhase += dtSec * 12;
    }

    // 2. Update Single MC position, Walk Bobbing, FlipX, Y-Sorting & Lantern Glow Pulse
    if (this.mcNode) {
      this.mcNode.container.setPosition(this.playerX, this.playerY).setDepth(Math.round(this.playerY));
      if (vx < -0.08) this.mcNode.facingLeft = true;
      else if (vx > 0.08) this.mcNode.facingLeft = false;

      const bob = moving ? Math.abs(Math.sin(this.walkPhase)) * -5 : Math.sin(this.animPhase * 2.2) * -1.2;
      this.mcNode.bodyHolder.y = bob;
      this.mcNode.bodyHolder.scaleX = this.mcNode.facingLeft ? -1 : 1;

      const pulse = 0.92 + Math.sin(this.animPhase * 4.5) * 0.08;
      this.mcNode.lanternAura.setPosition(this.mcNode.facingLeft ? -16 : 16, 14).setScale(pulse);
      this.mcNode.lanternHalo.setScale(pulse);
    }

    // 2B. Starlight Companion Wisp: Frame-rate-independent exponential follow (camera-systems) + Chest Pointer
    if (this.wispContainer && this.wispCore && this.wispHalo) {
      if (snap.wispElement && snap.wispElement !== this.wispElement) {
        this.wispElement = snap.wispElement;
        const cHex = this.getWispHex(this.wispElement);
        this.wispCore.setFillStyle(cHex, 0.95);
        this.wispHalo.setFillStyle(cHex, 0.25);
        this.wispTrailDots.forEach((d) => d.setFillStyle(cHex, 0.4));
      }
      const targetWX = this.playerX + (this.mcNode?.facingLeft ? 34 : -34);
      const targetWY = this.playerY - 26 + Math.sin(this.animPhase * 3.2) * 5;
      const followT = 1 - Math.exp(-6 * dtSec);
      this.wispX += (targetWX - this.wispX) * followT;
      this.wispY += (targetWY - this.wispY) * followT;
      this.wispContainer.setPosition(this.wispX, this.wispY).setDepth(Math.round(this.wispY) + 12);

      // Trail dots follow smoothly behind Wisp
      let prevX = this.wispX;
      let prevY = this.wispY;
      this.wispTrailDots.forEach((dot, idx) => {
        const dtFollow = 1 - Math.exp(-(8 - idx * 1.5) * dtSec);
        dot.x += (prevX - dot.x) * dtFollow;
        dot.y += (prevY - dot.y) * dtFollow;
        prevX = dot.x;
        prevY = dot.y;
      });

      // Point spark arrow toward nearest unopened chest
      if (this.wispArrow) {
        let nearestUnopened: ChestVisualNode | null = null;
        let nearestDist = Infinity;
        for (const c of this.chestNodes) {
          if (c.opened) continue;
          const d = Math.hypot(c.spec.x - this.playerX, c.spec.y - this.playerY);
          if (d < nearestDist) {
            nearestDist = d;
            nearestUnopened = c;
          }
        }
        if (nearestUnopened && nearestDist > 90) {
          const angle = Math.atan2(
            nearestUnopened.spec.y - this.wispY,
            nearestUnopened.spec.x - this.wispX,
          );
          this.wispArrow
            .setVisible(true)
            .setPosition(Math.cos(angle) * 20, Math.sin(angle) * 20)
            .setRotation(angle + Math.PI / 2);
        } else {
          this.wispArrow.setVisible(false);
        }
      }
    }

    if (this.campfireFlame) {
      this.campfireFlame.setScale(0.9 + Math.sin(this.animPhase * 9) * 0.14);
    }

    // 3. Interactable Proximity Checks
    let nearbyChest: ZoneChestSpec | null = null;
    let bestChestDist = Infinity;
    for (const c of this.chestNodes) {
      if (c.opened) continue;
      const d = Math.hypot(this.playerX - c.spec.x, this.playerY - c.spec.y);
      if (d <= 82 && d < bestChestDist) {
        bestChestDist = d;
        nearbyChest = c.spec;
      }
    }

    let nearbyAnchor: ZoneAnchorSpec | null = null;
    if (this.anchorNode) {
      const d = Math.hypot(this.playerX - this.anchorNode.spec.x, this.playerY - this.anchorNode.spec.y);
      if (d <= 92) {
        nearbyAnchor = this.anchorNode.spec;
      }
    }

    let nearbySwitch: ZoneSwitchSpec | null = null;
    if (this.switchNode && !this.switchNode.activated) {
      const d = Math.hypot(this.playerX - this.switchNode.spec.x, this.playerY - this.switchNode.spec.y);
      if (d <= 36) {
        explorationBridge.triggerActivateSwitch(this.switchNode.spec);
      } else if (d <= 92) {
        nearbySwitch = this.switchNode.spec;
      }
    }

    // 4. Roaming Enemies patrol + Aggro / Prompt check
    let closestPromptEnemy: ZoneEnemySpec | null = null;
    let closestDist = Infinity;

    for (const node of this.enemyNodes) {
      node.patrolPhase += dtSec * 1.4;
      const offsetX = node.spec.isBoss ? 0 : Math.sin(node.patrolPhase) * 20;
      const offsetY = node.spec.isBoss
        ? Math.sin(node.patrolPhase * 1.2) * 5
        : Math.cos(node.patrolPhase * 0.7) * 8;
      const ex = node.spec.x + offsetX;
      const ey = node.spec.y + offsetY;
      node.container.setPosition(ex, ey).setDepth(Math.round(ey));

      const dist = Math.hypot(this.playerX - ex, this.playerY - ey);
      if (dist <= node.spec.promptRadius && dist < closestDist) {
        closestDist = dist;
        closestPromptEnemy = node.spec;
      }

      if (this.engageCooldownMs <= 0 && dist <= node.spec.aggroRadius) {
        this.moveTarget = null;
        this.clearAutoPath();
        this.joyVecX = 0;
        this.joyVecY = 0;
        explorationBridge.updateLiveProximity({
          x: this.playerX,
          y: this.playerY,
          nearbyEnemy: node.spec,
          nearbyChest: null,
          nearbyAnchor: null,
          nearbySwitch: null,
        });
        explorationBridge.triggerEngage(node.spec);
        return;
      }
    }

    // 5. Floating Fireflies / Stardust Motes
    this.ambientDots.forEach((p) => {
      p.dot.x += (p.vx + Math.sin(this.animPhase * 1.5 + p.phase) * 8) * dtSec;
      p.dot.y += p.vy * dtSec;
      p.dot.alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(this.animPhase * 2.8 + p.phase));
      if (p.dot.y < 30) {
        p.dot.y = ZONE_H - 30;
        p.dot.x = Phaser.Math.Between(60, ZONE_W - 60);
      }
    });

    // 6. Throttle React Mini-Radar & Nearby Interactables sync (~10 Hz)
    this.bridgeSyncAccumMs += dtMs;
    if (this.bridgeSyncAccumMs >= 100) {
      this.bridgeSyncAccumMs = 0;
      const nearbyCampfire =
        Math.hypot(this.playerX - this.campfirePos.x, this.playerY - this.campfirePos.y) <= 85;
      const nearbyMerchant =
        Math.hypot(this.playerX - this.merchantPos.x, this.playerY - this.merchantPos.y) <= 85;
      let nearbyPillar: { puzzleId: string; index: number; element: ElementId; nameTh: string } | null = null;
      for (const p of this.pillarSpecs) {
        if ((snap.solvedPuzzles ?? []).includes(p.puzzleId)) break;
        if (Math.hypot(this.playerX - p.x, this.playerY - p.y) <= 72) {
          nearbyPillar = { puzzleId: p.puzzleId, index: p.index, element: p.element, nameTh: p.nameTh };
          break;
        }
      }
      explorationBridge.updateLiveProximity({
        x: this.playerX,
        y: this.playerY,
        nearbyEnemy: closestPromptEnemy,
        nearbyChest,
        nearbyAnchor,
        nearbySwitch,
        nearbyCampfire,
        nearbyMerchant,
        nearbyPillar,
      });
    }
  }
}
