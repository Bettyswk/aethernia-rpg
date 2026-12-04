import type { ChapterId } from '../data/enemies';
import type { ElementId } from '../data/lore';
import { UPCOMING_ENEMY_SPRITES, getMobSpriteKeyForChapter } from '../data/upcomingAssets';

export const ZONE_W = 1200;
export const ZONE_H = 1400;

export interface ZoneObstacle {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'pillar' | 'tree' | 'crystal' | 'water' | 'wall';
}

export interface ZoneEnemySpec {
  id: string;
  chapter: ChapterId;
  nameTh: string;
  x: number;
  y: number;
  isBoss: boolean;
  aggroRadius: number;
  promptRadius: number;
  spriteKey: keyof typeof UPCOMING_ENEMY_SPRITES;
}

export interface ZoneChestSpec {
  id: string;
  chapter: ChapterId;
  nameTh: string;
  tier: 'normal' | 'rare' | 'precious';
  x: number;
  y: number;
  rewards: {
    astralGems: number;
    gold: number;
    artifactRarity?: 4 | 5;
  };
}

export interface ZoneAnchorSpec {
  id: string;
  chapter: ChapterId;
  nameTh: string;
  x: number;
  y: number;
}

export interface ZoneSwitchSpec {
  id: string;
  chapter: ChapterId;
  nameTh: string;
  x: number;
  y: number;
  gateId: string;
}

export interface ZoneGateSpec {
  id: string;
  chapter: ChapterId;
  nameTh: string;
  x: number;
  y: number;
  w: number;
  h: number;
  requiredSwitchId: string;
}

export interface ZoneThemeConfig {
  chapter: ChapterId;
  nameTh: string;
  groundColor: number;
  gridColor: number;
  pathColor: number;
  accentColor: number;
  particleColor: number;
  spawnX: number;
  spawnY: number;
  obstacles: ZoneObstacle[];
  enemies: ZoneEnemySpec[];
  chests: ZoneChestSpec[];
  anchor: ZoneAnchorSpec;
  runeSwitch: ZoneSwitchSpec;
  energyGate: ZoneGateSpec;
}

function buildZoneEnemies(chapter: ChapterId): ZoneEnemySpec[] {
  const mobKey = getMobSpriteKeyForChapter(chapter);
  const bossMap: Record<ChapterId, { key: keyof typeof UPCOMING_ENEMY_SPRITES; name: string }> = {
    1: { key: 'boss_valerian', name: 'จอมทัพวาเลเรียน (บอสโซน)' },
    2: { key: 'boss_sylvanus', name: 'ราชันย์พงไพรซิลวานัส (บอสโซน)' },
    3: { key: 'boss_omega', name: 'โอเมก้า-ไพรม์ (บอสโซน)' },
    4: { key: 'boss_malakor', name: 'จ้าวเงามาลากอร์ (บอสโซน)' },
    5: { key: 'boss_tower_warden', name: 'ผู้พิทักษ์หอคอยดาราจักร (บอสโซน)' },
    6: { key: 'boss_astral_dragon', name: 'มังกรดาราจักรนิรันดร์ (บอสโซน)' },
    7: { key: 'boss_malakor', name: 'น็อกซ์ เอเทอร์นัม (บอส 2 เฟส)' },
    8: { key: 'boss_malakor', name: 'จักรพรรดินีแอสเทรีย (บอส 2 เฟส)' },
  };
  const mobNames: Record<ChapterId, string[]> = {
    1: ['สไลม์สุญญากาศ I', 'สไลม์สุญญากาศ II', 'กองลาดตระเวนวิหาร', 'ผู้พิทักษ์ประตูทอง'],
    2: ['หมาป่าหนามกุหลาบ I', 'หมาป่าหนามกุหลาบ II', 'เงาพงไพร', 'ผู้เฝ้ารากไม้โบราณ'],
    3: ['จักรกลไอน้ำรุ่น I', 'จักรกลไอน้ำรุ่น II', 'หุ่นรบเฝ้าเตาหลอม', 'ผู้ตรวจการเฟืองเหล็ก'],
    4: ['ภูตเงาจันทรา I', 'ภูตเงาจันทรา II', 'นักบวชรัตติกาล', 'องครักษ์สุริยคราส'],
    5: ['องครักษ์หอคอย I', 'จักรกลผลึกดาวตก', 'ผู้พิพากษาปริซึม', 'อัศวินวงโคจร'],
    6: ['ลูกมังกรดาราจักร I', 'ไวเวิร์นเนบิวลา', 'ผู้พิทักษ์เกล็ดมังกร', 'ผู้เฝ้ารังดารา'],
    7: ['ภูตสุริยคราส I', 'ทูตสวรรค์สุญญากาศ', 'ผู้คุมกฎวงโคจร', 'องครักษ์วิหารศูนย์'],
    8: ['ผู้พิทักษ์อะบิสซัล I', 'เงาสะท้อนกระจกเวลา', 'อัศวินนาฬิกาสูญสลาย', 'องครักษ์จักรพรรดินี'],
  };

  const names = mobNames[chapter];
  const boss = bossMap[chapter];
  return [
    {
      id: `z${chapter}_mob_1`,
      chapter,
      nameTh: names[0],
      x: 360,
      y: 980,
      isBoss: false,
      aggroRadius: 54,
      promptRadius: 118,
      spriteKey: mobKey,
    },
    {
      id: `z${chapter}_mob_2`,
      chapter,
      nameTh: names[1],
      x: 840,
      y: 920,
      isBoss: false,
      aggroRadius: 54,
      promptRadius: 118,
      spriteKey: mobKey,
    },
    {
      id: `z${chapter}_mob_3`,
      chapter,
      nameTh: names[2],
      x: 350,
      y: 590,
      isBoss: false,
      aggroRadius: 56,
      promptRadius: 120,
      spriteKey: mobKey,
    },
    {
      id: `z${chapter}_mob_4`,
      chapter,
      nameTh: names[3],
      x: 850,
      y: 570,
      isBoss: false,
      aggroRadius: 56,
      promptRadius: 120,
      spriteKey: mobKey,
    },
    {
      id: `z${chapter}_boss`,
      chapter,
      nameTh: boss.name,
      x: 600,
      y: 205,
      isBoss: true,
      aggroRadius: 72,
      promptRadius: 150,
      spriteKey: boss.key,
    },
  ];
}

function buildZoneObstacles(chapter: ChapterId): ZoneObstacle[] {
  const kindMain: ZoneObstacle['kind'] =
    chapter === 1 ? 'pillar' : chapter === 2 ? 'tree' : chapter === 3 ? 'wall' : 'crystal';
  const kindAlt: ZoneObstacle['kind'] = chapter === 2 ? 'water' : chapter === 4 ? 'water' : 'pillar';

  return [
    { id: `o${chapter}_1`, x: 200, y: 1120, w: 96, h: 64, kind: kindMain },
    { id: `o${chapter}_2`, x: 960, y: 1100, w: 108, h: 68, kind: kindMain },
    { id: `o${chapter}_3`, x: 580, y: 840, w: 120, h: 62, kind: kindAlt },
    { id: `o${chapter}_4`, x: 180, y: 740, w: 104, h: 72, kind: kindMain },
    { id: `o${chapter}_5`, x: 1020, y: 720, w: 110, h: 72, kind: kindMain },
    // Flanking sanctum perimeter walls (forces player through the central Energy Gate at x=600, y=375)
    { id: `o${chapter}_wall_w`, x: 265, y: 375, w: 460, h: 36, kind: 'wall' },
    { id: `o${chapter}_wall_e`, x: 935, y: 375, w: 460, h: 36, kind: 'wall' },
    { id: `o${chapter}_7`, x: 240, y: 210, w: 94, h: 64, kind: kindMain },
    { id: `o${chapter}_8`, x: 960, y: 210, w: 94, h: 64, kind: kindMain },
  ];
}

function buildZoneChests(chapter: ChapterId): ZoneChestSpec[] {
  const mult = chapter;
  return [
    {
      id: `z${chapter}_chest_1`,
      chapter,
      nameTh: 'หีบสมบัติซ่อนเร้นฝั่งตะวันตก',
      tier: 'normal',
      x: 135,
      y: 965,
      rewards: { astralGems: 50 + mult * 15, gold: 1800 * mult },
    },
    {
      id: `z${chapter}_chest_2`,
      chapter,
      nameTh: 'หีบเสบียงดาราจักรฝั่งตะวันออก',
      tier: 'normal',
      x: 1065,
      y: 950,
      rewards: { astralGems: 50 + mult * 15, gold: 2200 * mult },
    },
    {
      id: `z${chapter}_chest_3`,
      chapter,
      nameTh: 'หีบโบราณวัตถุเร้นลับ',
      tier: 'rare',
      x: chapter % 2 === 1 ? 1050 : 150,
      y: 520,
      rewards: { astralGems: 90 + mult * 20, gold: 3500 * mult, artifactRarity: 4 },
    },
    {
      id: `z${chapter}_chest_4`,
      chapter,
      nameTh: 'หีบสมบัติราชันย์ (เขตบอส)',
      tier: 'precious',
      x: 785,
      y: 165,
      rewards: { astralGems: 150 + mult * 30, gold: 6000 * mult, artifactRarity: 5 },
    },
  ];
}

function buildZoneAnchor(chapter: ChapterId): ZoneAnchorSpec {
  const anchorNames: Record<ChapterId, string> = {
    1: 'เสาวาร์ปดาราจักร: ลานสุริยัน',
    2: 'เสาวาร์ปดาราจักร: ใจกลางพงไพร',
    3: 'เสาวาร์ปดาราจักร: สถานีเฟืองทอง',
    4: 'เสาวาร์ปดาราจักร: แท่นบูชาจันทรา',
    5: 'เสาวาร์ปดาราจักร: หอสังเกตการณ์ดารา',
    6: 'เสาวาร์ปดาราจักร: ปากทางรังมังกร',
    7: 'เสาวาร์ปดาราจักร: วิหารวงโคจรที่ศูนย์',
    8: 'เสาวาร์ปดาราจักร: ร่องลึกอะบิสซัล',
  };
  return {
    id: `z${chapter}_anchor_1`,
    chapter,
    nameTh: anchorNames[chapter],
    x: 600,
    y: 1020,
  };
}

function buildZoneSwitchAndGate(chapter: ChapterId): {
  runeSwitch: ZoneSwitchSpec;
  energyGate: ZoneGateSpec;
} {
  const onWest = chapter % 2 === 1;
  return {
    runeSwitch: {
      id: `z${chapter}_switch_1`,
      chapter,
      nameTh: 'แท่นรูนปลดผนึกประตูบอส',
      x: onWest ? 195 : 1005,
      y: 505,
      gateId: `z${chapter}_gate_1`,
    },
    energyGate: {
      id: `z${chapter}_gate_1`,
      chapter,
      nameTh: 'ประตูพลังงานโบราณ',
      x: 600,
      y: 375,
      w: 210,
      h: 36,
      requiredSwitchId: `z${chapter}_switch_1`,
    },
  };
}

export const ZONE_CONFIGS: Record<ChapterId, ZoneThemeConfig> = {
  1: {
    chapter: 1,
    nameTh: 'โซน 1: ลานวิหารสุริยันทองคำ',
    groundColor: 0x261c18,
    gridColor: 0x3b2c22,
    pathColor: 0x4b3828,
    accentColor: 0xfbbf24,
    particleColor: 0xfde68a,
    spawnX: 600,
    spawnY: 1210,
    obstacles: buildZoneObstacles(1),
    enemies: buildZoneEnemies(1),
    chests: buildZoneChests(1),
    anchor: buildZoneAnchor(1),
    ...buildZoneSwitchAndGate(1),
  },
  2: {
    chapter: 2,
    nameTh: 'โซน 2: ป่าศักดิ์สิทธิ์พงไพรบรรพกาล',
    groundColor: 0x10231b,
    gridColor: 0x19372a,
    pathColor: 0x2b3e2e,
    accentColor: 0x34d399,
    particleColor: 0xa7f3d0,
    spawnX: 600,
    spawnY: 1210,
    obstacles: buildZoneObstacles(2),
    enemies: buildZoneEnemies(2),
    chests: buildZoneChests(2),
    anchor: buildZoneAnchor(2),
    ...buildZoneSwitchAndGate(2),
  },
  3: {
    chapter: 3,
    nameTh: 'โซน 3: ทางเดินจักรกลไอน้ำ',
    groundColor: 0x131d2b,
    gridColor: 0x1f2f46,
    pathColor: 0x2c3c52,
    accentColor: 0x38bdf8,
    particleColor: 0xbae6fd,
    spawnX: 600,
    spawnY: 1210,
    obstacles: buildZoneObstacles(3),
    enemies: buildZoneEnemies(3),
    chests: buildZoneChests(3),
    anchor: buildZoneAnchor(3),
    ...buildZoneSwitchAndGate(3),
  },
  4: {
    chapter: 4,
    nameTh: 'โซน 4: วิหารเงาจันทราต้องสาป',
    groundColor: 0x1a1026,
    gridColor: 0x2c1b40,
    pathColor: 0x38204c,
    accentColor: 0xf472b6,
    particleColor: 0xf5d0fe,
    spawnX: 600,
    spawnY: 1210,
    obstacles: buildZoneObstacles(4),
    enemies: buildZoneEnemies(4),
    chests: buildZoneChests(4),
    anchor: buildZoneAnchor(4),
    ...buildZoneSwitchAndGate(4),
  },
  5: {
    chapter: 5,
    nameTh: 'โซน 5: หอคอยพิทักษ์ดาราจักร',
    groundColor: 0x0e1329,
    gridColor: 0x1e2952,
    pathColor: 0x263259,
    accentColor: 0x818cf8,
    particleColor: 0xfde68a,
    spawnX: 600,
    spawnY: 1210,
    obstacles: buildZoneObstacles(5),
    enemies: buildZoneEnemies(5),
    chests: buildZoneChests(5),
    anchor: buildZoneAnchor(5),
    ...buildZoneSwitchAndGate(5),
  },
  6: {
    chapter: 6,
    nameTh: 'โซน 6: รังมังกรดาราจักรนิรันดร์',
    groundColor: 0x160f1f,
    gridColor: 0x2e1f3a,
    pathColor: 0x3f2a3e,
    accentColor: 0xf59e0b,
    particleColor: 0xfef08a,
    spawnX: 600,
    spawnY: 1210,
    obstacles: buildZoneObstacles(6),
    enemies: buildZoneEnemies(6),
    chests: buildZoneChests(6),
    anchor: buildZoneAnchor(6),
    ...buildZoneSwitchAndGate(6),
  },
  7: {
    chapter: 7,
    nameTh: 'โซน 7: วิหารวงโคจรที่ศูนย์ (The Primordial Orbit)',
    groundColor: 0x0e081a,
    gridColor: 0x3b1764,
    pathColor: 0x4c1d95,
    accentColor: 0xfde047,
    particleColor: 0xe879f9,
    spawnX: 600,
    spawnY: 1210,
    obstacles: buildZoneObstacles(7),
    enemies: buildZoneEnemies(7),
    chests: buildZoneChests(7),
    anchor: buildZoneAnchor(7),
    ...buildZoneSwitchAndGate(7),
  },
  8: {
    chapter: 8,
    nameTh: 'โซน 8: ร่องลึกอะบิสซัล & กระจกเงากาลเวลา',
    groundColor: 0x071222,
    gridColor: 0x1e3a5f,
    pathColor: 0x26466d,
    accentColor: 0x67e8f9,
    particleColor: 0xc084fc,
    spawnX: 600,
    spawnY: 1210,
    obstacles: buildZoneObstacles(8),
    enemies: buildZoneEnemies(8),
    chests: buildZoneChests(8),
    anchor: buildZoneAnchor(8),
    ...buildZoneSwitchAndGate(8),
  },
};

export interface ZoneProgressInput {
  defeatedIds?: string[];
  claimedChests?: string[];
  unlockedAnchors?: string[];
  activatedSwitches?: string[];
}

export interface ZoneExplorationProgress {
  clearedStages: number;
  totalStages: number;
  bossDefeated: boolean;
  claimedChests: number;
  totalChests: number;
  anchorUnlocked: boolean;
  switchActivated: boolean;
  completedPoints: number;
  totalPoints: number;
  percent: number;
}

/**
 * Computes real Exploration % for a chapter from:
 * - Campaign stages cleared (5)
 * - Zone Boss defeated (1)
 * - Zone Treasure Chests opened (4)
 * - Astral Anchor unlocked (1)
 * - Rune Puzzle Switch activated (1)
 * Total = 12 exploration milestones per chapter.
 */
export function computeZoneExplorationProgress(
  chapter: ChapterId,
  clearedStageCodes: string[],
  exp?: ZoneProgressInput,
): ZoneExplorationProgress {
  const cfg = ZONE_CONFIGS[chapter];
  const defeated = exp?.defeatedIds ?? [];
  const chests = exp?.claimedChests ?? [];
  const anchors = exp?.unlockedAnchors ?? [];
  const switches = exp?.activatedSwitches ?? [];

  let clearedStages = 0;
  for (let s = 1; s <= 10; s++) {
    if (clearedStageCodes.includes(`${chapter}-${s}`)) clearedStages++;
  }

  const bossId = `z${chapter}_boss`;
  const bossDefeated = defeated.includes(bossId);
  const claimedChests = cfg.chests.filter((c) => chests.includes(c.id)).length;
  const anchorUnlocked = anchors.includes(cfg.anchor.id);
  const switchActivated = switches.includes(cfg.runeSwitch.id);

  const totalPoints = 10 + 1 + cfg.chests.length + 1 + 1; // 17
  const completedPoints =
    clearedStages +
    (bossDefeated ? 1 : 0) +
    claimedChests +
    (anchorUnlocked ? 1 : 0) +
    (switchActivated ? 1 : 0);

  return {
    clearedStages,
    totalStages: 10,
    bossDefeated,
    claimedChests,
    totalChests: cfg.chests.length,
    anchorUnlocked,
    switchActivated,
    completedPoints,
    totalPoints,
    percent: Math.min(100, Math.round((completedPoints / Math.max(1, totalPoints)) * 100)),
  };
}

export interface ZoneQuestObjective {
  kind: 'anchor' | 'switch' | 'boss' | 'chest' | 'mob' | 'done';
  id: string;
  titleTh: string;
  subtitleTh: string;
  x: number;
  y: number;
}

/** Determines the next logical objective in the active zone for the Quest Tracker Pill & Auto-Pathing. */
export function getNextZoneObjective(
  chapter: ChapterId,
  playerX: number,
  playerY: number,
  exp?: ZoneProgressInput,
): ZoneQuestObjective {
  const cfg = ZONE_CONFIGS[chapter];
  const defeated = exp?.defeatedIds ?? [];
  const chests = exp?.claimedChests ?? [];
  const anchors = exp?.unlockedAnchors ?? [];
  const switches = exp?.activatedSwitches ?? [];

  // 1. Unlock Astral Anchor first
  if (!anchors.includes(cfg.anchor.id)) {
    return {
      kind: 'anchor',
      id: cfg.anchor.id,
      titleTh: 'ปลดล็อกเสาวาร์ปดาราจักร',
      subtitleTh: 'แตะเพื่อเดินออโต้ไปยังเสาวาร์ป',
      x: cfg.anchor.x,
      y: cfg.anchor.y + 42,
    };
  }

  // 2. Activate Rune Switch to unlock Boss Energy Gate
  const switchDone = switches.includes(cfg.runeSwitch.id);
  if (!switchDone) {
    return {
      kind: 'switch',
      id: cfg.runeSwitch.id,
      titleTh: 'เปิดกลไกรูนปลดผนึกประตู',
      subtitleTh: 'แตะเพื่อเดินออโต้ไปยังแท่นรูน',
      x: cfg.runeSwitch.x,
      y: cfg.runeSwitch.y,
    };
  }

  // 3. Challenge Zone Boss
  const boss = cfg.enemies.find((e) => e.isBoss);
  if (boss && !defeated.includes(boss.id)) {
    return {
      kind: 'boss',
      id: boss.id,
      titleTh: `ปราบ${boss.nameTh.replace(' (บอสโซน)', '')}`,
      subtitleTh: 'แตะเพื่อเดินออโต้สู่ลานบอส',
      x: boss.x,
      y: boss.y + 52,
    };
  }

  // 4. Nearest unclaimed Treasure Chest
  const remainingChests = cfg.chests.filter((c) => !chests.includes(c.id));
  if (remainingChests.length > 0) {
    remainingChests.sort(
      (a, b) => Math.hypot(a.x - playerX, a.y - playerY) - Math.hypot(b.x - playerX, b.y - playerY),
    );
    const nearest = remainingChests[0];
    return {
      kind: 'chest',
      id: nearest.id,
      titleTh: `เปิด${nearest.nameTh}`,
      subtitleTh: `เหลือหีบสมบัติ ${remainingChests.length} ใบ · แตะเดินออโต้`,
      x: nearest.x,
      y: nearest.y + 28,
    };
  }

  // 5. Nearest roaming mob
  const remainingMobs = cfg.enemies.filter((e) => !e.isBoss && !defeated.includes(e.id));
  if (remainingMobs.length > 0) {
    remainingMobs.sort(
      (a, b) => Math.hypot(a.x - playerX, a.y - playerY) - Math.hypot(b.x - playerX, b.y - playerY),
    );
    const nearest = remainingMobs[0];
    return {
      kind: 'mob',
      id: nearest.id,
      titleTh: `กำจัด ${nearest.nameTh}`,
      subtitleTh: `เหลือมอนสเตอร์ ${remainingMobs.length} กลุ่ม · แตะเดินออโต้`,
      x: nearest.x,
      y: nearest.y + 42,
    };
  }

  return {
    kind: 'done',
    id: `z${chapter}_done`,
    titleTh: 'สำรวจโซนนี้ครบสมบูรณ์แล้ว!',
    subtitleTh: 'กดรีเซ็ตมอนสเตอร์เพื่อกลับมาฟาร์มใหม่',
    x: cfg.anchor.x,
    y: cfg.anchor.y + 42,
  };
}

export interface AutoPathRequest {
  x: number;
  y: number;
  label: string;
  seq: number;
}

export interface ExplorationSnapshot {
  chapter: ChapterId;
  playerX: number;
  playerY: number;
  defeatedIds: string[];
  claimedChests: string[];
  unlockedAnchors: string[];
  activatedSwitches: string[];
  nearbyEnemy: ZoneEnemySpec | null;
  nearbyChest: ZoneChestSpec | null;
  nearbyAnchor: ZoneAnchorSpec | null;
  nearbySwitch: ZoneSwitchSpec | null;
  nearbyCampfire: boolean;
  nearbyMerchant: boolean;
  nearbyPillar: { puzzleId: string; index: number; element: ElementId; nameTh: string } | null;
  wispElement: ElementId;
  solvedPuzzles: string[];
  activeEncounterId: string | null;
  partyHeroIds: string[];
  mcGender: 'male' | 'female';
  autoPathingActive: boolean;
  autoPathTargetLabel: string | null;
  pendingAutoPath: AutoPathRequest | null;
  cancelAutoPathSeq: number;
}

type Listener = () => void;

export interface ExplorationCallbacks {
  onEngageEnemy?: (enemy: ZoneEnemySpec, playerX: number, playerY: number) => void;
  onPositionCommit?: (chapter: ChapterId, playerX: number, playerY: number) => void;
  onOpenChest?: (chest: ZoneChestSpec) => void;
  onActivateAnchor?: (anchor: ZoneAnchorSpec) => void;
  onActivateSwitch?: (runeSwitch: ZoneSwitchSpec) => void;
}

class ExplorationBridge {
  private lastPosEmitAt = 0;
  private snapshot: ExplorationSnapshot = {
    chapter: 1,
    playerX: 600,
    playerY: 1210,
    defeatedIds: [],
    claimedChests: [],
    unlockedAnchors: [],
    activatedSwitches: [],
    nearbyEnemy: null,
    nearbyChest: null,
    nearbyAnchor: null,
    nearbySwitch: null,
    nearbyCampfire: false,
    nearbyMerchant: false,
    nearbyPillar: null,
    wispElement: 'light',
    solvedPuzzles: [],
    activeEncounterId: null,
    partyHeroIds: [],
    mcGender: 'male',
    autoPathingActive: false,
    autoPathTargetLabel: null,
    pendingAutoPath: null,
    cancelAutoPathSeq: 0,
  };
  private listeners = new Set<Listener>();
  private callbacks: ExplorationCallbacks = {};
  private autoPathSeq = 0;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): ExplorationSnapshot => this.snapshot;

  setCallbacks(cb: ExplorationCallbacks): void {
    this.callbacks = cb;
  }

  private emit(): void {
    this.snapshot = { ...this.snapshot };
    this.listeners.forEach((l) => l());
  }

  syncFromStore(params: {
    chapter: ChapterId;
    playerX: number;
    playerY: number;
    defeatedIds: string[];
    claimedChests: string[];
    unlockedAnchors: string[];
    activatedSwitches: string[];
    partyHeroIds: string[];
    mcGender?: 'male' | 'female';
    wispElement?: ElementId;
    solvedPuzzles?: string[];
  }): void {
    const cfg = ZONE_CONFIGS[params.chapter];
    const x = Math.max(60, Math.min(ZONE_W - 60, params.playerX || cfg.spawnX));
    const y = Math.max(60, Math.min(ZONE_H - 60, params.playerY || cfg.spawnY));
    this.snapshot = {
      ...this.snapshot,
      chapter: params.chapter,
      playerX: x,
      playerY: y,
      defeatedIds: [...params.defeatedIds],
      claimedChests: [...params.claimedChests],
      unlockedAnchors: [...params.unlockedAnchors],
      activatedSwitches: [...params.activatedSwitches],
      partyHeroIds: [...params.partyHeroIds],
      mcGender: params.mcGender ?? this.snapshot.mcGender,
      wispElement: params.wispElement ?? this.snapshot.wispElement,
      solvedPuzzles: params.solvedPuzzles ? [...params.solvedPuzzles] : this.snapshot.solvedPuzzles,
      nearbyEnemy:
        this.snapshot.nearbyEnemy && params.defeatedIds.includes(this.snapshot.nearbyEnemy.id)
          ? null
          : this.snapshot.nearbyEnemy,
      nearbyChest:
        this.snapshot.nearbyChest && params.claimedChests.includes(this.snapshot.nearbyChest.id)
          ? null
          : this.snapshot.nearbyChest,
      nearbySwitch:
        this.snapshot.nearbySwitch &&
        params.activatedSwitches.includes(this.snapshot.nearbySwitch.id)
          ? null
          : this.snapshot.nearbySwitch,
    };
    this.emit();
  }

  updateLiveProximity(params: {
    x: number;
    y: number;
    nearbyEnemy: ZoneEnemySpec | null;
    nearbyChest: ZoneChestSpec | null;
    nearbyAnchor: ZoneAnchorSpec | null;
    nearbySwitch: ZoneSwitchSpec | null;
    nearbyCampfire?: boolean;
    nearbyMerchant?: boolean;
    nearbyPillar?: { puzzleId: string; index: number; element: ElementId; nameTh: string } | null;
  }): void {
    const nextCamp = params.nearbyCampfire ?? false;
    const nextMerch = params.nearbyMerchant ?? false;
    const nextPillar = params.nearbyPillar ?? null;
    const interactionChanged =
      params.nearbyEnemy?.id !== this.snapshot.nearbyEnemy?.id ||
      params.nearbyChest?.id !== this.snapshot.nearbyChest?.id ||
      params.nearbyAnchor?.id !== this.snapshot.nearbyAnchor?.id ||
      params.nearbySwitch?.id !== this.snapshot.nearbySwitch?.id ||
      nextCamp !== this.snapshot.nearbyCampfire ||
      nextMerch !== this.snapshot.nearbyMerchant ||
      nextPillar?.index !== this.snapshot.nearbyPillar?.index;

    const now = Date.now();
    const movedEnough =
      Math.abs(params.x - this.snapshot.playerX) >= 6 ||
      Math.abs(params.y - this.snapshot.playerY) >= 6;

    // Emit immediately when interaction prompts change; throttle pure position updates to ~10 Hz
    if (!interactionChanged && (!movedEnough || now - this.lastPosEmitAt < 100)) return;
    this.lastPosEmitAt = now;

    this.snapshot = {
      ...this.snapshot,
      playerX: Math.round(params.x),
      playerY: Math.round(params.y),
      nearbyEnemy: params.nearbyEnemy,
      nearbyChest: params.nearbyChest,
      nearbyAnchor: params.nearbyAnchor,
      nearbySwitch: params.nearbySwitch,
      nearbyCampfire: nextCamp,
      nearbyMerchant: nextMerch,
      nearbyPillar: nextPillar,
    };
    this.emit();
  }

  commitPosition(): void {
    this.callbacks.onPositionCommit?.(
      this.snapshot.chapter,
      this.snapshot.playerX,
      this.snapshot.playerY,
    );
  }

  requestAutoPath(x: number, y: number, label: string): void {
    this.autoPathSeq += 1;
    this.snapshot = {
      ...this.snapshot,
      autoPathingActive: true,
      autoPathTargetLabel: label,
      pendingAutoPath: { x, y, label, seq: this.autoPathSeq },
    };
    this.emit();
  }

  cancelAutoPath(): void {
    if (!this.snapshot.autoPathingActive && !this.snapshot.pendingAutoPath) return;
    this.snapshot = {
      ...this.snapshot,
      autoPathingActive: false,
      autoPathTargetLabel: null,
      pendingAutoPath: null,
      cancelAutoPathSeq: this.snapshot.cancelAutoPathSeq + 1,
    };
    this.emit();
  }

  setAutoPathingStatus(active: boolean, label: string | null): void {
    if (
      this.snapshot.autoPathingActive === active &&
      this.snapshot.autoPathTargetLabel === label
    ) {
      return;
    }
    this.snapshot = {
      ...this.snapshot,
      autoPathingActive: active,
      autoPathTargetLabel: label,
    };
    this.emit();
  }

  triggerEngage(enemy: ZoneEnemySpec): void {
    if (this.snapshot.activeEncounterId === enemy.id) return;
    this.snapshot = {
      ...this.snapshot,
      activeEncounterId: enemy.id,
      nearbyEnemy: null,
      autoPathingActive: false,
      autoPathTargetLabel: null,
    };
    this.emit();
    this.callbacks.onEngageEnemy?.(enemy, this.snapshot.playerX, this.snapshot.playerY);
  }

  triggerOpenChest(chest: ZoneChestSpec): void {
    this.callbacks.onOpenChest?.(chest);
  }

  triggerActivateAnchor(anchor: ZoneAnchorSpec): void {
    this.callbacks.onActivateAnchor?.(anchor);
  }

  triggerActivateSwitch(runeSwitch: ZoneSwitchSpec): void {
    this.callbacks.onActivateSwitch?.(runeSwitch);
  }

  clearActiveEncounter(): void {
    if (!this.snapshot.activeEncounterId) return;
    this.snapshot = { ...this.snapshot, activeEncounterId: null };
    this.emit();
  }
}

export const explorationBridge = new ExplorationBridge();
