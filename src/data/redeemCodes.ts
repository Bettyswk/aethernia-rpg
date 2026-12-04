export interface RedeemCodeReward {
  code: string;
  titleTh: string;
  astralGems?: number;
  gold?: number;
  standardTickets?: number;
  limitedTickets?: number;
  summonTickets?: number;
  skillTomes?: number;
  soulShards?: number;
  starlightDust?: number;
  relicEssence?: number;
  random5StarArtifacts?: number;
}

export const REDEEM_CODES: RedeemCodeReward[] = [
  {
    code: 'AETHER5000',
    titleTh: 'ของขวัญเพชรดาราแห่งเอเธอร์เนีย',
    astralGems: 5000,
  },
  {
    code: 'STARLIGHT5000',
    titleTh: 'แพ็กแสงดาราจักรและตั๋วอัญเชิญถาวร',
    astralGems: 5000,
    standardTickets: 10,
  },
  {
    code: 'ECLIPSE5000',
    titleTh: 'แพ็กสุริยคราสและตั๋วลิมิเต็ด',
    astralGems: 5000,
    limitedTickets: 10,
  },
  {
    code: 'ASTRAL5000',
    titleTh: 'แพ็กดาราจักรและผงผลึกอาร์ติแฟกต์',
    astralGems: 5000,
    relicEssence: 1000,
  },
  {
    code: 'MCJOURNEY',
    titleTh: 'เสบียงออกเดินทางของผู้จารึก',
    gold: 500000,
    soulShards: 3000,
    skillTomes: 60,
  },
  {
    code: 'RELICCRAFT',
    titleTh: 'หีบช่างหลอมอาร์ติแฟกต์ตำนาน 5★',
    starlightDust: 1500,
    relicEssence: 500,
    random5StarArtifacts: 2,
  },
  {
    code: 'AETHERNIA2026',
    titleTh: 'ของขวัญเปิดตัวจักรวรรดิเอเธอร์เนีย',
    astralGems: 1600,
    gold: 10000,
  },
  {
    code: 'STARGAZER',
    titleTh: 'พรแห่งผู้เฝ้ามองดาราจักร',
    limitedTickets: 5,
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
  if (reward.standardTickets) parts.push(`+${reward.standardTickets} ตั๋วดาราจักร`);
  const lim = (reward.limitedTickets ?? 0) + (reward.summonTickets ?? 0);
  if (lim > 0) parts.push(`+${lim} ตั๋วสุริยคราส`);
  if (reward.gold) parts.push(`+${reward.gold.toLocaleString()} ทอง`);
  if (reward.soulShards) parts.push(`+${reward.soulShards.toLocaleString()} ศิลาวิญญาณ`);
  if (reward.skillTomes) parts.push(`+${reward.skillTomes} ตำราสกิล`);
  if (reward.starlightDust) parts.push(`+${reward.starlightDust.toLocaleString()} ผงผลึก`);
  if (reward.relicEssence) parts.push(`+${reward.relicEssence.toLocaleString()} Relic Essence`);
  if (reward.random5StarArtifacts) parts.push(`+${reward.random5StarArtifacts} อาร์ติแฟกต์ 5★ สุ่มเซ็ต`);
  return parts.join(' · ');
}
