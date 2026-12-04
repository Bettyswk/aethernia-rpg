import type { EquipmentSetId } from '../types/equipment';
import type { ChapterId } from './enemies';

export type CampaignDifficulty = 'normal' | 'nightmare';

export interface ChapterMeta {
  chapter: ChapterId;
  titleTh: string;
  factionTh: string;
  bossNameTh: string;
  dropSetId: EquipmentSetId | 'all';
  dropSummaryTh: string;
  accentClass: string;
  backgroundImage: string;
}

export interface CampaignStage {
  id: string;
  index: number; // 0..59 (6 chapters x 10 stages)
  chapter: ChapterId;
  stageInChapter: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
  code: string; // '1-1' .. '6-10'
  nameTh: string;
  bossNameTh: string;
  isMiniBoss: boolean;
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
    backgroundImage: '/assets/backgrounds/bg_chapter1.png',
  },
  {
    chapter: 2,
    titleTh: 'บทที่ 2: สมาพันธ์พงไพรบรรพกาล',
    factionTh: 'Sylvan Concord',
    bossNameTh: 'ซิลวานัส',
    dropSetId: 'sylvan_vitality',
    dropSummaryTh: 'ดรอปเซ็ตพงไพรนิรันดร์ (HP / DEF / Break) + ตำราสกิล',
    accentClass: 'text-emerald-300',
    backgroundImage: '/assets/backgrounds/bg_chapter2.png',
  },
  {
    chapter: 3,
    titleTh: 'บทที่ 3: นครจักรกลไอน้ำ',
    factionTh: 'Astral Steam-Forge',
    bossNameTh: 'โอเมก้า-ไพรม์',
    dropSetId: 'astral_storm',
    dropSummaryTh: 'ดรอปเซ็ตดาราอัสนี (Energy Regen / SPD / Crit) + ทองสูง',
    accentClass: 'text-sky-300',
    backgroundImage: '/assets/backgrounds/bg_chapter3.png',
  },
  {
    chapter: 4,
    titleTh: 'บทที่ 4: ภาคีเงาจันทรา',
    factionTh: 'Umbral Covenant',
    bossNameTh: 'มาลากอร์',
    dropSetId: 'void_stalker',
    dropSummaryTh: 'ดรอปเซ็ตนักล่าเงาสุญญากาศ + อุปกรณ์ Epic–Legendary',
    accentClass: 'text-fuchsia-300',
    backgroundImage: '/assets/backgrounds/bg_chapter4.png',
  },
  {
    chapter: 5,
    titleTh: 'บทที่ 5: หอคอยพิทักษ์ดาราจักร',
    factionTh: 'Astral Bastion',
    bossNameTh: 'ผู้พิทักษ์หอคอยดาราจักร',
    dropSetId: 'glacial_bastion',
    dropSummaryTh: 'ดรอปเซ็ตเกราะเหมันต์นิรันดร์ + ผงผลึกและเพชรดาราสูง',
    accentClass: 'text-indigo-300',
    backgroundImage: '/assets/ui/bg_chapter5.png',
  },
  {
    chapter: 6,
    titleTh: 'บทที่ 6: รังมังกรดาราจักรนิรันดร์',
    factionTh: 'Eternal Dragon Sanctum',
    bossNameTh: 'มังกรดาราจักรนิรันดร์',
    dropSetId: 'all',
    dropSummaryTh: 'ดรอปเซ็ตตำนานทุกเซ็ต + ปลดล็อกโหมดฝันร้าย (Nightmare)',
    accentClass: 'text-yellow-300',
    backgroundImage: '/assets/ui/bg_chapter6.png',
  },
  {
    chapter: 7,
    titleTh: 'บทที่ 7: วิหารวงโคจรที่ศูนย์ (The Primordial Orbit)',
    factionTh: 'The Primordial Orbit',
    bossNameTh: 'อวตารสุริยคราส: น็อกซ์ เอเทอร์นัม',
    dropSetId: 'all',
    dropSummaryTh: 'ดรอปเซ็ตตำนานระดับสูงสุด + บอส 2 เฟสแห่งวงโคจรที่ศูนย์',
    accentClass: 'text-fuchsia-300',
    backgroundImage: '/assets/ui/bg_chapter4.png',
  },
  {
    chapter: 8,
    titleTh: 'บทที่ 8: กระจกเงาแห่งกาลเวลาที่พังทลาย',
    factionTh: 'Shattered Mirror Timeline',
    bossNameTh: 'จักรพรรดินีแอสเทรีย (Hollow Empress)',
    dropSetId: 'all',
    dropSummaryTh: 'ดรอปเซ็ตตำนานระดับสูงสุด + บอส 2 เฟส นาฬิกาสูญสลาย',
    accentClass: 'text-cyan-300',
    backgroundImage: '/assets/backgrounds/bg_abyssal_trench.png',
  },
];

const STAGE_NAMES: Record<ChapterId, string[]> = {
  1: [
    'ทุ่งหมอกชายแดน',
    'ป้อมทหารต้องคำสาป',
    'ถนนหินสุริยัน',
    'วิหารแสงร้าง',
    'ประตูชั้นในสุริยัน (มินิบอส)',
    'ลานรูปปั้นทองคำ',
    'ระเบียงหอระฆัง',
    'โถงอัศวินต้องสาป',
    'บันไดแท่นบูชาแสง',
    'มหาวิหารทองคำ (บอสวาเลเรียน)',
  ],
  2: [
    'ชายป่าสปอร์พิษ',
    'หุบเขานักล่าเงาไม้',
    'ลำธารพฤกษาลึก',
    'ลานรากไม้บรรพกาล',
    'โพรงพฤกษามรกต (มินิบอส)',
    'ป่าหมอกเรืองแสง',
    'สะพานเถาวัลย์โบราณ',
    'รังภูตพฤกษา',
    'วงแหวนรากไม้ศักดิ์สิทธิ์',
    'ใจกลางพงไพร (บอสซิลวานัส)',
  ],
  3: [
    'ท่อส่งไอน้ำชั้นนอก',
    'โรงหลอมแมงมุมจักรกล',
    'แนวป้อมปืนแปรธาตุ',
    'คลังเกราะจักรกลหนัก',
    'สถานีควบคุมแรงดัน (มินิบอส)',
    'อุโมงค์สายฟ้าแปรธาตุ',
    'ลานทดสอบหุ่นรบ',
    'ห้องเครื่องปฏิกรณ์',
    'สะพานเหล็กแกนกลาง',
    'หอคอยแกนกลาง (บอสโอเมก้า-ไพรม์)',
  ],
  4: [
    'อุโมงค์ค้างคาวโลหิต',
    'สะพานอัศวินต้องสาป',
    'เขตแดนรอยแยกมิติ',
    'แท่นบูชาตราบาป',
    'หอนาฬิกาจันทรา (มินิบอส)',
    'โถงเงาต้องห้าม',
    'ทางเดินโลหิตนิรันดร์',
    'วิหารสุญญากาศ',
    'ประตูสู่บัลลังก์เงา',
    'บัลลังก์จันทราสีเลือด (บอสมาลากอร์)',
  ],
  5: [
    'เชิงหอคอยดาราจักร',
    'ประตูผลึกแสงแรก',
    'โถงกระจกสะท้อนดาว',
    'ลานองครักษ์ดารา',
    'หอสังเกตการณ์ชั้นกลาง (มินิบอส)',
    'สะพานวงโคจรไร้แรงโน้มถ่วง',
    'คลังศิลานิรันดร์',
    'ทางเดินปริซึมพิพากษา',
    'ยอดหอคอยชั้นใน',
    'บัลลังก์ผู้พิทักษ์ดารา (บอสผู้พิทักษ์หอคอย)',
  ],
  6: [
    'ปากทางเข้าหุบเขาดารา',
    'สุสานเกล็ดมังกรโบราณ',
    'ลำธารลาวาเนบิวลา',
    'รังลูกมังกรดาราจักร',
    'ประตูมังกรสุญญากาศ (มินิบอส)',
    'หุบเหวปีกเพลิงนิรันดร์',
    'แท่นศิลามงกุฎแตกสลาย',
    'โถงคำรามแห่งจักรวาล',
    'ใจกลางเนบิวลาทองคำ',
    'รังมังกรดาราจักรนิรันดร์ (บอสมังกรดาราจักร)',
  ],
  7: [
    'ประตูสู่วงโคจรที่ศูนย์',
    'สะพานแสงปฐมกาล',
    'โถงเงาสุริยคราส',
    'หอนาฬิกาหยุดเวลา',
    'ลานผู้พิทักษ์รอยแยก (มินิบอส)',
    'วงแหวนดาราแตกสลาย',
    'วิหารผู้สาบสูญ',
    'ทางเดินมหาสุริยคราส',
    'แท่นบูชาแห่งปฐมกาล',
    'ใจกลางวิหารวงโคจรที่ศูนย์ (บอสน็อกซ์ เอเทอร์นัม)',
  ],
  8: [
    'ผลึกความทรงจำ & คำเตือน 72 ชม.',
    'ปากทางร่องลึกอะบิสซัล',
    'การเผชิญหน้ากับซิริอุส',
    'นครจมสมุทรแห่งลอเรไล',
    'ความจริงเส้นเวลาคู่ขนาน (มินิบอส)',
    'ค่ายบัญชาการใต้กระจกแตก',
    'แนวรบแยกทีม A / ทีม B',
    'หอคอยสมอเวลาโครนอส',
    'บัลลังก์แห่งน้ำแข็งไร้กาล',
    'กระจกเงาแห่งกาลเวลา (บอสจักรพรรดินีแอสเทรีย)',
  ],
};

const CHAPTER_BOSS_NAMES: Record<ChapterId, string> = {
  1: 'วาเลเรียน',
  2: 'ซิลวานัส',
  3: 'โอเมก้า-ไพรม์',
  4: 'มาลากอร์',
  5: 'ผู้พิทักษ์หอคอยดาราจักร',
  6: 'มังกรดาราจักรนิรันดร์',
  7: 'น็อกซ์ เอเทอร์นัม (2 เฟส)',
  8: 'จักรพรรดินีแอสเทรีย (2 เฟส)',
};

const CHAPTER_DROP_HIGHLIGHT: Record<ChapterId, string> = {
  1: 'เซ็ตเพลิงสุริยะ · ศิลาวิญญาณ',
  2: 'เซ็ตพงไพรนิรันดร์ · ตำราสกิล',
  3: 'เซ็ตดาราอัสนี · ทองปริมาณมาก',
  4: 'เซ็ตนักล่าเงา · อุปกรณ์ Epic–Legendary',
  5: 'เซ็ตเกราะเหมันต์ · ผงผลึกและเพชรสูง',
  6: 'อาร์ติแฟกต์ตำนานทุกเซ็ต · โหมดฝันร้าย',
  7: 'อาร์ติแฟกต์ตำนานสูงสุด · บอส 2 เฟส',
  8: 'อาร์ติแฟกต์ตำนานสูงสุด · รางวัล Post-Credit บทที่ 8',
};

export const NIGHTMARE_ENEMY_SCALE_MULT = 2.6;
export const NIGHTMARE_REWARD_MULT = 1.85;

export const CAMPAIGN_STAGES: CampaignStage[] = ([1, 2, 3, 4, 5, 6, 7, 8] as const).flatMap((chapter) =>
  ([1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const).map((stageInChapter) => {
    const index = (chapter - 1) * 10 + (stageInChapter - 1);
    const isMiniBoss = stageInChapter === 5;
    const isChapterBoss = stageInChapter === 10;
    // Balanced exponential curve across 60 normal stages (1.0 -> ~150x)
    const enemyScale = Number(
      (Math.pow(1.088, index) * (isChapterBoss ? 1.18 : isMiniBoss ? 1.08 : 1.0)).toFixed(2),
    );
    const recommendedLevel = Math.max(1, Math.round(index * 1.45 + (isChapterBoss ? 4 : isMiniBoss ? 2 : 1)));
    return {
      id: `stage_${chapter}_${stageInChapter}`,
      index,
      chapter,
      stageInChapter,
      code: `${chapter}-${stageInChapter}`,
      nameTh: STAGE_NAMES[chapter][stageInChapter - 1],
      bossNameTh: isChapterBoss
        ? CHAPTER_BOSS_NAMES[chapter]
        : isMiniBoss
          ? `มินิบอสบทที่ ${chapter} (${CHAPTER_BOSS_NAMES[chapter]})`
          : `หัวหน้าหน่วยบทที่ ${chapter}`,
      isMiniBoss,
      isChapterBoss,
      recommendedLevel,
      enemyScale,
      goldPerMin: Math.round(60 * Math.pow(1.095, index)),
      shardsPerMin: Math.round(24 * Math.pow(1.085, index)),
      tomesPerMin: Math.round(6 * Math.pow(1.07, index)),
      dropHighlightTh: CHAPTER_DROP_HIGHLIGHT[chapter],
      firstClearReward: {
        gold: Math.round((isChapterBoss ? 450 : isMiniBoss ? 280 : 160) * Math.pow(1.09, index)),
        soulShards: Math.round((isChapterBoss ? 180 : isMiniBoss ? 110 : 65) * Math.pow(1.085, index)),
        astralGems: isChapterBoss ? 200 + chapter * 50 : isMiniBoss ? 100 + chapter * 20 : 40 + chapter * 10,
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
