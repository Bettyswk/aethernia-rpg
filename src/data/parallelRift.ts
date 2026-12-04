import type { ChapterId } from './enemies';
import type { ElementId } from './lore';

export type RiftBuffId = 'reaction_amp' | 'fua_amp' | 'shield_heal_amp' | 'ult_amp';

export interface RiftHalfSpec {
  labelTh: string;
  recommendedElements: ElementId[];
  chapter: ChapterId;
  isBoss: boolean;
  enemyScale: number;
}

export interface ParallelRiftFloor {
  floor: number; // 1..8
  titleTh: string;
  recommendedLevel: number;
  recommendedPower: number;
  buffId: RiftBuffId;
  buffTitleTh: string;
  buffDescTh: string;
  halfA: RiftHalfSpec;
  halfB: RiftHalfSpec;
}

export interface RiftStarMilestone {
  starsRequired: number;
  astralGems: number;
  relicEssence: number;
  gold: number;
}

export const PARALLEL_RIFT_FLOORS: ParallelRiftFloor[] = [
  {
    floor: 1,
    titleTh: 'ชั้น 1: รอยแยกสุริยันคู่ขนาน',
    recommendedLevel: 35,
    recommendedPower: 12000,
    buffId: 'reaction_amp',
    buffTitleTh: 'กังวานปฏิกิริยาธาตุ',
    buffDescTh: 'ดาเมจปฏิกิริยาธาตุทั้งสนามแรงขึ้น +35%',
    halfA: { labelTh: 'ห้องมิติที่ 1 · กองหน้าสุริยัน', recommendedElements: ['fire', 'lightning'], chapter: 1, isBoss: false, enemyScale: 2.4 },
    halfB: { labelTh: 'ห้องมิติที่ 2 · เงาพงไพร', recommendedElements: ['ice', 'wind'], chapter: 2, isBoss: false, enemyScale: 2.6 },
  },
  {
    floor: 2,
    titleTh: 'ชั้น 2: เฟืองจักรและรากไม้บรรพกาล',
    recommendedLevel: 45,
    recommendedPower: 18000,
    buffId: 'fua_amp',
    buffTitleTh: 'จังหวะโจมตีประสาน',
    buffDescTh: 'ดาเมจ Follow-up Attack แรงขึ้น +45%',
    halfA: { labelTh: 'ห้องมิติที่ 1 · หุ่นรบไอน้ำ', recommendedElements: ['lightning', 'water'], chapter: 3, isBoss: false, enemyScale: 3.4 },
    halfB: { labelTh: 'ห้องมิติที่ 2 · ราชันย์พงไพร', recommendedElements: ['fire', 'wind'], chapter: 2, isBoss: true, enemyScale: 3.6 },
  },
  {
    floor: 3,
    titleTh: 'ชั้น 3: ปราการแสงและรัตติกาล',
    recommendedLevel: 55,
    recommendedPower: 25000,
    buffId: 'shield_heal_amp',
    buffTitleTh: 'ปราการแห่งปฐมกาล',
    buffDescTh: 'ทีมได้รับโล่เริ่มต้น 20% Max HP และ ATK +20% เมื่อมีโล่',
    halfA: { labelTh: 'ห้องมิติที่ 1 · วาเลเรียนเงา', recommendedElements: ['dark', 'fire'], chapter: 1, isBoss: true, enemyScale: 4.6 },
    halfB: { labelTh: 'ห้องมิติที่ 2 · อัศวินโลหิต', recommendedElements: ['light', 'lightning'], chapter: 4, isBoss: false, enemyScale: 4.8 },
  },
  {
    floor: 4,
    titleTh: 'ชั้น 4: หอคอยปริซึมคู่ขนาน',
    recommendedLevel: 62,
    recommendedPower: 33000,
    buffId: 'ult_amp',
    buffTitleTh: 'คลื่นอัลติเมทไร้ขีดจำกัด',
    buffDescTh: 'ดาเมจท่าไม้ตายแรงขึ้น +35% และฟื้นพลังงาน +20%',
    halfA: { labelTh: 'ห้องมิติที่ 1 · โอเมก้า-ไพรม์', recommendedElements: ['lightning', 'ice'], chapter: 3, isBoss: true, enemyScale: 6.2 },
    halfB: { labelTh: 'ห้องมิติที่ 2 · องครักษ์หอคอย', recommendedElements: ['dark', 'ice'], chapter: 5, isBoss: false, enemyScale: 6.5 },
  },
  {
    floor: 5,
    titleTh: 'ชั้น 5: เงาสะท้อนจันทราสีเลือด',
    recommendedLevel: 70,
    recommendedPower: 42000,
    buffId: 'reaction_amp',
    buffTitleTh: 'ปฏิกิริยาสุริยคราส',
    buffDescTh: 'ดาเมจปฏิกิริยาธาตุทั้งสนามแรงขึ้น +40%',
    halfA: { labelTh: 'ห้องมิติที่ 1 · มาลากอร์', recommendedElements: ['light', 'fire'], chapter: 4, isBoss: true, enemyScale: 8.5 },
    halfB: { labelTh: 'ห้องมิติที่ 2 · ผู้พิทักษ์หอคอย', recommendedElements: ['dark', 'ice'], chapter: 5, isBoss: true, enemyScale: 9.0 },
  },
  {
    floor: 6,
    titleTh: 'ชั้น 6: พายุเกล็ดมังกรดาราจักร',
    recommendedLevel: 78,
    recommendedPower: 52000,
    buffId: 'fua_amp',
    buffTitleTh: 'หอกดาราจักรประสาน',
    buffDescTh: 'ดาเมจ Follow-up Attack แรงขึ้น +50%',
    halfA: { labelTh: 'ห้องมิติที่ 1 · รังลูกมังกร', recommendedElements: ['ice', 'light'], chapter: 6, isBoss: false, enemyScale: 11.5 },
    halfB: { labelTh: 'ห้องมิติที่ 2 · มังกรดาราจักร', recommendedElements: ['light', 'ice', 'fire'], chapter: 6, isBoss: true, enemyScale: 12.2 },
  },
  {
    floor: 7,
    titleTh: 'ชั้น 7: เขตแดนวงโคจรที่ศูนย์',
    recommendedLevel: 86,
    recommendedPower: 62000,
    buffId: 'shield_heal_amp',
    buffTitleTh: 'เกราะมิติคู่ขนาน',
    buffDescTh: 'ทีมได้รับโล่เริ่มต้น 25% Max HP และ ATK +25% เมื่อมีโล่',
    halfA: { labelTh: 'ห้องมิติที่ 1 · ทูตสวรรค์สุญญากาศ', recommendedElements: ['light', 'fire'], chapter: 7, isBoss: false, enemyScale: 15.0 },
    halfB: { labelTh: 'ห้องมิติที่ 2 · มังกรดาราจักรคลั่ง', recommendedElements: ['light', 'ice'], chapter: 6, isBoss: true, enemyScale: 16.0 },
  },
  {
    floor: 8,
    titleTh: 'ชั้น 8: เงาสะท้อนจักรพรรดินี & มอร์เดร็ด',
    recommendedLevel: 95,
    recommendedPower: 75000,
    buffId: 'ult_amp',
    buffTitleTh: 'สมอเวลาทวิภพ (Chronos Synergy)',
    buffDescTh: 'ท่าไม้ตายแรงขึ้น +40% · ทีม B ชนะมอร์เดร็ดไวช่วยลดขีดนาฬิกาสูญสลายให้ทีม A อัตโนมัติ!',
    halfA: { labelTh: 'ห้องมิติที่ 1 (ทีม A) · จักรพรรดินีแอสเทรีย (2 เฟส)', recommendedElements: ['light', 'dark', 'fire'], chapter: 8, isBoss: true, enemyScale: 21.0 },
    halfB: { labelTh: 'ห้องมิติที่ 2 (ทีม B) · มอร์เดร็ด (ผู้คุมสมอเวลา)', recommendedElements: ['light', 'ice', 'lightning'], chapter: 4, isBoss: true, enemyScale: 19.0 },
  },
];

export const PARALLEL_RIFT_STAR_MILESTONES: RiftStarMilestone[] = [
  { starsRequired: 3, astralGems: 150, relicEssence: 15, gold: 12000 },
  { starsRequired: 6, astralGems: 200, relicEssence: 20, gold: 18000 },
  { starsRequired: 9, astralGems: 250, relicEssence: 25, gold: 24000 },
  { starsRequired: 12, astralGems: 300, relicEssence: 30, gold: 32000 },
  { starsRequired: 15, astralGems: 350, relicEssence: 35, gold: 40000 },
  { starsRequired: 18, astralGems: 400, relicEssence: 45, gold: 50000 },
  { starsRequired: 21, astralGems: 450, relicEssence: 55, gold: 65000 },
  { starsRequired: 24, astralGems: 600, relicEssence: 75, gold: 90000 },
];

/** Returns ISO-like weekly reset key (e.g., "2026-W49") from device timestamp. */
export function getCurrentRiftWeekKey(nowMs = Date.now()): string {
  const d = new Date(nowMs);
  const utc = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}
