import type { CharacterDefinition } from '../types/character';

export type BondGiftId = 'gift_star_flower' | 'gift_astral_tea' | 'gift_celestial_crystal';

export interface BondGiftDef {
  id: BondGiftId;
  nameTh: string;
  descTh: string;
  bondExp: number;
  goldPrice: number;
  accentClass: string;
}

export const MAX_BOND_LEVEL = 10;
export const BOND_STORY_GEM_REWARD = 50;

export const BOND_GIFTS: BondGiftDef[] = [
  {
    id: 'gift_star_flower',
    nameTh: 'ดอกไม้แสงดาว',
    descTh: 'เพิ่มค่าสายสัมพันธ์ +60 EXP',
    bondExp: 60,
    goldPrice: 1200,
    accentClass: 'border-sky-400/50 bg-sky-950/40 text-sky-200',
  },
  {
    id: 'gift_astral_tea',
    nameTh: 'ชุดชาสมุนไพรดาราจักร',
    descTh: 'เพิ่มค่าสายสัมพันธ์ +150 EXP',
    bondExp: 150,
    goldPrice: 2800,
    accentClass: 'border-violet-400/50 bg-violet-950/40 text-violet-200',
  },
  {
    id: 'gift_celestial_crystal',
    nameTh: 'ผลึกพันธสัญญาบริสุทธิ์',
    descTh: 'เพิ่มค่าสายสัมพันธ์ +350 EXP',
    bondExp: 350,
    goldPrice: 6000,
    accentClass: 'border-amber-300/60 bg-amber-950/40 text-amber-200',
  },
];

export const DEFAULT_BOND_GIFTS: Record<BondGiftId, number> = {
  gift_star_flower: 3,
  gift_astral_tea: 2,
  gift_celestial_crystal: 1,
};

export interface HeroBondProgress {
  level: number; // 1..10
  exp: number;
}

export function getBondExpNeeded(level: number): number {
  const lv = Math.max(1, Math.min(MAX_BOND_LEVEL, Math.floor(level)));
  return 100 + (lv - 1) * 75;
}

export function applyBondExp(current: HeroBondProgress | undefined, gainExp: number): HeroBondProgress {
  let level = Math.max(1, Math.min(MAX_BOND_LEVEL, current?.level ?? 1));
  let exp = Math.max(0, current?.exp ?? 0) + Math.max(0, gainExp);
  while (level < MAX_BOND_LEVEL && exp >= getBondExpNeeded(level)) {
    exp -= getBondExpNeeded(level);
    level += 1;
  }
  if (level >= MAX_BOND_LEVEL) {
    exp = 0;
  }
  return { level, exp };
}

/** Permanent stat bonus granted by Character Bond Lv.1-10 (up to +18% ATK & +22.5% HP at Lv.10). */
export function getBondStatBonus(bondLevel: number): { atkPct: number; hpPct: number } {
  const safeLv = Number.isFinite(bondLevel) ? Math.max(1, Math.min(MAX_BOND_LEVEL, Math.floor(bondLevel))) : 1;
  const steps = safeLv - 1;
  return {
    atkPct: Number((steps * 0.02).toFixed(3)),
    hpPct: Number((steps * 0.025).toFixed(3)),
  };
}

export interface BondStoryChapter {
  episode: 1 | 2 | 3;
  unlockBondLevel: 3 | 6 | 10;
  titleTh: string;
  bodyTh: string;
}

export function getHeroBondStories(def: CharacterDefinition): BondStoryChapter[] {
  const cStories = def.chronicle?.stories ?? [];
  return [
    {
      episode: 1,
      unlockBondLevel: 3,
      titleTh: `ตอนที่ 1: คำสัญญาแรกกับ${def.name}`,
      bodyTh:
        cStories[0]?.body ??
        `${def.name} เปิดใจเล่าถึงความทรงจำแรกก่อนออกเดินทางร่วมกับผู้จารึก พร้อมคำสัญญาว่าจะยืนหยัดเคียงข้างกันในทุกสมรภูมิ`,
    },
    {
      episode: 2,
      unlockBondLevel: 6,
      titleTh: `ตอนที่ 2: ความลับใต้แสงดาวของ${def.name}`,
      bodyTh:
        cStories[1]?.body ??
        `ยามพักแรมใต้ท้องฟ้าเอเธอร์เนีย ${def.name} เผยความตั้งใจลึกๆ ที่ซ่อนไว้เบื้องหลังพลังแห่ง${def.elementLabelTh}และความเชื่อใจที่มีต่อคุณ`,
    },
    {
      episode: 3,
      unlockBondLevel: 10,
      titleTh: `ตอนที่ 3: พันธสัญญานิรันดร์ — ${def.name}`,
      bodyTh:
        cStories[3]?.body ??
        cStories[2]?.body ??
        `สายสัมพันธ์ระหว่างคุณกับ${def.name}ผลิบานถึงขีดสุด ศิลาวิญญาณเปล่งประกายตอบรับเจตจำนงอันเป็นหนึ่งเดียวตลอดกาล`,
    },
  ];
}
