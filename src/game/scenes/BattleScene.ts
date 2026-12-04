import Phaser from 'phaser';
import { CHARACTER_MAP, PLAYABLE_CHARACTERS } from '../../data/characters';
import { CHAPTER_BOSSES, type BossMechanicId } from '../../data/enemies';
import type { ElementId } from '../../data/lore';
import { getMobSpriteKeyForChapter, UPCOMING_ENEMY_SPRITES } from '../../data/upcomingAssets';
import type { CombatVisualEvent, EnemyRuntimeState, HeroRuntimeState } from '../../types/character';
import { performanceSettings } from '../../utils/performanceSettings';
import { combatEngine } from '../combatEngine';
import { getEffectiveRenderScale } from '../config';

interface HeroSpriteNode {
  id: string;
  container: Phaser.GameObjects.Container;
  hpFill: Phaser.GameObjects.Rectangle;
  enFill: Phaser.GameObjects.Rectangle;
  auraRing: Phaser.GameObjects.Ellipse;
  baseX: number;
  baseY: number;
}

interface EnemySpriteNode {
  id: string;
  container: Phaser.GameObjects.Container;
  hpFill: Phaser.GameObjects.Rectangle;
  toughnessFill: Phaser.GameObjects.Rectangle;
  chargeGlow: Phaser.GameObjects.Ellipse;
  statusText: Phaser.GameObjects.Text;
  baseX: number;
  baseY: number;
}

const ELEMENT_COLOR_HEX: Record<ElementId, number> = {
  fire: 0xf97316,
  water: 0x3b82f6,
  wind: 0x10b981,
  earth: 0x84cc16,
  lightning: 0xa855f7,
  ice: 0x06b6d4,
  light: 0xfacc15,
  dark: 0xf43f5e,
};

const VIRTUAL_W = 480;
const VIRTUAL_H = 360;
const HERO_SPRITE_SIZE = 94;
const MOB_SPRITE_SIZE = 92; // ~1.0x hero size
const BOSS_SPRITE_SIZE = 136; // ~1.45x hero size for imposing boss presence

const BOSS_MECHANIC_TEXTURE_KEY: Record<BossMechanicId, string> = {
  valerian: 'enemy_boss_valerian',
  sylvanus: 'enemy_boss_sylvanus',
  omega_prime: 'enemy_boss_omega_prime',
  malakor: 'enemy_boss_malakor',
  tower_warden: 'enemy_boss_tower_warden',
  astral_dragon: 'enemy_boss_astral_dragon',
  nox_aeternum: 'enemy_boss_malakor',
  hollow_empress: 'hero_astrea',
};

export class BattleScene extends Phaser.Scene {
  private heroNodes = new Map<string, HeroSpriteNode>();
  private enemyNodes = new Map<string, EnemySpriteNode>();
  private damageTextPool: Phaser.GameObjects.Text[] = [];
  private hitSparkPool: Phaser.GameObjects.Arc[] = [];
  private unsubVisuals: (() => void) | null = null;
  private animPhase = 0;
  private frameAccumMs = 0;

  constructor() {
    super('BattleScene');
  }

  preload(): void {
    this.load.on('loaderror', () => {
      // Handled cleanly via hasLoadedTexture() fallback
    });

    // Load all 16 Playable Hero HD Sprites
    PLAYABLE_CHARACTERS.forEach((hero) => {
      if (hero.pixelSprite) {
        const relPath = hero.pixelSprite.startsWith('/') ? `.${hero.pixelSprite}` : hero.pixelSprite;
        this.load.image(`hero_${hero.id}`, relPath);
      }
    });

    // Load 4 Chapter Boss HD Sprites
    Object.values(CHAPTER_BOSSES).forEach((boss) => {
      if (boss.pixelSprite) {
        const relPath = boss.pixelSprite.startsWith('/') ? `.${boss.pixelSprite}` : boss.pixelSprite;
        this.load.image(`enemy_${boss.id}`, relPath);
      }
    });

    // Load all 10 Enemy & Endgame Boss Sprites (mob_*, boss_tower_warden, boss_astral_dragon, etc.)
    Object.entries(UPCOMING_ENEMY_SPRITES).forEach(([key, path]) => {
      const relPath = path.startsWith('/') ? `.${path}` : path;
      this.load.image(`enemy_${key}`, relPath);
    });
  }

  private hasLoadedTexture(key: string): boolean {
    if (!this.textures.exists(key)) return false;
    const tex = this.textures.get(key);
    return Boolean(tex && tex.key !== '__MISSING' && tex.getSourceImage());
  }

  create(): void {
    // Configure camera zoom matching config.ts getEffectiveRenderScale() so logical coords stay 480x360
    this.cameras.main.setZoom(getEffectiveRenderScale());
    this.cameras.main.centerOn(VIRTUAL_W / 2, VIRTUAL_H / 2);

    // Smooth LINEAR filtering for crisp HD characters & bosses (no blocky pixelation)
    this.textures.each((tex: Phaser.Textures.Texture) => {
      if (tex.key !== '__DEFAULT' && tex.key !== '__MISSING') {
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }, this);

    const snap = combatEngine.getSnapshot();
    this.syncHeroes(snap.heroes);
    this.syncEnemies(snap.enemies);

    this.unsubVisuals = combatEngine.subscribeVisuals((event) => {
      this.handleVisualEvent(event);
    });

    const cleanupScene = () => {
      this.unsubVisuals?.();
      this.unsubVisuals = null;
      this.tweens?.killAll();
      this.damageTextPool = [];
      this.hitSparkPool = [];
      this.heroNodes.clear();
      this.enemyNodes.clear();
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanupScene);
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanupScene);
  }

  /** Draws a dimensional fantasy shadow-fiend (horns, cloak, glowing eyes, elemental core) for non-boss mobs */
  private buildFantasyFiendGraphics(enemy: EnemyRuntimeState): Phaser.GameObjects.Graphics {
    const g = this.add.graphics();
    const elColor = ELEMENT_COLOR_HEX[enemy.element] ?? 0xf43f5e;

    // Outer dark aura halo
    g.fillStyle(elColor, 0.16);
    g.fillCircle(0, -14, 34);

    // Jagged shadow-fiend cloak / body
    g.fillStyle(0x0b1020, 0.96);
    g.lineStyle(2, elColor, 0.85);
    g.beginPath();
    g.moveTo(-22, 16);
    g.lineTo(-26, -6);
    g.lineTo(-16, -26);
    g.lineTo(0, -34);
    g.lineTo(16, -26);
    g.lineTo(26, -6);
    g.lineTo(22, 16);
    g.lineTo(10, 10);
    g.lineTo(0, 18);
    g.lineTo(-10, 10);
    g.closePath();
    g.fillPath();
    g.strokePath();

    // Inner armored crest
    g.fillStyle(enemy.colorHex, 0.55);
    g.fillTriangle(0, -24, -13, 4, 13, 4);

    // Swept demon horns
    g.fillStyle(0x1e293b, 1);
    g.lineStyle(1.5, elColor, 0.75);
    g.fillTriangle(-14, -26, -24, -44, -6, -32);
    g.strokeTriangle(-14, -26, -24, -44, -6, -32);
    g.fillTriangle(14, -26, 24, -44, 6, -32);
    g.strokeTriangle(14, -26, 24, -44, 6, -32);

    // Piercing glowing eyes
    g.fillStyle(enemy.eyeHex || 0xfde047, 1);
    g.fillEllipse(-7, -14, 7, 4);
    g.fillEllipse(7, -14, 7, 4);

    // Glowing elemental core gem on chest
    g.fillStyle(elColor, 0.95);
    g.fillPoints(
      [
        { x: 0, y: -4 },
        { x: 6, y: 2 },
        { x: 0, y: 8 },
        { x: -6, y: 2 },
      ],
      true,
    );

    return g;
  }

  private syncHeroes(heroes: HeroRuntimeState[]): void {
    const activeIds = new Set(heroes.map((h) => h.id));
    for (const [id, node] of this.heroNodes.entries()) {
      if (!activeIds.has(id)) {
        node.container.destroy();
        this.heroNodes.delete(id);
      }
    }

    // Spacious Staggered 2x2 Formation (Front 2, Back 2 — generous X & Y spacing, zero overlap!)
    const slots = [
      { x: 174, y: 214 }, // Front-Top
      { x: 152, y: 298 }, // Front-Bottom
      { x: 86, y: 196 },  // Back-Top
      { x: 66, y: 280 },  // Back-Bottom
    ];

    heroes.forEach((h, idx) => {
      const def = CHARACTER_MAP[h.id];
      if (!def) return;
      const slot = heroes.length === 1 ? { x: 138, y: 256 } : slots[idx % slots.length];
      let node = this.heroNodes.get(h.id);

      if (!node) {
        const container = this.add.container(slot.x, slot.y).setDepth(Math.round(slot.y));
        const texKey = `hero_${def.id}`;
        const hasSprite = this.hasLoadedTexture(texKey);
        const elHex = ELEMENT_COLOR_HEX[def.element] ?? 0xfacc15;

        const parts: Phaser.GameObjects.GameObject[] = [];

        // Soft Ground Shadow + Glowing Elemental Ring beneath feet
        const shadow = this.add.ellipse(0, 34, 62, 16, 0x020617, 0.58);
        const auraRing = this.add
          .ellipse(0, 34, 68, 19, elHex, 0.14)
          .setStrokeStyle(2, elHex, 0.65);
        parts.push(shadow, auraRing);

        let barBaseY = -52;
        if (hasSprite) {
          const sprite = this.add.image(0, -6, texKey).setOrigin(0.5, 0.5);
          const frame = this.textures.getFrame(texKey);
          const maxDim = Math.max(frame?.width || 64, frame?.height || 64);
          sprite.setScale(HERO_SPRITE_SIZE / maxDim);
          parts.push(sprite);
          barBaseY = -56;
        } else {
          const crest = this.add
            .circle(0, -4, 28, def.colorHex, 0.9)
            .setStrokeStyle(3, def.accentHex, 0.95);
          parts.push(crest);
          barBaseY = -44;
        }

        // Ultra-sleek, minimal HP + Energy bar above head (names/levels live on the 4 bottom HUD cards)
        const barW = 46;
        const hpBg = this.add.rectangle(0, barBaseY, barW + 2, 6, 0x020617, 0.85);
        const hpFill = this.add
          .rectangle(-barW / 2, barBaseY, barW, 4, 0x22c55e)
          .setOrigin(0, 0.5);
        const enBg = this.add.rectangle(0, barBaseY + 6, barW + 2, 4, 0x020617, 0.85);
        const enFill = this.add
          .rectangle(-barW / 2, barBaseY + 6, barW, 2.5, 0x38bdf8)
          .setOrigin(0, 0.5);

        parts.push(hpBg, hpFill, enBg, enFill);
        container.add(parts);
        node = { id: h.id, container, hpFill, enFill, auraRing, baseX: slot.x, baseY: slot.y };
        this.heroNodes.set(h.id, node);
      } else {
        node.baseX = slot.x;
        node.baseY = slot.y;
        node.container.setDepth(Math.round(slot.y));
      }

      const barW = 46;
      node.container.setAlpha(h.alive ? 1 : 0.35);
      node.hpFill.width = Math.max(0, Math.round(barW * (h.hp / Math.max(1, h.maxHp))));
      node.enFill.width = Math.max(0, Math.round(barW * (h.energy / Math.max(1, h.maxEnergy))));
      const ultReady = h.alive && h.energy >= h.maxEnergy;
      node.enFill.setFillStyle(ultReady ? 0xfacc15 : 0x38bdf8);
      node.auraRing.setStrokeStyle(
        ultReady ? 3 : 1.8,
        ultReady ? 0xfde047 : (ELEMENT_COLOR_HEX[def.element] ?? 0xfacc15),
        ultReady ? 0.95 : 0.55,
      );

      if (h.alive) {
        node.container.y = node.baseY + Math.sin(this.animPhase + idx * 1.4) * 2.2;
      }
    });
  }

  private syncEnemies(enemies: EnemyRuntimeState[]): void {
    const incomingIds = new Set(enemies.map((e) => e.id));
    for (const [id, node] of this.enemyNodes.entries()) {
      if (!incomingIds.has(id)) {
        node.container.destroy();
        this.enemyNodes.delete(id);
      }
    }

    // Spacious Staggered Enemy Slots on Right Side
    const enemySlots = [
      { x: 318, y: 214 },
      { x: 398, y: 244 },
      { x: 334, y: 300 },
    ];

    enemies.forEach((enemy, idx) => {
      let node = this.enemyNodes.get(enemy.id);
      if (!node) {
        const slot =
          enemies.length === 1
            ? { x: 356, y: 252 }
            : enemies.length === 2
              ? idx === 0
                ? { x: 330, y: 218 }
                : { x: 382, y: 290 }
              : enemySlots[idx % enemySlots.length];

        const container = this.add.container(slot.x, slot.y).setDepth(Math.round(slot.y));
        const snapNow = combatEngine.getSnapshot();
        const bossTexKey = enemy.bossMechanicId
          ? BOSS_MECHANIC_TEXTURE_KEY[enemy.bossMechanicId]
          : enemy.isBoss && snapNow.combatMode === 'raid'
            ? 'enemy_boss_astral_dragon'
            : enemy.isBoss && snapNow.combatMode === 'tower'
              ? 'enemy_boss_tower_warden'
              : null;
        const hasBossSprite = Boolean(bossTexKey && this.hasLoadedTexture(bossTexKey));
        const elHex = ELEMENT_COLOR_HEX[enemy.element] ?? 0xf43f5e;

        const shadow = this.add.ellipse(
          0,
          hasBossSprite ? 46 : 22,
          hasBossSprite ? 96 : 56,
          hasBossSprite ? 22 : 14,
          0x020617,
          0.6,
        );
        const chargeGlow = this.add
          .ellipse(
            0,
            hasBossSprite ? 46 : 22,
            hasBossSprite ? 106 : 64,
            hasBossSprite ? 26 : 18,
            0xf43f5e,
            0,
          )
          .setStrokeStyle(2, enemy.isBoss ? 0xf59e0b : elHex, enemy.isBoss ? 0.75 : 0.45);

        const parts: Phaser.GameObjects.GameObject[] = [shadow, chargeGlow];

        if (hasBossSprite && bossTexKey) {
          const bossSprite = this.add.image(0, -14, bossTexKey).setOrigin(0.5, 0.5);
          const frame = this.textures.getFrame(bossTexKey);
          const maxDim = Math.max(frame?.width || 96, frame?.height || 96);
          const isNox = enemy.bossMechanicId === 'nox_aeternum';
          bossSprite.setScale((isNox ? BOSS_SPRITE_SIZE * 1.2 : BOSS_SPRITE_SIZE) / maxDim);
          if (isNox) {
            // Custom Dark-Purple-Gold Tint + Space-Storm Orbit Ring (no extra image needed!)
            bossSprite.setTint(0xd8b4fe, 0xfde047, 0x581c87, 0xfbbf24);
            const stormRing = this.add
              .ellipse(0, 12, 118, 36, 0x581c87, 0.22)
              .setStrokeStyle(2.5, 0xfde047, 0.85);
            const stormRingInner = this.add
              .ellipse(0, -12, 92, 92, 0x3b0764, 0.08)
              .setStrokeStyle(1.8, 0xe879f9, 0.65);
            parts.push(stormRing, stormRingInner);
          }
          parts.push(bossSprite);
        } else {
          const mobKey = `enemy_${getMobSpriteKeyForChapter(snapNow.chapter)}`;
          if (this.hasLoadedTexture(mobKey)) {
            const mobSprite = this.add.image(0, -8, mobKey).setOrigin(0.5, 0.5);
            const frame = this.textures.getFrame(mobKey);
            const maxDim = Math.max(frame?.width || 64, frame?.height || 64);
            mobSprite.setScale(MOB_SPRITE_SIZE / maxDim);
            parts.push(mobSprite);
          } else {
            parts.push(this.buildFantasyFiendGraphics(enemy));
          }
        }

        // Sleek HP & Toughness Bars + Weakness Element Gems
        const barW = enemy.isBoss ? 76 : 48;
        const hpY = hasBossSprite ? -82 : -48;
        const hpBg = this.add.rectangle(0, hpY, barW + 2, 7, 0x020617, 0.88);
        const hpFill = this.add
          .rectangle(-barW / 2, hpY, barW, 5, enemy.isBoss ? 0xf59e0b : 0xef4444)
          .setOrigin(0, 0.5);

        const toughY = hpY - 7;
        const toughBg = this.add.rectangle(0, toughY, barW + 2, 5, 0x020617, 0.88);
        const toughnessFill = this.add
          .rectangle(-barW / 2, toughY, barW, 3.5, 0xf8fafc)
          .setOrigin(0, 0.5);

        parts.push(hpBg, hpFill, toughBg, toughnessFill);

        // Crisp Weakness Element Gems
        const startWx = -((enemy.weaknesses.length - 1) * 11) / 2;
        enemy.weaknesses.forEach((el, wIdx) => {
          const wx = Math.round(startWx + wIdx * 11);
          const wy = toughY - 10;
          parts.push(
            this.add
              .circle(wx, wy, 4.5, ELEMENT_COLOR_HEX[el])
              .setStrokeStyle(1.5, 0x020617, 0.95),
          );
        });

        const statusText = this.add
          .text(0, toughY - 22, '', {
            fontFamily: 'system-ui, sans-serif',
            fontSize: '11px',
            fontStyle: 'bold',
            color: '#fde047',
            stroke: '#020617',
            strokeThickness: 3,
          })
          .setOrigin(0.5);

        parts.push(statusText);
        container.add(parts);

        node = {
          id: enemy.id,
          container,
          hpFill,
          toughnessFill,
          chargeGlow,
          statusText,
          baseX: slot.x,
          baseY: slot.y,
        };
        this.enemyNodes.set(enemy.id, node);
      }

      node.container.setVisible(enemy.alive);
      if (enemy.alive) {
        const barW = enemy.isBoss ? 76 : 48;
        node.container.setAlpha(enemy.isBroken ? 0.72 : 1);
        node.hpFill.width = Math.max(0, Math.round(barW * (enemy.hp / Math.max(1, enemy.maxHp))));
        node.toughnessFill.width = Math.max(
          0,
          Math.round(barW * (enemy.toughness / Math.max(1, enemy.maxToughness))),
        );

        // Subtle idle float for enemies
        node.container.y = node.baseY + Math.sin(this.animPhase * 0.9 + idx * 2.1) * 2.5;

        if (enemy.chargingUltimate) {
          const pulse = 0.25 + Math.abs(Math.sin(this.animPhase * 2.2)) * 0.45;
          node.chargeGlow.setFillStyle(0xf43f5e, pulse);
        } else {
          node.chargeGlow.setFillStyle(0xf43f5e, 0);
        }

        if (enemy.isBroken) {
          node.statusText.setColor('#facc15');
          node.statusText.setText('เกราะแตก!');
        } else if (enemy.chargingUltimate) {
          node.statusText.setColor('#fb7185');
          node.statusText.setText('!ชาร์จท่าใหญ่!');
        } else {
          node.statusText.setText('');
        }
      }
    });
  }

  /** Acquires a recycled floating damage Text object from the pool (eliminates GC spikes at 2x/3x speed). */
  private acquireDamageText(): Phaser.GameObjects.Text {
    while (this.damageTextPool.length > 0) {
      const reused = this.damageTextPool.pop()!;
      if (reused && reused.scene) {
        reused.setActive(true).setVisible(true).setAlpha(1);
        return reused;
      }
    }
    return this.add
      .text(0, 0, '', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#020617',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(900);
  }

  private releaseDamageText(label: Phaser.GameObjects.Text): void {
    if (!label || !label.scene) return;
    if (this.damageTextPool.length < 24) {
      label.setActive(false).setVisible(false);
      this.damageTextPool.push(label);
    } else {
      label.destroy();
    }
  }

  /** Acquires a recycled hit/spark Arc particle from the pool. */
  private acquireHitSpark(
    x: number,
    y: number,
    radius: number,
    color: number,
    alpha: number,
    depth: number,
    additive: boolean,
  ): Phaser.GameObjects.Arc {
    let spark: Phaser.GameObjects.Arc | undefined;
    while (this.hitSparkPool.length > 0) {
      const candidate = this.hitSparkPool.pop()!;
      if (candidate && candidate.scene) {
        spark = candidate;
        break;
      }
    }
    if (!spark) {
      spark = this.add.circle(x, y, radius, color, alpha);
    } else {
      spark.setPosition(x, y);
      spark.setRadius(radius);
      spark.setFillStyle(color, alpha);
      spark.setScale(1);
      spark.setAlpha(1);
      spark.setActive(true).setVisible(true);
    }
    spark.setDepth(depth);
    spark.setBlendMode(additive ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL);
    return spark;
  }

  private releaseHitSpark(spark: Phaser.GameObjects.Arc): void {
    if (!spark || !spark.scene) return;
    if (this.hitSparkPool.length < 24) {
      spark.setActive(false).setVisible(false);
      this.hitSparkPool.push(spark);
    } else {
      spark.destroy();
    }
  }

  private spawnFloatingNumber(
    x: number,
    y: number,
    text: string,
    color: string,
    size = '17px',
    popScale = 1.0,
  ): void {
    const { targetFps } = performanceSettings.getSnapshot();
    const duration = targetFps === 30 ? 640 : 780;
    const jitterX = Phaser.Math.Between(-14, 14);
    const label = this.acquireDamageText();
    label
      .setPosition(Math.round(x + jitterX), Math.round(y))
      .setText(text)
      .setFontSize(size)
      .setColor(color)
      .setScale(popScale)
      .setAlpha(1);

    this.tweens.add({
      targets: label,
      y: y - 42,
      scale: 0.95,
      alpha: 0,
      duration,
      ease: 'Cubic.easeOut',
      onComplete: () => this.releaseDamageText(label),
    });
  }

  private spawnBanner(text: string, color: string, y = 78, size = '18px'): void {
    const { targetFps } = performanceSettings.getSnapshot();
    const duration = targetFps === 30 ? 740 : 900;
    const banner = this.add
      .text(VIRTUAL_W / 2, y, text, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: size,
        fontStyle: 'bold',
        color,
        stroke: '#020617',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(950);

    this.tweens.add({
      targets: banner,
      y: y - 28,
      alpha: 0,
      duration,
      ease: 'Cubic.easeOut',
      onComplete: () => banner.destroy(),
    });
  }

  private handleVisualEvent(event: CombatVisualEvent): void {
    if (
      event.kind === 'hero_attack' ||
      event.kind === 'hero_skill' ||
      event.kind === 'hero_ultimate' ||
      event.kind === 'hero_fua'
    ) {
      const heroNode = this.heroNodes.get(event.actorId);
      const def = CHARACTER_MAP[event.actorId];
      if (heroNode) {
        this.tweens.add({
          targets: heroNode.container,
          x: heroNode.baseX + (event.kind === 'hero_ultimate' ? 28 : 18),
          duration: 95,
          yoyo: true,
        });
      }
      const perf = performanceSettings.getSnapshot();
      if (event.kind === 'hero_ultimate') {
        if (event.label) this.spawnBanner(event.label, event.actorId === 'astrea' ? '#fef08a' : '#fde047', 66);
        if (event.actorId === 'astrea') {
          this.playAstreaGenesisVfx(perf);
        } else if (perf.cameraShake) {
          this.cameras.main.shake(190, 0.0065);
        }
        if (perf.bloomGlow && heroNode) {
          const ultBloom = this.add
            .circle(heroNode.container.x, heroNode.container.y - 12, 34, def?.accentHex ?? 0xfde047, 0.42)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setDepth(840);
          this.tweens.add({
            targets: ultBloom,
            scale: 2.6,
            alpha: 0,
            duration: 320,
            ease: 'Cubic.easeOut',
            onComplete: () => ultBloom.destroy(),
          });
        }
      }
      if (event.kind === 'hero_ultimate') {
        // Snappy 38ms Ultimate Hit-Stop (game-feel weight without freezing audio/UI)
        if (this.time && this.time.timeScale === 1) {
          this.time.timeScale = 0.08;
          window.setTimeout(() => {
            if (this.scene && this.scene.isActive() && this.time) {
              this.time.timeScale = 1;
            }
          }, 38);
        }
      }
      if (event.kind === 'hero_fua' && event.label) this.spawnBanner(event.label, '#38bdf8', 92);

      const elementColorHex: Record<string, string> = {
        fire: '#fb923c',
        water: '#38bdf8',
        wind: '#34d399',
        earth: '#a3e635',
        lightning: '#c084fc',
        ice: '#67e8f9',
        light: '#fde68a',
        dark: '#f472b6',
      };
      const elemDmgColor = def ? (elementColorHex[def.element] ?? '#ffffff') : '#ffffff';

      event.targetIds.forEach((tid) => {
        const enemyNode = this.enemyNodes.get(tid);
        if (!enemyNode) return;
        // Brief Hit Flash on hit enemy image (85ms pure white flash)
        enemyNode.container.list.forEach((child) => {
          if (child instanceof Phaser.GameObjects.Image && child.active) {
            child.setTintFill(0xffffff);
            window.setTimeout(() => {
              if (child.active) child.clearTint();
            }, 85);
          }
        });
        const spark = this.acquireHitSpark(
          enemyNode.container.x,
          enemyNode.container.y - 10,
          event.kind === 'hero_ultimate' ? 20 : 12,
          event.kind === 'hero_ultimate' ? 0xfef08a : (def?.accentHex ?? 0xffffff),
          0.85,
          850,
          perf.bloomGlow,
        );
        this.tweens.add({
          targets: spark,
          scale: event.kind === 'hero_ultimate' ? 2.5 : 2.1,
          alpha: 0,
          duration: 190,
          onComplete: () => this.releaseHitSpark(spark),
        });

        // Hit-Stop White Flash + subtle recoil on Critical Hit or Ultimate
        if (event.isCrit || event.kind === 'hero_ultimate') {
          const flash = this.add
            .ellipse(enemyNode.container.x, enemyNode.container.y - 10, 74, 82, 0xffffff, 0.72)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setDepth(865);
          this.tweens.add({
            targets: flash,
            alpha: 0,
            scale: 1.25,
            duration: 105,
            onComplete: () => flash.destroy(),
          });
          if (event.isCrit && perf.cameraShake) {
            this.cameras.main.shake(95, 0.0028);
          }
        }

        const showDamage =
          perf.damageTextMode === 'all' ||
          (perf.damageTextMode === 'crit_only' && Boolean(event.isCrit));
        if (event.value && showDamage) {
          const isTrueOrUlt = event.kind === 'hero_ultimate';
          this.spawnFloatingNumber(
            enemyNode.container.x,
            enemyNode.container.y - 28,
            event.isCrit ? `${event.value}!` : `${event.value}`,
            event.isCrit ? '#fde047' : isTrueOrUlt ? '#f0abfc' : elemDmgColor,
            event.isCrit ? '24px' : isTrueOrUlt ? '21px' : '17px',
            event.isCrit ? 1.35 : isTrueOrUlt ? 1.2 : 1.0,
          );
        }
      });
    } else if (event.kind === 'weakness_break') {
      const perf = performanceSettings.getSnapshot();
      this.spawnBanner('เกราะแตก! WEAKNESS BREAK!', '#facc15', 68, '19px');
      if (perf.cameraShake) {
        this.cameras.main.shake(170, 0.0055);
      }
      event.targetIds.forEach((tid) => {
        const enemyNode = this.enemyNodes.get(tid);
        if (enemyNode) {
          const ring = this.acquireHitSpark(
            enemyNode.container.x,
            enemyNode.container.y - 8,
            24,
            0xfef9c3,
            0.78,
            860,
            perf.bloomGlow,
          );
          this.tweens.add({
            targets: ring,
            scale: 2.7,
            alpha: 0,
            duration: 300,
            onComplete: () => this.releaseHitSpark(ring),
          });
        }
      });
    } else if (event.kind === 'elemental_reaction' && event.label) {
      const targetId = event.targetIds[0];
      const enemyNode = targetId ? this.enemyNodes.get(targetId) : null;
      if (enemyNode) {
        this.spawnFloatingNumber(
          enemyNode.container.x,
          enemyNode.container.y - 52,
          `${event.label}!`,
          '#f0abfc',
          '18px',
          1.2,
        );
      } else {
        this.spawnBanner(`${event.label}!`, '#f0abfc', 96, '18px');
      }
    } else if (event.kind === 'hero_heal') {
      event.targetIds.forEach((hid) => {
        const heroNode = this.heroNodes.get(hid);
        if (heroNode && event.value) {
          this.spawnFloatingNumber(
            heroNode.container.x,
            heroNode.container.y - 36,
            `+${event.value}`,
            '#34d399',
            '17px',
            1.1,
          );
        }
      });
    } else if (event.kind === 'enemy_attack') {
      const enemyNode = this.enemyNodes.get(event.actorId);
      if (enemyNode) {
        this.tweens.add({
          targets: enemyNode.container,
          x: enemyNode.baseX - 18,
          duration: 95,
          yoyo: true,
        });
      }
      event.targetIds.forEach((hid) => {
        const heroNode = this.heroNodes.get(hid);
        if (heroNode && event.value) {
          this.spawnFloatingNumber(
            heroNode.container.x,
            heroNode.container.y - 26,
            `-${event.value}`,
            '#fb7185',
            '16px',
          );
        }
      });
    } else if (event.kind === 'dot_tick') {
      event.targetIds.forEach((tid) => {
        const enemyNode = this.enemyNodes.get(tid);
        if (enemyNode && event.value) {
          this.spawnFloatingNumber(
            enemyNode.container.x,
            enemyNode.container.y - 22,
            `${event.value}`,
            '#fb923c',
            '15px',
          );
        }
      });
    } else if (event.kind === 'enemy_defeated') {
      const enemyNode = this.enemyNodes.get(event.actorId);
      if (enemyNode) {
        for (let i = 0; i < 4; i++) {
          const coin = this.add
            .circle(
              enemyNode.baseX + Phaser.Math.Between(-18, 18),
              enemyNode.baseY,
              5,
              0xfacc15,
            )
            .setDepth(850);
          this.tweens.add({
            targets: coin,
            y: coin.y - 40,
            alpha: 0,
            duration: 420,
            onComplete: () => coin.destroy(),
          });
        }
      }
    }
  }

  /**
   * MYTHIC Astrea Ultimate Phaser 3 VFX:
   * - Rotating Astral Galaxy Ring beneath enemies
   * - Prismatic Gold-Rainbow Laser Pillar down the center
   * - Object-Pooled Starfall Meteor Burst (hitSparkPool)
   * - Trauma Camera Shake + 90ms real-time Hit-Stop
   */
  private playAstreaGenesisVfx(perf: {
    cameraShake: boolean;
    bloomGlow: boolean;
    graphicsQuality: string;
  }): void {
    const cx = this.scale.width * 0.64;
    const cy = this.scale.height * 0.56;

    // 1. Rotating Golden-Prismatic Galaxy Ring beneath enemies
    const ringOuter = this.add
      .ellipse(cx, cy + 22, 160, 56, 0xfef08a, 0.16)
      .setStrokeStyle(3, 0xfde047, 0.9)
      .setDepth(820);
    const ringInner = this.add
      .ellipse(cx, cy + 22, 108, 36, 0xf472b6, 0.14)
      .setStrokeStyle(2, 0x38bdf8, 0.85)
      .setDepth(821);
    if (perf.bloomGlow) {
      ringOuter.setBlendMode(Phaser.BlendModes.ADD);
      ringInner.setBlendMode(Phaser.BlendModes.ADD);
    }
    this.tweens.add({
      targets: [ringOuter, ringInner],
      scaleX: 1.45,
      scaleY: 1.35,
      angle: 180,
      alpha: 0,
      duration: 620,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        ringOuter.destroy();
        ringInner.destroy();
      },
    });

    // 2. Prismatic Gold-Rainbow Laser Pillar striking down the battlefield
    const beamCore = this.add
      .rectangle(cx, cy - 110, 44, this.scale.height, 0xfef9c3, 0.92)
      .setDepth(860);
    const beamAura = this.add
      .rectangle(cx, cy - 110, 92, this.scale.height, 0xf472b6, 0.36)
      .setDepth(859);
    if (perf.bloomGlow) {
      beamCore.setBlendMode(Phaser.BlendModes.ADD);
      beamAura.setBlendMode(Phaser.BlendModes.ADD);
    }
    this.tweens.add({
      targets: beamCore,
      scaleX: 0.12,
      alpha: 0,
      duration: 460,
      ease: 'Quad.easeOut',
      onComplete: () => beamCore.destroy(),
    });
    this.tweens.add({
      targets: beamAura,
      scaleX: 1.5,
      alpha: 0,
      duration: 500,
      ease: 'Cubic.easeOut',
      onComplete: () => beamAura.destroy(),
    });

    // 3. Object-Pooled Starfall Meteor Sparks (zero allocation leak)
    const sparkCount = perf.graphicsQuality === 'low' ? 6 : 14;
    const prismaticColors = [0xfef08a, 0xfde047, 0xf472b6, 0x38bdf8, 0xffffff];
    for (let i = 0; i < sparkCount; i++) {
      const angle = (Math.PI * 2 * i) / sparkCount + Math.random() * 0.25;
      const dist = 48 + Math.random() * 72;
      const col = prismaticColors[i % prismaticColors.length];
      const spark = this.acquireHitSpark(
        cx,
        cy - 10,
        4 + Math.random() * 4,
        col,
        0.95,
        870,
        perf.bloomGlow,
      );
      this.tweens.add({
        targets: spark,
        x: cx + Math.cos(angle) * dist,
        y: cy - 10 + Math.sin(angle) * (dist * 0.65),
        scale: 0.2,
        alpha: 0,
        duration: 380 + Math.round(Math.random() * 140),
        ease: 'Cubic.easeOut',
        onComplete: () => this.releaseHitSpark(spark),
      });
    }

    // 4. Camera Shake + 90ms Real-Time Hit-Stop (never hangs)
    if (perf.cameraShake) {
      this.cameras.main.shake(280, 0.011);
    }
    this.tweens.timeScale = 0.2;
    window.setTimeout(() => {
      if (this.scene && this.tweens) {
        this.tweens.timeScale = 1.0;
      }
    }, 90);
  }

  update(_time: number, delta: number): void {
    const { targetFps } = performanceSettings.getSnapshot();
    const minFrameMs = targetFps === 30 ? 33.3 : 16.0;
    this.frameAccumMs += delta;
    if (this.frameAccumMs < minFrameMs) return;
    const stepDelta = this.frameAccumMs;
    this.frameAccumMs = 0;

    if (combatEngine.isExternalPaused()) return;

    this.animPhase += (stepDelta / 1000) * 4.5;
    const snap = combatEngine.getSnapshot();
    this.syncHeroes(snap.heroes);
    this.syncEnemies(snap.enemies);
  }
}
