import type { CharacterDefinition } from '../types/character';

export interface ConstellationNodeSpec {
  level: 1 | 2 | 3 | 4 | 5 | 6;
  code: 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6';
  titleTh: string;
  descTh: string;
}

/**
 * Generates accurate Thai C1–C6 Astral Constellation descriptions for any hero
 * matching the exact live combat effects implemented in combatEngine.ts.
 */
export function getHeroConstellations(def: CharacterDefinition): ConstellationNodeSpec[] {
  const isDps =
    def.path === 'striker' ||
    def.path === 'marksman' ||
    def.path === 'arcanist' ||
    def.path === 'reaver';
  const isHealer = def.path === 'warden';
  const isTank = def.path === 'vanguard';
  const isAstreaOrRaven = def.id === 'astrea' || def.id === 'sirius' || def.id === 'raven';

  const c1Desc = isDps
    ? 'เริ่มการต่อสู้ได้รับ Crit Rate +10% ถาวรตลอดฉาก และพลังงานเริ่มต้น +20 EN'
    : 'เริ่มการต่อสู้ได้รับพลังงานเริ่มต้น +20 EN และเร่ง Action Bar +15% ทันที';

  const c2Desc = isAstreaOrRaven
    ? 'โจมตีทุกครั้งเจาะเกราะ DEF ศัตรูเพิ่ม +18% (ทับซ้อนกับสกิล/อาร์ติแฟกต์ได้)'
    : isHealer || isTank
      ? 'พลังฮีลและโล่ที่สร้างแรงขึ้น +22%'
      : def.path === 'sovereign'
        ? 'สกิลและอัลติเมทมอบบัฟ ATK ทีมเพิ่มอีก +10%'
        : 'เมื่อใช้สกิลต่อสู้ ลด DEF ศัตรูเป้าหมายลง -12% เพิ่มเติม';

  const c4Desc = isDps
    ? 'สร้างดาเมจปฏิกิริยาธาตุแรงขึ้น +20% และฟื้นพลังงาน +8 EN เมื่อใช้สกิลต่อสู้'
    : 'ฟื้นพลังงาน +10 EN ทุกครั้งที่ออกสกิล และเพิ่มดาเมจปฏิกิริยาธาตุทั้งทีม +15%';

  const c6Desc = isHealer
    ? 'ปลดล็อกพลังสูงสุด: ล้างดีบัฟเมื่อฮีล + ชุบชีวิตฉุกเฉินให้เพื่อนที่ใกล้ตาย 1 ครั้งต่อการต่อสู้ (ฟื้น 40% HP!)'
    : isTank || def.path === 'sovereign'
      ? 'ปลดล็อกพลังสูงสุด: แจกบัฟ CRIT DMG +25% ให้เพื่อนร่วมทีมทั้ง 4 ตัวเมื่อใช้อัลติเมท!'
      : 'ปลดล็อกพลังสูงสุด: ดาเมจ Follow-up และท่าไม้ตายแรงขึ้น +30% พร้อมโบนัสโจมตีซ้ำ True DMG 25%!';

  return [
    { level: 1, code: 'C1', titleTh: 'ดาราปฐมบท (Opening Spark)', descTh: c1Desc },
    { level: 2, code: 'C2', titleTh: 'แก่นแท้วิถี (Path Resonance)', descTh: c2Desc },
    { level: 3, code: 'C3', titleTh: 'เสริมพลังสกิลต่อสู้', descTh: 'อัปเกรดสกิลต่อสู้: ตัวคูณดาเมจ/พลังสกิลเพิ่มขึ้น +18%' },
    { level: 4, code: 'C4', titleTh: 'วงโคจรธาตุประสาน', descTh: c4Desc },
    { level: 5, code: 'C5', titleTh: 'เสริมพลังท่าไม้ตาย', descTh: 'อัปเกรดท่าไม้ตาย: ตัวคูณอัลติเมทเพิ่มขึ้น +25%' },
    { level: 6, code: 'C6', titleTh: 'จุติแห่งกลุ่มดาวนิรันดร์', descTh: c6Desc },
  ];
}
