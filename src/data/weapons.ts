import type { PathId } from './lore';
import type { StatModifier } from '../types/equipment';

export interface WeaponDefinition {
  id: string;
  name: string;
  rarity: 3 | 4 | 5;
  path: PathId;
  iconImage?: string;
  baseAtk: number;
  baseHp: number;
  passiveName: string;
  passiveDesc: string;
  signatureCharacterId?: string;
  signatureBonusDesc?: string;
  bonuses: StatModifier[];
}

export interface OwnedWeaponItem {
  uid: string;
  weaponId: string;
  level: number; // 1..80
  refinement: number; // 1..5
}

export const SIGNATURE_WEAPONS_5STAR: WeaponDefinition[] = [
  {
    id: 'wpn_luciana_5',
    name: 'ปราการสุริยันนิรันดร์',
    rarity: 5,
    path: 'vanguard',
    baseAtk: 135,
    baseHp: 580,
    passiveName: 'คำสัตย์โล่สุริยะ',
    passiveDesc: 'เพิ่ม DEF +24% และความหนาโล่ที่สร้าง +20% (สเกลตามขั้นขัดเกลา R1–R5)',
    signatureCharacterId: 'luciana',
    signatureBonusDesc: 'ลูเซียนาสวมใส่: เพิ่ม HP สูงสุด +15% และเริ่มต่อสู้กางโล่สุริยันเสริมให้ทั้งทีม',
    bonuses: [
      { stat: 'def', mode: 'pct', value: 24 },
      { stat: 'hp', mode: 'pct', value: 14 },
    ],
  },
  {
    id: 'wpn_caleb_5',
    name: 'ดาบใหญ่เพลิงสุริยคราส',
    rarity: 5,
    path: 'striker',
    baseAtk: 195,
    baseHp: 460,
    passiveName: 'เปลวเพลิงไม่มอดดับ',
    passiveDesc: 'เพิ่ม Crit Rate +14% และ Crit DMG +28% เมื่อโจมตีศัตรู',
    signatureCharacterId: 'caleb',
    signatureBonusDesc: 'เคเลบสวมใส่: เพิ่ม ATK +20% และดาเมจท่าไม้ตายแรงขึ้นอีก +25%',
    bonuses: [
      { stat: 'critRate', mode: 'pct', value: 14 },
      { stat: 'critDmg', mode: 'pct', value: 28 },
    ],
  },
  {
    id: 'wpn_sylphia_5',
    name: 'คทาบุปผาพฤกษาโลก',
    rarity: 5,
    path: 'warden',
    baseAtk: 140,
    baseHp: 560,
    passiveName: 'หยาดน้ำค้างนิรันดร์',
    passiveDesc: 'เพิ่ม HP +22% และฟื้นฟูพลังงาน +14%',
    signatureCharacterId: 'sylphia',
    signatureBonusDesc: 'ซิลเฟียสวมใส่: เพิ่มความเร็ว +10 SPD และพลังเยียวยาแรงขึ้น +20%',
    bonuses: [
      { stat: 'hp', mode: 'pct', value: 22 },
      { stat: 'energyRegen', mode: 'pct', value: 14 },
    ],
  },
  {
    id: 'wpn_fenris_5',
    name: 'เขี้ยวคู่สายลมทมิฬ',
    rarity: 5,
    path: 'marksman',
    baseAtk: 188,
    baseHp: 420,
    passiveName: 'คมเขี้ยวไร้เงา',
    passiveDesc: 'เพิ่มความเร็ว +10 SPD และ Crit Rate +16%',
    signatureCharacterId: 'fenris',
    signatureBonusDesc: 'เฟนริสสวมใส่: เพิ่ม Crit DMG +30% และดาเมจต่อบอสแรงขึ้น +20%',
    bonuses: [
      { stat: 'speed', mode: 'flat', value: 10 },
      { stat: 'critRate', mode: 'pct', value: 16 },
    ],
  },
  {
    id: 'wpn_vulcan_5',
    name: 'ประแจผลึกแปรธาตุ',
    rarity: 5,
    path: 'sovereign',
    baseAtk: 152,
    baseHp: 520,
    passiveName: 'เฟืองจักรประสานพลัง',
    passiveDesc: 'เพิ่ม Energy Regen +18% และ DEF +18%',
    signatureCharacterId: 'vulcan',
    signatureBonusDesc: 'วัลแคนสวมใส่: เพิ่มความเร็ว +8 SPD และเสริมพลังโจมตีให้ทีม +12%',
    bonuses: [
      { stat: 'energyRegen', mode: 'pct', value: 18 },
      { stat: 'def', mode: 'pct', value: 18 },
    ],
  },
  {
    id: 'wpn_electra_5',
    name: 'ปืนใหญ่เรลกันอัสนี',
    rarity: 5,
    path: 'arcanist',
    baseAtk: 192,
    baseHp: 430,
    passiveName: 'พลาสมาแรงดันสูง',
    passiveDesc: 'เพิ่ม ATK +24% และ Break Effect +28%',
    signatureCharacterId: 'electra',
    signatureBonusDesc: 'อิเล็กตราสวมใส่: เพิ่ม Crit Rate +12% และดาเมจปฏิกิริยาโอเวอร์โหลดแรงขึ้น +25%',
    bonuses: [
      { stat: 'atk', mode: 'pct', value: 24 },
      { stat: 'breakEffect', mode: 'pct', value: 28 },
    ],
  },
  {
    id: 'wpn_serena_5',
    name: 'จอกโลหิตจันทราต้องสาป',
    rarity: 5,
    path: 'reaver',
    baseAtk: 180,
    baseHp: 450,
    passiveName: 'คำสาปแสงจันทร์สีเลือด',
    passiveDesc: 'เพิ่ม ATK +20% และ Break Effect +30%',
    signatureCharacterId: 'serena',
    signatureBonusDesc: 'เซเรน่าสวมใส่: เพิ่ม Energy Regen +15% และเจาะเกราะศัตรูที่ติดดีบัฟ +15%',
    bonuses: [
      { stat: 'atk', mode: 'pct', value: 20 },
      { stat: 'breakEffect', mode: 'pct', value: 30 },
    ],
  },
  {
    id: 'wpn_mordred_5',
    name: 'ลูกแก้วรอยแยกสุญญากาศ',
    rarity: 5,
    path: 'arcanist',
    baseAtk: 198,
    baseHp: 440,
    passiveName: 'ขอบฟ้าเหตุการณ์ไร้สิ้นสุด',
    passiveDesc: 'เพิ่ม Crit DMG +32% และ ATK +18%',
    signatureCharacterId: 'mordred',
    signatureBonusDesc: 'มอร์เดร็ดสวมใส่: เพิ่ม Crit Rate +12% และดาเมจสุริยคราส True DMG แรงขึ้น +25%',
    bonuses: [
      { stat: 'critDmg', mode: 'pct', value: 32 },
      { stat: 'atk', mode: 'pct', value: 18 },
    ],
  },
  {
    id: 'wpn_cassandra_5',
    name: 'คทาผลึกเหมันต์นิรันดร์',
    rarity: 5,
    path: 'arcanist',
    baseAtk: 194,
    baseHp: 460,
    passiveName: 'เยือกแข็งนิรันดร์',
    passiveDesc: 'เพิ่ม Break Effect +28% และ ATK +20%',
    signatureCharacterId: 'cassandra',
    signatureBonusDesc: 'คัสซานดราสวมใส่: ทำลายเกราะขาวแรงขึ้น +25% และเพิ่ม Crit DMG +24%',
    bonuses: [
      { stat: 'breakEffect', mode: 'pct', value: 28 },
      { stat: 'atk', mode: 'pct', value: 20 },
    ],
  },
  {
    id: 'wpn_seraphine_5',
    name: 'พิณแสงดาราประสานภพ',
    rarity: 5,
    path: 'sovereign',
    baseAtk: 162,
    baseHp: 540,
    passiveName: 'ซิมโฟนีไร้ขอบเขต',
    passiveDesc: 'เพิ่ม Energy Regen +24% และความเร็ว +10 SPD',
    signatureCharacterId: 'seraphine',
    signatureBonusDesc: 'เซราฟินสวมใส่: เพิ่ม HP +18% และบัฟฟื้นฟูพลังงานทีมแรงขึ้น +20%',
    bonuses: [
      { stat: 'energyRegen', mode: 'pct', value: 24 },
      { stat: 'speed', mode: 'flat', value: 10 },
    ],
  },
  {
    id: 'wpn_raven_5',
    name: 'คมมีดรัตติกาลปลิดชีพ',
    rarity: 5,
    path: 'reaver',
    baseAtk: 202,
    baseHp: 420,
    passiveName: 'เงาปลิดวิญญาณ',
    passiveDesc: 'เพิ่ม Crit Rate +18% และ Crit DMG +34%',
    signatureCharacterId: 'raven',
    signatureBonusDesc: 'เรเวนสวมใส่: เพิ่ม ATK +20% และปิดฉากศัตรู HP ต่ำแรงขึ้น +25%',
    bonuses: [
      { stat: 'critRate', mode: 'pct', value: 18 },
      { stat: 'critDmg', mode: 'pct', value: 34 },
    ],
  },
  {
    id: 'wpn_iris_5',
    name: 'พู่กันกรอบวายุสีคราม',
    rarity: 5,
    path: 'arcanist',
    baseAtk: 192,
    baseHp: 455,
    passiveName: 'นิทรรศการพายุ',
    passiveDesc: 'เพิ่ม ATK +24% และ Crit DMG +28%',
    signatureCharacterId: 'iris',
    signatureBonusDesc: 'ไอริสสวมใส่: เพิ่ม SPD +8 และดาเมจระเบิดกรอบภาพแรงขึ้น +30%',
    bonuses: [
      { stat: 'atk', mode: 'pct', value: 24 },
      { stat: 'critDmg', mode: 'pct', value: 28 },
    ],
  },
  {
    id: 'wpn_lorelei_5',
    name: 'ตรีศูลไซเรนทะเลลึก',
    rarity: 5,
    path: 'arcanist',
    baseAtk: 188,
    baseHp: 485,
    passiveName: 'คลื่นเยือกแข็ง',
    passiveDesc: 'เพิ่ม ATK +22% และ Break Effect +28%',
    signatureCharacterId: 'lorelei',
    signatureBonusDesc: 'ลอเรไลสวมใส่: เพิ่ม Energy Regen +16% และลด DEF ศัตรูแรงขึ้น',
    bonuses: [
      { stat: 'atk', mode: 'pct', value: 22 },
      { stat: 'breakEffect', mode: 'pct', value: 28 },
    ],
  },
  {
    id: 'wpn_aurora_5',
    name: 'คทาแสงเหนือรุ่งอรุณ',
    rarity: 5,
    path: 'sovereign',
    baseAtk: 160,
    baseHp: 565,
    passiveName: 'จังหวะแสงเหนือ',
    passiveDesc: 'เพิ่ม Energy Regen +26% และ SPD +10',
    signatureCharacterId: 'aurora',
    signatureBonusDesc: 'ออโรราสวมใส่: เพิ่ม HP +18% และเร่งเทิร์นเพื่อนพร้อมบัฟ ATK เพิ่ม',
    bonuses: [
      { stat: 'energyRegen', mode: 'pct', value: 26 },
      { stat: 'speed', mode: 'flat', value: 10 },
    ],
  },
];

export const WEAPONS_4STAR: WeaponDefinition[] = [
  {
    id: 'wpn_vanguard_4',
    name: 'โล่ป้อมปราการเหล็กกล้า',
    rarity: 4,
    path: 'vanguard',
    baseAtk: 102,
    baseHp: 440,
    passiveName: 'เกราะมั่นคง',
    passiveDesc: 'เพิ่ม DEF +16% และ HP +10%',
    bonuses: [
      { stat: 'def', mode: 'pct', value: 16 },
      { stat: 'hp', mode: 'pct', value: 10 },
    ],
  },
  {
    id: 'wpn_striker_4',
    name: 'ดาบใหญ่เปลวเพลิงศึก',
    rarity: 4,
    path: 'striker',
    baseAtk: 148,
    baseHp: 350,
    passiveName: 'คมดาบเดือดดาล',
    passiveDesc: 'เพิ่ม ATK +16% และ Crit Rate +8%',
    bonuses: [
      { stat: 'atk', mode: 'pct', value: 16 },
      { stat: 'critRate', mode: 'pct', value: 8 },
    ],
  },
  {
    id: 'wpn_marksman_4',
    name: 'ธนูศรวายุสังหาร',
    rarity: 4,
    path: 'marksman',
    baseAtk: 144,
    baseHp: 320,
    passiveName: 'เล็งจุดตาย',
    passiveDesc: 'เพิ่ม Crit Rate +10% และความเร็ว +6 SPD',
    bonuses: [
      { stat: 'critRate', mode: 'pct', value: 10 },
      { stat: 'speed', mode: 'flat', value: 6 },
    ],
  },
  {
    id: 'wpn_arcanist_4',
    name: 'คทาผลึกดาราจักร',
    rarity: 4,
    path: 'arcanist',
    baseAtk: 146,
    baseHp: 330,
    passiveName: 'คลื่นเวทปะทุ',
    passiveDesc: 'เพิ่ม ATK +15% และ Crit DMG +18%',
    bonuses: [
      { stat: 'atk', mode: 'pct', value: 15 },
      { stat: 'critDmg', mode: 'pct', value: 18 },
    ],
  },
  {
    id: 'wpn_reaver_4',
    name: 'กริชเงาพิษรัตติกาล',
    rarity: 4,
    path: 'reaver',
    baseAtk: 140,
    baseHp: 340,
    passiveName: 'คมมีดกัดกร่อน',
    passiveDesc: 'เพิ่ม Break Effect +22% และ ATK +12%',
    bonuses: [
      { stat: 'breakEffect', mode: 'pct', value: 22 },
      { stat: 'atk', mode: 'pct', value: 12 },
    ],
  },
  {
    id: 'wpn_sovereign_4',
    name: 'พิณทองประสานชะตา',
    rarity: 4,
    path: 'sovereign',
    baseAtk: 118,
    baseHp: 400,
    passiveName: 'ท่วงทำนองกลมกลืน',
    passiveDesc: 'เพิ่ม Energy Regen +12% และความเร็ว +5 SPD',
    bonuses: [
      { stat: 'energyRegen', mode: 'pct', value: 12 },
      { stat: 'speed', mode: 'flat', value: 5 },
    ],
  },
  {
    id: 'wpn_warden_4',
    name: 'ตะเกียงหยาดน้ำค้างบริสุทธิ์',
    rarity: 4,
    path: 'warden',
    baseAtk: 110,
    baseHp: 430,
    passiveName: 'พรแห่งการเยียวยา',
    passiveDesc: 'เพิ่ม HP +16% และ Energy Regen +10%',
    bonuses: [
      { stat: 'hp', mode: 'pct', value: 16 },
      { stat: 'energyRegen', mode: 'pct', value: 10 },
    ],
  },
  {
    id: 'wpn_kyle_4',
    name: 'โล่เพลิงปราการเหล็ก',
    rarity: 4,
    path: 'vanguard',
    baseAtk: 112,
    baseHp: 465,
    passiveName: 'กำแพงเพลิงพิทักษ์',
    passiveDesc: 'เพิ่ม DEF +20% และ HP +14%',
    signatureCharacterId: 'kyle',
    signatureBonusDesc: 'ไคล์สวมใส่: เพิ่มความหนาโล่ +18% และสะท้อนดาเมจไฟแรงขึ้น',
    bonuses: [
      { stat: 'def', mode: 'pct', value: 20 },
      { stat: 'hp', mode: 'pct', value: 14 },
    ],
  },
  {
    id: 'wpn_lyra_4',
    name: 'คทาสายลมเยียวยา',
    rarity: 4,
    path: 'warden',
    baseAtk: 116,
    baseHp: 455,
    passiveName: 'สายลมชำระล้าง',
    passiveDesc: 'เพิ่ม HP +18% และ Energy Regen +14%',
    signatureCharacterId: 'lyra',
    signatureBonusDesc: 'ไลลาสวมใส่: เพิ่ม SPD +8 และฟื้นฟู HP หมู่แรงขึ้น +15%',
    bonuses: [
      { stat: 'hp', mode: 'pct', value: 18 },
      { stat: 'energyRegen', mode: 'pct', value: 14 },
    ],
  },
  {
    id: 'wpn_kai_4',
    name: 'ปืนคู่ประสานอัสนี',
    rarity: 4,
    path: 'marksman',
    iconImage: '/assets/weapons/wpn_kai.png',
    baseAtk: 152,
    baseHp: 350,
    passiveName: 'กระสุนประสาน',
    passiveDesc: 'เพิ่ม Crit Rate +14% และ ATK +14%',
    signatureCharacterId: 'kai',
    signatureBonusDesc: 'ไคสวมใส่: การยิงประสาน Follow-up แรงขึ้น +20%',
    bonuses: [
      { stat: 'critRate', mode: 'pct', value: 14 },
      { stat: 'atk', mode: 'pct', value: 14 },
    ],
  },
];

export const WEAPONS_3STAR: WeaponDefinition[] = [
  {
    id: 'wpn_vanguard_3',
    name: 'โล่เหล็กทหารยาม',
    rarity: 3,
    path: 'vanguard',
    baseAtk: 74,
    baseHp: 310,
    passiveName: 'ตั้งรับพื้นฐาน',
    passiveDesc: 'เพิ่ม DEF +10%',
    bonuses: [{ stat: 'def', mode: 'pct', value: 10 }],
  },
  {
    id: 'wpn_striker_3',
    name: 'ดาบเหล็กกล้าฝึกหัด',
    rarity: 3,
    path: 'striker',
    baseAtk: 108,
    baseHp: 250,
    passiveName: 'ฟันหนัก',
    passiveDesc: 'เพิ่ม ATK +10%',
    bonuses: [{ stat: 'atk', mode: 'pct', value: 10 }],
  },
  {
    id: 'wpn_marksman_3',
    name: 'คันธนูไม้นักล่า',
    rarity: 3,
    path: 'marksman',
    baseAtk: 105,
    baseHp: 230,
    passiveName: 'ยิงแม่นยำ',
    passiveDesc: 'เพิ่ม Crit Rate +6%',
    bonuses: [{ stat: 'critRate', mode: 'pct', value: 6 }],
  },
  {
    id: 'wpn_arcanist_3',
    name: 'ไม้เท้าเวทฝึกหัด',
    rarity: 3,
    path: 'arcanist',
    baseAtk: 106,
    baseHp: 240,
    passiveName: 'ประกายเวท',
    passiveDesc: 'เพิ่ม Crit DMG +12%',
    bonuses: [{ stat: 'critDmg', mode: 'pct', value: 12 }],
  },
  {
    id: 'wpn_reaver_3',
    name: 'มีดสั้นนักสำรวจ',
    rarity: 3,
    path: 'reaver',
    baseAtk: 102,
    baseHp: 240,
    passiveName: 'ซุ่มโจมตี',
    passiveDesc: 'เพิ่ม Break Effect +14%',
    bonuses: [{ stat: 'breakEffect', mode: 'pct', value: 14 }],
  },
  {
    id: 'wpn_sovereign_3',
    name: 'ขลุ่ยลมนักเดินทาง',
    rarity: 3,
    path: 'sovereign',
    baseAtk: 86,
    baseHp: 280,
    passiveName: 'จังหวะเร่งเร้า',
    passiveDesc: 'เพิ่ม Energy Regen +8%',
    bonuses: [{ stat: 'energyRegen', mode: 'pct', value: 8 }],
  },
  {
    id: 'wpn_warden_3',
    name: 'คทาสมุนไพรป่า',
    rarity: 3,
    path: 'warden',
    baseAtk: 80,
    baseHp: 300,
    passiveName: 'ฟื้นฟูอ่อนโยน',
    passiveDesc: 'เพิ่ม HP +10%',
    bonuses: [{ stat: 'hp', mode: 'pct', value: 10 }],
  },
];

export const ALL_WEAPONS: WeaponDefinition[] = [
  ...SIGNATURE_WEAPONS_5STAR.map((w) => ({
    ...w,
    iconImage: w.signatureCharacterId
      ? `/assets/weapons/wpn_${w.signatureCharacterId}.png`
      : undefined,
  })),
  ...WEAPONS_4STAR,
  ...WEAPONS_3STAR,
];

export const WEAPON_MAP: Record<string, WeaponDefinition> = Object.fromEntries(
  ALL_WEAPONS.map((w) => [w.id, w]),
);

/** Computes weapon Base ATK & Base HP scaled by Level (1..80) and Refinement (R1..R5). */
export function computeWeaponBaseStats(
  def: WeaponDefinition,
  level: number,
  refinement: number,
): { atk: number; hp: number; passiveScale: number } {
  const clampedLv = Math.max(1, Math.min(80, level));
  const clampedRef = Math.max(1, Math.min(5, refinement));
  const lvScale = 1 + (clampedLv - 1) * 0.032;
  const passiveScale = 1 + (clampedRef - 1) * 0.25;
  return {
    atk: Math.round(def.baseAtk * lvScale),
    hp: Math.round(def.baseHp * lvScale),
    passiveScale,
  };
}
