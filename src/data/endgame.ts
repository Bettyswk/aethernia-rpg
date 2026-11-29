import type { ElementId, FactionId } from './lore';

export type TowerAnomalyId = 'fua_boost' | 'reaction_boost' | 'ult_energy' | 'break_surge';

export interface TowerFloorInfo {
  floor: number;
  isBoss: boolean;
  enemyLevel: number;
  enemyScale: number;
  anomalyId: TowerAnomalyId;
  anomalyTitleTh: string;
  anomalyDescTh: string;
  rewardGold: number;
  rewardGems: number;
  rewardSeals: number;
}

export interface FactionTowerMeta {
  faction: FactionId;
  nameTh: string;
  accentClass: string;
  maxFloors: number;
}

export interface RaidBossDefinition {
  id: string;
  nameTh: string;
  titleTh: string;
  element: ElementId;
  weaknesses: ElementId[];
  colorHex: number;
  eyeHex: number;
  toughness: number;
  mechanicSummaryTh: string;
}

export interface RaidDifficultyOption {
  level: 30 | 50 | 70 | 80;
  labelTh: string;
  enemyAtkScale: number;
  scoreMultiplier: number;
}

export interface RaidScoreMilestone {
  score: number;
  gems: number;
  seals: number;
}

const ANOMALIES: { id: TowerAnomalyId; titleTh: string; descTh: string }[] = [
  { id: 'fua_boost', titleTh: 'กระแสสวนกลับ', descTh: 'ดาเมจ Follow-up Attack แรงขึ้น +40%' },
  { id: 'reaction_boost', titleTh: 'ปฏิกิริยาปะทุ', descTh: 'ดาเมจปฏิกิริยาธาตุแรงขึ้น +45%' },
  { id: 'ult_energy', titleTh: 'คลื่นพลังงานดารา', descTh: 'ฟื้นพลังงานอัลติเมทไวขึ้น +30%' },
  { id: 'break_surge', titleTh: 'แรงกระแทกทำลายเกราะ', descTh: 'ดาเมจ Weakness Break แรงขึ้น +50%' },
];

export const MAIN_TOWER_MAX_FLOORS = 100;

export function getMainTowerFloor(floor: number): TowerFloorInfo {
  const clamped = Math.max(1, Math.min(MAIN_TOWER_MAX_FLOORS, floor));
  const isBoss = clamped % 5 === 0;
  const enemyLevel = Math.min(100, Math.floor(clamped * 1.05) + 4);
  const enemyScale = Number((Math.pow(1.055, clamped - 1) * (isBoss ? 1.35 : 1.0)).toFixed(2));
  const anomaly = ANOMALIES[Math.floor((clamped - 1) / 3) % ANOMALIES.length];

  return {
    floor: clamped,
    isBoss,
    enemyLevel,
    enemyScale,
    anomalyId: anomaly.id,
    anomalyTitleTh: anomaly.titleTh,
    anomalyDescTh: anomaly.descTh,
    rewardGold: Math.round((180 + clamped * 35) * (isBoss ? 1.8 : 1)),
    rewardGems: isBoss ? 80 : 25,
    rewardSeals: isBoss ? 15 : 4,
  };
}

export const TOWER_STAR_CONDITIONS = [
  'ชนะการต่อสู้ในชั้นนี้',
  'จบการต่อสู้ภายใน 12 เทิร์น',
  'ไม่มีตัวละครใดในทีมหมดสติ',
];

export const TOWER_STAR_MILESTONES = [15, 30, 45, 60, 75, 90, 120, 150, 210, 300];

export const FACTION_TOWERS: FactionTowerMeta[] = [
  { faction: 'solarion', nameTh: 'หอคอยสุริยันทองคำ', accentClass: 'text-amber-300', maxFloors: 30 },
  { faction: 'sylvan', nameTh: 'หอคอยพงไพรบรรพกาล', accentClass: 'text-emerald-300', maxFloors: 30 },
  { faction: 'astral', nameTh: 'หอคอยจักรกลไอน้ำ', accentClass: 'text-sky-300', maxFloors: 30 },
  { faction: 'umbral', nameTh: 'หอคอยเงาจันทรา', accentClass: 'text-fuchsia-300', maxFloors: 30 },
];

export const WEEKLY_RAID_BOSSES: RaidBossDefinition[] = [
  {
    id: 'raid_apophis',
    nameTh: 'อาโพฟิส',
    titleTh: 'อสรพิษกลืนสุริยัน',
    element: 'fire',
    weaknesses: ['light', 'water', 'lightning'],
    colorHex: 0xea580c,
    eyeHex: 0xfef08a,
    toughness: 240,
    mechanicSummaryTh: 'พ่นเพลิงสุริยะหมู่และสร้างความเสียหายต่อเนื่อง เหมาะกับทีมทำปฏิกิริยาระเหยและโอเวอร์โหลด',
  },
  {
    id: 'raid_chronos',
    nameTh: 'โครนอส-ไททัน',
    titleTh: 'ยักษ์จักรกลแห่งกาลเวลา',
    element: 'earth',
    weaknesses: ['fire', 'lightning', 'wind'],
    colorHex: 0x0284c7,
    eyeHex: 0xfde047,
    toughness: 260,
    mechanicSummaryTh: 'เร่งความเร็วกาลเวลาและโต้กลับแรง เหมาะกับทีม Follow-up และทำลายเกราะขาวไว',
  },
  {
    id: 'raid_morgana',
    nameTh: 'มอร์กานา',
    titleTh: 'ราชินีรอยแยกสุญญากาศ',
    element: 'dark',
    weaknesses: ['light', 'fire', 'wind'],
    colorHex: 0xa21caf,
    eyeHex: 0xf43f5e,
    toughness: 250,
    mechanicSummaryTh: 'เปิดรอยแยกสุญญากาศดูดพลังชีวิต เหมาะกับทีมธาตุแสงศักดิ์สิทธิ์เพื่อกระตุ้นสุริยคราส True DMG',
  },
];

export const RAID_DIFFICULTIES: RaidDifficultyOption[] = [
  { level: 30, labelTh: 'ระดับ I (Lv.30)', enemyAtkScale: 1.0, scoreMultiplier: 1.0 },
  { level: 50, labelTh: 'ระดับ II (Lv.50)', enemyAtkScale: 1.45, scoreMultiplier: 1.35 },
  { level: 70, labelTh: 'ระดับ III (Lv.70)', enemyAtkScale: 1.95, scoreMultiplier: 1.75 },
  { level: 80, labelTh: 'ระดับ IV (Lv.80)', enemyAtkScale: 2.4, scoreMultiplier: 2.2 },
];

export const RAID_SCORE_MILESTONES: RaidScoreMilestone[] = [
  { score: 3000, gems: 40, seals: 10 },
  { score: 10000, gems: 60, seals: 15 },
  { score: 25000, gems: 80, seals: 20 },
  { score: 50000, gems: 100, seals: 25 },
  { score: 90000, gems: 120, seals: 35 },
  { score: 140000, gems: 150, seals: 50 },
];

export function getRaidRankInfo(score: number): { rank: string; colorClass: string } {
  if (score >= 120000) return { rank: 'Astral Legend', colorClass: 'text-amber-300 border-amber-300 bg-amber-500/25' };
  if (score >= 70000) return { rank: 'Diamond', colorClass: 'text-cyan-200 border-cyan-300 bg-cyan-500/20' };
  if (score >= 35000) return { rank: 'Platinum', colorClass: 'text-emerald-200 border-emerald-400 bg-emerald-500/20' };
  if (score >= 15000) return { rank: 'Gold', colorClass: 'text-yellow-200 border-yellow-400 bg-yellow-500/20' };
  if (score >= 5000) return { rank: 'Silver', colorClass: 'text-slate-200 border-slate-400 bg-slate-500/20' };
  return { rank: 'Bronze', colorClass: 'text-orange-300 border-orange-500/60 bg-orange-950/40' };
}

export const UNIVERSAL_REFINEMENT_CORE_COST = 50; // Astral Seals
