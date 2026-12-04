export type DragonRank = 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';

export const MAX_DRAGON_RAID_DAILY_ENTRIES = 2;
export const DRAGON_RAID_MAX_TURNS = 10;

export interface DragonRankTier {
  rank: DragonRank;
  minDamage: number;
  astralGems: number;
  relicEssence: number;
  honorPoints: number;
  badgeClass: string;
}

export const DRAGON_RANK_TIERS: DragonRankTier[] = [
  {
    rank: 'D',
    minDamage: 0,
    astralGems: 40,
    relicEssence: 30,
    honorPoints: 20,
    badgeClass: 'border-slate-500/60 bg-slate-800 text-slate-200',
  },
  {
    rank: 'C',
    minDamage: 15_000,
    astralGems: 70,
    relicEssence: 55,
    honorPoints: 40,
    badgeClass: 'border-emerald-400/60 bg-emerald-950/70 text-emerald-200',
  },
  {
    rank: 'B',
    minDamage: 40_000,
    astralGems: 110,
    relicEssence: 85,
    honorPoints: 70,
    badgeClass: 'border-sky-400/60 bg-sky-950/70 text-sky-200',
  },
  {
    rank: 'A',
    minDamage: 90_000,
    astralGems: 160,
    relicEssence: 130,
    honorPoints: 110,
    badgeClass: 'border-violet-400/60 bg-violet-950/70 text-violet-200',
  },
  {
    rank: 'S',
    minDamage: 180_000,
    astralGems: 230,
    relicEssence: 190,
    honorPoints: 160,
    badgeClass: 'border-amber-300/70 bg-amber-950/70 text-amber-200',
  },
  {
    rank: 'SS',
    minDamage: 350_000,
    astralGems: 320,
    relicEssence: 280,
    honorPoints: 240,
    badgeClass: 'border-orange-300/80 bg-orange-950/80 text-orange-200',
  },
  {
    rank: 'SSS',
    minDamage: 650_000,
    astralGems: 450,
    relicEssence: 400,
    honorPoints: 350,
    badgeClass: 'border-yellow-300 bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950',
  },
];

export function evaluateDragonRank(totalDamage: number): DragonRankTier {
  const safeDmg = Number.isFinite(totalDamage) ? Math.max(0, totalDamage) : 0;
  let matched = DRAGON_RANK_TIERS[0];
  for (const tier of DRAGON_RANK_TIERS) {
    if (safeDmg >= tier.minDamage) matched = tier;
  }
  return matched;
}
