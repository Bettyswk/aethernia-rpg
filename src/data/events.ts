import type { BondGiftId } from './affinity';

export type Match3GemColor = 'fire' | 'ice' | 'wind' | 'lightning' | 'light' | 'dark';
export type Match3SpecialKind = 'none' | 'bomb' | 'rainbow';

export const MATCH3_SIZE = 7;
export const MATCH3_MAX_MOVES = 20;
export const MATCH3_DAILY_PLAYS = 3;

export const MATCH3_GEM_COLORS: Match3GemColor[] = [
  'fire',
  'ice',
  'wind',
  'lightning',
  'light',
  'dark',
];

export const MATCH3_GEM_META: Record<
  Match3GemColor,
  { nameTh: string; iconPath: string; hex: string; glow: string }
> = {
  fire: { nameTh: 'ไฟ', iconPath: '/assets/icons/gem_fire.png', hex: '#f97316', glow: 'rgba(249,115,22,0.55)' },
  ice: { nameTh: 'น้ำแข็ง', iconPath: '/assets/icons/gem_ice.png', hex: '#38bdf8', glow: 'rgba(56,189,248,0.55)' },
  wind: { nameTh: 'ลม', iconPath: '/assets/icons/gem_wind.png', hex: '#34d399', glow: 'rgba(52,211,153,0.55)' },
  lightning: { nameTh: 'สายฟ้า', iconPath: '/assets/icons/gem_lightning.png', hex: '#a855f7', glow: 'rgba(168,85,247,0.55)' },
  light: { nameTh: 'แสง', iconPath: '/assets/icons/gem_light.png', hex: '#facc15', glow: 'rgba(250,204,21,0.55)' },
  dark: { nameTh: 'มืด', iconPath: '/assets/icons/gem_dark.png', hex: '#ec4899', glow: 'rgba(236,72,153,0.55)' },
};

export interface EventLoginReward {
  day: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  labelTh: string;
  astralGems?: number;
  summonTickets?: number;
  relicEssence?: number;
  bondGiftId?: BondGiftId;
  bondGiftQty?: number;
  heroId?: string;
}

export const EVENT_LOGIN_REWARDS: EventLoginReward[] = [
  { day: 1, labelTh: 'เพชรดารา ×300', astralGems: 300 },
  { day: 2, labelTh: 'ตั๋วอัญเชิญ ×2', summonTickets: 2 },
  { day: 3, labelTh: 'ชุดชาสมุนไพร ×3', bondGiftId: 'gift_astral_tea', bondGiftQty: 3 },
  { day: 4, labelTh: 'เพชรดารา ×400', astralGems: 400 },
  { day: 5, labelTh: 'ผงผลึกอาร์ติแฟกต์ ×250', relicEssence: 250 },
  { day: 6, labelTh: 'ตั๋วอัญเชิญ ×3', summonTickets: 3 },
  { day: 7, labelTh: 'รับฟรี 4★ ไค (Kai) + เพชร ×500!', heroId: 'kai', astralGems: 500 },
];

export interface FestivalShopOffer {
  id: string;
  nameTh: string;
  descTh: string;
  tokenCost: number;
  reward: {
    summonTickets?: number;
    bondGiftId?: BondGiftId;
    bondGiftQty?: number;
    relicEssence?: number;
    random5StarArtifact?: boolean;
  };
}

export const FESTIVAL_SHOP_OFFERS: FestivalShopOffer[] = [
  {
    id: 'fest_ticket_1',
    nameTh: 'ตั๋วอัญเชิญดาราจักร ×1',
    descTh: 'ใช้สุ่มตัวละครหรืออาวุธในหน้าอัญเชิญ',
    tokenCost: 120,
    reward: { summonTickets: 1 },
  },
  {
    id: 'fest_gift_tea',
    nameTh: 'ชุดชาสมุนไพรดาราจักร ×2',
    descTh: 'ของขวัญสายสัมพันธ์ (+150 Bond EXP ต่อชิ้น)',
    tokenCost: 90,
    reward: { bondGiftId: 'gift_astral_tea', bondGiftQty: 2 },
  },
  {
    id: 'fest_gift_crystal',
    nameTh: 'ผลึกพันธสัญญาบริสุทธิ์ ×1',
    descTh: 'ของขวัญสายสัมพันธ์ระดับสูง (+350 Bond EXP)',
    tokenCost: 140,
    reward: { bondGiftId: 'gift_celestial_crystal', bondGiftQty: 1 },
  },
  {
    id: 'fest_essence',
    nameTh: 'ผงผลึกอาร์ติแฟกต์ ×200',
    descTh: 'ใช้เสริมพลังอาร์ติแฟกต์ระดับ +1 ถึง +15',
    tokenCost: 100,
    reward: { relicEssence: 200 },
  },
  {
    id: 'fest_art_5star',
    nameTh: 'กล่องอาร์ติแฟกต์ 5★ สุ่มเซ็ต ×1',
    descTh: 'การันตีอาร์ติแฟกต์ระดับตำนาน 5★ ทันที 1 ชิ้น',
    tokenCost: 280,
    reward: { random5StarArtifact: true },
  },
];

export interface AstralPassTier {
  level: number; // 1..20
  expRequired: number;
  labelTh: string;
  astralGems?: number;
  gold?: number;
  summonTickets?: number;
  relicEssence?: number;
  bondGiftId?: BondGiftId;
  bondGiftQty?: number;
}

export const ASTRAL_PASS_EXP_PER_LEVEL = 100;

export const ASTRAL_PASS_TIERS: AstralPassTier[] = Array.from({ length: 20 }, (_, i) => {
  const level = i + 1;
  const expRequired = level * ASTRAL_PASS_EXP_PER_LEVEL;
  if (level === 20) {
    return {
      level,
      expRequired,
      labelTh: 'เพชรดารา ×800 + ตั๋วอัญเชิญ ×5',
      astralGems: 800,
      summonTickets: 5,
    };
  }
  if (level % 5 === 0) {
    return {
      level,
      expRequired,
      labelTh: 'ตั๋วอัญเชิญ ×2 + เพชรดารา ×200',
      summonTickets: 2,
      astralGems: 200,
    };
  }
  if (level % 3 === 0) {
    return {
      level,
      expRequired,
      labelTh: 'ชุดชาสมุนไพร ×2 + ผงผลึก ×120',
      bondGiftId: 'gift_astral_tea',
      bondGiftQty: 2,
      relicEssence: 120,
    };
  }
  if (level % 2 === 0) {
    return {
      level,
      expRequired,
      labelTh: 'เพชรดารา ×120 + ทอง ×15,000',
      astralGems: 120,
      gold: 15000,
    };
  }
  return {
    level,
    expRequired,
    labelTh: 'ผงผลึก ×100 + ทอง ×10,000',
    relicEssence: 100,
    gold: 10000,
  };
});
