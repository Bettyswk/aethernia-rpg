export interface RedeemCodeReward {
  code: string;
  titleTh: string;
  astralGems?: number;
  gold?: number;
  summonTickets?: number;
  skillTomes?: number;
  soulShards?: number;
}

export const REDEEM_CODES: RedeemCodeReward[] = [
  {
    code: 'AETHERNIA2026',
    titleTh: 'ของขวัญเปิดตัวจักรวรรดิเอเธอร์เนีย',
    astralGems: 1600,
    gold: 10000,
  },
  {
    code: 'STARGAZER',
    titleTh: 'พรแห่งผู้เฝ้ามองดาราจักร',
    summonTickets: 5,
    skillTomes: 10,
  },
  {
    code: 'CROWN5STAR',
    titleTh: 'ตรามงกุฎแห่งผู้พิชิต 5 ดาว',
    astralGems: 800,
    soulShards: 15000,
  },
];

export function findRedeemCode(rawInput: string): RedeemCodeReward | null {
  const normalized = rawInput.trim().toUpperCase();
  if (!normalized) return null;
  return REDEEM_CODES.find((c) => c.code === normalized) ?? null;
}

export function formatRedeemRewardSummary(reward: RedeemCodeReward): string {
  const parts: string[] = [];
  if (reward.astralGems) parts.push(`+${reward.astralGems.toLocaleString()} เพชรดารา`);
  if (reward.gold) parts.push(`+${reward.gold.toLocaleString()} ทอง`);
  if (reward.summonTickets) parts.push(`+${reward.summonTickets} ตั๋วสุริยคราส`);
  if (reward.skillTomes) parts.push(`+${reward.skillTomes} ตำราสกิล`);
  if (reward.soulShards) parts.push(`+${reward.soulShards.toLocaleString()} ศิลาวิญญาณ`);
  return parts.join(' · ');
}
