import type { EquipmentItem, EquipmentSetDefinition } from '../types/equipment';

/**
 * 2 New Expansion Artifact Sets (6 pieces each = 12 items):
 * - glacial_bastion (เกราะเหมันต์นิรันดร์) -> /assets/artifacts/art_frost_*.png
 * - void_stalker (นักล่าเงาสุญญากาศ) -> /assets/artifacts/art_void_*.png
 */
export const EXPANSION_ARTIFACT_SETS: Record<'glacial_bastion' | 'void_stalker', EquipmentSetDefinition> = {
  glacial_bastion: {
    id: 'glacial_bastion',
    nameTh: 'เซ็ตเกราะเหมันต์นิรันดร์',
    twoPieceDesc: 'Max HP +20%, DEF +15%',
    fourPieceDesc:
      'เริ่มศึกและหลังใช้อัลติเมท กางโล่ 18% Max HP ให้ทั้งทีม 2 เทิร์น + ลดดาเมจที่ได้รับ 10% ขณะมีโล่',
    twoPieceBonuses: [
      { stat: 'hp', mode: 'pct', value: 0.2 },
      { stat: 'def', mode: 'pct', value: 0.15 },
    ],
    fourPieceBonuses: [],
  },
  void_stalker: {
    id: 'void_stalker',
    nameTh: 'เซ็ตนักล่าเงาสุญญากาศ',
    twoPieceDesc: 'CRIT Rate +12%, CRIT DMG +20%',
    fourPieceDesc:
      'เมื่อติดคริหรือเกิดปฏิกิริยาธาตุ รับสแต็ก ATK +8% (สูงสุด 4 ขั้น) + อัลติเมทเจาะเกราะศัตรู 20%',
    twoPieceBonuses: [
      { stat: 'critRate', mode: 'flat', value: 0.12 },
      { stat: 'critDmg', mode: 'flat', value: 0.2 },
    ],
    fourPieceBonuses: [],
  },
};

export const EXPANSION_ARTIFACT_TEMPLATES: Omit<EquipmentItem, 'uid'>[] = [
  // =========================================================================
  // 1. เกราะเหมันต์นิรันดร์ (Glacial Bastion — 6 slots)
  // =========================================================================
  {
    templateId: 'frost_head',
    nameTh: 'มงกุฎผลึกเหมันต์',
    slot: 'head',
    setId: 'glacial_bastion',
    rarity: 'epic',
    bonuses: [
      { stat: 'hp', mode: 'flat', value: 210 },
      { stat: 'def', mode: 'pct', value: 0.1 },
    ],
  },
  {
    templateId: 'frost_hands',
    nameTh: 'ปลอกแขนธารน้ำแข็ง',
    slot: 'hands',
    setId: 'glacial_bastion',
    rarity: 'epic',
    bonuses: [
      { stat: 'def', mode: 'flat', value: 32 },
      { stat: 'hp', mode: 'pct', value: 0.12 },
    ],
  },
  {
    templateId: 'frost_body',
    nameTh: 'เกราะอกปราการเหมันต์',
    slot: 'body',
    setId: 'glacial_bastion',
    rarity: 'legendary',
    bonuses: [
      { stat: 'hp', mode: 'pct', value: 0.16 },
      { stat: 'def', mode: 'pct', value: 0.14 },
    ],
  },
  {
    templateId: 'frost_feet',
    nameTh: 'รองเท้าเยียบหิมะนิรันดร์',
    slot: 'feet',
    setId: 'glacial_bastion',
    rarity: 'epic',
    bonuses: [
      { stat: 'speed', mode: 'flat', value: 10 },
      { stat: 'def', mode: 'pct', value: 0.1 },
    ],
  },
  {
    templateId: 'frost_relic',
    nameTh: 'ลูกแก้วใจกลางเหมันต์',
    slot: 'relic',
    setId: 'glacial_bastion',
    rarity: 'legendary',
    bonuses: [
      { stat: 'hp', mode: 'pct', value: 0.16 },
      { stat: 'energyRegen', mode: 'flat', value: 0.12 },
    ],
  },
  {
    templateId: 'frost_weapon',
    nameTh: 'สร้อยผลึกน้ำแข็งศักดิ์สิทธิ์',
    slot: 'weapon',
    setId: 'glacial_bastion',
    rarity: 'epic',
    bonuses: [
      { stat: 'def', mode: 'flat', value: 36 },
      { stat: 'hp', mode: 'pct', value: 0.12 },
    ],
  },

  // =========================================================================
  // 2. นักล่าเงาสุญญากาศ (Void Stalker — 6 slots)
  // =========================================================================
  {
    templateId: 'void_head',
    nameTh: 'หน้ากากนักล่าสุญญากาศ',
    slot: 'head',
    setId: 'void_stalker',
    rarity: 'epic',
    bonuses: [
      { stat: 'critRate', mode: 'flat', value: 0.08 },
      { stat: 'atk', mode: 'pct', value: 0.1 },
    ],
  },
  {
    templateId: 'void_hands',
    nameTh: 'ปลอกแขนคมมีดเงา',
    slot: 'hands',
    setId: 'void_stalker',
    rarity: 'epic',
    bonuses: [
      { stat: 'atk', mode: 'flat', value: 36 },
      { stat: 'critDmg', mode: 'flat', value: 0.16 },
    ],
  },
  {
    templateId: 'void_body',
    nameTh: 'เสื้อคลุมอนธการไร้เงา',
    slot: 'body',
    setId: 'void_stalker',
    rarity: 'legendary',
    bonuses: [
      { stat: 'critRate', mode: 'flat', value: 0.1 },
      { stat: 'critDmg', mode: 'flat', value: 0.2 },
    ],
  },
  {
    templateId: 'void_feet',
    nameTh: 'รองเท้าก้าวข้ามมิติ',
    slot: 'feet',
    setId: 'void_stalker',
    rarity: 'epic',
    bonuses: [
      { stat: 'speed', mode: 'flat', value: 12 },
      { stat: 'atk', mode: 'pct', value: 0.1 },
    ],
  },
  {
    templateId: 'void_relic',
    nameTh: 'ลูกแก้วรอยแยกอนธการ',
    slot: 'relic',
    setId: 'void_stalker',
    rarity: 'legendary',
    bonuses: [
      { stat: 'atk', mode: 'pct', value: 0.15 },
      { stat: 'critDmg', mode: 'flat', value: 0.22 },
    ],
  },
  {
    templateId: 'void_weapon',
    nameTh: 'สร้อยเขี้ยวสุญญากาศ',
    slot: 'weapon',
    setId: 'void_stalker',
    rarity: 'epic',
    bonuses: [
      { stat: 'atk', mode: 'flat', value: 42 },
      { stat: 'critRate', mode: 'flat', value: 0.08 },
    ],
  },
];
