import { FOUR_STAR_CHARACTERS } from './characters';
import { WEAPON_TYPES } from './lore';
import { F2P_WEAPONS_4STAR, SIGNATURE_WEAPONS_5STAR } from './weapons';

export interface GoldSupplyOffer {
  id: string;
  nameTh: string;
  descTh: string;
  goldCost: number;
  maxDaily: number;
  isFreeDaily?: boolean;
  reward: {
    gold?: number;
    soulShards?: number;
    skillTomes?: number;
    astralGems?: number;
    artifactBoxRarity?: 'epic_or_legendary';
    f2pWeapon4Box?: boolean;
  };
}

export interface StarlightOffer {
  id: string;
  category: 'ticket' | 'hero4' | 'weapon5';
  nameTh: string;
  descTh: string;
  dustCost: number;
  maxMonthly?: number; // undefined = unlimited
  heroId?: string;
  weaponId?: string;
  summonTickets?: number;
  astralGems?: number;
}

export const GOLD_SUPPLY_OFFERS: GoldSupplyOffer[] = [
  {
    id: 'supply_free_daily',
    nameTh: 'ถุงเสบียงฟรีประจำวัน',
    descTh: 'รับฟรีวันละ 1 ครั้ง (+3,000 ทอง · +500 ศิลาวิญญาณ · +2 ตำราสกิล)',
    goldCost: 0,
    maxDaily: 1,
    isFreeDaily: true,
    reward: {
      gold: 3000,
      soulShards: 500,
      skillTomes: 2,
    },
  },
  {
    id: 'supply_soul_shards',
    nameTh: 'หีบศิลาวิญญาณ (Soul Shards)',
    descTh: 'รับ +2,500 ศิลาวิญญาณ สำหรับอัปเลเวลฮีโร่ (จำกัด 3 ครั้ง/วัน)',
    goldCost: 4500,
    maxDaily: 3,
    reward: {
      soulShards: 2500,
    },
  },
  {
    id: 'supply_skill_tomes',
    nameTh: 'ชุดตำราสกิลโบราณ (Skill Tomes)',
    descTh: 'รับ +6 ตำราสกิล สำหรับอัปเกรดสกิลและอัลติเมท (จำกัด 2 ครั้ง/วัน)',
    goldCost: 6000,
    maxDaily: 2,
    reward: {
      skillTomes: 6,
    },
  },
  {
    id: 'supply_artifact_box',
    nameTh: 'กล่องสุ่มอาร์ติแฟกต์ 4★–5★',
    descTh: 'สุ่มรับอาร์ติแฟกต์ระดับ Epic (4★) หรือ Legendary (5★) 1 ชิ้น (จำกัด 2 ครั้ง/วัน)',
    goldCost: 12000,
    maxDaily: 2,
    reward: {
      artifactBoxRarity: 'epic_or_legendary',
    },
  },
  {
    id: 'supply_weapon4_box',
    nameTh: 'หีบอาวุธ 4★ ครบ 5 สาย (F2P)',
    descTh: 'สุ่มรับอาวุธ 4★ ฟรี 1 ชิ้น (ดาบใหญ่/ดาบเล็ก/หอก/ธนู/สื่อเวท) จำกัด 2 ครั้ง/วัน',
    goldCost: 15000,
    maxDaily: 2,
    reward: {
      f2pWeapon4Box: true,
    },
  },
];

export const STARLIGHT_OFFERS: StarlightOffer[] = [
  {
    id: 'sl_eclipse_ticket',
    category: 'ticket',
    nameTh: 'ตั๋วสุริยคราส (Eclipse Ticket)',
    descTh: 'ใช้สุ่มกาชาตัวละครและอาวุธ 1 ครั้ง (+1 ตั๋วอัญเชิญ)',
    dustCost: 30,
    maxMonthly: 10,
    summonTickets: 1,
  },
  {
    id: 'sl_astral_ticket',
    category: 'ticket',
    nameTh: 'หีบตั๋วดาราจักร (Astral Pack)',
    descTh: 'รับ +160 เพชรดารา และ +1 ตั๋วอัญเชิญ',
    dustCost: 50,
    maxMonthly: 5,
    summonTickets: 1,
    astralGems: 160,
  },
  // All 4 new 4★ Heroes
  ...FOUR_STAR_CHARACTERS.map((hero) => ({
    id: `sl_hero_${hero.id}`,
    category: 'hero4' as const,
    nameTh: `แลกตัวละคร 4★: ${hero.name}`,
    descTh: `${hero.factionLabelTh} · ${hero.elementLabelTh} (หากมีแล้วปลดล็อก Eidolon +1)`,
    dustCost: 120,
    maxMonthly: 2,
    heroId: hero.id,
  })),
  // 10 F2P 4★ Weapons (All 5 Weapon Types — Starlight Dust Shop)
  ...F2P_WEAPONS_4STAR.map((wpn) => ({
    id: `sl_wpn4_${wpn.id}`,
    category: 'weapon5' as const,
    nameTh: `${wpn.name} (4★)`,
    descTh: `[${WEAPON_TYPES[wpn.weaponType].nameTh}] ${wpn.passiveDesc}`,
    dustCost: 80,
    maxMonthly: 5,
    weaponId: wpn.id,
  })),
  // All Signature 5★ Weapons (strictly 1 per character / month)
  ...SIGNATURE_WEAPONS_5STAR.map((wpn) => ({
    id: `sl_wpn_${wpn.id}`,
    category: 'weapon5' as const,
    nameTh: wpn.name,
    descTh: `[${WEAPON_TYPES[wpn.weaponType].shortTh}] อาวุธประจำตัว 5★ (${wpn.signatureBonusDesc ?? wpn.passiveDesc})`,
    dustCost: 450,
    maxMonthly: 1,
    weaponId: wpn.id,
  })),
];

export const SALVAGE_REWARDS = {
  artifactRareEssence: 25,
  artifactEpicEssence: 60,
  weapon3ExcessDust: 15,
  custom5StarCraftCost: 200,
} as const;
