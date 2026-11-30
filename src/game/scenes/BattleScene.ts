import Phaser from 'phaser';
import { CHARACTER_MAP, PLAYABLE_CHARACTERS } from '../../data/characters';
import { CHAPTER_BOSSES, type BossMechanicId } from '../../data/enemies';
import type { ElementId } from '../../data/lore';
import type { CombatVisualEvent, EnemyRuntimeState, HeroRuntimeState } from '../../types/character';
import { performanceSettings } from '../../utils/performanceSettings';
import { combatEngine } from '../combatEngine';

interface HeroSpriteNode {
  id: string;
  container: Phaser.GameObjects.Container;
  hpFill: Phaser.GameObjects.Rectangle;
  enFill: Phaser.GameObjects.Rectangle;
  stackText: Phaser.GameObjects.Text;
  baseX: number;
  baseY: number;
}

interface EnemySpriteNode {
  id: string;
  container: Phaser.GameObjects.Container;
  hpFill: Phaser.GameObjects.Rectangle;
  toughnessFill: Phaser.GameObjects.Rectangle;
  chargeGlow: Phaser.GameObjects.Rectangle;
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

const VIRTUAL_W = 240;
const VIRTUAL_H = 160;
const GROUND_Y = 128;
const HERO_SPRITE_SIZE = 28;
const BOSS_SPRITE_SIZE = 44; // ~1.57x hero size for imposing boss presence

const BOSS_MECHANIC_TEXTURE_KEY: Record<BossMechanicId, string> = {
  valerian: 'enemy_boss_valerian',
  sylvanus: 'enemy_boss_sylvanus',
  omega_prime: 'enemy_boss_omega_prime',
  malakor: 'enemy_boss_malakor',
};

export class BattleScene extends Phaser.Scene {
  private bgLayer: Phaser.GameObjects.Container | null = null;
  private renderedChapter: number = 0;
  private heroNodes = new Map<string, HeroSpriteNode>();
  private enemyNodes = new Map<string, EnemySpriteNode>();
  private unsubVisuals: (() => void) | null = null;
  private animPhase = 0;
  private frameAccumMs = 0;

  constructor() {
    super('BattleScene');
  }

  preload(): void {
    // Gracefully ignore missing optional textures so fallback pixel boxes always render cleanly
    this.load.on('loaderror', () => {
      // Handled via hasLoadedTexture() fallback
    });

    // Load 4 Chapter Battle Backgrounds (relative ./assets/ for Capacitor base: './')
    ([1, 2, 3, 4] as const).forEach((ch) => {
      this.load.image(`bg_chapter${ch}`, `./assets/backgrounds/bg_chapter${ch}.png`);
    });

    // Load uploaded Hero Pixel Sprites (non-uploaded heroes cleanly use crisp procedural pixel-art fallback)
    PLAYABLE_CHARACTERS.forEach((hero) => {
      if (hero.isLimited && hero.pixelSprite) {
        const relPath = hero.pixelSprite.startsWith('/') ? `.${hero.pixelSprite}` : hero.pixelSprite;
        this.load.image(`hero_${hero.id}`, relPath);
      }
    });

    // Load 4 Chapter Boss Pixel Sprites
    Object.values(CHAPTER_BOSSES).forEach((boss) => {
      if (boss.pixelSprite) {
        const relPath = boss.pixelSprite.startsWith('/') ? `.${boss.pixelSprite}` : boss.pixelSprite;
        this.load.image(`enemy_${boss.id}`, relPath);
      }
    });
  }

  private hasLoadedTexture(key: string): boolean {
    if (!this.textures.exists(key)) return false;
    const tex = this.textures.get(key);
    return Boolean(tex && tex.key !== '__MISSING' && tex.getSourceImage());
  }

  create(): void {
    // Enforce crisp Nearest-Neighbor pixel filtering on all loaded sprites & backgrounds
    this.textures.each((tex: Phaser.Textures.Texture) => {
      if (tex.key !== '__DEFAULT' && tex.key !== '__MISSING') {
        tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
      }
    }, this);

    const snap = combatEngine.getSnapshot();
    this.drawChapterBackground(snap.chapter);
    this.syncHeroes(snap.heroes);
    this.syncEnemies(snap.enemies);

    this.unsubVisuals = combatEngine.subscribeVisuals((event) => {
      this.handleVisualEvent(event);
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubVisuals?.();
      this.unsubVisuals = null;
    });
    this.events.once(Phaser.Scenes.Events.DESTROY, () => {
      this.unsubVisuals?.();
      this.unsubVisuals = null;
    });
  }

  private drawChapterBackground(chapter: 1 | 2 | 3 | 4): void {
    if (this.renderedChapter === chapter && this.bgLayer) return;
    this.renderedChapter = chapter;
    this.bgLayer?.destroy();

    const layer = this.add.container(0, 0).setDepth(-10);
    const items: Phaser.GameObjects.GameObject[] = [];
    const bgKey = `bg_chapter${chapter}`;

    if (this.hasLoadedTexture(bgKey)) {
      const bgImg = this.add.image(VIRTUAL_W / 2, VIRTUAL_H / 2, bgKey).setDisplaySize(VIRTUAL_W, VIRTUAL_H);
      // Subtle top & bottom vignette so pixel sprites and HUD bars stay crisp
      const topShade = this.add.rectangle(0, 0, VIRTUAL_W, 20, 0x020617, 0.35).setOrigin(0, 0);
      const groundShade = this.add.rectangle(0, GROUND_Y - 6, VIRTUAL_W, VIRTUAL_H - GROUND_Y + 6, 0x020617, 0.28).setOrigin(0, 0);
      items.push(bgImg, topShade, groundShade);
      layer.add(items);
      this.bgLayer = layer;
      return;
    }

    if (chapter === 1) {
      // บทที่ 1: วิหารทองคำยามอัสดง (Golden Temple at Dusk)
      const sky = [0x120f29, 0x261a45, 0x522949, 0x9a4a3a, 0xd97706];
      const bandH = Math.ceil(GROUND_Y / sky.length);
      sky.forEach((c, i) => items.push(this.add.rectangle(0, i * bandH, VIRTUAL_W, bandH + 1, c).setOrigin(0, 0)));

      // Dusk Golden Sun
      items.push(this.add.rectangle(184, 34, 24, 24, 0xfef08a, 0.35).setOrigin(0, 0));
      items.push(this.add.rectangle(188, 38, 16, 16, 0xfde047).setOrigin(0, 0));

      // Distant Golden Temple Pillars
      [18, 52, 130, 166, 212].forEach((px, idx) => {
        const h = idx % 2 === 0 ? 46 : 36;
        items.push(this.add.rectangle(px, GROUND_Y - h, 12, h, 0x291c3a).setOrigin(0, 0));
        items.push(this.add.rectangle(px - 2, GROUND_Y - h - 4, 16, 4, 0x78350f).setOrigin(0, 0));
      });
      items.push(this.add.rectangle(14, GROUND_Y - 50, 56, 4, 0x451a03).setOrigin(0, 0));

      // Warm Temple Stone Floor
      items.push(this.add.rectangle(0, GROUND_Y, VIRTUAL_W, 5, 0xb45309).setOrigin(0, 0));
      items.push(this.add.rectangle(0, GROUND_Y + 5, VIRTUAL_W, VIRTUAL_H - GROUND_Y - 5, 0x1f192e).setOrigin(0, 0));
      for (let x = 6; x < VIRTUAL_W; x += 20) {
        items.push(this.add.rectangle(x, GROUND_Y + 10, 12, 3, 0x3b2f4d).setOrigin(0, 0));
      }
    } else if (chapter === 2) {
      // บทที่ 2: ป่าเรืองแสงสีมรกต (Glowing Emerald Forest)
      const sky = [0x041715, 0x062a26, 0x0b4238, 0x0f5c49];
      const bandH = Math.ceil(GROUND_Y / sky.length);
      sky.forEach((c, i) => items.push(this.add.rectangle(0, i * bandH, VIRTUAL_W, bandH + 1, c).setOrigin(0, 0)));

      // Ancient Forest Trunks & Glowing Canopies
      [14, 72, 144, 202].forEach((tx, idx) => {
        const h = idx % 2 === 0 ? 58 : 48;
        items.push(this.add.rectangle(tx + 8, GROUND_Y - h, 10, h, 0x062e23).setOrigin(0, 0));
        items.push(this.add.rectangle(tx - 6, GROUND_Y - h - 14, 38, 18, 0x064e3b).setOrigin(0, 0));
        items.push(this.add.rectangle(tx, GROUND_Y - h - 20, 26, 8, 0x047857).setOrigin(0, 0));
      });

      // Glowing Emerald Fireflies
      [
        [36, 48], [88, 34], [122, 62], [176, 42], [218, 56], [58, 76], [156, 78],
      ].forEach(([fx, fy]) => {
        items.push(this.add.rectangle(fx, fy, 3, 3, 0x34d399, 0.45).setOrigin(0, 0));
        items.push(this.add.rectangle(fx + 1, fy + 1, 1, 1, 0xa7f3d0).setOrigin(0, 0));
      });

      // Mossy Forest Ground
      items.push(this.add.rectangle(0, GROUND_Y, VIRTUAL_W, 5, 0x10b981).setOrigin(0, 0));
      items.push(this.add.rectangle(0, GROUND_Y + 5, VIRTUAL_W, VIRTUAL_H - GROUND_Y - 5, 0x0b2220).setOrigin(0, 0));
      for (let x = 8; x < VIRTUAL_W; x += 18) {
        items.push(this.add.rectangle(x, GROUND_Y + 10, 9, 3, 0x134e4a).setOrigin(0, 0));
      }
    } else if (chapter === 3) {
      // บทที่ 3: โรงหลอมไอน้ำสีอำพัน (Amber Steam-Forge)
      const sky = [0x141219, 0x271d1b, 0x45281c, 0x78350f];
      const bandH = Math.ceil(GROUND_Y / sky.length);
      sky.forEach((c, i) => items.push(this.add.rectangle(0, i * bandH, VIRTUAL_W, bandH + 1, c).setOrigin(0, 0)));

      // Smokestacks, Steam Plumes & Gear Silhouettes
      [24, 96, 178].forEach((sx, idx) => {
        const h = idx === 1 ? 62 : 48;
        items.push(this.add.rectangle(sx, GROUND_Y - h, 16, h, 0x1e293b).setOrigin(0, 0));
        items.push(this.add.rectangle(sx + 2, GROUND_Y - h - 10, 12, 8, 0x94a3b8, 0.35).setOrigin(0, 0));
        items.push(this.add.rectangle(sx + 6, GROUND_Y - h - 18, 16, 8, 0xcbd5e1, 0.25).setOrigin(0, 0));
      });
      // Molten Forge Glow Windows
      [48, 124, 152, 206].forEach((wx) => {
        items.push(this.add.rectangle(wx, GROUND_Y - 22, 10, 12, 0xf59e0b, 0.7).setOrigin(0, 0));
        items.push(this.add.rectangle(wx + 2, GROUND_Y - 20, 6, 8, 0xfef08a).setOrigin(0, 0));
      });

      // Iron Grating & Ember Floor
      items.push(this.add.rectangle(0, GROUND_Y, VIRTUAL_W, 5, 0xd97706).setOrigin(0, 0));
      items.push(this.add.rectangle(0, GROUND_Y + 5, VIRTUAL_W, VIRTUAL_H - GROUND_Y - 5, 0x1c1917).setOrigin(0, 0));
      for (let x = 4; x < VIRTUAL_W; x += 16) {
        items.push(this.add.rectangle(x, GROUND_Y + 10, 10, 3, 0x44403c).setOrigin(0, 0));
      }
    } else {
      // บทที่ 4: ปราสาทจันทราสีเลือด (Blood Moon Castle)
      const sky = [0x090410, 0x1c081d, 0x3b0a24, 0x5c112d];
      const bandH = Math.ceil(GROUND_Y / sky.length);
      sky.forEach((c, i) => items.push(this.add.rectangle(0, i * bandH, VIRTUAL_W, bandH + 1, c).setOrigin(0, 0)));

      // Huge Blood Moon
      items.push(this.add.rectangle(174, 20, 30, 30, 0xe11d48, 0.3).setOrigin(0, 0));
      items.push(this.add.rectangle(179, 25, 20, 20, 0xf43f5e).setOrigin(0, 0));
      items.push(this.add.rectangle(183, 29, 12, 12, 0xfda4af, 0.5).setOrigin(0, 0));

      // Gothic Castle Spires
      [16, 44, 118, 146, 210].forEach((cx, idx) => {
        const h = idx % 2 === 0 ? 54 : 38;
        items.push(this.add.rectangle(cx, GROUND_Y - h, 14, h, 0x160a1e).setOrigin(0, 0));
        items.push(this.add.rectangle(cx + 3, GROUND_Y - h - 8, 8, 8, 0x160a1e).setOrigin(0, 0));
        items.push(this.add.rectangle(cx + 5, GROUND_Y - h - 14, 4, 6, 0x160a1e).setOrigin(0, 0));
      });

      // Obsidian & Crimson Floor
      items.push(this.add.rectangle(0, GROUND_Y, VIRTUAL_W, 5, 0xbe123c).setOrigin(0, 0));
      items.push(this.add.rectangle(0, GROUND_Y + 5, VIRTUAL_W, VIRTUAL_H - GROUND_Y - 5, 0x140b1c).setOrigin(0, 0));
      for (let x = 6; x < VIRTUAL_W; x += 20) {
        items.push(this.add.rectangle(x, GROUND_Y + 10, 12, 3, 0x3b1838).setOrigin(0, 0));
      }
    }

    layer.add(items);
    this.bgLayer = layer;
  }

  private syncHeroes(heroes: HeroRuntimeState[]): void {
    const activeIds = new Set(heroes.map((h) => h.id));
    for (const [id, node] of this.heroNodes.entries()) {
      if (!activeIds.has(id)) {
        node.container.destroy();
        this.heroNodes.delete(id);
      }
    }

    const slots = [
      { x: 100, y: GROUND_Y - 11 },
      { x: 78, y: GROUND_Y - 19 },
      { x: 56, y: GROUND_Y - 11 },
      { x: 34, y: GROUND_Y - 19 },
    ];

    heroes.forEach((h, idx) => {
      const def = CHARACTER_MAP[h.id];
      if (!def) return;
      const slot = slots[idx % slots.length];
      let node = this.heroNodes.get(h.id);

      if (!node) {
        const container = this.add.container(slot.x, slot.y);
        const texKey = `hero_${def.id}`;
        const hasSprite = this.hasLoadedTexture(texKey);

        const parts: Phaser.GameObjects.GameObject[] = [];
        const shadow = this.add.rectangle(0, hasSprite ? 10 : 8, hasSprite ? 18 : 15, 4, 0x020617, 0.55);
        parts.push(shadow);

        let barBaseY = -15;
        if (hasSprite) {
          const sprite = this.add.image(0, -4, texKey).setOrigin(0.5, 0.5);
          const frame = this.textures.getFrame(texKey);
          const maxDim = Math.max(frame?.width || 32, frame?.height || 32);
          sprite.setScale(HERO_SPRITE_SIZE / maxDim);
          parts.push(sprite);
          barBaseY = -21;
        } else {
          const outline = this.add.rectangle(0, 0, 17, 17, 0x0f172a);
          const body = this.add.rectangle(0, 0, 15, 15, def.colorHex);
          const highlight = this.add.rectangle(0, -5, 13, 2, def.accentHex, 0.85);
          const eyeL = this.add.rectangle(2, -1, 2, 2, 0x0f172a);
          const eyeR = this.add.rectangle(5, -1, 2, 2, 0x0f172a);
          parts.push(outline, body, highlight, eyeL, eyeR);
        }

        const hpBg = this.add.rectangle(0, barBaseY, 18, 4, 0x0f172a);
        const hpFill = this.add.rectangle(-8, barBaseY, 16, 2, 0x22c55e).setOrigin(0, 0.5);
        const enBg = this.add.rectangle(0, barBaseY + 4, 18, 3, 0x0f172a);
        const enFill = this.add.rectangle(-8, barBaseY + 4, 16, 1, 0x38bdf8).setOrigin(0, 0.5);

        const stackText = this.add
          .text(0, barBaseY - 7, '0/4', {
            fontFamily: 'monospace',
            fontSize: '7px',
            color: '#fde047',
            stroke: '#0f172a',
            strokeThickness: 2,
          })
          .setOrigin(0.5);

        parts.push(hpBg, hpFill, enBg, enFill, stackText);
        container.add(parts);
        node = { id: h.id, container, hpFill, enFill, stackText, baseX: slot.x, baseY: slot.y };
        this.heroNodes.set(h.id, node);
      } else {
        node.baseX = slot.x;
        node.baseY = slot.y;
      }

      node.container.setAlpha(h.alive ? 1 : 0.35);
      node.hpFill.width = Math.max(0, Math.round(16 * (h.hp / h.maxHp)));
      node.enFill.width = Math.max(0, Math.round(16 * (h.energy / h.maxEnergy)));
      node.enFill.setFillStyle(h.energy >= h.maxEnergy ? 0xfacc15 : 0x38bdf8);
      node.stackText.setText(`${h.talentStacks}/${h.maxTalentStacks}`);

      if (h.alive) {
        node.container.y = Math.round(node.baseY + Math.sin(this.animPhase + idx * 1.4) * 1.2);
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

    const enemySlots = [
      { x: 160, y: GROUND_Y - 11 },
      { x: 190, y: GROUND_Y - 19 },
      { x: 216, y: GROUND_Y - 11 },
    ];

    enemies.forEach((enemy, idx) => {
      let node = this.enemyNodes.get(enemy.id);
      if (!node) {
        const slot = enemySlots[idx % enemySlots.length];
        const container = this.add.container(slot.x, slot.y);
        const s = enemy.size;
        const bossTexKey = enemy.bossMechanicId ? BOSS_MECHANIC_TEXTURE_KEY[enemy.bossMechanicId] : null;
        const hasBossSprite = Boolean(bossTexKey && this.hasLoadedTexture(bossTexKey));

        const visualSize = hasBossSprite ? BOSS_SPRITE_SIZE : s;
        const chargeGlow = this.add.rectangle(0, hasBossSprite ? -8 : 0, visualSize + 6, visualSize + 6, 0xf43f5e, 0).setOrigin(0.5);
        const shadow = this.add.rectangle(0, hasBossSprite ? 11 : s / 2 + 1, hasBossSprite ? 30 : s + 2, 5, 0x020617, 0.6);

        const parts: Phaser.GameObjects.GameObject[] = [chargeGlow, shadow];

        if (hasBossSprite && bossTexKey) {
          const bossSprite = this.add.image(0, -10, bossTexKey).setOrigin(0.5, 0.5);
          const frame = this.textures.getFrame(bossTexKey);
          const maxDim = Math.max(frame?.width || 48, frame?.height || 48);
          bossSprite.setScale(BOSS_SPRITE_SIZE / maxDim);
          parts.push(bossSprite);
        } else {
          const outline = this.add.rectangle(0, 0, s + 2, s + 2, 0x0f172a);
          const body = this.add.rectangle(0, 0, s, s, enemy.colorHex);
          const eyeL = this.add.rectangle(-Math.floor(s * 0.25), -2, 2, 2, enemy.eyeHex);
          const eyeR = this.add.rectangle(-Math.floor(s * 0.05), -2, 2, 2, enemy.eyeHex);
          parts.push(outline, body, eyeL, eyeR);
        }

        // Crisp Red HP Bar & White Toughness Bar (wider for Bosses)
        const barW = enemy.isBoss ? 36 : 22;
        const hpY = hasBossSprite ? -34 : -s / 2 - 7;
        const hpBg = this.add.rectangle(0, hpY, barW + 2, 5, 0x020617);
        const hpFill = this.add
          .rectangle(-barW / 2, hpY, barW, 3, enemy.isBoss ? 0xf59e0b : 0xef4444)
          .setOrigin(0, 0.5);

        const toughY = hpY - 5;
        const toughBg = this.add.rectangle(0, toughY, barW + 2, enemy.isBoss ? 4 : 3, 0x020617);
        const toughnessFill = this.add
          .rectangle(-barW / 2, toughY, barW, enemy.isBoss ? 3 : 2, 0xf8fafc)
          .setOrigin(0, 0.5);

        parts.push(hpBg, hpFill, toughBg, toughnessFill);

        // Neatly aligned Weakness Element Gems above Toughness bar
        const startWx = -((enemy.weaknesses.length - 1) * 6) / 2;
        enemy.weaknesses.forEach((el, wIdx) => {
          const wx = Math.round(startWx + wIdx * 6);
          const wy = toughY - 6;
          parts.push(this.add.rectangle(wx, wy, 5, 5, 0x020617));
          parts.push(this.add.rectangle(wx, wy, 3, 3, ELEMENT_COLOR_HEX[el]));
        });

        const statusText = this.add
          .text(0, toughY - 14, '', {
            fontFamily: 'monospace',
            fontSize: '7px',
            color: '#fde047',
            stroke: '#020617',
            strokeThickness: 2,
          })
          .setOrigin(0.5);

        parts.push(statusText);
        if (enemy.isBoss && !hasBossSprite) parts.push(this.add.rectangle(0, -s / 2 - 3, 10, 3, 0xfacc15));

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
        const barW = enemy.isBoss ? 36 : 22;
        node.container.setAlpha(enemy.isBroken ? 0.72 : 1);
        node.hpFill.width = Math.max(0, Math.round(barW * (enemy.hp / enemy.maxHp)));
        node.toughnessFill.width = Math.max(0, Math.round(barW * (enemy.toughness / enemy.maxToughness)));

        if (enemy.chargingUltimate) {
          const pulse = 0.35 + Math.abs(Math.sin(this.animPhase * 2.2)) * 0.55;
          node.chargeGlow.setFillStyle(0xf43f5e, pulse);
        } else {
          node.chargeGlow.setFillStyle(0xf43f5e, 0);
        }

        if (enemy.isBroken) {
          node.statusText.setColor('#facc15');
          node.statusText.setText('BREAK!');
        } else if (enemy.chargingUltimate) {
          node.statusText.setColor('#fb7185');
          node.statusText.setText('!CHARGE!');
        } else if (enemy.elementalAura) {
          node.statusText.setColor('#38bdf8');
          node.statusText.setText(enemy.elementalAura.slice(0, 3).toUpperCase());
        } else {
          node.statusText.setText('');
        }
      }
    });
  }

  private spawnFloatingNumber(
    x: number,
    y: number,
    text: string,
    color: string,
    size = '9px',
    popScale = 1.0,
  ): void {
    const jitterX = Phaser.Math.Between(-5, 5);
    const label = this.add
      .text(Math.round(x + jitterX), Math.round(y), text, {
        fontFamily: 'monospace',
        fontSize: size,
        fontStyle: 'bold',
        color,
        stroke: '#020617',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setScale(popScale)
      .setDepth(20);

    this.tweens.add({
      targets: label,
      y: y - 22,
      scale: 1.0,
      alpha: 0,
      duration: 720,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  private spawnBanner(text: string, color: string, y = 32, size = '10px'): void {
    const banner = this.add
      .text(VIRTUAL_W / 2 + 12, y, text, {
        fontFamily: 'monospace',
        fontSize: size,
        fontStyle: 'bold',
        color,
        stroke: '#020617',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(25);

    this.tweens.add({
      targets: banner,
      y: y - 14,
      alpha: 0,
      duration: 850,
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
          x: heroNode.baseX + (event.kind === 'hero_ultimate' ? 14 : 8),
          duration: 85,
          yoyo: true,
        });
      }
      if (event.kind === 'hero_ultimate' && event.label) this.spawnBanner(event.label, '#fde047', 28);
      if (event.kind === 'hero_fua' && event.label) this.spawnBanner(event.label, '#38bdf8', 42);

      event.targetIds.forEach((tid) => {
        const enemyNode = this.enemyNodes.get(tid);
        if (!enemyNode) return;
        const spark = this.add.rectangle(
          enemyNode.container.x,
          enemyNode.container.y,
          event.kind === 'hero_ultimate' ? 14 : 8,
          event.kind === 'hero_ultimate' ? 14 : 8,
          event.kind === 'hero_ultimate' ? 0xfef08a : def?.accentHex ?? 0xffffff,
        );
        this.tweens.add({ targets: spark, scale: 1.8, alpha: 0, duration: 170, onComplete: () => spark.destroy() });
        if (event.value) {
          // Normal = White, Crit = Big Gold with !
          this.spawnFloatingNumber(
            enemyNode.container.x,
            enemyNode.container.y - 12,
            event.isCrit ? `${event.value}!` : `${event.value}`,
            event.isCrit ? '#fde047' : '#ffffff',
            event.isCrit ? '12px' : '9px',
            event.isCrit ? 1.35 : 1.0,
          );
        }
      });
    } else if (event.kind === 'weakness_break') {
      this.spawnBanner('WEAKNESS BREAK!', '#facc15', 26, '11px');
      event.targetIds.forEach((tid) => {
        const enemyNode = this.enemyNodes.get(tid);
        if (enemyNode) {
          const ring = this.add.rectangle(enemyNode.container.x, enemyNode.container.y, 18, 18, 0xf8fafc, 0.85);
          this.tweens.add({ targets: ring, scale: 2.3, alpha: 0, duration: 280, onComplete: () => ring.destroy() });
        }
      });
    } else if (event.kind === 'elemental_reaction' && event.label) {
      // Big Elemental Reaction Name Popup (e.g. "ระเหย!", "โอเวอร์โหลด!")
      const targetId = event.targetIds[0];
      const enemyNode = targetId ? this.enemyNodes.get(targetId) : null;
      if (enemyNode) {
        this.spawnFloatingNumber(
          enemyNode.container.x,
          enemyNode.container.y - 24,
          `${event.label}!`,
          '#f0abfc',
          '11px',
          1.25,
        );
      } else {
        this.spawnBanner(`${event.label}!`, '#f0abfc', 44, '11px');
      }
    } else if (event.kind === 'hero_heal') {
      // Emerald Green Heal Numbers
      event.targetIds.forEach((hid) => {
        const heroNode = this.heroNodes.get(hid);
        if (heroNode && event.value) {
          this.spawnFloatingNumber(heroNode.container.x, heroNode.container.y - 18, `+${event.value}`, '#34d399', '9px', 1.1);
        }
      });
    } else if (event.kind === 'enemy_attack') {
      const enemyNode = this.enemyNodes.get(event.actorId);
      if (enemyNode) {
        this.tweens.add({ targets: enemyNode.container, x: enemyNode.baseX - 9, duration: 85, yoyo: true });
      }
      event.targetIds.forEach((hid) => {
        const heroNode = this.heroNodes.get(hid);
        if (heroNode && event.value) {
          this.spawnFloatingNumber(heroNode.container.x, heroNode.container.y - 14, `-${event.value}`, '#fb7185', '9px');
        }
      });
    } else if (event.kind === 'dot_tick') {
      event.targetIds.forEach((tid) => {
        const enemyNode = this.enemyNodes.get(tid);
        if (enemyNode && event.value) {
          this.spawnFloatingNumber(enemyNode.container.x, enemyNode.container.y - 10, `${event.value}`, '#fb923c', '8px');
        }
      });
    } else if (event.kind === 'enemy_defeated') {
      const enemyNode = this.enemyNodes.get(event.actorId);
      if (enemyNode) {
        for (let i = 0; i < 3; i++) {
          const coin = this.add.rectangle(enemyNode.baseX + Phaser.Math.Between(-8, 8), enemyNode.baseY, 5, 5, 0xfacc15);
          this.tweens.add({ targets: coin, y: coin.y - 22, alpha: 0, duration: 400, onComplete: () => coin.destroy() });
        }
      }
    }
  }

  update(_time: number, delta: number): void {
    // Respect 30 FPS / 60 FPS performance setting
    const { targetFps } = performanceSettings.getSnapshot();
    const minFrameMs = targetFps === 30 ? 33.3 : 16.0;
    this.frameAccumMs += delta;
    if (this.frameAccumMs < minFrameMs) return;
    const stepDelta = this.frameAccumMs;
    this.frameAccumMs = 0;

    // Freeze battle canvas animations while a cutscene or starter selector is open
    if (combatEngine.isExternalPaused()) return;

    this.animPhase += (stepDelta / 1000) * 5;
    const snap = combatEngine.getSnapshot();
    this.drawChapterBackground(snap.chapter);
    this.syncHeroes(snap.heroes);
    this.syncEnemies(snap.enemies);
  }
}
