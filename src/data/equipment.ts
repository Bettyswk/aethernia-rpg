import type {
  EquipSlot,
  EquipmentItem,
  EquipmentSetDefinition,
  EquipmentSetId,
  HeroEquipmentLoadout,
  HeroSkillLevels,
} from '../types/equipment';
import { EXPANSION_ARTIFACT_SETS, EXPANSION_ARTIFACT_TEMPLATES } from './artifacts';

export const EQUIP_SLOTS: { id: EquipSlot; labelTh: string; group: 'armor' | 'ornament' }[] = [
  { id: 'head', labelTh: 'ศิราภรณ์', group: 'armor' },
  { id: 'hands', labelTh: 'ปลอกแขน', group: 'armor' },
  { id: 'body', labelTh: 'อาภรณ์', group: 'armor' },
  { id: 'feet', labelTh: 'รองเท้า', group: 'armor' },
  { id: 'relic', labelTh: 'ลูกแก้วปฐมธาตุ', group: 'ornament' },
  { id: 'weapon', labelTh: 'สร้อยพันธสัญญา', group: 'ornament' },
];

export const EQUIPMENT_SETS: Record<EquipmentSetId, EquipmentSetDefinition> = {
  solarion_flame: {
    id: 'solarion_flame',
    nameTh: 'เซ็ตเพลิงสุริยะ',
    twoPieceDesc: 'ATK +15%',
    fourPieceDesc: 'Crit DMG +25%, Break Effect +20%',
    twoPieceBonuses: [{ stat: 'atk', mode: 'pct', value: 0.15 }],
    fourPieceBonuses: [
      { stat: 'critDmg', mode: 'flat', value: 0.25 },
      { stat: 'breakEffect', mode: 'flat', value: 0.2 },
    ],
  },
  astral_storm: {
    id: 'astral_storm',
    nameTh: 'เซ็ตดาราอัสนี',
    twoPieceDesc: 'Energy Regen +15%',
    fourPieceDesc: 'SPD +12, Crit Rate +12%',
    twoPieceBonuses: [{ stat: 'energyRegen', mode: 'flat', value: 0.15 }],
    fourPieceBonuses: [
      { stat: 'speed', mode: 'flat', value: 12 },
      { stat: 'critRate', mode: 'flat', value: 0.12 },
    ],
  },
  sylvan_vitality: {
    id: 'sylvan_vitality',
    nameTh: 'เซ็ตพงไพรนิรันดร์',
    twoPieceDesc: 'HP +20%',
    fourPieceDesc: 'DEF +20%, Break Effect +30%',
    twoPieceBonuses: [{ stat: 'hp', mode: 'pct', value: 0.2 }],
    fourPieceBonuses: [
      { stat: 'def', mode: 'pct', value: 0.2 },
      { stat: 'breakEffect', mode: 'flat', value: 0.3 },
    ],
  },
  ...EXPANSION_ARTIFACT_SETS,
};

export const EQUIPMENT_TEMPLATES: Omit<EquipmentItem, 'uid'>[] = [
  // Solarion Flame Set (6 slots)
  {
    templateId: 'sol_weapon',
    nameTh: 'ดาบสุริยะแผดเผา',
    slot: 'weapon',
    setId: 'solarion_flame',
    rarity: 'epic',
    bonuses: [
      { stat: 'atk', mode: 'flat', value: 38 },
      { stat: 'atk', mode: 'pct', value: 0.1 },
    ],
  },
  {
    templateId: 'sol_head',
    nameTh: 'มงกุฎเปลวสุริยะ',
    slot: 'head',
    setId: 'solarion_flame',
    rarity: 'rare',
    bonuses: [
      { stat: 'hp', mode: 'flat', value: 160 },
      { stat: 'critRate', mode: 'flat', value: 0.06 },
    ],
  },
  {
    templateId: 'sol_hands',
    nameTh: 'ปลอกแขนอัคคี',
    slot: 'hands',
    setId: 'solarion_flame',
    rarity: 'epic',
    bonuses: [
      { stat: 'atk', mode: 'flat', value: 28 },
      { stat: 'critDmg', mode: 'flat', value: 0.14 },
    ],
  },
  {
    templateId: 'sol_body',
    nameTh: 'เกราะอกสุริยัน',
    slot: 'body',
    setId: 'solarion_flame',
    rarity: 'rare',
    bonuses: [
      { stat: 'def', mode: 'flat', value: 24 },
      { stat: 'hp', mode: 'pct', value: 0.1 },
    ],
  },
  {
    templateId: 'sol_feet',
    nameTh: 'รองเท้าก้าวเพลิง',
    slot: 'feet',
    setId: 'solarion_flame',
    rarity: 'epic',
    bonuses: [
      { stat: 'speed', mode: 'flat', value: 10 },
      { stat: 'breakEffect', mode: 'flat', value: 0.15 },
    ],
  },
  {
    templateId: 'sol_relic',
    nameTh: 'ตราดาราสุริยคราส',
    slot: 'relic',
    setId: 'solarion_flame',
    rarity: 'legendary',
    bonuses: [
      { stat: 'atk', mode: 'pct', value: 0.14 },
      { stat: 'breakEffect', mode: 'flat', value: 0.18 },
    ],
  },

  // Astral Storm Set (6 slots)
  {
    templateId: 'ast_weapon',
    nameTh: 'คทาดาราอัสนี',
    slot: 'weapon',
    setId: 'astral_storm',
    rarity: 'epic',
    bonuses: [
      { stat: 'atk', mode: 'flat', value: 40 },
      { stat: 'critRate', mode: 'flat', value: 0.08 },
    ],
  },
  {
    templateId: 'ast_head',
    nameTh: 'หมวกจอมเวทหอคอย',
    slot: 'head',
    setId: 'astral_storm',
    rarity: 'rare',
    bonuses: [
      { stat: 'hp', mode: 'flat', value: 140 },
      { stat: 'energyRegen', mode: 'flat', value: 0.08 },
    ],
  },
  {
    templateId: 'ast_hands',
    nameTh: 'ถุงมือรูนสายฟ้า',
    slot: 'hands',
    setId: 'astral_storm',
    rarity: 'epic',
    bonuses: [
      { stat: 'atk', mode: 'flat', value: 30 },
      { stat: 'critDmg', mode: 'flat', value: 0.16 },
    ],
  },
  {
    templateId: 'ast_body',
    nameTh: 'เสื้อคลุมทางช้างเผือก',
    slot: 'body',
    setId: 'astral_storm',
    rarity: 'epic',
    bonuses: [
      { stat: 'def', mode: 'flat', value: 22 },
      { stat: 'energyRegen', mode: 'flat', value: 0.1 },
    ],
  },
  {
    templateId: 'ast_feet',
    nameTh: 'รองเท้าดาราเคลื่อน',
    slot: 'feet',
    setId: 'astral_storm',
    rarity: 'rare',
    bonuses: [
      { stat: 'speed', mode: 'flat', value: 12 },
      { stat: 'atk', mode: 'pct', value: 0.06 },
    ],
  },
  {
    templateId: 'ast_relic',
    nameTh: 'ผลึกแกนอัสนี',
    slot: 'relic',
    setId: 'astral_storm',
    rarity: 'legendary',
    bonuses: [
      { stat: 'energyRegen', mode: 'flat', value: 0.18 },
      { stat: 'critRate', mode: 'flat', value: 0.08 },
    ],
  },

  // Sylvan Vitality Set (4 core slots + 2)
  {
    templateId: 'syl_weapon',
    nameTh: 'คทาพฤกษาวายุ',
    slot: 'weapon',
    setId: 'sylvan_vitality',
    rarity: 'rare',
    bonuses: [
      { stat: 'hp', mode: 'pct', value: 0.12 },
      { stat: 'atk', mode: 'flat', value: 22 },
    ],
  },
  {
    templateId: 'syl_head',
    nameTh: 'พวงมาลาแห่งพงไพร',
    slot: 'head',
    setId: 'sylvan_vitality',
    rarity: 'epic',
    bonuses: [
      { stat: 'hp', mode: 'flat', value: 220 },
      { stat: 'def', mode: 'pct', value: 0.08 },
    ],
  },
  {
    templateId: 'syl_body',
    nameTh: 'อาภรณ์ใบไม้อมตะ',
    slot: 'body',
    setId: 'sylvan_vitality',
    rarity: 'epic',
    bonuses: [
      { stat: 'hp', mode: 'pct', value: 0.16 },
      { stat: 'def', mode: 'flat', value: 26 },
    ],
  },
  {
    templateId: 'syl_relic',
    nameTh: 'หยาดน้ำค้างดารา',
    slot: 'relic',
    setId: 'sylvan_vitality',
    rarity: 'legendary',
    bonuses: [
      { stat: 'breakEffect', mode: 'flat', value: 0.24 },
      { stat: 'energyRegen', mode: 'flat', value: 0.12 },
    ],
  },
  ...EXPANSION_ARTIFACT_TEMPLATES,
];

export function createEmptyLoadout(): HeroEquipmentLoadout {
  return {
    weapon: null,
    head: null,
    hands: null,
    body: null,
    feet: null,
    relic: null,
  };
}

export function createDefaultSkillLevels(): HeroSkillLevels {
  return {
    basic: 1,
    skill: 1,
    ultimate: 1,
    talent: 1,
  };
}

export function createStarterEquipmentBag(): EquipmentItem[] {
  // Give a nice variety of 8 starter pieces across all 6 slots & 3 sets so player can test 2-pc & 4-pc sets right away
  const starterIds = [
    'sol_weapon',
    'sol_head',
    'sol_hands',
    'sol_feet',
    'ast_weapon',
    'ast_body',
    'ast_relic',
    'syl_head',
    'syl_body',
    'syl_relic',
  ];
  return starterIds
    .map((tplId, idx) => {
      const tpl = EQUIPMENT_TEMPLATES.find((t) => t.templateId === tplId);
      if (!tpl) return null;
      return { ...tpl, uid: `eq_start_${idx + 1}` };
    })
    .filter((item): item is EquipmentItem => item !== null);
}

export function formatModifierLabel(mod: { stat: string; mode: 'flat' | 'pct'; value: number }): string {
  const names: Record<string, string> = {
    hp: 'HP',
    atk: 'ATK',
    def: 'DEF',
    speed: 'SPD',
    critRate: 'Crit Rate',
    critDmg: 'Crit DMG',
    breakEffect: 'Break',
    energyRegen: 'ER',
  };
  const label = names[mod.stat] ?? mod.stat;
  const isPercentStat =
    mod.mode === 'pct' ||
    mod.stat === 'critRate' ||
    mod.stat === 'critDmg' ||
    mod.stat === 'breakEffect' ||
    mod.stat === 'energyRegen';
  if (isPercentStat) {
    return `${label} +${Math.round(mod.value * 100)}%`;
  }
  return `${label} +${Math.round(mod.value)}`;
}
