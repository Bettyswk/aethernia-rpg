import type { EquipmentItem } from '../types/equipment';
import type { EidolonDefinition } from '../types/gacha';

export const PULL_COST_GEMS = 160;

export const GACHA_WEAPONS_5STAR: Omit<EquipmentItem, 'uid'>[] = [
  {
    templateId: 'wpn5_dawn_aegis',
    nameTh: 'หอกปราการสุริยัน (5★)',
    slot: 'weapon',
    setId: 'solarion_flame',
    rarity: 'legendary',
    rarityStar: 5,
    refinement: 1,
    bonuses: [
      { stat: 'def', mode: 'flat', value: 48 },
      { stat: 'hp', mode: 'pct', value: 0.16 },
      { stat: 'atk', mode: 'flat', value: 44 },
    ],
  },
  {
    templateId: 'wpn5_inferno_edge',
    nameTh: 'ดาบใหญ่เพลิงคลั่ง (5★)',
    slot: 'weapon',
    setId: 'solarion_flame',
    rarity: 'legendary',
    rarityStar: 5,
    refinement: 1,
    bonuses: [
      { stat: 'atk', mode: 'flat', value: 64 },
      { stat: 'critDmg', mode: 'flat', value: 0.24 },
    ],
  },
  {
    templateId: 'wpn5_eden_staff',
    nameTh: 'คทาพฤกษาสวรรค์ (5★)',
    slot: 'weapon',
    setId: 'sylvan_vitality',
    rarity: 'legendary',
    rarityStar: 5,
    refinement: 1,
    bonuses: [
      { stat: 'hp', mode: 'pct', value: 0.22 },
      { stat: 'energyRegen', mode: 'flat', value: 0.16 },
    ],
  },
  {
    templateId: 'wpn5_railgun_arc',
    nameTh: 'ปืนใหญ่อัสนีคาซ-โมดัน (5★)',
    slot: 'weapon',
    setId: 'astral_storm',
    rarity: 'legendary',
    rarityStar: 5,
    refinement: 1,
    bonuses: [
      { stat: 'atk', mode: 'flat', value: 62 },
      { stat: 'critRate', mode: 'flat', value: 0.14 },
      { stat: 'breakEffect', mode: 'flat', value: 0.2 },
    ],
  },
  {
    templateId: 'wpn5_void_scepter',
    nameTh: 'คทาหลุมดำซิงกูลาริตี้ (5★)',
    slot: 'weapon',
    setId: 'astral_storm',
    rarity: 'legendary',
    rarityStar: 5,
    refinement: 1,
    bonuses: [
      { stat: 'atk', mode: 'flat', value: 68 },
      { stat: 'atk', mode: 'pct', value: 0.14 },
      { stat: 'critDmg', mode: 'flat', value: 0.2 },
    ],
  },
];

export const GACHA_WEAPONS_4STAR: Omit<EquipmentItem, 'uid'>[] = [
  {
    templateId: 'wpn4_solar_halberd',
    nameTh: 'ง้าวเปลวสุริยัน (4★)',
    slot: 'weapon',
    setId: 'solarion_flame',
    rarity: 'epic',
    rarityStar: 4,
    refinement: 1,
    bonuses: [
      { stat: 'atk', mode: 'flat', value: 42 },
      { stat: 'critRate', mode: 'flat', value: 0.08 },
    ],
  },
  {
    templateId: 'wpn4_cogwork_hammer',
    nameTh: 'ค้อนไอน้ำคาซ-โมดัน (4★)',
    slot: 'weapon',
    setId: 'astral_storm',
    rarity: 'epic',
    rarityStar: 4,
    refinement: 1,
    bonuses: [
      { stat: 'atk', mode: 'flat', value: 38 },
      { stat: 'energyRegen', mode: 'flat', value: 0.1 },
    ],
  },
  {
    templateId: 'wpn4_verdant_bow',
    nameTh: 'คันธนูวายุพงไพร (4★)',
    slot: 'weapon',
    setId: 'sylvan_vitality',
    rarity: 'epic',
    rarityStar: 4,
    refinement: 1,
    bonuses: [
      { stat: 'atk', mode: 'flat', value: 40 },
      { stat: 'speed', mode: 'flat', value: 8 },
    ],
  },
  {
    templateId: 'wpn4_lunar_orb',
    nameTh: 'ลูกแก้วจันทราเงา (4★)',
    slot: 'weapon',
    setId: 'astral_storm',
    rarity: 'epic',
    rarityStar: 4,
    refinement: 1,
    bonuses: [
      { stat: 'atk', mode: 'flat', value: 40 },
      { stat: 'breakEffect', mode: 'flat', value: 0.16 },
    ],
  },
];

export const GACHA_WEAPONS_3STAR: Omit<EquipmentItem, 'uid'>[] = [
  {
    templateId: 'wpn3_iron_blade',
    nameTh: 'ดาบเหล็กจักรวรรดิ (3★)',
    slot: 'weapon',
    setId: 'solarion_flame',
    rarity: 'rare',
    rarityStar: 3,
    refinement: 1,
    bonuses: [{ stat: 'atk', mode: 'flat', value: 24 }],
  },
  {
    templateId: 'wpn3_oak_wand',
    nameTh: 'ไม้เท้าโอ๊กโบราณ (3★)',
    slot: 'weapon',
    setId: 'sylvan_vitality',
    rarity: 'rare',
    rarityStar: 3,
    refinement: 1,
    bonuses: [{ stat: 'hp', mode: 'flat', value: 140 }],
  },
  {
    templateId: 'wpn3_brass_pistol',
    nameTh: 'ปืนทองเหลืองไอน้ำ (3★)',
    slot: 'weapon',
    setId: 'astral_storm',
    rarity: 'rare',
    rarityStar: 3,
    refinement: 1,
    bonuses: [
      { stat: 'atk', mode: 'flat', value: 20 },
      { stat: 'speed', mode: 'flat', value: 4 },
    ],
  },
];

export const ALL_GACHA_WEAPONS = [
  ...GACHA_WEAPONS_5STAR,
  ...GACHA_WEAPONS_4STAR,
  ...GACHA_WEAPONS_3STAR,
];

export const EIDOLON_TRACK: EidolonDefinition[] = [
  {
    rank: 1,
    nameTh: 'E1: จิตวิญญาณตื่นรู้',
    description: 'ATK +12% และ HP +10% ถาวร',
  },
  {
    rank: 2,
    nameTh: 'E2: กระแสพลังไร้ขีดจำกัด',
    description: 'Energy Regen +12% และ Break Effect +15%',
  },
  {
    rank: 3,
    nameTh: 'E3: ความชำนาญศาสตรา',
    description: 'เลเวลสกิลต่อสู้ +2 และ เลเวลโจมตีปกติ +1 (มีผลจริงในการต่อสู้)',
  },
  {
    rank: 4,
    nameTh: 'E4: คมเขี้ยวแห่งดารา',
    description: 'Crit Rate +10% และ Crit DMG +18%',
  },
  {
    rank: 5,
    nameTh: 'E5: มหาศาสตรานิรันดร์',
    description: 'เลเวลอัลติเมท +2 และ เลเวลพรสวรรค์ +2 (มีผลจริงในการต่อสู้)',
  },
  {
    rank: 6,
    nameTh: 'E6: จุติเทพแห่งเอเธอร์เนีย',
    description: 'ATK +18%, Crit DMG +25% และ Energy Regen +10%',
  },
];
