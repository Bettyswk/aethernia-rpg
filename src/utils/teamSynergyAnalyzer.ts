import { CHARACTER_MAP } from '../data/characters';
import { ELEMENTS, type ElementId, type PathId } from '../data/lore';
import type { CharacterDefinition } from '../types/character';

export interface SynergyReactionInfo {
  pair: [ElementId, ElementId];
  nameTh: string;
  tier: 'S' | 'A' | 'B';
  descTh: string;
}

export interface SynergyRecommendation {
  kind: 'warning' | 'tip' | 'artifact';
  titleTh: string;
  descTh: string;
}

export interface TeamSynergyReport {
  heroCount: number;
  score: number; // 0..100
  grade: 'S+' | 'S' | 'A' | 'B' | 'C';
  roleSummaryTh: string;
  triggers: SynergyReactionInfo[];
  recommendations: SynergyRecommendation[];
}

const REACTION_CATALOG: {
  a: ElementId;
  b: ElementId;
  nameTh: string;
  tier: 'S' | 'A' | 'B';
  descTh: string;
}[] = [
  { a: 'light', b: 'dark', nameTh: 'สุริยคราส (Eclipse x1.35 + True DMG)', tier: 'S', descTh: 'ระเบิดดาเมจจริงทะลุเกราะรุนแรงมาก เหมาะชนบอสเลือดหนา' },
  { a: 'fire', b: 'ice', nameTh: 'หลอมละลาย (Melt x1.6)', tier: 'S', descTh: 'ตัวคูณดาเมจเดี่ยวสูงสุด เหมาะปิดบอสไว' },
  { a: 'fire', b: 'water', nameTh: 'ระเหย (Vaporize x1.5)', tier: 'S', descTh: 'ดาเมจสม่ำเสมอและเสถียรสูงมาก' },
  { a: 'fire', b: 'lightning', nameTh: 'โอเวอร์โหลด (Overload AoE)', tier: 'A', descTh: 'ระเบิดวงกว้างเคลียร์ลูกน้องได้ไว' },
  { a: 'fire', b: 'earth', nameTh: 'เผาผลาญพฤกษา (Burning Bloom)', tier: 'A', descTh: 'ดาเมจไฟ+ดินต่อเนื่องและระเบิดรอบข้าง' },
  { a: 'water', b: 'ice', nameTh: 'แช่แข็ง (Freeze x1.25)', tier: 'S', descTh: 'หยุดเทิร์นศัตรู ควบคุมสนามรบได้ดีเยี่ยม' },
  { a: 'water', b: 'lightning', nameTh: 'ช็อตไฟฟ้า (Electro-Charged)', tier: 'A', descTh: 'ติดสถานะช็อตต่อเนื่องทุกเทิร์น' },
  { a: 'water', b: 'earth', nameTh: 'งอกงาม (Bloom AoE)', tier: 'A', descTh: 'ระเบิดพลังพฤกษาเป็นวงกว้าง' },
  { a: 'lightning', b: 'ice', nameTh: 'นำไฟฟ้ายิ่งยวด (Superconduct)', tier: 'A', descTh: 'ลด DEF ศัตรูลงอย่างมาก ช่วยสายกายภาพตีแรงขึ้น' },
  { a: 'lightning', b: 'earth', nameTh: 'เร่งปฏิกิริยา (Quicken)', tier: 'A', descTh: 'เร่งดาเมจธาตุสายฟ้าและดินให้สูงขึ้น' },
  { a: 'wind', b: 'fire', nameTh: 'กระจายธาตุไฟ (Swirl Fire)', tier: 'B', descTh: 'กระจายออร่าไฟทั่วทั้งสนาม' },
  { a: 'wind', b: 'water', nameTh: 'กระจายธาตุน้ำ (Swirl Water)', tier: 'B', descTh: 'กระจายออร่าน้ำทั่วทั้งสนาม' },
  { a: 'wind', b: 'ice', nameTh: 'กระจายธาตุน้ำแข็ง (Swirl Ice)', tier: 'B', descTh: 'กระจายออร่าน้ำแข็งทั่วทั้งสนาม' },
  { a: 'wind', b: 'lightning', nameTh: 'กระจายสายฟ้า (Swirl Lightning)', tier: 'B', descTh: 'กระจายออร่าสายฟ้าทั่วทั้งสนาม' },
];

export function analyzeTeamSynergy(heroIds: (string | null | undefined)[]): TeamSynergyReport {
  const heroes: CharacterDefinition[] = heroIds
    .filter((id): id is string => Boolean(id && CHARACTER_MAP[id]))
    .map((id) => CHARACTER_MAP[id]);

  if (heroes.length === 0) {
    return {
      heroCount: 0,
      score: 0,
      grade: 'C',
      roleSummaryTh: 'ยังไม่ได้จัดตัวละครลงทีม',
      triggers: [],
      recommendations: [
        {
          kind: 'warning',
          titleTh: 'เพิ่มตัวละครลงทีมอย่างน้อย 1–4 ตัว',
          descTh: 'แนะนำจัดทีมที่มีทั้งสายแทงก์/ฮีล และตัวทำดาเมจต่างธาตุเพื่อจุดชนวนปฏิกิริยาธาตุ',
        },
      ],
    };
  }

  const paths = heroes.map((h) => h.path);
  const elements = new Set<ElementId>(heroes.map((h) => h.element));
  const countPath = (p: PathId) => paths.filter((x) => x === p).length;

  const hasTank = countPath('vanguard') > 0;
  const hasHealer = countPath('warden') > 0;
  const hasBuffer = countPath('sovereign') > 0;
  const dpsCount = countPath('striker') + countPath('marksman') + countPath('arcanist') + countPath('reaver');

  const triggers: SynergyReactionInfo[] = [];
  for (const r of REACTION_CATALOG) {
    if (elements.has(r.a) && elements.has(r.b)) {
      triggers.push({
        pair: [r.a, r.b],
        nameTh: r.nameTh,
        tier: r.tier,
        descTh: r.descTh,
      });
    }
  }
  // General Light/Dark reactions if not paired with each other
  if (elements.has('light') && !elements.has('dark') && elements.size >= 2) {
    triggers.push({
      pair: ['light', [...elements].find((e) => e !== 'light')!],
      nameTh: 'ชำระล้างแสง (Radiant Purge)',
      tier: 'B',
      descTh: 'เสริมดาเมจธาตุแสงและลดเกราะศัตรู',
    });
  }
  if (elements.has('dark') && !elements.has('light') && elements.size >= 2) {
    triggers.push({
      pair: ['dark', [...elements].find((e) => e !== 'dark')!],
      nameTh: 'กลืนกินเงา (Umbral Corrosion)',
      tier: 'B',
      descTh: 'กัดกร่อนศัตรูและเพิ่มดาเมจธาตุมืด',
    });
  }

  const recommendations: SynergyRecommendation[] = [];

  // 1) Role Balance Checks
  if (!hasTank && !hasHealer) {
    recommendations.push({
      kind: 'warning',
      titleTh: 'ขาดสายป้องกัน/ฟื้นฟู (Vanguard / Warden)',
      descTh: 'ทีมนี้ไม่มีตัวแทงก์หรือฮีลเลย เสี่ยงโดนบอสกวาดทีมในด่านสูง แนะนำสลับสาย Vanguard หรือ Warden เข้ามาอย่างน้อย 1 ตัว',
    });
  } else if (!hasHealer && heroes.length >= 3) {
    recommendations.push({
      kind: 'tip',
      titleTh: 'ควรพิจารณาเพิ่มสายเยียวยา (Warden)',
      descTh: 'ในด่านบอสหรือรอยแยกคู่ขนานชั้นสูง การมีสาย Warden จะช่วยให้ทีมยืนระยะได้ครบ 3 ดาวง่ายขึ้น',
    });
  }
  if (dpsCount >= 4) {
    recommendations.push({
      kind: 'warning',
      titleTh: 'ตัวดาเมจซ้ำบทบาทมากเกินไป (4 DPS)',
      descTh: 'การใช้ 4 DPS จะแย่งแต้มสกิล (SP) กันเอง แนะนำเปลี่ยน 1 ช่องเป็นสาย Sovereign (บัฟ/เร่งเทิร์น) หรือ Warden',
    });
  } else if (dpsCount === 0) {
    recommendations.push({
      kind: 'warning',
      titleTh: 'ขาดตัวทำดาเมจหลัก (DPS)',
      descTh: 'แนะนำเพิ่มสาย Striker, Arcanist, Marksman หรือ Reaver อย่างน้อย 1–2 ตัวเพื่อทำเวลาให้ผ่านเงื่อนไข 3 ดาว',
    });
  }

  // 2) Elemental Reaction Suggestions
  if (elements.has('fire') && !elements.has('water') && !elements.has('ice')) {
    recommendations.push({
      kind: 'tip',
      titleTh: 'แนะนำเพิ่มธาตุน้ำ หรือ น้ำแข็ง',
      descTh: 'ทีมมีธาตุไฟแล้ว การเพิ่มธาตุน้ำ (ระเหย x1.5) หรือ น้ำแข็ง (หลอมละลาย x1.6) จะเร่งดาเมจขึ้นมหาศาล',
    });
  } else if (elements.has('ice') && !elements.has('water') && !elements.has('fire')) {
    recommendations.push({
      kind: 'tip',
      titleTh: 'แนะนำเพิ่มธาตุน้ำ หรือ ไฟ',
      descTh: 'จับคู่กับธาตุน้ำเพื่อจุดชนวน "แช่แข็ง (Freeze)" หยุดบอส หรือธาตุไฟเพื่อ "หลอมละลาย (Melt x1.6)"',
    });
  } else if (elements.has('light') && !elements.has('dark')) {
    recommendations.push({
      kind: 'tip',
      titleTh: 'แนะนำเพิ่มธาตุมืดเพื่อปลดล็อก "สุริยคราส"',
      descTh: 'คู่แสง+มืดจะจุดชนวน Eclipse (x1.35 + True DMG 65%) ซึ่งแรงที่สุดในการเจาะเกราะบอสชั้นสูง',
    });
  } else if (triggers.length === 0 && heroes.length >= 2) {
    recommendations.push({
      kind: 'tip',
      titleTh: 'ทีมยังเป็นธาตุซ้ำกัน — ยังไม่เกิดปฏิกิริยาธาตุ',
      descTh: `ปัจจุบันทีมมีเพียงธาตุ ${[...elements].map((e) => ELEMENTS[e].nameTh).join(', ')} ลองสลับตัวต่างธาตุเข้ามาเพื่อรับตัวคูณ Reaction`,
    });
  }

  // 3) Artifact Set Recommendations
  if (triggers.length >= 2) {
    recommendations.push({
      kind: 'artifact',
      titleTh: 'แนะนำเซ็ตอาร์ติแฟกต์: Void Stalker (4 ชิ้น)',
      descTh: 'ทีมนี้จุดชนวนปฏิกิริยาธาตุได้หลายคู่ ใส่เซ็ต Void Stalker 4 ชิ้นให้ตัวทำปฏิกิริยาจะเร่งดาเมจ Reaction ได้สูงสุด',
    });
  } else if (dpsCount >= 1) {
    recommendations.push({
      kind: 'artifact',
      titleTh: 'แนะนำเซ็ตอาร์ติแฟกต์: เพลิงสุริยะ (Solarion Flame) / ดาราอัสนี',
      descTh: 'เน้นเพิ่ม ATK/Crit DMG ให้ตัวดาเมจหลัก และใส่ Energy Regen/SPD ให้ตัวซัพพอร์ตเพื่อวนอัลติเมทไวขึ้น',
    });
  }
  if (hasTank || hasHealer) {
    recommendations.push({
      kind: 'artifact',
      titleTh: 'เซ็ตสายยืนระยะ: พงไพรนิรันดร์ (Sylvan Vitality)',
      descTh: 'ช่วยเพิ่ม HP/DEF +20% ให้ตัวแนวหน้า (Vanguard/Warden) รับท่าใหญ่บอสได้สบาย',
    });
  }

  // Compute Score
  let score = 40;
  if (heroes.length === 4) score += 15;
  if (hasTank || hasHealer) score += 15;
  if (hasBuffer) score += 8;
  if (dpsCount >= 1 && dpsCount <= 2) score += 10;
  score += Math.min(18, triggers.length * 6);
  if (triggers.some((t) => t.tier === 'S')) score += 6;
  score = Math.max(20, Math.min(100, score));

  const grade: TeamSynergyReport['grade'] =
    score >= 92 ? 'S+' : score >= 80 ? 'S' : score >= 68 ? 'A' : score >= 52 ? 'B' : 'C';

  const roleParts: string[] = [];
  if (hasTank) roleParts.push(`แทงก์ ${countPath('vanguard')}`);
  if (hasHealer) roleParts.push(`ฮีล ${countPath('warden')}`);
  if (hasBuffer) roleParts.push(`บัฟ ${countPath('sovereign')}`);
  if (dpsCount > 0) roleParts.push(`ดาเมจ ${dpsCount}`);

  return {
    heroCount: heroes.length,
    score,
    grade,
    roleSummaryTh: roleParts.join(' · ') || 'ไม่ระบุบทบาท',
    triggers,
    recommendations,
  };
}
