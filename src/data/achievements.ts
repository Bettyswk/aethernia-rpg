import { WEAPON_MAP, type OwnedWeaponItem } from './weapons';
import type { EquipmentItem } from '../types/equipment';

export type AchievementCategory = 'journey' | 'combat' | 'collection' | 'gacha';

export interface AchievementStats {
  totalSummons: number;
  totalBreaks: number;
  totalReactions: number;
  totalSalvaged: number;
  totalAfkClaims: number;
  totalShopPurchases: number;
  weeklyBossWins: number;
  artifactDungeonClears?: number;
}

export const DEFAULT_ACHIEVEMENT_STATS: AchievementStats = {
  totalSummons: 0,
  totalBreaks: 0,
  totalReactions: 0,
  totalSalvaged: 0,
  totalAfkClaims: 0,
  totalShopPurchases: 0,
  weeklyBossWins: 0,
  artifactDungeonClears: 0,
};

export interface AchievementReward {
  starGems?: number;
  starlightDust?: number;
  standardTickets?: number;
  limitedTickets?: number;
}

export type AchievementMetricKey =
  | 'chapterCleared'
  | 'towerFloor'
  | 'afkClaims'
  | 'breaks'
  | 'reactions'
  | 'weeklyBossWins'
  | 'ownedHeroes'
  | 'maxHeroLevel'
  | 'signatureResonance'
  | 'maxArtifactEnhance'
  | 'maxWeaponLevel'
  | 'totalSummons'
  | 'totalSalvaged'
  | 'totalShopPurchases'
  | 'explorationChestsOpened'
  | 'explorationAnchorsUnlocked'
  | 'artifactDungeonClears';

export interface AchievementDefinition {
  id: string;
  category: AchievementCategory;
  titleTh: string;
  descTh: string;
  metric: AchievementMetricKey;
  targetCount: number;
  points: number;
  rewards: AchievementReward;
}

export interface AchievementMilestoneChest {
  points: number;
  titleTh: string;
  rewards: AchievementReward;
}

export const ACHIEVEMENT_CATEGORIES: { id: 'all' | AchievementCategory; labelTh: string }[] = [
  { id: 'all', labelTh: 'ทั้งหมด' },
  { id: 'journey', labelTh: 'ผจญภัย' },
  { id: 'combat', labelTh: 'การต่อสู้' },
  { id: 'collection', labelTh: 'สะสม' },
  { id: 'gacha', labelTh: 'กาชา' },
];

export const ACHIEVEMENTS_LIST: AchievementDefinition[] = [
  // =========================================================================
  // 1. ผจญภัย (Journey) — 8 รายการ
  // =========================================================================
  {
    id: 'ach_ch1_clear',
    category: 'journey',
    titleTh: 'แสงแรกแห่งสุริยัน',
    descTh: 'เคลียร์ด่านเนื้อเรื่องบทที่ 1 (พิชิตด่าน 1-5)',
    metric: 'chapterCleared',
    targetCount: 1,
    points: 15,
    rewards: { starGems: 100 },
  },
  {
    id: 'ach_ch2_clear',
    category: 'journey',
    titleTh: 'ผู้พิชิตพงไพรบรรพกาล',
    descTh: 'เคลียร์ด่านเนื้อเรื่องบทที่ 2 (พิชิตด่าน 2-5)',
    metric: 'chapterCleared',
    targetCount: 2,
    points: 20,
    rewards: { starGems: 150 },
  },
  {
    id: 'ach_ch3_clear',
    category: 'journey',
    titleTh: 'จักรกลสยบดารา',
    descTh: 'เคลียร์ด่านเนื้อเรื่องบทที่ 3 (พิชิตด่าน 3-5)',
    metric: 'chapterCleared',
    targetCount: 3,
    points: 25,
    rewards: { starGems: 200, standardTickets: 1 },
  },
  {
    id: 'ach_ch4_clear',
    category: 'journey',
    titleTh: 'ผู้ทลายเงาจันทรา',
    descTh: 'เคลียร์ด่านเนื้อเรื่องบทที่ 4 (พิชิตด่าน 4-5)',
    metric: 'chapterCleared',
    targetCount: 4,
    points: 35,
    rewards: { starGems: 300, limitedTickets: 1 },
  },
  {
    id: 'ach_tower_5',
    category: 'journey',
    titleTh: 'ก้าวแรกสู่หอคอยดารา',
    descTh: 'พิชิตหอคอยดาราจักรถึงชั้น 5',
    metric: 'towerFloor',
    targetCount: 5,
    points: 10,
    rewards: { starGems: 80 },
  },
  {
    id: 'ach_tower_15',
    category: 'journey',
    titleTh: 'นักปีนหอคอยผู้ไม่ย่อท้อ',
    descTh: 'พิชิตหอคอยดาราจักรถึงชั้น 15',
    metric: 'towerFloor',
    targetCount: 15,
    points: 20,
    rewards: { starGems: 160, starlightDust: 15 },
  },
  {
    id: 'ach_artifact_dungeon_1',
    category: 'combat',
    titleTh: 'นักล่าอาร์ติแฟกต์หน้าใหม่',
    descTh: 'เคลียร์หรือกวาดล้างดันเจี้ยนอาร์ติแฟกต์ครบ 1 ครั้ง',
    metric: 'artifactDungeonClears',
    targetCount: 1,
    points: 10,
    rewards: { starGems: 80 },
  },
  {
    id: 'ach_artifact_dungeon_10',
    category: 'combat',
    titleTh: 'ผู้พิชิตวิหารและหุบเหว',
    descTh: 'เคลียร์หรือกวาดล้างดันเจี้ยนอาร์ติแฟกต์ครบ 10 ครั้ง',
    metric: 'artifactDungeonClears',
    targetCount: 10,
    points: 25,
    rewards: { starGems: 200, standardTickets: 1 },
  },
  {
    id: 'ach_tower_30',
    category: 'journey',
    titleTh: 'เจ้าแห่งยอดหอคอยดารา',
    descTh: 'พิชิตหอคอยดาราจักรถึงชั้น 30',
    metric: 'towerFloor',
    targetCount: 30,
    points: 35,
    rewards: { starGems: 300, limitedTickets: 1 },
  },
  {
    id: 'ach_afk_5',
    category: 'journey',
    titleTh: 'นักเก็บเกี่ยวฝึกหัด',
    descTh: 'กดรับหีบสมบัติ AFK สะสมครบ 5 ครั้ง',
    metric: 'afkClaims',
    targetCount: 5,
    points: 10,
    rewards: { starGems: 60 },
  },
  {
    id: 'ach_afk_20',
    category: 'journey',
    titleTh: 'คลังสมบัติไร้ก้นบึ้ง',
    descTh: 'กดรับหีบสมบัติ AFK สะสมครบ 20 ครั้ง',
    metric: 'afkClaims',
    targetCount: 20,
    points: 15,
    rewards: { starGems: 120, starlightDust: 10 },
  },
  {
    id: 'ach_afk_50',
    category: 'journey',
    titleTh: 'มหาเศรษฐีแห่งเอเธอร์เนีย',
    descTh: 'กดรับหีบสมบัติ AFK สะสมครบ 50 ครั้ง',
    metric: 'afkClaims',
    targetCount: 50,
    points: 25,
    rewards: { starGems: 200, standardTickets: 1 },
  },
  {
    id: 'ach_explore_chest_3',
    category: 'journey',
    titleTh: 'นักสำรวจขุมทรัพย์ I',
    descTh: 'เปิดหีบสมบัติในโหมดเดินสำรวจโซนครบ 3 ใบ',
    metric: 'explorationChestsOpened',
    targetCount: 3,
    points: 15,
    rewards: { starGems: 100, starlightDust: 10 },
  },
  {
    id: 'ach_explore_chest_10',
    category: 'journey',
    titleTh: 'นักล่าสมบัติแห่งเอเธอร์เนีย',
    descTh: 'เปิดหีบสมบัติในโหมดเดินสำรวจโซนครบ 10 ใบ',
    metric: 'explorationChestsOpened',
    targetCount: 10,
    points: 25,
    rewards: { starGems: 250, limitedTickets: 1 },
  },
  {
    id: 'ach_explore_anchor_4',
    category: 'journey',
    titleTh: 'ผู้เชื่อมเครือข่ายดาราจักร',
    descTh: 'ปลดล็อกเสาวาร์ปดาราจักรในโหมดสำรวจครบทั้ง 4 บท',
    metric: 'explorationAnchorsUnlocked',
    targetCount: 4,
    points: 30,
    rewards: { starGems: 300, limitedTickets: 1 },
  },

  // =========================================================================
  // 2. การต่อสู้ (Combat) — 7 รายการ
  // =========================================================================
  {
    id: 'ach_break_10',
    category: 'combat',
    titleTh: 'ผู้ทลายปราการ I',
    descTh: 'ทำลายเกราะขาว (Weakness Break) ศัตรูครบ 10 ครั้ง',
    metric: 'breaks',
    targetCount: 10,
    points: 10,
    rewards: { starGems: 60 },
  },
  {
    id: 'ach_break_50',
    category: 'combat',
    titleTh: 'ผู้ทลายปราการ II',
    descTh: 'ทำลายเกราะขาว (Weakness Break) ศัตรูครบ 50 ครั้ง',
    metric: 'breaks',
    targetCount: 50,
    points: 15,
    rewards: { starGems: 120, starlightDust: 10 },
  },
  {
    id: 'ach_break_150',
    category: 'combat',
    titleTh: 'ค้อนสวรรค์ทำลายเกราะ',
    descTh: 'ทำลายเกราะขาว (Weakness Break) ศัตรูครบ 150 ครั้ง',
    metric: 'breaks',
    targetCount: 150,
    points: 25,
    rewards: { starGems: 200, limitedTickets: 1 },
  },
  {
    id: 'ach_react_20',
    category: 'combat',
    titleTh: 'จอมแปรธาตุฝึกหัด',
    descTh: 'ทำให้เกิดปฏิกิริยาธาตุครบ 20 ครั้ง',
    metric: 'reactions',
    targetCount: 20,
    points: 10,
    rewards: { starGems: 80 },
  },
  {
    id: 'ach_react_100',
    category: 'combat',
    titleTh: 'มหาจอมเวทปฐมธาตุ',
    descTh: 'ทำให้เกิดปฏิกิริยาธาตุครบ 100 ครั้ง',
    metric: 'reactions',
    targetCount: 100,
    points: 25,
    rewards: { starGems: 180, starlightDust: 20 },
  },
  {
    id: 'ach_raid_1',
    category: 'combat',
    titleTh: 'ผู้ท้าทายอสูรรายสัปดาห์',
    descTh: 'เข้าร่วมและจบศึกบอสเรดรายสัปดาห์ 1 ครั้ง',
    metric: 'weeklyBossWins',
    targetCount: 1,
    points: 15,
    rewards: { starGems: 100 },
  },
  {
    id: 'ach_raid_5',
    category: 'combat',
    titleTh: 'นักล่าบอสเรดระดับตำนาน',
    descTh: 'เข้าร่วมและจบศึกบอสเรดรายสัปดาห์ครบ 5 ครั้ง',
    metric: 'weeklyBossWins',
    targetCount: 5,
    points: 25,
    rewards: { starGems: 220, limitedTickets: 1 },
  },

  // =========================================================================
  // 3. สะสมและพัฒนา (Collection) — 9 รายการ
  // =========================================================================
  {
    id: 'ach_hero_3',
    category: 'collection',
    titleTh: 'กองกำลังเริ่มต้น',
    descTh: 'สะสมตัวละครในครอบครองครบ 3 ตัว',
    metric: 'ownedHeroes',
    targetCount: 3,
    points: 10,
    rewards: { starGems: 80 },
  },
  {
    id: 'ach_hero_8',
    category: 'collection',
    titleTh: 'ภาคีวีรชนแห่งดารา',
    descTh: 'สะสมตัวละครในครอบครองครบ 8 ตัว',
    metric: 'ownedHeroes',
    targetCount: 8,
    points: 20,
    rewards: { starGems: 160, standardTickets: 1 },
  },
  {
    id: 'ach_hero_12',
    category: 'collection',
    titleTh: 'พันธมิตรสี่จักรวรรดิ',
    descTh: 'สะสมตัวละครในครอบครองครบ 12 ตัว',
    metric: 'ownedHeroes',
    targetCount: 12,
    points: 25,
    rewards: { starGems: 240, limitedTickets: 1 },
  },
  {
    id: 'ach_hero_16',
    category: 'collection',
    titleTh: 'ผู้จารึกครบทุกตำนาน',
    descTh: 'สะสมตัวละครครบทั้ง 16 ตัวในเอเธอร์เนีย',
    metric: 'ownedHeroes',
    targetCount: 16,
    points: 40,
    rewards: { starGems: 400, limitedTickets: 2 },
  },
  {
    id: 'ach_lv_40',
    category: 'collection',
    titleTh: 'การตื่นรู้ขั้นกลาง',
    descTh: 'อัปเกรดตัวละครใดก็ได้ถึง Lv.40',
    metric: 'maxHeroLevel',
    targetCount: 40,
    points: 15,
    rewards: { starGems: 100 },
  },
  {
    id: 'ach_lv_80',
    category: 'collection',
    titleTh: 'จุดสูงสุดแห่งชะตา',
    descTh: 'อัปเกรดตัวละครใดก็ได้ถึง Lv.80',
    metric: 'maxHeroLevel',
    targetCount: 80,
    points: 30,
    rewards: { starGems: 250, starlightDust: 25 },
  },
  {
    id: 'ach_sig_resonance',
    category: 'collection',
    titleTh: 'เสียงสะท้อนอาวุธประจำตัว',
    descTh: 'สวมใส่อาวุธประจำตัว 5★ ให้ตรงกับเจ้าของ (Signature Resonance)',
    metric: 'signatureResonance',
    targetCount: 1,
    points: 20,
    rewards: { starGems: 160, starlightDust: 20 },
  },
  {
    id: 'ach_artifact_15',
    category: 'collection',
    titleTh: 'ช่างตีบวกอาร์ติแฟกต์ระดับเทพ',
    descTh: 'ตีบวกอาร์ติแฟกต์ชิ้นใดก็ได้ถึง +15',
    metric: 'maxArtifactEnhance',
    targetCount: 15,
    points: 20,
    rewards: { starGems: 150, starlightDust: 15 },
  },
  {
    id: 'ach_weapon_40',
    category: 'collection',
    titleTh: 'ศาสตราวุธเปล่งประกาย',
    descTh: 'อัปเกรดอาวุธชิ้นใดก็ได้ถึง Lv.40',
    metric: 'maxWeaponLevel',
    targetCount: 40,
    points: 15,
    rewards: { starGems: 100 },
  },
  {
    id: 'ach_weapon_80',
    category: 'collection',
    titleTh: 'ศาสตราแห่งนิรันดร์',
    descTh: 'อัปเกรดอาวุธชิ้นใดก็ได้ถึง Lv.80',
    metric: 'maxWeaponLevel',
    targetCount: 80,
    points: 25,
    rewards: { starGems: 200, starlightDust: 20 },
  },

  // =========================================================================
  // 4. กาชาและร้านค้า (Gacha & Shop) — 7 รายการ
  // =========================================================================
  {
    id: 'ach_summon_10',
    category: 'gacha',
    titleTh: 'คำอธิษฐานแรกใต้แสงดาว',
    descTh: 'สุ่มอัญเชิญกาชารวมครบ 10 ครั้ง',
    metric: 'totalSummons',
    targetCount: 10,
    points: 10,
    rewards: { starGems: 80 },
  },
  {
    id: 'ach_summon_50',
    category: 'gacha',
    titleTh: 'ผู้อัญเชิญแห่งโชคชะตา',
    descTh: 'สุ่มอัญเชิญกาชารวมครบ 50 ครั้ง',
    metric: 'totalSummons',
    targetCount: 50,
    points: 15,
    rewards: { starGems: 160, standardTickets: 1 },
  },
  {
    id: 'ach_summon_100',
    category: 'gacha',
    titleTh: 'เจ้าแห่งประตูมิติ',
    descTh: 'สุ่มอัญเชิญกาชารวมครบ 100 ครั้ง',
    metric: 'totalSummons',
    targetCount: 100,
    points: 25,
    rewards: { starGems: 250, limitedTickets: 1 },
  },
  {
    id: 'ach_summon_200',
    category: 'gacha',
    titleTh: 'ราชันย์แห่งดวงดาว',
    descTh: 'สุ่มอัญเชิญกาชารวมครบ 200 ครั้ง',
    metric: 'totalSummons',
    targetCount: 200,
    points: 35,
    rewards: { starGems: 400, limitedTickets: 2 },
  },
  {
    id: 'ach_salvage_10',
    category: 'gacha',
    titleTh: 'ผู้หลอมผลึกฝึกหัด',
    descTh: 'ย่อยอุปกรณ์หรืออาวุธในโรงหลอมรวม 10 ชิ้น',
    metric: 'totalSalvaged',
    targetCount: 10,
    points: 10,
    rewards: { starGems: 80, starlightDust: 10 },
  },
  {
    id: 'ach_salvage_50',
    category: 'gacha',
    titleTh: 'ปรมาจารย์โรงหลอมดารา',
    descTh: 'ย่อยอุปกรณ์หรืออาวุธในโรงหลอมรวม 50 ชิ้น',
    metric: 'totalSalvaged',
    targetCount: 50,
    points: 20,
    rewards: { starGems: 160, starlightDust: 25 },
  },
  {
    id: 'ach_shop_1',
    category: 'gacha',
    titleTh: 'ลูกค้าประจำร้านค้าดารา',
    descTh: 'ซื้อหรือแลกสินค้าในร้านค้าดาราครบ 3 ครั้ง',
    metric: 'totalShopPurchases',
    targetCount: 3,
    points: 10,
    rewards: { starGems: 100, starlightDust: 10 },
  },
];

export const ACHIEVEMENT_MILESTONE_CHESTS: AchievementMilestoneChest[] = [
  {
    points: 50,
    titleTh: 'หีบความสำเร็จ 50 แต้ม',
    rewards: { starGems: 160, standardTickets: 1 },
  },
  {
    points: 100,
    titleTh: 'หีบความสำเร็จ 100 แต้ม',
    rewards: { starGems: 300, limitedTickets: 1 },
  },
  {
    points: 200,
    titleTh: 'หีบความสำเร็จ 200 แต้ม',
    rewards: { starGems: 500, limitedTickets: 2 },
  },
  {
    points: 350,
    titleTh: 'หีบเกียรติยศสูงสุด 350 แต้ม',
    rewards: { starGems: 800, limitedTickets: 3, starlightDust: 50 },
  },
];

export interface RetroactiveProgressInput {
  stats: AchievementStats;
  clearedStageCodes: string[];
  mainTowerClearedFloor: number;
  ownedHeroIds: string[];
  heroLevels: Record<string, number>;
  heroEquippedWeapons: Record<string, string | null>;
  weaponBag: OwnedWeaponItem[];
  equipmentBag: EquipmentItem[];
  totalGachaPullsFallback: number;
  explorationChestsOpened?: number;
  explorationAnchorsUnlocked?: number;
}

/** Computes live + retroactive progress for any achievement without ever returning NaN. */
export function evaluateAchievementProgress(
  ach: AchievementDefinition,
  input: RetroactiveProgressInput,
): number {
  const s = input.stats ?? DEFAULT_ACHIEVEMENT_STATS;
  switch (ach.metric) {
    case 'chapterCleared': {
      let maxCh = 0;
      if (input.clearedStageCodes.includes('1-5')) maxCh = Math.max(maxCh, 1);
      if (input.clearedStageCodes.includes('2-5')) maxCh = Math.max(maxCh, 2);
      if (input.clearedStageCodes.includes('3-5')) maxCh = Math.max(maxCh, 3);
      if (input.clearedStageCodes.includes('4-5')) maxCh = Math.max(maxCh, 4);
      return maxCh;
    }
    case 'towerFloor':
      return Math.max(0, input.mainTowerClearedFloor || 0);
    case 'afkClaims':
      return Math.max(0, s.totalAfkClaims || 0);
    case 'breaks':
      return Math.max(0, s.totalBreaks || 0);
    case 'reactions':
      return Math.max(0, s.totalReactions || 0);
    case 'weeklyBossWins':
      return Math.max(0, s.weeklyBossWins || 0);
    case 'ownedHeroes':
      return input.ownedHeroIds.length;
    case 'maxHeroLevel': {
      const levels = input.ownedHeroIds.map((id) => input.heroLevels[id] ?? 1);
      return levels.length > 0 ? Math.max(...levels) : 0;
    }
    case 'signatureResonance': {
      const wMap = new Map(input.weaponBag.map((w) => [w.uid, w]));
      for (const [heroId, wUid] of Object.entries(input.heroEquippedWeapons)) {
        if (!wUid) continue;
        const owned = wMap.get(wUid);
        const def = owned ? WEAPON_MAP[owned.weaponId] : undefined;
        if (def && def.signatureCharacterId === heroId) return 1;
      }
      return 0;
    }
    case 'maxArtifactEnhance': {
      if (input.equipmentBag.length === 0) return 0;
      return Math.max(...input.equipmentBag.map((e) => e.enhanceLevel ?? 0));
    }
    case 'maxWeaponLevel': {
      if (input.weaponBag.length === 0) return 0;
      return Math.max(...input.weaponBag.map((w) => w.level ?? 1));
    }
    case 'totalSummons':
      return Math.max(s.totalSummons || 0, input.totalGachaPullsFallback || 0);
    case 'totalSalvaged':
      return Math.max(0, s.totalSalvaged || 0);
    case 'totalShopPurchases':
      return Math.max(0, s.totalShopPurchases || 0);
    case 'explorationChestsOpened':
      return Math.max(0, input.explorationChestsOpened || 0);
    case 'explorationAnchorsUnlocked':
      return Math.max(0, input.explorationAnchorsUnlocked || 0);
    case 'artifactDungeonClears':
      return Math.max(0, s.artifactDungeonClears || 0);
  }
}

export function formatAchievementRewardLabel(r: AchievementReward): string {
  const parts: string[] = [];
  if (r.starGems) parts.push(`+${r.starGems} เพชรดารา`);
  if (r.limitedTickets) parts.push(`+${r.limitedTickets} ตั๋วสุริยคราส`);
  if (r.standardTickets) parts.push(`+${r.standardTickets} ตั๋วดาราจักร`);
  if (r.starlightDust) parts.push(`+${r.starlightDust} เศษแสงดารา`);
  return parts.join(' · ');
}
