export type BannerType = 'character' | 'weapon' | 'standard';

export type GachaRarity = 3 | 4 | 5;

export interface BannerPityState {
  pity5: number;
  pity4: number;
  isGuaranteed: boolean;
  totalPulls: number;
}

export interface SummonPullOutcome {
  id: string;
  banner: BannerType;
  itemType: 'character' | 'weapon';
  itemId: string;
  nameTh: string;
  rarity: GachaRarity;
  badgeText: 'NEW!' | 'EIDOLON UP!' | 'MAX E6 (+40 SD)' | 'REFINE UP!' | 'MAX R5' | null;
  subText: string;
  stardustGained: number;
  pityAtPull: number;
  timestamp: number;
}

export interface GachaState {
  featuredCharacterId: string;
  featuredWeaponTemplateId: string;
  banners: Record<BannerType, BannerPityState>;
  standardSelectorClaimedCount: number; // how many 300-pull milestones claimed
  stardust: number;
  history: SummonPullOutcome[];
}

export interface EidolonDefinition {
  rank: 1 | 2 | 3 | 4 | 5 | 6;
  nameTh: string;
  description: string;
}
