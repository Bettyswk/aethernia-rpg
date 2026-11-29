import type { EquipmentSetId } from '../types/equipment';

export interface ChapterMeta {
  chapter: 1 | 2 | 3 | 4;
  titleTh: string;
  factionTh: string;
  bossNameTh: string;
  dropSetId: EquipmentSetId | 'all';
  dropSummaryTh: string;
  accentClass: string;
}

export interface CampaignStage {
  id: string;
  index: number; // 0..19
  chapter: 1 | 2 | 3 | 4;
  stageInChapter: 1 | 2 | 3 | 4 | 5;
  code: string; // '1-1' .. '4-5'
  nameTh: string;
  bossNameTh: string;
  isChapterBoss: boolean;
  recommendedLevel: number;
  enemyScale: number;
  goldPerMin: number;
  shardsPerMin: number;
  tomesPerMin: number;
  dropHighlightTh: string;
  firstClearReward: {
    gold: number;
    soulShards: number;
    astralGems: number;
  };
}

export interface DungeonDefinition {
  id: 'shard_mine' | 'tome_tower' | 'relic_ruins';
  nameTh: string;
  subtitleTh: string;
  rewardSummaryTh: string;
  maxEntries: number;
  baseReward: {
    gold: number;
    soulShards: number;
    skillTomes: number;
    dropsEquipment: boolean;
  };
}

export interface InventoryItem {
  id: string;
  nameTh: string;
  category: 'weapon' | 'armor' | 'relic' | 'material';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  statSummary: string;
  quantity: number;
}

export const CAMPAIGN_CHAPTERS: ChapterMeta[] = [
  {
    chapter: 1,
    titleTh: 'บทที่ 1: จักรวรรดิสุริยันทองคำ',
    factionTh: 'Solarion Dominion',
    bossNameTh: 'วาเลเรียน',
    dropSetId: 'solarion_flame',
    dropSummaryTh: 'ดรอปเซ็ตเพลิงสุริยะ (ATK / Crit DMG) + ศิลาวิญญาณ',
    accentClass: 'text-amber-300',
  },
  {
    chapter: 2,
    titleTh: 'บทที่ 2: สมาพันธ์พงไพรบรรพกาล',
    factionTh: 'Sylvan Concord',
    bossNameTh: 'ซิลวานัส',
    dropSetId: 'sylvan_vitality',
    dropSummaryTh: 'ดรอปเซ็ตพงไพรนิรันดร์ (HP / DEF / Break) + ตำราสกิล',
    accentClass: 'text-emerald-300',
  },
  {
    chapter: 3,
    titleTh: 'บทที่ 3: นครจักรกลไอน้ำ',
    factionTh: 'Astral Steam-Forge',
    bossNameTh: 'โอเมก้า-ไพรม์',
    dropSetId: 'astral_storm',
    dropSummaryTh: 'ดรอปเซ็ตดาราอัสนี (Energy Regen / SPD / Crit) + ทองสูง',
    accentClass: 'text-sky-300',
  },
  {
    chapter: 4,
    titleTh: 'บทที่ 4: ภาคีเงาจันทรา',
    factionTh: 'Umbral Covenant',
    bossNameTh: 'มาลากอร์',
    dropSetId: 'all',
    dropSummaryTh: 'ดรอปอุปกรณ์ Epic–Legendary ทุกเซ็ต + รางวัล Idle สูงสุด',
    accentClass: 'text-fuchsia-300',
  },
];

const STAGE_NAMES: Record<1 | 2 | 3 | 4, [string, string, string, string, string]> = {
  1: [
    'ทุ่งหมอกชายแดน',
    'ป้อมทหารต้องคำสาป',
    'ถนนหินสุริยัน',
    'วิหารแสงร้าง',
    'มหาวิหารทองคำ (บอสวาเลเรียน)',
  ],
  2: [
    'ชายป่าสปอร์พิษ',
    'หุบเขานักล่าเงาไม้',
    'ลำธารพฤกษาลึก',
    'ลานรากไม้บรรพกาล',
    'ใจกลางพงไพร (บอสซิลวานัส)',
  ],
  3: [
    'ท่อส่งไอน้ำชั้นนอก',
    'โรงหลอมแมงมุมจักรกล',
    'แนวป้อมปืนแปรธาตุ',
    'คลังเกราะจักรกลหนัก',
    'หอคอยแกนกลาง (บอสโอเมก้า-ไพรม์)',
  ],
  4: [
    'อุโมงค์ค้างคาวโลหิต',
    'สะพานอัศวินต้องสาป',
    'เขตแดนรอยแยกมิติ',
    'แท่นบูชาตราบาป',
    'บัลลังก์จันทราสีเลือด (บอสมาลากอร์)',
  ],
};

const CHAPTER_BOSS_NAMES: Record<1 | 2 | 3 | 4, string> = {
  1: 'วาเลเรียน',
  2: 'ซิลวานัส',
  3: 'โอเมก้า-ไพรม์',
  4: 'มาลากอร์',
};

const CHAPTER_DROP_HIGHLIGHT: Record<1 | 2 | 3 | 4, string> = {
  1: 'เซ็ตเพลิงสุริยะ · ศิลาวิญญาณ',
  2: 'เซ็ตพงไพรนิรันดร์ · ตำราสกิล',
  3: 'เซ็ตดาราอัสนี · ทองปริมาณมาก',
  4: 'อุปกรณ์ Epic–Legendary ทุกเซ็ต',
};

export const CAMPAIGN_STAGES: CampaignStage[] = ([1, 2, 3, 4] as const).flatMap((chapter) =>
  ([1, 2, 3, 4, 5] as const).map((stageInChapter) => {
    const index = (chapter - 1) * 5 + (stageInChapter - 1);
    const isChapterBoss = stageInChapter === 5;
    const enemyScale = Number((Math.pow(1.22, index)).toFixed(2));
    const recommendedLevel = Math.max(1, index * 3 + (isChapterBoss ? 2 : 1));
    return {
      id: `stage_${chapter}_${stageInChapter}`,
      index,
      chapter,
      stageInChapter,
      code: `${chapter}-${stageInChapter}`,
      nameTh: STAGE_NAMES[chapter][stageInChapter - 1],
      bossNameTh: isChapterBoss ? CHAPTER_BOSS_NAMES[chapter] : `หัวหน้าหน่วยบทที่ ${chapter}`,
      isChapterBoss,
      recommendedLevel,
      enemyScale,
      goldPerMin: Math.round(60 * Math.pow(1.25, index)),
      shardsPerMin: Math.round(24 * Math.pow(1.22, index)),
      tomesPerMin: Math.round(6 * Math.pow(1.18, index)),
      dropHighlightTh: CHAPTER_DROP_HIGHLIGHT[chapter],
      firstClearReward: {
        gold: Math.round((isChapterBoss ? 380 : 160) * Math.pow(1.22, index)),
        soulShards: Math.round((isChapterBoss ? 150 : 65) * Math.pow(1.2, index)),
        astralGems: isChapterBoss ? 150 + chapter * 50 : 40 + chapter * 10,
      },
    };
  }),
);

export const RESOURCE_DUNGEONS: DungeonDefinition[] = [
  {
    id: 'shard_mine',
    nameTh: 'เหมืองศิลา EXP',
    subtitleTh: 'Soul Shard Mine',
    rewardSummaryTh: 'ศิลาวิญญาณ (Soul Shards) + ทอง',
    maxEntries: 5,
    baseReward: {
      gold: 120,
      soulShards: 180,
      skillTomes: 0,
      dropsEquipment: false,
    },
  },
  {
    id: 'tome_tower',
    nameTh: 'หอคอยตำราสกิล',
    subtitleTh: 'Skill Tome Tower',
    rewardSummaryTh: 'ตำราสกิล (Skill Tomes) + ทอง',
    maxEntries: 5,
    baseReward: {
      gold: 100,
      soulShards: 0,
      skillTomes: 25,
      dropsEquipment: false,
    },
  },
  {
    id: 'relic_ruins',
    nameTh: 'ซากโบราณสถานอุปกรณ์',
    subtitleTh: 'Ancient Relic Ruins',
    rewardSummaryTh: 'สุ่มอุปกรณ์ระดับ Rare–Legendary + ทอง',
    maxEntries: 5,
    baseReward: {
      gold: 140,
      soulShards: 30,
      skillTomes: 5,
      dropsEquipment: true,
    },
  },
];

export const STARTER_INVENTORY: InventoryItem[] = [
  {
    id: 'mat_aether_dust',
    nameTh: 'ผงอีเธอร์บริสุทธิ์',
    category: 'material',
    rarity: 'rare',
    statSummary: 'วัตถุดิบเลื่อนขั้นตัวละคร',
    quantity: 12,
  },
  {
    id: 'mat_sun_seal',
    nameTh: 'ตราประทับสุริยัน',
    category: 'material',
    rarity: 'epic',
    statSummary: 'วัตถุดิบจากบทที่ 1 จักรวรรดิสุริยันทองคำ',
    quantity: 3,
  },
];
