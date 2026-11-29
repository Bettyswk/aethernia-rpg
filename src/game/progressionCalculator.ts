import type { DailyQuestId, DailyQuestsState, OfflineRewardSummary } from '../types/progression';

export function getEffectiveDateString(dayOffset = 0): string {
  const d = new Date(Date.now() + dayOffset * 86400 * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getChroniclerExpNeeded(level: number): number {
  return 100 + (Math.max(1, level) - 1) * 50;
}

export function getMaxIdleCapMinutes(chroniclerLevel: number): number {
  // Base 12 hours (720 min) + 1 hour (60 min) every 10 Chronicler levels
  return 720 + Math.floor(chroniclerLevel / 10) * 60;
}

export function getQuickDispatchCostGems(usedToday: number): number {
  if (usedToday <= 0) return 0; // Free 1st time each day
  if (usedToday === 1) return 50;
  if (usedToday === 2) return 100;
  return 150;
}

/**
 * Exact Idle Rewards Formula:
 * - Gold/min = (60 + stageIndex * 20) * (1 + chroniclerLevel * 0.02)
 * - Soul Shards/min = (35 + stageIndex * 14) * (1 + chroniclerLevel * 0.02)
 * - Skill Tomes = 1 every 30 minutes
 * - Equipment Boxes = 1 every 60 minutes
 */
export function calculateIdleRewards(
  elapsedMinutesRaw: number,
  stageIndex: number,
  chroniclerLevel: number,
  sourceLabel = 'รางวัลฟาร์มสะสม',
  applyMaxCap = true,
): OfflineRewardSummary {
  const maxCapMinutes = getMaxIdleCapMinutes(chroniclerLevel);
  const cappedMinutes = applyMaxCap
    ? Math.max(0, Math.min(maxCapMinutes, elapsedMinutesRaw))
    : Math.max(0, elapsedMinutesRaw);

  const mult = 1 + chroniclerLevel * 0.02;
  const goldPerMin = (60 + stageIndex * 20) * mult;
  const shardsPerMin = (35 + stageIndex * 14) * mult;

  return {
    elapsedMinutes: Math.floor(elapsedMinutesRaw),
    cappedMinutes: Math.floor(cappedMinutes),
    maxCapMinutes,
    gold: Math.floor(goldPerMin * cappedMinutes),
    soulShards: Math.floor(shardsPerMin * cappedMinutes),
    skillTomes: Math.floor(cappedMinutes / 30),
    equipmentBoxes: Math.floor(cappedMinutes / 60),
    chroniclerExp: Math.max(1, Math.floor(cappedMinutes * 2)),
    sourceLabel,
  };
}

export function createFreshDailyQuests(dateStr: string): DailyQuestsState {
  const quests: Record<DailyQuestId, DailyQuestsState['quests'][DailyQuestId]> = {
    login: {
      id: 'login',
      titleTh: 'ล็อกอินเข้าสู่โลก Aethernia',
      progress: 1,
      target: 1,
      points: 20,
      claimed: false,
    },
    claim_idle: {
      id: 'claim_idle',
      titleTh: 'รับรางวัลหีบฟาร์มสะสม (Idle / ออฟไลน์)',
      progress: 0,
      target: 1,
      points: 20,
      claimed: false,
    },
    win_battles: {
      id: 'win_battles',
      titleTh: 'ชนะด่านบอสหรือลงดันเจี้ยนฟาร์ม 2 ครั้ง',
      progress: 0,
      target: 2,
      points: 20,
      claimed: false,
    },
    upgrade_hero: {
      id: 'upgrade_hero',
      titleTh: 'อัปเลเวลตัวละครหรืออัปเกรดสกิล 1 ครั้ง',
      progress: 0,
      target: 1,
      points: 20,
      claimed: false,
    },
    equip_gear: {
      id: 'equip_gear',
      titleTh: 'สวมใส่อุปกรณ์ให้ตัวละคร 1 ครั้ง',
      progress: 0,
      target: 1,
      points: 20,
      claimed: false,
    },
    summon_or_dispatch: {
      id: 'summon_or_dispatch',
      titleTh: 'สุ่มกาชา หรือ เร่งเวลาสำรวจ 1 ครั้ง',
      progress: 0,
      target: 1,
      points: 20,
      claimed: false,
    },
  };

  return {
    dateStr,
    activityPoints: 0,
    claimedMilestones: [],
    quests,
  };
}

export interface DailyMilestoneReward {
  points: number;
  gold: number;
  soulShards: number;
  skillTomes: number;
  astralGems: number;
  summonTickets: number;
  chroniclerExp: number;
}

// Total Astral Gems across 5 chests = 15 + 20 + 20 + 20 + 25 = 100 Astral Gems + 1 Summon Ticket!
export const DAILY_MILESTONES: DailyMilestoneReward[] = [
  { points: 20, gold: 200, soulShards: 80, skillTomes: 0, astralGems: 15, summonTickets: 0, chroniclerExp: 30 },
  { points: 40, gold: 300, soulShards: 120, skillTomes: 0, astralGems: 20, summonTickets: 0, chroniclerExp: 40 },
  { points: 60, gold: 400, soulShards: 0, skillTomes: 6, astralGems: 20, summonTickets: 0, chroniclerExp: 50 },
  { points: 80, gold: 500, soulShards: 0, skillTomes: 10, astralGems: 20, summonTickets: 0, chroniclerExp: 60 },
  { points: 100, gold: 800, soulShards: 150, skillTomes: 5, astralGems: 25, summonTickets: 1, chroniclerExp: 100 },
];

export interface CheckInDayReward {
  day: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  titleTh: string;
  descTh: string;
  gold?: number;
  soulShards?: number;
  skillTomes?: number;
  astralGems?: number;
  summonTickets?: number;
  grantsSolarion4Piece?: boolean;
  grants5StarSelector?: boolean;
}

export const CHECK_IN_7_DAYS: CheckInDayReward[] = [
  { day: 1, titleTh: 'วันที่ 1', descTh: '+500 ทอง · +150 ศิลา · +100 อัญมณี', gold: 500, soulShards: 150, astralGems: 100 },
  { day: 2, titleTh: 'วันที่ 2', descTh: '+800 ทอง · +15 ตำรา · +150 อัญมณี', gold: 800, skillTomes: 15, astralGems: 150 },
  { day: 3, titleTh: 'วันที่ 3', descTh: 'เซ็ตอุปกรณ์เพลิงสุริยะ 4 ชิ้น!', grantsSolarion4Piece: true },
  { day: 4, titleTh: 'วันที่ 4', descTh: 'ตั๋วสุ่ม x2 ใบ · +200 อัญมณี', summonTickets: 2, astralGems: 200 },
  { day: 5, titleTh: 'วันที่ 5', descTh: '+1,200 ทอง · +300 ศิลา · +20 ตำรา', gold: 1200, soulShards: 300, skillTomes: 20 },
  { day: 6, titleTh: 'วันที่ 6', descTh: 'ตั๋วสุ่ม x3 ใบ · +300 อัญมณี', summonTickets: 3, astralGems: 300 },
  { day: 7, titleTh: 'วันที่ 7', descTh: 'เลือกรับตัวละครหลัก 5★ ฟรี 1 ตัว!', grants5StarSelector: true },
];
