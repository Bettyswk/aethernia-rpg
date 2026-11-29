export type DailyQuestId =
  | 'login'
  | 'claim_idle'
  | 'win_battles'
  | 'upgrade_hero'
  | 'equip_gear'
  | 'summon_or_dispatch';

export interface DailyQuestProgress {
  id: DailyQuestId;
  titleTh: string;
  progress: number;
  target: number;
  points: number;
  claimed: boolean;
}

export interface DailyQuestsState {
  dateStr: string; // YYYY-MM-DD
  activityPoints: number;
  claimedMilestones: number[]; // [20, 40, 60, 80, 100]
  quests: Record<DailyQuestId, DailyQuestProgress>;
}

export interface CheckInState {
  claimedDays: number[]; // e.g. [1, 2, ...] up to 7
  lastClaimDateStr: string | null; // YYYY-MM-DD
}

export interface OfflineRewardSummary {
  elapsedMinutes: number;
  cappedMinutes: number;
  maxCapMinutes: number;
  gold: number;
  soulShards: number;
  skillTomes: number;
  equipmentBoxes: number;
  chroniclerExp: number;
  sourceLabel: string;
}
