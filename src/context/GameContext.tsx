import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { haptics } from '../utils/haptics';
import {
  getCurrentRiftWeekKey,
  PARALLEL_RIFT_STAR_MILESTONES,
} from '../data/parallelRift';
import {
  ACHIEVEMENT_MILESTONE_CHESTS,
  ACHIEVEMENTS_LIST,
  DEFAULT_ACHIEVEMENT_STATS,
  evaluateAchievementProgress,
  formatAchievementRewardLabel,
  type AchievementStats,
  type RetroactiveProgressInput,
} from '../data/achievements';
import { CHARACTER_MAP, PLAYABLE_CHARACTERS } from '../data/characters';
import { nativeStorage } from '../utils/nativeStorage';
import type { CodexCategoryId } from '../data/codex';
import { CONQUEROR_PATH_MILESTONES } from '../data/conquerorPath';
import type { CutsceneId } from '../data/cutscenes';
import {
  getMainTowerFloor,
  RAID_SCORE_MILESTONES,
  UNIVERSAL_REFINEMENT_CORE_COST,
  WEEKLY_RAID_BOSSES,
} from '../data/endgame';
import {
  applyBondExp,
  BOND_GIFTS,
  BOND_STORY_GEM_REWARD,
  DEFAULT_BOND_GIFTS,
  MAX_BOND_LEVEL,
  type BondGiftId,
  type HeroBondProgress,
} from '../data/affinity';
import {
  evaluateDragonRank,
  MAX_DRAGON_RAID_DAILY_ENTRIES,
} from '../data/dragonRaid';
import {
  ASTRAL_PASS_TIERS,
  EVENT_LOGIN_REWARDS,
  FESTIVAL_SHOP_OFFERS,
  MATCH3_DAILY_PLAYS,
} from '../data/events';
import {
  isCosmeticUnlocked,
} from '../data/profileCosmetics';
import { CHAPTER_ENEMIES, type ChapterId } from '../data/enemies';
import { WEAPON_TYPES, type ElementId, type FactionId } from '../data/lore';
import { decodeSaveString, encodeCompressedSave } from '../utils/saveCodec';
import {
  createDefaultSkillLevels,
  createEmptyLoadout,
  EQUIP_SLOTS,
  EQUIPMENT_SETS,
  EQUIPMENT_TEMPLATES,
} from '../data/equipment';
import { GACHA_WEAPONS_5STAR, PULL_COST_GEMS } from '../data/gacha';
import { findRedeemCode, formatRedeemRewardSummary } from '../data/redeemCodes';
import { GOLD_SUPPLY_OFFERS, SALVAGE_REWARDS, STARLIGHT_OFFERS } from '../data/shop';
import {
  LABYRINTH_ROOMS,
  LABYRINTH_WEEKLY_MILESTONES,
  rollBlessingChoices,
  type LabyrinthBlessingId,
} from '../data/labyrinth';
import {
  ARTIFACT_DUNGEON_MAP,
  ARTIFACT_DUNGEON_STAMINA_COST,
  ARTIFACT_DUNGEON_TIERS,
  computeRegeneratedStamina,
  getArtifactTierKey,
  MAX_ASTRAL_STAMINA,
  MAX_STAMINA_REFILLS_PER_DAY,
  rollArtifactDungeonRewards,
  STAMINA_REFILL_AMOUNT,
  STAMINA_REFILL_GEM_COST,
  type ArtifactDungeonDropResult,
  type ArtifactDungeonId,
  type ArtifactDungeonTier,
} from '../data/artifactDungeons';
import {
  createDefaultSystemMails,
  hasMailRewards,
  mergeMissingSystemMails,
  type MailItem,
} from '../data/mailbox';
import { STORY_DIALOGUE_ORDER } from '../data/storyDialogues';
import {
  F2P_WEAPONS_3STAR,
  F2P_WEAPONS_4STAR,
  SIGNATURE_WEAPONS_5STAR,
  STARTER_FREE_WEAPON_IDS,
  WEAPON_MAP,
  type OwnedWeaponItem,
} from '../data/weapons';
import {
  CAMPAIGN_STAGES,
  NIGHTMARE_REWARD_MULT,
  RESOURCE_DUNGEONS,
  STARTER_INVENTORY,
  type CampaignDifficulty,
  type DungeonDefinition,
  type InventoryItem,
} from '../data/world';
import { combatEngine, type BattleReportPayload } from '../game/combatEngine';
import {
  explorationBridge,
  ZONE_CONFIGS,
  type ZoneAnchorSpec,
  type ZoneChestSpec,
  type ZoneEnemySpec,
  type ZoneSwitchSpec,
} from '../game/explorationBridge';
import {
  getActiveAccount,
  getSaveKeyForUid,
  listAccounts,
  loginAccount,
  logoutAccount,
  quickSwitchAccount,
  registerAccount,
  type AccountRecord,
} from '../utils/authStorage';
import { audioEngine } from '../utils/audioEngine';
import { soundEngine } from '../utils/soundEngine';
import { performanceSettings } from '../utils/performanceSettings';
import { createInitialGachaState, executeGachaPulls } from '../game/gachaEngine';
import {
  calculateIdleRewards,
  CHECK_IN_7_DAYS,
  createFreshDailyQuests,
  DAILY_MILESTONES,
  getChroniclerExpNeeded,
  getEffectiveDateString,
  getQuickDispatchCostGems,
} from '../game/progressionCalculator';
import type {
  EquipSlot,
  EquipmentItem,
  EquipmentSetId,
  HeroEquipmentLoadout,
  HeroSkillLevels,
} from '../types/equipment';
import type { BannerType, GachaState, SummonPullOutcome } from '../types/gacha';
import type {
  CheckInState,
  DailyQuestId,
  DailyQuestsState,
  OfflineRewardSummary,
} from '../types/progression';

export type NavTab = 'battle' | 'adventure' | 'summon' | 'characters' | 'formation' | 'inventory';
export type EventsHubTab = 'gift' | 'checkin' | 'conqueror' | 'trial' | 'redeem';
export type ShopTab = 'supply' | 'starlight' | 'salvage';

export interface ShopState {
  dailyResetStr: string; // YYYY-MM-DD
  monthResetStr: string; // YYYY-MM
  dailyPurchases: Record<string, number>;
  monthlyPurchases: Record<string, number>;
}

export interface ExplorationSaveState {
  chapter: ChapterId;
  x: number;
  y: number;
  defeatedIds: string[];
  claimedChests: string[];
  unlockedAnchors: string[];
  activatedSwitches: string[];
}

export interface LabyrinthRunState {
  active: boolean;
  currentRoom: number; // 1..7 (8 = finished)
  blessings: LabyrinthBlessingId[];
  pendingBlessingChoices: LabyrinthBlessingId[];
  labyrinthCoins: number;
  heroCarryState: Record<string, { hpPct: number; energy: number }>;
  highestRoomClearedThisWeek: number;
  claimedWeeklyMilestones: number[];
  weekKey: string;
}

export interface ResourcesState {
  gold: number;
  soulShards: number;
  skillTomes: number;
  astralGems: number;
  summonTickets: number;
  astralSeals: number;
  universalRefinementCores: number;
  starlightDust: number;
  relicEssence: number;
}

export interface EndgameState {
  mainTowerClearedFloor: number;
  mainTowerStars: Record<number, number>;
  claimedTowerStarMilestones: number[];
  factionTowerCleared: Record<FactionId, number>;
  raidBossIndex: number;
  raidTickets: number;
  raidBestScore: number;
  raidClaimedScoreMilestones: number[];
}

export interface PersistedGameState {
  version: number;
  chroniclerLevel: number;
  chroniclerExp: number;
  resources: ResourcesState;
  currentStageIndex: number;
  highestUnlockedStageIndex: number;
  clearedStageCodes: string[];
  campaignDifficulty: CampaignDifficulty;
  nightmareClearedStageCodes: string[];
  ownedHeroIds: string[];
  heroLevels: Record<string, number>;
  heroEidolons: Record<string, number>;
  heroSkillLevels: Record<string, HeroSkillLevels>;
  heroEquipment: Record<string, HeroEquipmentLoadout>;
  equipmentBag: EquipmentItem[];
  heroEquippedWeapons: Record<string, string | null>;
  weaponBag: OwnedWeaponItem[];
  starterWeaponsGranted?: boolean;
  formation: (string | null)[];
  teamPresets?: (string | null)[][];
  activeTeamPresetIndex?: number;
  seenPatch12?: boolean;
  seenPatch13?: boolean;
  clearedAstreaQuestIds?: string[];
  clearedAuroraQuestIds?: string[];
  seenCh8PostCredit?: boolean;
  constellations?: Record<string, number>;
  parallelRiftProgress?: Record<number, number>;
  parallelRiftClaimedStars?: number[];
  parallelRiftWeekKey?: string;
  lastAfkClaimTime?: number;
  offlineBankedSeconds?: number;
  // Ver 1.3 QoL & Exploration Fields (Safe Fallback)
  weeklyResetCount?: number;
  resetWeekKey?: string;
  autoSalvage3StarArtifacts?: boolean;
  wispElement?: ElementId;
  solvedPuzzles?: string[];
  campfireBuffBattles?: number;
  wanderingMerchantDate?: string;
  wanderingMerchantBoughtIds?: string[];
  highestMatch3Combo?: number;
  inventory: InventoryItem[];
  dungeonEntries: Record<DungeonDefinition['id'], number>;
  gacha: GachaState;
  gachaPity: { limited: number; standard: number; weapon: number };
  gachaHistory: SummonPullOutcome[];
  dailyQuests: DailyQuestsState;
  checkIn: CheckInState;
  endgame: EndgameState;
  codexDiscoveredEnemyIds: string[];
  codexClaimedEnemyIds: string[];
  claimedCodex: string[];
  resonanceSlots: string[];
  resonanceUnlockedSlots: number;
  mailbox: MailItem[];
  deletedMailIds: string[];
  labyrinth: LabyrinthRunState;
  astralStamina: number;
  lastStaminaRegenAt: number;
  staminaRefillsToday: number;
  staminaRefillDate: string;
  clearedArtifactTiers: string[];
  highestDragonDamage: number;
  dragonRaidEntriesToday: number;
  dragonRaidDate: string;
  honorPoints: number;
  heroBonds: Record<string, HeroBondProgress>;
  bondGifts: Record<BondGiftId, number>;
  claimedBondStories: string[];
  equippedFrameId: string;
  equippedTitleId: string;
  eventLoginDays: number;
  lastEventLoginDate: string;
  eventTokens: number;
  match3HighScore: number;
  match3DailyPlays: number;
  lastMatch3Date: string;
  astralPassExp: number;
  astralPassClaimedLevels: number[];
  trialClaimed: string[];
  seenCutscenes: string[];
  free5StarSelectors: number;
  claimedConquerorSteps: string[];
  claimedChapterChests: number[];
  claimedTrials: string[];
  redeemedCodes: string[];
  shop: ShopState;
  achievementStats: AchievementStats;
  claimedAchievements: string[];
  claimedAchievementMilestones: number[];
  exploration: ExplorationSaveState;
  mcGender: 'male' | 'female';
  mcName: string;
  quickDispatchUsedToday: number;
  simulatedDayOffset: number;
  idleStartedAt: number;
  lastActiveAt: number;
  lastSavedAt: number;
}

export interface IdleChestPreview {
  elapsedSeconds: number;
  maxCapMinutes: number;
  gold: number;
  soulShards: number;
  skillTomes: number;
  equipmentBoxes: number;
}

interface GameContextValue {
  state: PersistedGameState;
  effectiveDateStr: string;
  hasExistingSave: boolean;
  inGame: boolean;
  activeTab: NavTab;
  idleChest: IdleChestPreview;
  pendingOfflinePopup: OfflineRewardSummary | null;
  codexOpen: boolean;
  codexCategory: CodexCategoryId;
  unclaimedCodexCount: number;
  toastMessage: string | null;
  openCodex: (category?: CodexCategoryId) => void;
  closeCodex: () => void;
  claimCodexEntryReward: (enemyId: string) => void;
  claimCodexReward: (codexKey: string, label?: string) => void;
  startGame: () => void;
  setActiveTab: (tab: NavTab) => void;
  resetSave: () => void;
  claimIdleChest: () => void;
  claimOfflineRewards: () => void;
  dismissOfflinePopup: () => void;
  runQuickDispatch: () => void;
  claimDailyQuest: (questId: DailyQuestId) => void;
  claimDailyMilestone: (points: number) => void;
  canClaimCheckInToday: boolean;
  nextCheckInDay: number | null;
  claimCheckInDay: (day: number, selectedHeroIdForDay7?: string) => void;
  simulateOffline4Hours: () => void;
  simulateNextDay: () => void;
  selectStage: (stageIndex: number) => void;
  challengeStageBoss: (stageIndex: number) => void;
  unlockAllChaptersForTest: () => void;
  runDungeon: (dungeonId: DungeonDefinition['id']) => void;
  refillDungeons: () => void;
  upgradeHeroLevel: (heroId: string, delta: number, freeDebug?: boolean) => void;
  upgradeHeroSkill: (heroId: string, skillKey: keyof HeroSkillLevels) => void;
  equipItem: (heroId: string, slot: EquipSlot, itemUid: string) => void;
  unequipItem: (heroId: string, slot: EquipSlot) => void;
  enhanceArtifact: (artifactUid: string) => void;
  equipWeapon: (heroId: string, weaponUid: string) => void;
  unequipWeapon: (heroId: string) => void;
  upgradeWeaponLevel: (weaponUid: string, delta?: number) => void;
  refineWeapon: (weaponUid: string) => void;
  setFormationSlot: (slotIndex: number, heroId: string | null) => void;
  toggleHeroInFormation: (heroId: string) => void;
  setFeaturedCharacter: (heroId: string) => void;
  setFeaturedWeapon: (templateId: string) => void;
  performSummon: (banner: BannerType, count: 1 | 10) => SummonPullOutcome[] | null;
  claimStandard300Selector: (heroId: string) => void;
  exchangeStardustForGems: (stardustCost: number, gemsGain: number) => void;
  exchangeStardustForWeapon: (templateId: string, stardustCost: number) => void;
  addTestGems: (amount: number) => void;
  // Endgame: Astral Tower & Weekly Raid
  startTowerFloor: (towerId: 'main' | FactionId, floor: number) => void;
  claimTowerStarMilestone: (starThreshold: number) => void;
  startWeeklyRaid: (difficultyLevel: 30 | 50 | 70 | 80) => void;
  claimRaidScoreMilestone: (scoreThreshold: number) => void;
  buyUniversalRefinementCore: () => void;
  useUniversalRefinementCore: (weaponUid: string) => void;
  debugResetRaidAndNextBoss: () => void;
  // Visual Novel Cutscenes
  activeCutsceneId: CutsceneId | null;
  playCutscene: (id: CutsceneId, onComplete?: () => void) => void;
  finishActiveCutscene: () => void;
  // Multi-Account Auth & Per-UID Saves
  accounts: AccountRecord[];
  activeAccount: AccountRecord | null;
  registerAccountAction: (
    username: string,
    password: string,
    displayName: string,
  ) => { ok: boolean; error?: string };
  loginAccountAction: (username: string, password: string) => { ok: boolean; error?: string };
  quickSwitchAccountAction: (uid: string) => void;
  logoutAction: () => void;
  // Starter Pack 5★ Selector & Conqueror Path
  starterSelectorOpen: boolean;
  setStarterSelectorOpen: (open: boolean) => void;
  claimFree5StarSelector: (heroId: string) => { heroName: string; isEidolon: boolean; eidolonRank?: number } | null;
  claimConquerorMilestone: (stageCode: string) => { title: string; summary: string } | null;
  conquerorClaimableCount: number;
  claimChapterChest: (chapter: ChapterId) => void;
  // Unified Events Hub, Hero Trials & Redeem Codes
  eventsHubOpen: boolean;
  eventsHubTab: EventsHubTab;
  openEventsHub: (tab?: EventsHubTab) => void;
  closeEventsHub: () => void;
  setEventsHubTab: (tab: EventsHubTab) => void;
  startHeroTrial: (heroId: string) => void;
  startAstreaStoryQuest: (stageId: 'astrea_q1' | 'astrea_q2' | 'astrea_q3' | 'astrea_q4') => void;
  startAuroraStoryQuest: (stageId: 'aurora_q1' | 'aurora_q2' | 'aurora_q3') => void;
  playStoryCutscene: (cutsceneId: CutsceneId) => void;
  markPatch12Seen: () => void;
  markPatch13Seen: () => void;
  parallelRiftOpen: boolean;
  openParallelRift: () => void;
  closeParallelRift: () => void;
  startParallelRiftBattle: (floor: number, teamA: string[], teamB: string[]) => void;
  claimParallelRiftStarMilestone: (starsRequired: number) => void;
  switchTeamPreset: (index: 0 | 1 | 2) => void;
  redeemGiftCode: (codeInput: string) => { ok: boolean; message: string };
  // Shop & Salvage System
  shopOpen: boolean;
  shopTab: ShopTab;
  openShop: (tab?: ShopTab) => void;
  closeShop: () => void;
  setShopTab: (tab: ShopTab) => void;
  canClaimDailyFreeSupply: boolean;
  buyGoldSupplyItem: (offerId: string) => void;
  buyStarlightItem: (offerId: string) => void;
  salvageUnequippedArtifacts: () => void;
  salvageExcess3StarWeapons: () => void;
  craftCustom5StarArtifact: (setId: EquipmentSetId, slot: EquipSlot) => void;
  // Hall of Achievements
  achievementsOpen: boolean;
  openAchievements: () => void;
  closeAchievements: () => void;
  achievementProgressInput: RetroactiveProgressInput;
  totalAchievementPoints: number;
  unclaimedAchievementsCount: number;
  claimAchievement: (achievementId: string) => void;
  claimAchievementMilestone: (pointsThreshold: number) => void;
  claimAllAchievements: () => void;
  // Save Backup (Export / Import JSON-Base64)
  exportSaveCode: () => string;
  importSaveCode: (rawCode: string) => { ok: boolean; message: string };
  showToast: (msg: string) => void;
  // Zone Exploration Mode (2.5D Top-Down) & MC Profile
  hubMode: 'battle' | 'explore';
  setHubMode: (mode: 'battle' | 'explore') => void;
  enterZoneExploration: (chapter?: ChapterId) => void;
  engageExplorationEnemy: (enemy: ZoneEnemySpec) => void;
  openExplorationChest: (chest: ZoneChestSpec) => void;
  activateExplorationAnchor: (anchor: ZoneAnchorSpec) => void;
  activateExplorationSwitch: (runeSwitch: ZoneSwitchSpec) => void;
  warpToAstralAnchor: (chapter: ChapterId) => void;
  resetZoneMonsters: (chapter: ChapterId) => void;
  mcProfileOpen: boolean;
  openMcProfile: () => void;
  closeMcProfile: () => void;
  setMcProfile: (gender: 'male' | 'female', name?: string) => void;
  sceneTransition: 'idle' | 'to-battle' | 'to-explore';
  pendingBattleReport: BattleReportPayload | null;
  dismissBattleReport: () => void;
  // AFK Journey QoL: Resonance Crystal, 100% Reset & Quick Equip
  resonanceOpen: boolean;
  openResonance: () => void;
  closeResonance: () => void;
  resonanceLevel: number;
  resonanceAnchorHeroIds: string[];
  effectiveHeroLevels: Record<string, number>;
  addHeroToResonance: (heroId: string) => void;
  removeHeroFromResonance: (heroId: string) => void;
  unlockResonanceSlot: () => void;
  getHeroResetRefund: (heroId: string) => { gold: number; soulShards: number; skillTomes: number };
  getWeeklyFreeResetsLeft: () => number;
  resetHeroLevel: (heroId: string) => void;
  toggleArtifactLock: (artifactUid: string) => void;
  toggleAutoSalvage3Star: () => void;
  setWispElement: (el: ElementId) => void;
  activateCampfireBuff: () => void;
  buyWanderingMerchantItem: (itemId: string) => void;
  solveExplorationPuzzle: (puzzleId: string, chapter: ChapterId) => void;
  quickEquipHero: (heroId: string) => void;
  unequipAllHero: (heroId: string) => void;
  // Endgame: Astral Labyrinth & In-Game Mailbox
  labyrinthOpen: boolean;
  openLabyrinth: () => void;
  closeLabyrinth: () => void;
  startLabyrinthRun: () => void;
  enterCurrentLabyrinthRoom: () => void;
  pickLabyrinthBlessing: (blessingId: LabyrinthBlessingId) => void;
  resolveLabyrinthEvent: (choice: 'blessing' | 'heal') => void;
  buyLabyrinthShopOffer: (offer: 'heal' | 'blessing' | 'skip') => void;
  claimLabyrinthWeeklyMilestone: (roomsRequired: number) => void;
  abandonLabyrinthRun: () => void;
  mailboxOpen: boolean;
  openMailbox: () => void;
  closeMailbox: () => void;
  unreadOrUnclaimedMailCount: number;
  markMailRead: (mailId: string) => void;
  claimMailReward: (mailId: string) => void;
  claimAllMailRewards: () => void;
  deleteReadMails: () => void;
  // Artifact Dungeons & Astral Stamina
  artifactDungeonOpen: boolean;
  openArtifactDungeon: () => void;
  closeArtifactDungeon: () => void;
  lastArtifactDropResult: ArtifactDungeonDropResult | null;
  clearLastArtifactDropResult: () => void;
  startArtifactDungeon: (dungeonId: ArtifactDungeonId, tier: ArtifactDungeonTier) => void;
  sweepArtifactDungeon: (dungeonId: ArtifactDungeonId, tier: ArtifactDungeonTier, times?: 1 | 3) => void;
  refillAstralStamina: () => void;
  // Campaign Nightmare Difficulty
  isNightmareUnlocked: boolean;
  setCampaignDifficulty: (mode: CampaignDifficulty) => void;
  // World Boss: Astral Dragon Raid
  dragonRaidOpen: boolean;
  openDragonRaid: () => void;
  closeDragonRaid: () => void;
  startDragonRaid: () => void;
  // Character Affinity / Bond
  giveHeroBondGift: (heroId: string, giftId: BondGiftId) => void;
  claimHeroBondStory: (heroId: string, episode: 1 | 2 | 3) => void;
  buyBondGift: (giftId: BondGiftId) => void;
  // Avatar Frames & Titles
  codexCompletionPercent: number;
  equipAvatarFrame: (frameId: string) => void;
  equipProfileTitle: (titleId: string) => void;
  // Event Hub (Match-3, 7-Day Event Check-In, Festival Shop, Astral Pass)
  eventCenterOpen: boolean;
  openEventCenter: () => void;
  closeEventCenter: () => void;
  claimEventLoginDay: () => void;
  completeMatch3Run: (score: number) => { tokensEarned: number; passExpEarned: number };
  buyFestivalOffer: (offerId: string) => void;
  claimAstralPassLevel: (level: number) => void;
}

const SAVE_KEY = 'aethernia_rpg_save_v5';

function applyChroniclerExp(level: number, exp: number, gain: number): { level: number; exp: number } {
  let lv = level;
  let curExp = exp + gain;
  while (curExp >= getChroniclerExpNeeded(lv)) {
    curExp -= getChroniclerExpNeeded(lv);
    lv += 1;
  }
  return { level: lv, exp: curExp };
}

function incrementDailyQuest(dq: DailyQuestsState, id: DailyQuestId, delta = 1): DailyQuestsState {
  const q = dq.quests[id];
  if (!q || q.progress >= q.target) return dq;
  return {
    ...dq,
    quests: {
      ...dq.quests,
      [id]: { ...q, progress: Math.min(q.target, q.progress + delta) },
    },
  };
}

function rollRandomEquipmentBoxes(count: number): EquipmentItem[] {
  const items: EquipmentItem[] = [];
  for (let i = 0; i < count; i++) {
    const tpl = EQUIPMENT_TEMPLATES[Math.floor(Math.random() * EQUIPMENT_TEMPLATES.length)];
    items.push({ ...tpl, uid: `eq_box_${Date.now()}_${i}_${Math.floor(Math.random() * 10000)}` });
  }
  return items;
}

function createStarterWeaponBag(): OwnedWeaponItem[] {
  const now = Date.now();
  return STARTER_FREE_WEAPON_IDS.map((weaponId, idx) => ({
    uid: `wpn_starter_${weaponId}_${now}_${idx}`,
    weaponId,
    level: 1,
    refinement: 1,
  }));
}

function grantWeaponToBag(
  bag: OwnedWeaponItem[],
  weaponId: string,
): { nextBag: OwnedWeaponItem[]; refined: boolean } {
  const existing = bag.find((w) => w.weaponId === weaponId);
  if (existing && existing.refinement < 5) {
    return {
      nextBag: bag.map((w) =>
        w.uid === existing.uid ? { ...w, refinement: w.refinement + 1 } : w,
      ),
      refined: true,
    };
  }
  return {
    nextBag: [
      {
        uid: `wpn_${weaponId}_${Date.now()}_${Math.floor(Math.random() * 100000)}`,
        weaponId,
        level: 1,
        refinement: 1,
      },
      ...bag,
    ],
    refined: false,
  };
}

function createDefaultState(): PersistedGameState {
  const now = Date.now();
  const today = getEffectiveDateString(0);
  return {
    version: 5,
    chroniclerLevel: 1,
    chroniclerExp: 0,
    resources: {
      gold: 25000,
      soulShards: 15000,
      skillTomes: 10,
      astralGems: 3200,
      summonTickets: 10,
      astralSeals: 60,
      universalRefinementCores: 0,
      starlightDust: 0,
      relicEssence: 0,
    },
    currentStageIndex: 0,
    highestUnlockedStageIndex: 0,
    clearedStageCodes: [],
    campaignDifficulty: 'normal',
    nightmareClearedStageCodes: [],
    ownedHeroIds: [],
    heroLevels: Object.fromEntries(PLAYABLE_CHARACTERS.map((c) => [c.id, 1])),
    heroEidolons: Object.fromEntries(PLAYABLE_CHARACTERS.map((c) => [c.id, 0])),
    heroSkillLevels: Object.fromEntries(PLAYABLE_CHARACTERS.map((c) => [c.id, createDefaultSkillLevels()])),
    heroEquipment: Object.fromEntries(PLAYABLE_CHARACTERS.map((c) => [c.id, createEmptyLoadout()])),
    equipmentBag: [],
    heroEquippedWeapons: Object.fromEntries(PLAYABLE_CHARACTERS.map((c) => [c.id, null])),
    weaponBag: createStarterWeaponBag(),
    starterWeaponsGranted: true,
    formation: [null, null, null, null],
    teamPresets: [
      [null, null, null, null],
      [null, null, null, null],
      [null, null, null, null],
    ],
    activeTeamPresetIndex: 0,
    seenPatch12: false,
    seenPatch13: false,
    clearedAstreaQuestIds: [],
    constellations: Object.fromEntries(PLAYABLE_CHARACTERS.map((c) => [c.id, 0])),
    parallelRiftProgress: {},
    parallelRiftClaimedStars: [],
    parallelRiftWeekKey: getCurrentRiftWeekKey(now),
    lastAfkClaimTime: now,
    offlineBankedSeconds: 0,
    inventory: STARTER_INVENTORY.map((item) => ({ ...item })),
    dungeonEntries: { shard_mine: 5, tome_tower: 5, relic_ruins: 5 },
    gacha: createInitialGachaState(),
    gachaPity: { limited: 0, standard: 0, weapon: 0 },
    gachaHistory: [],
    dailyQuests: createFreshDailyQuests(today),
    checkIn: { claimedDays: [], lastClaimDateStr: null },
    endgame: {
      mainTowerClearedFloor: 0,
      mainTowerStars: {},
      claimedTowerStarMilestones: [],
      factionTowerCleared: { solarion: 0, sylvan: 0, astral: 0, umbral: 0 },
      raidBossIndex: 0,
      raidTickets: 3,
      raidBestScore: 0,
      raidClaimedScoreMilestones: [],
    },
    codexDiscoveredEnemyIds: CHAPTER_ENEMIES[1].map((e) => e.id),
    codexClaimedEnemyIds: [],
    claimedCodex: [],
    resonanceSlots: [],
    resonanceUnlockedSlots: 4,
    mailbox: createDefaultSystemMails(now),
    deletedMailIds: [],
    labyrinth: {
      active: false,
      currentRoom: 1,
      blessings: [],
      pendingBlessingChoices: [],
      labyrinthCoins: 0,
      heroCarryState: {},
      highestRoomClearedThisWeek: 0,
      claimedWeeklyMilestones: [],
      weekKey: today.slice(0, 7),
    },
    astralStamina: MAX_ASTRAL_STAMINA,
    lastStaminaRegenAt: now,
    staminaRefillsToday: 0,
    staminaRefillDate: today,
    clearedArtifactTiers: [],
    highestDragonDamage: 0,
    dragonRaidEntriesToday: 0,
    dragonRaidDate: today,
    honorPoints: 0,
    heroBonds: {},
    bondGifts: { ...DEFAULT_BOND_GIFTS },
    claimedBondStories: [],
    equippedFrameId: 'frame_default',
    equippedTitleId: 'title_chronicler',
    eventLoginDays: 0,
    lastEventLoginDate: '',
    eventTokens: 0,
    match3HighScore: 0,
    match3DailyPlays: 0,
    lastMatch3Date: today,
    astralPassExp: 0,
    astralPassClaimedLevels: [],
    trialClaimed: [],
    seenCutscenes: [],
    free5StarSelectors: 1,
    claimedConquerorSteps: [],
    claimedChapterChests: [],
    claimedTrials: [],
    redeemedCodes: [],
    shop: {
      dailyResetStr: today,
      monthResetStr: today.slice(0, 7),
      dailyPurchases: {},
      monthlyPurchases: {},
    },
    achievementStats: { ...DEFAULT_ACHIEVEMENT_STATS },
    claimedAchievements: [],
    claimedAchievementMilestones: [],
    exploration: {
      chapter: 1,
      x: ZONE_CONFIGS[1].spawnX,
      y: ZONE_CONFIGS[1].spawnY,
      defeatedIds: [],
      claimedChests: [],
      unlockedAnchors: [],
      activatedSwitches: [],
    },
    mcGender: Math.random() < 0.5 ? 'male' : 'female',
    mcName: '',
    quickDispatchUsedToday: 0,
    simulatedDayOffset: 0,
    idleStartedAt: now,
    lastActiveAt: now,
    lastSavedAt: now,
  };
}

function loadSavedState(uid: string | null): { state: PersistedGameState; hasSave: boolean } {
  try {
    const key = uid ? getSaveKeyForUid(uid) : SAVE_KEY;
    const raw = localStorage.getItem(key);
    if (!raw) return { state: createDefaultState(), hasSave: false };
    const parsed = JSON.parse(raw) as Partial<PersistedGameState>;
    const defaults = createDefaultState();
    const dayOffset = parsed.simulatedDayOffset ?? 0;
    const today = getEffectiveDateString(dayOffset);
    const savedDq = parsed.dailyQuests;
    const dq = savedDq && savedDq.dateStr === today ? savedDq : createFreshDailyQuests(today);
    const quickDispatchUsedToday = savedDq && savedDq.dateStr === today ? (parsed.quickDispatchUsedToday ?? 0) : 0;

    return {
      hasSave: true,
      state: {
        ...defaults,
        ...parsed,
        campaignDifficulty: parsed.campaignDifficulty === 'nightmare' ? 'nightmare' : 'normal',
        nightmareClearedStageCodes: Array.isArray(parsed.nightmareClearedStageCodes)
          ? parsed.nightmareClearedStageCodes
          : [],
        resources: {
          ...defaults.resources,
          ...(parsed.resources ?? {}),
          starlightDust: Number.isFinite(parsed.resources?.starlightDust)
            ? (parsed.resources?.starlightDust ?? 0)
            : 0,
          relicEssence: Number.isFinite(parsed.resources?.relicEssence)
            ? (parsed.resources?.relicEssence ?? 0)
            : 0,
        },
        ownedHeroIds: Array.isArray(parsed.ownedHeroIds) ? parsed.ownedHeroIds : defaults.ownedHeroIds,
        heroLevels: { ...defaults.heroLevels, ...(parsed.heroLevels ?? {}) },
        heroEidolons: { ...defaults.heroEidolons, ...(parsed.heroEidolons ?? {}) },
        heroSkillLevels: { ...defaults.heroSkillLevels, ...(parsed.heroSkillLevels ?? {}) },
        heroEquipment: { ...defaults.heroEquipment, ...(parsed.heroEquipment ?? {}) },
        equipmentBag: Array.isArray(parsed.equipmentBag) ? parsed.equipmentBag : defaults.equipmentBag,
        heroEquippedWeapons: { ...defaults.heroEquippedWeapons, ...(parsed.heroEquippedWeapons ?? {}) },
        weaponBag: (() => {
          const baseBag: OwnedWeaponItem[] = Array.isArray(parsed.weaponBag) ? [...parsed.weaponBag] : [];
          if (!parsed.starterWeaponsGranted) {
            const ownedIds = new Set(baseBag.map((w) => w.weaponId));
            STARTER_FREE_WEAPON_IDS.forEach((wid, idx) => {
              if (!ownedIds.has(wid)) {
                baseBag.push({
                  uid: `wpn_starter_${wid}_mig_${idx}`,
                  weaponId: wid,
                  level: 1,
                  refinement: 1,
                });
              }
            });
          }
          return baseBag;
        })(),
        starterWeaponsGranted: true,
        dungeonEntries: { ...defaults.dungeonEntries, ...(parsed.dungeonEntries ?? {}) },
        formation:
          Array.isArray(parsed.formation) && parsed.formation.length === 4
            ? parsed.formation
            : defaults.formation,
        teamPresets:
          Array.isArray(parsed.teamPresets) && parsed.teamPresets.length === 3
            ? parsed.teamPresets
            : [
                Array.isArray(parsed.formation) && parsed.formation.length === 4
                  ? [...parsed.formation]
                  : [...defaults.formation],
                [null, null, null, null],
                [null, null, null, null],
              ],
        activeTeamPresetIndex:
          typeof parsed.activeTeamPresetIndex === 'number' &&
          parsed.activeTeamPresetIndex >= 0 &&
          parsed.activeTeamPresetIndex <= 2
            ? parsed.activeTeamPresetIndex
            : 0,
        seenPatch12: parsed.seenPatch12 ?? false,
        seenPatch13: parsed.seenPatch13 ?? false,
        clearedAstreaQuestIds: Array.isArray(parsed.clearedAstreaQuestIds)
          ? parsed.clearedAstreaQuestIds
          : [],
        // Migration: sync existing heroEidolons -> constellations (C1-C6) so old saves never lose dupes!
        constellations: (() => {
          const merged: Record<string, number> = { ...defaults.constellations };
          const oldEidolons = parsed.heroEidolons ?? {};
          const savedConst = parsed.constellations ?? {};
          for (const c of PLAYABLE_CHARACTERS) {
            merged[c.id] = Math.min(6, Math.max(oldEidolons[c.id] ?? 0, savedConst[c.id] ?? 0));
          }
          return merged;
        })(),
        // Parallel Rift weekly reset check from device timestamp
        ...(() => {
          const curWeek = getCurrentRiftWeekKey();
          const sameWeek = parsed.parallelRiftWeekKey === curWeek;
          return {
            parallelRiftWeekKey: curWeek,
            parallelRiftProgress: sameWeek && parsed.parallelRiftProgress ? parsed.parallelRiftProgress : {},
            parallelRiftClaimedStars:
              sameWeek && Array.isArray(parsed.parallelRiftClaimedStars)
                ? parsed.parallelRiftClaimedStars
                : [],
          };
        })(),
        lastAfkClaimTime:
          typeof parsed.lastAfkClaimTime === 'number' && Number.isFinite(parsed.lastAfkClaimTime)
            ? parsed.lastAfkClaimTime
            : typeof parsed.idleStartedAt === 'number'
              ? parsed.idleStartedAt
              : Date.now(),
        offlineBankedSeconds:
          typeof parsed.offlineBankedSeconds === 'number' && Number.isFinite(parsed.offlineBankedSeconds)
            ? Math.max(0, Math.min(43200, parsed.offlineBankedSeconds))
            : 0,
        inventory: Array.isArray(parsed.inventory) ? parsed.inventory : defaults.inventory,
        gacha: parsed.gacha
          ? {
              ...defaults.gacha,
              ...parsed.gacha,
              banners: { ...defaults.gacha.banners, ...(parsed.gacha.banners ?? {}) },
            }
          : defaults.gacha,
        dailyQuests: dq,
        checkIn: parsed.checkIn ?? defaults.checkIn,
        endgame: parsed.endgame
          ? {
              ...defaults.endgame,
              ...parsed.endgame,
              factionTowerCleared: {
                ...defaults.endgame.factionTowerCleared,
                ...(parsed.endgame.factionTowerCleared ?? {}),
              },
            }
          : defaults.endgame,
        codexDiscoveredEnemyIds: Array.isArray(parsed.codexDiscoveredEnemyIds)
          ? parsed.codexDiscoveredEnemyIds
          : defaults.codexDiscoveredEnemyIds,
        codexClaimedEnemyIds: Array.isArray(parsed.codexClaimedEnemyIds)
          ? parsed.codexClaimedEnemyIds
          : defaults.codexClaimedEnemyIds,
        claimedCodex: Array.isArray(parsed.claimedCodex) ? parsed.claimedCodex : [],
        resonanceSlots: Array.isArray(parsed.resonanceSlots) ? parsed.resonanceSlots : [],
        resonanceUnlockedSlots:
          typeof parsed.resonanceUnlockedSlots === 'number' && parsed.resonanceUnlockedSlots >= 4
            ? Math.min(8, Math.round(parsed.resonanceUnlockedSlots))
            : 4,
        deletedMailIds: Array.isArray(parsed.deletedMailIds) ? parsed.deletedMailIds : [],
        mailbox: mergeMissingSystemMails(
          Array.isArray(parsed.mailbox) ? parsed.mailbox : [],
          Array.isArray(parsed.deletedMailIds) ? parsed.deletedMailIds : [],
        ),
        labyrinth: {
          active: Boolean(parsed.labyrinth?.active),
          currentRoom:
            typeof parsed.labyrinth?.currentRoom === 'number'
              ? Math.max(1, Math.min(8, parsed.labyrinth.currentRoom))
              : 1,
          blessings: Array.isArray(parsed.labyrinth?.blessings) ? parsed.labyrinth.blessings : [],
          pendingBlessingChoices: Array.isArray(parsed.labyrinth?.pendingBlessingChoices)
            ? parsed.labyrinth.pendingBlessingChoices
            : [],
          labyrinthCoins: Number.isFinite(parsed.labyrinth?.labyrinthCoins)
            ? (parsed.labyrinth?.labyrinthCoins ?? 0)
            : 0,
          heroCarryState: parsed.labyrinth?.heroCarryState ?? {},
          highestRoomClearedThisWeek: Number.isFinite(parsed.labyrinth?.highestRoomClearedThisWeek)
            ? (parsed.labyrinth?.highestRoomClearedThisWeek ?? 0)
            : 0,
          claimedWeeklyMilestones: Array.isArray(parsed.labyrinth?.claimedWeeklyMilestones)
            ? parsed.labyrinth.claimedWeeklyMilestones
            : [],
          weekKey: parsed.labyrinth?.weekKey ?? today.slice(0, 7),
        },
        ...(() => {
          const regenNow = Date.now();
          const regen = computeRegeneratedStamina(
            typeof parsed.astralStamina === 'number' ? parsed.astralStamina : MAX_ASTRAL_STAMINA,
            typeof parsed.lastStaminaRegenAt === 'number' ? parsed.lastStaminaRegenAt : regenNow,
            regenNow,
          );
          return {
            astralStamina: regen.stamina,
            lastStaminaRegenAt: regen.lastRegenAt,
          };
        })(),
        staminaRefillsToday:
          parsed.staminaRefillDate === today && typeof parsed.staminaRefillsToday === 'number'
            ? parsed.staminaRefillsToday
            : 0,
        staminaRefillDate: today,
        clearedArtifactTiers: Array.isArray(parsed.clearedArtifactTiers)
          ? parsed.clearedArtifactTiers
          : [],
        highestDragonDamage: Number.isFinite(parsed.highestDragonDamage)
          ? Math.max(0, parsed.highestDragonDamage ?? 0)
          : 0,
        dragonRaidEntriesToday:
          parsed.dragonRaidDate === today && typeof parsed.dragonRaidEntriesToday === 'number'
            ? Math.max(0, parsed.dragonRaidEntriesToday)
            : 0,
        dragonRaidDate: today,
        honorPoints: Number.isFinite(parsed.honorPoints) ? Math.max(0, parsed.honorPoints ?? 0) : 0,
        heroBonds:
          parsed.heroBonds && typeof parsed.heroBonds === 'object' ? { ...parsed.heroBonds } : {},
        bondGifts:
          parsed.bondGifts && typeof parsed.bondGifts === 'object'
            ? { ...DEFAULT_BOND_GIFTS, ...parsed.bondGifts }
            : { ...DEFAULT_BOND_GIFTS },
        claimedBondStories: Array.isArray(parsed.claimedBondStories) ? parsed.claimedBondStories : [],
        equippedFrameId:
          typeof parsed.equippedFrameId === 'string' && parsed.equippedFrameId
            ? parsed.equippedFrameId
            : 'frame_default',
        equippedTitleId:
          typeof parsed.equippedTitleId === 'string' && parsed.equippedTitleId
            ? parsed.equippedTitleId
            : 'title_chronicler',
        eventLoginDays: Number.isFinite(parsed.eventLoginDays)
          ? Math.max(0, Math.min(7, parsed.eventLoginDays ?? 0))
          : 0,
        lastEventLoginDate:
          typeof parsed.lastEventLoginDate === 'string' ? parsed.lastEventLoginDate : '',
        eventTokens: Number.isFinite(parsed.eventTokens) ? Math.max(0, parsed.eventTokens ?? 0) : 0,
        match3HighScore: Number.isFinite(parsed.match3HighScore)
          ? Math.max(0, parsed.match3HighScore ?? 0)
          : 0,
        match3DailyPlays:
          parsed.lastMatch3Date === today && typeof parsed.match3DailyPlays === 'number'
            ? Math.max(0, parsed.match3DailyPlays)
            : 0,
        lastMatch3Date: today,
        astralPassExp: Number.isFinite(parsed.astralPassExp)
          ? Math.max(0, parsed.astralPassExp ?? 0)
          : 0,
        astralPassClaimedLevels: Array.isArray(parsed.astralPassClaimedLevels)
          ? parsed.astralPassClaimedLevels
          : [],
        trialClaimed: Array.isArray(parsed.trialClaimed)
          ? parsed.trialClaimed
          : Array.isArray(parsed.claimedTrials)
            ? parsed.claimedTrials
            : [],
        seenCutscenes: Array.isArray(parsed.seenCutscenes) ? parsed.seenCutscenes : [],
        free5StarSelectors:
          typeof parsed.free5StarSelectors === 'number' ? parsed.free5StarSelectors : 1,
        claimedConquerorSteps: Array.isArray(parsed.claimedConquerorSteps)
          ? parsed.claimedConquerorSteps
          : [],
        claimedChapterChests: Array.isArray(parsed.claimedChapterChests)
          ? parsed.claimedChapterChests
          : [],
        claimedTrials: Array.isArray(parsed.claimedTrials) ? parsed.claimedTrials : [],
        redeemedCodes: Array.isArray(parsed.redeemedCodes) ? parsed.redeemedCodes : [],
        shop: {
          dailyResetStr: today,
          monthResetStr: today.slice(0, 7),
          dailyPurchases:
            parsed.shop?.dailyResetStr === today ? { ...(parsed.shop.dailyPurchases ?? {}) } : {},
          monthlyPurchases:
            parsed.shop?.monthResetStr === today.slice(0, 7)
              ? { ...(parsed.shop.monthlyPurchases ?? {}) }
              : {},
        },
        achievementStats: {
          totalSummons: Number.isFinite(parsed.achievementStats?.totalSummons)
            ? (parsed.achievementStats?.totalSummons ?? 0)
            : 0,
          totalBreaks: Number.isFinite(parsed.achievementStats?.totalBreaks)
            ? (parsed.achievementStats?.totalBreaks ?? 0)
            : 0,
          totalReactions: Number.isFinite(parsed.achievementStats?.totalReactions)
            ? (parsed.achievementStats?.totalReactions ?? 0)
            : 0,
          totalSalvaged: Number.isFinite(parsed.achievementStats?.totalSalvaged)
            ? (parsed.achievementStats?.totalSalvaged ?? 0)
            : 0,
          totalAfkClaims: Number.isFinite(parsed.achievementStats?.totalAfkClaims)
            ? (parsed.achievementStats?.totalAfkClaims ?? 0)
            : 0,
          totalShopPurchases: Number.isFinite(parsed.achievementStats?.totalShopPurchases)
            ? (parsed.achievementStats?.totalShopPurchases ?? 0)
            : 0,
          weeklyBossWins: Number.isFinite(parsed.achievementStats?.weeklyBossWins)
            ? (parsed.achievementStats?.weeklyBossWins ?? 0)
            : 0,
          artifactDungeonClears: Number.isFinite(parsed.achievementStats?.artifactDungeonClears)
            ? (parsed.achievementStats?.artifactDungeonClears ?? 0)
            : 0,
        },
        claimedAchievements: Array.isArray(parsed.claimedAchievements)
          ? parsed.claimedAchievements
          : [],
        claimedAchievementMilestones: Array.isArray(parsed.claimedAchievementMilestones)
          ? parsed.claimedAchievementMilestones
          : [],
        exploration: {
          chapter:
            parsed.exploration?.chapter === 2 ||
            parsed.exploration?.chapter === 3 ||
            parsed.exploration?.chapter === 4 ||
            parsed.exploration?.chapter === 5 ||
            parsed.exploration?.chapter === 6
              ? parsed.exploration.chapter
              : 1,
          x: Number.isFinite(parsed.exploration?.x) ? (parsed.exploration?.x ?? 600) : 600,
          y: Number.isFinite(parsed.exploration?.y) ? (parsed.exploration?.y ?? 1210) : 1210,
          defeatedIds: Array.isArray(parsed.exploration?.defeatedIds)
            ? parsed.exploration.defeatedIds
            : [],
          claimedChests: Array.isArray(parsed.exploration?.claimedChests)
            ? parsed.exploration.claimedChests
            : [],
          unlockedAnchors: Array.isArray(parsed.exploration?.unlockedAnchors)
            ? parsed.exploration.unlockedAnchors
            : [],
          activatedSwitches: Array.isArray(parsed.exploration?.activatedSwitches)
            ? parsed.exploration.activatedSwitches
            : [],
        },
        mcGender: parsed.mcGender === 'female' ? 'female' : 'male',
        mcName: typeof parsed.mcName === 'string' ? parsed.mcName : '',
        gachaPity: {
          limited: parsed.gachaPity?.limited ?? parsed.gacha?.banners?.character?.pity5 ?? 0,
          standard: parsed.gachaPity?.standard ?? parsed.gacha?.banners?.standard?.pity5 ?? 0,
          weapon: parsed.gachaPity?.weapon ?? parsed.gacha?.banners?.weapon?.pity5 ?? 0,
        },
        gachaHistory: Array.isArray(parsed.gachaHistory)
          ? parsed.gachaHistory.slice(0, 50)
          : Array.isArray(parsed.gacha?.history)
            ? parsed.gacha.history.slice(0, 50)
            : [],
        quickDispatchUsedToday,
      },
    };
  } catch {
    return { state: createDefaultState(), hasSave: false };
  }
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [accounts, setAccounts] = useState<AccountRecord[]>(() => listAccounts());
  const [activeAccount, setActiveAccount] = useState<AccountRecord | null>(() => getActiveAccount());
  const loadedUidRef = useRef<string | null>(getActiveAccount()?.uid ?? null);
  const initial = useMemo(() => loadSavedState(getActiveAccount()?.uid ?? null), []);
  const [state, setState] = useState<PersistedGameState>(initial.state);
  const [hasExistingSave, setHasExistingSave] = useState<boolean>(initial.hasSave);
  const [starterSelectorOpen, setStarterSelectorOpen] = useState<boolean>(false);
  const [inGame, setInGame] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<NavTab>('battle');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [pendingOfflinePopup, setPendingOfflinePopup] = useState<OfflineRewardSummary | null>(null);
  const [codexOpen, setCodexOpen] = useState<boolean>(false);
  const [codexCategory, setCodexCategory] = useState<CodexCategoryId>('elements');
  const [eventsHubOpen, setEventsHubOpen] = useState<boolean>(false);
  const [eventsHubTab, setEventsHubTab] = useState<EventsHubTab>('gift');
  const [shopOpen, setShopOpen] = useState<boolean>(false);
  const [shopTab, setShopTab] = useState<ShopTab>('supply');
  const [achievementsOpen, setAchievementsOpen] = useState<boolean>(false);
  const [resonanceOpen, setResonanceOpen] = useState<boolean>(false);
  const [labyrinthOpen, setLabyrinthOpen] = useState<boolean>(false);
  const [parallelRiftOpen, setParallelRiftOpen] = useState<boolean>(false);
  const [mailboxOpen, setMailboxOpen] = useState<boolean>(false);
  const [artifactDungeonOpen, setArtifactDungeonOpen] = useState<boolean>(false);
  const [dragonRaidOpen, setDragonRaidOpen] = useState<boolean>(false);
  const [eventCenterOpen, setEventCenterOpen] = useState<boolean>(false);
  const [lastArtifactDropResult, setLastArtifactDropResult] =
    useState<ArtifactDungeonDropResult | null>(null);
  const [mcProfileOpen, setMcProfileOpen] = useState<boolean>(false);
  const [sceneTransition, setSceneTransition] = useState<'idle' | 'to-battle' | 'to-explore'>('idle');
  const [pendingBattleReport, setPendingBattleReport] = useState<BattleReportPayload | null>(null);
  const [hubMode, setHubMode] = useState<'battle' | 'explore'>('battle');
  const activeEncounterIdRef = useRef<string | null>(null);
  const [activeCutsceneId, setActiveCutsceneId] = useState<CutsceneId | null>(null);
  const cutsceneCallbackRef = useRef<(() => void) | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const playCutscene = useCallback((id: CutsceneId, onComplete?: () => void) => {
    cutsceneCallbackRef.current = onComplete ?? null;
    setActiveCutsceneId(id);
  }, []);

  const finishActiveCutscene = useCallback(() => {
    const finishedId = activeCutsceneId;
    setActiveCutsceneId(null);
    if (finishedId) {
      setState((prev) =>
        prev.seenCutscenes.includes(finishedId)
          ? prev
          : { ...prev, seenCutscenes: [...prev.seenCutscenes, finishedId] },
      );
    }
    const cb = cutsceneCallbackRef.current;
    cutsceneCallbackRef.current = null;
    if (cb) cb();
  }, [activeCutsceneId]);

  const effectiveDateStr = getEffectiveDateString(state.simulatedDayOffset);
  const showToast = useCallback((msg: string) => setToastMessage(msg), []);

  const openCodex = useCallback((category?: CodexCategoryId) => {
    if (category) setCodexCategory(category);
    setCodexOpen(true);
  }, []);

  const closeCodex = useCallback(() => setCodexOpen(false), []);

  const claimCodexEntryReward = useCallback(
    (enemyId: string) => {
      setState((prev) => {
        if (!prev.codexDiscoveredEnemyIds.includes(enemyId)) return prev;
        if (prev.codexClaimedEnemyIds.includes(enemyId)) return prev;
        return {
          ...prev,
          resources: { ...prev.resources, astralGems: prev.resources.astralGems + 10 },
          codexClaimedEnemyIds: [...prev.codexClaimedEnemyIds, enemyId],
        };
      });
      showToast('รับรางวัลบันทึกคัมภีร์ใหม่ +10 Astral Gems!');
      soundEngine.playReward();
    },
    [showToast],
  );

  const claimCodexReward = useCallback(
    (codexKey: string, label?: string) => {
      let newlyClaimed = false;
      setState((prev) => {
        const list = prev.claimedCodex ?? [];
        if (list.includes(codexKey)) return prev;
        newlyClaimed = true;
        return {
          ...prev,
          resources: { ...prev.resources, astralGems: prev.resources.astralGems + 20 },
          claimedCodex: [...list, codexKey],
        };
      });
      if (!newlyClaimed) return;
      showToast(`บันทึกหอสมุดสำเร็จ${label ? ` (${label})` : ''}! รับ +20 เพชรดารา!`);
      soundEngine.playReward();
    },
    [showToast],
  );

  const unclaimedCodexCount = useMemo(() => {
    const claimed = new Set(state.claimedCodex ?? []);
    const ownedWpnIds = new Set(state.weaponBag.map((w) => w.weaponId));
    const heroes = state.ownedHeroIds.filter((id) => !claimed.has(`hero:${id}`)).length;
    const enemies = state.codexDiscoveredEnemyIds.filter((id) => !claimed.has(`enemy:${id}`)).length;
    const weapons = SIGNATURE_WEAPONS_5STAR.filter(
      (w) => ownedWpnIds.has(w.id) && !claimed.has(`weapon:${w.id}`),
    ).length;
    const stories = STORY_DIALOGUE_ORDER.filter(
      (id) => state.seenCutscenes.includes(id) && !claimed.has(`story:${id}`),
    ).length;
    return heroes + enemies + weapons + stories;
  }, [
    state.claimedCodex,
    state.ownedHeroIds,
    state.codexDiscoveredEnemyIds,
    state.weaponBag,
    state.seenCutscenes,
  ]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  // Auto-save to per-UID localStorage key (aethernia_save_{uid}) — guarded by loadedUidRef so old state never leaks into a new account
  useEffect(() => {
    const currentUid = activeAccount?.uid ?? null;
    if (currentUid !== loadedUidRef.current) return;
    try {
      const saveKey = currentUid ? getSaveKeyForUid(currentUid) : SAVE_KEY;
      const payload: PersistedGameState = { ...state, lastSavedAt: Date.now() };
      nativeStorage.setItem(saveKey, JSON.stringify(payload));
      setHasExistingSave(true);
    } catch {
      // ignore quota errors
    }
  }, [state, activeAccount]);

  // Freeze combat engine completely whenever a cutscene or starter hero selector is open
  useEffect(() => {
    combatEngine.setExternalPause(activeCutsceneId !== null || starterSelectorOpen);
  }, [activeCutsceneId, starterSelectorOpen]);

  // Compute Top 4 Anchor Heroes & Resonance Crystal Level
  const { resonanceAnchorHeroIds, resonanceLevel, effectiveHeroLevels } = useMemo(() => {
    const owned = state.ownedHeroIds ?? [];
    const sorted = [...owned].sort(
      (a, b) => (state.heroLevels[b] ?? 1) - (state.heroLevels[a] ?? 1),
    );
    const anchors = sorted.slice(0, 4);
    const resLv =
      anchors.length > 0
        ? Math.min(...anchors.map((id) => state.heroLevels[id] ?? 1))
        : 1;

    const eff: Record<string, number> = { ...state.heroLevels };
    const slotSet = new Set(state.resonanceSlots ?? []);
    owned.forEach((id) => {
      const raw = state.heroLevels[id] ?? 1;
      eff[id] = slotSet.has(id) ? Math.max(raw, resLv) : raw;
    });

    return {
      resonanceAnchorHeroIds: anchors,
      resonanceLevel: resLv,
      effectiveHeroLevels: eff,
    };
  }, [state.ownedHeroIds, state.heroLevels, state.resonanceSlots]);

  // Sync central store into CombatEngine (using effectiveHeroLevels from Resonance Crystal!)
  useEffect(() => {
    combatEngine.syncFromStore({
      stageIndex: state.currentStageIndex,
      heroLevels: effectiveHeroLevels,
      heroEidolons: state.heroEidolons,
      heroSkillLevels: state.heroSkillLevels,
      heroEquipment: state.heroEquipment,
      equipmentBag: state.equipmentBag,
      heroEquippedWeapons: state.heroEquippedWeapons,
      weaponBag: state.weaponBag,
      formation: state.formation,
    });
  }, [
    state.currentStageIndex,
    effectiveHeroLevels,
    state.heroEidolons,
    state.heroSkillLevels,
    state.heroEquipment,
    state.equipmentBag,
    state.heroEquippedWeapons,
    state.weaponBag,
    state.formation,
  ]);

  // Connect CombatEngine callbacks
  useEffect(() => {
    combatEngine.setCallbacks({
      onEnemiesEncountered: (enemyDefIds) => {
        setState((prev) => {
          const unseen = enemyDefIds.filter((id) => !prev.codexDiscoveredEnemyIds.includes(id));
          if (unseen.length === 0) return prev;
          return {
            ...prev,
            codexDiscoveredEnemyIds: [...prev.codexDiscoveredEnemyIds, ...unseen],
          };
        });
      },
      onTowerCleared: ({ towerId, floor, stars }) => {
        const info = getMainTowerFloor(floor);
        setState((prev) => {
          const nextEg = { ...prev.endgame };
          let firstClear = false;
          if (towerId === 'main') {
            firstClear = floor > nextEg.mainTowerClearedFloor;
            nextEg.mainTowerClearedFloor = Math.max(nextEg.mainTowerClearedFloor, floor);
            const prevStars = nextEg.mainTowerStars[floor] ?? 0;
            nextEg.mainTowerStars = { ...nextEg.mainTowerStars, [floor]: Math.max(prevStars, stars) };
          } else {
            firstClear = floor > (nextEg.factionTowerCleared[towerId] ?? 0);
            nextEg.factionTowerCleared = {
              ...nextEg.factionTowerCleared,
              [towerId]: Math.max(nextEg.factionTowerCleared[towerId] ?? 0, floor),
            };
          }
          const rewardMult = firstClear ? 1 : 0.3;
          let nextWeaponBag = prev.weaponBag;
          if (info.isBoss && (firstClear || Math.random() < 0.3)) {
            const pick4 = F2P_WEAPONS_4STAR[Math.floor(Math.random() * F2P_WEAPONS_4STAR.length)];
            if (pick4) {
              nextWeaponBag = grantWeaponToBag(prev.weaponBag, pick4.id).nextBag;
            }
          }
          return {
            ...prev,
            endgame: nextEg,
            weaponBag: nextWeaponBag,
            resources: {
              ...prev.resources,
              gold: prev.resources.gold + Math.round(info.rewardGold * rewardMult),
              astralGems: prev.resources.astralGems + (firstClear ? info.rewardGems : 0),
              astralSeals: prev.resources.astralSeals + Math.round(info.rewardSeals * rewardMult),
            },
          };
        });
        soundEngine.playReward();
        showToast(`ผ่านหอคอยชั้น ${floor} (${stars}★)! รับ +${info.rewardSeals} Astral Seals`);
      },
      onRaidFinished: ({ totalDamage }) => {
        setState((prev) => ({
          ...prev,
          endgame: {
            ...prev.endgame,
            raidBestScore: Math.max(prev.endgame.raidBestScore, totalDamage),
          },
          achievementStats: {
            ...prev.achievementStats,
            weeklyBossWins: (prev.achievementStats?.weeklyBossWins ?? 0) + 1,
          },
        }));
        soundEngine.playReward();
        showToast(`จบศึกบอสเรด! ทำคะแนนรวม ${totalDamage.toLocaleString()} แต้ม`);
      },
      onWeaknessBreak: () => {
        setState((prev) => ({
          ...prev,
          achievementStats: {
            ...prev.achievementStats,
            totalBreaks: (prev.achievementStats?.totalBreaks ?? 0) + 1,
          },
        }));
      },
      onElementalReaction: () => {
        setState((prev) => ({
          ...prev,
          achievementStats: {
            ...prev.achievementStats,
            totalReactions: (prev.achievementStats?.totalReactions ?? 0) + 1,
          },
        }));
      },
      onExplorationWon: ({ chapter, isBoss }) => {
        const defeatedId = activeEncounterIdRef.current;
        activeEncounterIdRef.current = null;
        explorationBridge.clearActiveEncounter();
        const goldGain = isBoss ? 800 * chapter : 220 * chapter;
        const gemGain = isBoss ? 80 : 15;
        setState((prev) => {
          const prevDefeated = prev.exploration?.defeatedIds ?? [];
          const nextDefeated =
            defeatedId && !prevDefeated.includes(defeatedId)
              ? [...prevDefeated, defeatedId]
              : prevDefeated;
          return {
            ...prev,
            resources: {
              ...prev.resources,
              gold: prev.resources.gold + goldGain,
              astralGems: prev.resources.astralGems + gemGain,
            },
            exploration: {
              ...(prev.exploration ?? {
                chapter,
                x: ZONE_CONFIGS[chapter].spawnX,
                y: ZONE_CONFIGS[chapter].spawnY,
                defeatedIds: [],
                claimedChests: [],
                unlockedAnchors: [],
                activatedSwitches: [],
              }),
              defeatedIds: nextDefeated,
            },
            dailyQuests: incrementDailyQuest(prev.dailyQuests, 'win_battles', 1),
          };
        });
        soundEngine.playReward();
        showToast(
          isBoss
            ? `พิชิตบอสโซนบทที่ ${chapter} สำเร็จ! รับ +${gemGain} เพชรดารา, +${goldGain.toLocaleString()} ทอง`
            : `ชนะการปะทะในโซน! รับ +${gemGain} เพชรดารา, +${goldGain.toLocaleString()} ทอง`,
        );
      },
      onBattleFinished: (report) => {
        setPendingBattleReport(report);
      },
      onLabyrinthRoomWon: ({ room, carryState }) => {
        const spec = LABYRINTH_ROOMS.find((r) => r.room === room);
        const coinGain = spec?.coinReward ?? 60;
        const isFinalBoss = room >= 7;
        setState((prev) => {
          const lab = prev.labyrinth;
          const nextCleared = Math.max(lab.highestRoomClearedThisWeek, room);
          const choices = isFinalBoss ? [] : rollBlessingChoices(lab.blessings);
          return {
            ...prev,
            resources: {
              ...prev.resources,
              astralGems: prev.resources.astralGems + (isFinalBoss ? 150 : 25),
              starlightDust: (prev.resources.starlightDust ?? 0) + (isFinalBoss ? 15 : 3),
              relicEssence: (prev.resources.relicEssence ?? 0) + (isFinalBoss ? 15 : 3),
            },
            labyrinth: {
              ...lab,
              active: !isFinalBoss,
              currentRoom: isFinalBoss ? 8 : room + 1,
              pendingBlessingChoices: choices,
              labyrinthCoins: lab.labyrinthCoins + coinGain,
              heroCarryState: carryState,
              highestRoomClearedThisWeek: nextCleared,
            },
          };
        });
        soundEngine.playReward();
        setLabyrinthOpen(true);
        showToast(
          isFinalBoss
            ? '🏆 พิชิตบอสเขาวงกตดาราจักรห้อง 7 สำเร็จ! (+150 เพชร, +15 เศษดารา, +15 ผงผลึก)'
            : `ผ่านห้องที่ ${room}! เลือกการ์ดบัฟดาราจักร 1 จาก 3 ใบ`,
        );
      },
      onLabyrinthRoomLost: () => {
        setState((prev) => ({
          ...prev,
          labyrinth: {
            ...prev.labyrinth,
            active: false,
            pendingBlessingChoices: [],
          },
        }));
      },
      onArtifactDungeonWon: ({ dungeonId, tier }) => {
        const drop = rollArtifactDungeonRewards(dungeonId, tier);
        const tierKey = getArtifactTierKey(dungeonId, tier);
        const dungeon = ARTIFACT_DUNGEON_MAP[dungeonId];
        const cfg = ARTIFACT_DUNGEON_TIERS[tier - 1] ?? ARTIFACT_DUNGEON_TIERS[0];
        const now = Date.now();
        let autoSalvagedCount = 0;
        let autoSalvagedDust = 0;
        setState((prev) => {
          const regen = computeRegeneratedStamina(
            prev.astralStamina ?? MAX_ASTRAL_STAMINA,
            prev.lastStaminaRegenAt ?? now,
            now,
          );
          const nextStamina = Math.max(0, regen.stamina - cfg.staminaCost);
          const cleared = prev.clearedArtifactTiers ?? [];
          const autoSalvage = prev.autoSalvage3StarArtifacts ?? false;
          const keptItems = autoSalvage
            ? drop.items.filter((it) => {
                const is3Star = (it.rarityStar ?? (it.rarity === 'rare' ? 3 : 4)) <= 3;
                if (is3Star && !(it.isLocked ?? false)) {
                  autoSalvagedCount += 1;
                  autoSalvagedDust += SALVAGE_REWARDS.artifactRareEssence;
                  return false;
                }
                return true;
              })
            : drop.items;
          return {
            ...prev,
            astralStamina: nextStamina,
            lastStaminaRegenAt: regen.stamina >= MAX_ASTRAL_STAMINA ? now : regen.lastRegenAt,
            clearedArtifactTiers: cleared.includes(tierKey) ? cleared : [...cleared, tierKey],
            resources: {
              ...prev.resources,
              gold: prev.resources.gold + drop.gold,
              relicEssence: (prev.resources.relicEssence ?? 0) + drop.enhancementDust + autoSalvagedDust,
            },
            equipmentBag: [...prev.equipmentBag, ...keptItems],
            achievementStats: {
              ...prev.achievementStats,
              artifactDungeonClears: (prev.achievementStats.artifactDungeonClears ?? 0) + 1,
            },
          };
        });
        setLastArtifactDropResult({
          ...drop,
          enhancementDust: drop.enhancementDust + autoSalvagedDust,
        });
        soundEngine.playReward();
        showToast(
          `🏆 เคลียร์ ${dungeon.nameTh} ระดับ ${cfg.roman}! รับอาร์ติแฟกต์ ${drop.items.length} ชิ้น + ผงผลึก ${drop.enhancementDust + autoSalvagedDust}${autoSalvagedCount > 0 ? ` (ย่อย 3★ อัตโนมัติ ${autoSalvagedCount} ชิ้น)` : ''}`,
        );
      },
      onArtifactDungeonLost: () => {
        showToast('พ่ายแพ้ในดันเจี้ยนอาร์ติแฟกต์ — ไม่เสียพลังงานดารา');
      },
      onDragonRaidFinished: ({ totalDamage }) => {
        const tier = evaluateDragonRank(totalDamage);
        const today = getEffectiveDateString(state.simulatedDayOffset);
        setState((prev) => {
          const usedToday = prev.dragonRaidDate === today ? (prev.dragonRaidEntriesToday ?? 0) : 0;
          return {
            ...prev,
            highestDragonDamage: Math.max(prev.highestDragonDamage ?? 0, totalDamage),
            dragonRaidEntriesToday: usedToday + 1,
            dragonRaidDate: today,
            honorPoints: (prev.honorPoints ?? 0) + tier.honorPoints,
            resources: {
              ...prev.resources,
              astralGems: prev.resources.astralGems + tier.astralGems,
              relicEssence: (prev.resources.relicEssence ?? 0) + tier.relicEssence,
            },
          };
        });
        soundEngine.playReward();
        showToast(
          `🐉 จบศึกมังกรดาราจักร Rank ${tier.rank}! (+${tier.astralGems} เพชร, +${tier.relicEssence} ผงผลึก, +${tier.honorPoints} เกียรติยศ)`,
        );
      },
      onTrialCleared: (heroId) => {
        const heroName = CHARACTER_MAP[heroId]?.name ?? heroId;
        let wasFirstClear = false;
        setState((prev) => {
          if (prev.claimedTrials.includes(heroId)) return prev;
          wasFirstClear = true;
          return {
            ...prev,
            claimedTrials: [...prev.claimedTrials, heroId],
            resources: {
              ...prev.resources,
              astralGems: prev.resources.astralGems + 100,
            },
          };
        });
        soundEngine.playReward();
        setEventsHubTab('trial');
        setEventsHubOpen(true);
        showToast(
          wasFirstClear
            ? `ผ่านเวทีประลองดาราของ ${heroName}! รับรางวัลครั้งแรก +100 เพชรดารา!`
            : `จบการทดลองเล่น ${heroName} เรียบร้อยแล้ว!`,
        );
      },
      onAstreaStoryCleared: (stageId) => {
        let firstClear = false;
        let allFourDone = false;
        const rewardGems = stageId === 'astrea_q4' ? 200 : 100;
        setState((prev) => {
          const prevCleared = prev.clearedAstreaQuestIds ?? [];
          if (prevCleared.includes(stageId)) return prev;
          firstClear = true;
          const nextCleared = [...prevCleared, stageId];
          allFourDone = ['astrea_q1', 'astrea_q2', 'astrea_q3', 'astrea_q4'].every((id) =>
            nextCleared.includes(id),
          );
          return {
            ...prev,
            clearedAstreaQuestIds: nextCleared,
            resources: {
              ...prev.resources,
              astralGems: prev.resources.astralGems + rewardGems,
            },
          };
        });
        audioEngine.playReward();
        showToast(
          allFourDone
            ? `✦ เคลียร์บทตำนานปฐมเทพีครบ 4 ด่าน! รับ +${rewardGems} เพชร & ปลดล็อกกรอบ/ฉายา "พยานแห่งปฐมกาล"!`
            : firstClear
              ? `✦ ผ่านบทตำนานปฐมเทพีสำเร็จ! รับ +${rewardGems} เพชรดารา!`
              : 'ผ่านบทตำนานปฐมเทพีสำเร็จ!',
        );
      },
      onAuroraStoryCleared: (stageId) => {
        let firstClear = false;
        let allThreeDone = false;
        const rewardGems = stageId === 'aurora_q3' ? 200 : 150;
        setState((prev) => {
          const prevCleared = prev.clearedAuroraQuestIds ?? [];
          if (prevCleared.includes(stageId)) return prev;
          firstClear = true;
          const nextCleared = [...prevCleared, stageId];
          allThreeDone = ['aurora_q1', 'aurora_q2', 'aurora_q3'].every((id) =>
            nextCleared.includes(id),
          );
          return {
            ...prev,
            clearedAuroraQuestIds: nextCleared,
            resources: {
              ...prev.resources,
              astralGems: prev.resources.astralGems + rewardGems,
            },
          };
        });
        audioEngine.playReward();
        showToast(
          allThreeDone
            ? `⏳ เคลียร์เควสต์ตำนานออโรราครบ 3 ด่าน! รับรวม 500 เพชร & กรอบโปรไฟล์พิเศษ!`
            : firstClear
              ? `⏳ ผ่านเควสต์ตำนานออโรราสำเร็จ! รับ +${rewardGems} เพชรดารา!`
              : 'ผ่านเควสต์ตำนานออโรราสำเร็จ!',
        );
      },
      onParallelRiftCleared: ({ floor, stars }) => {
        setState((prev) => {
          const curWeek = getCurrentRiftWeekKey();
          const prevProg =
            prev.parallelRiftWeekKey === curWeek ? (prev.parallelRiftProgress ?? {}) : {};
          const bestStars = Math.max(prevProg[floor] ?? 0, stars);
          return {
            ...prev,
            parallelRiftWeekKey: curWeek,
            parallelRiftProgress: { ...prevProg, [floor]: bestStars },
          };
        });
        audioEngine.playReward();
        setParallelRiftOpen(true);
        showToast(`🌀 ผ่านรอยแยกคู่ขนาน ชั้น ${floor} ครบ 2 ครึ่ง! (${stars}★)`);
      },
      onGoldEarned: (amount) => {
        setState((prev) => ({
          ...prev,
          resources: { ...prev.resources, gold: prev.resources.gold + amount },
        }));
      },
      onBossDefeated: (clearedIdx) => {
        const stage = CAMPAIGN_STAGES[clearedIdx];
        if (!stage) return;
        setState((prev) => {
          const isNightmare = (prev.campaignDifficulty ?? 'normal') === 'nightmare';
          const clearedList = isNightmare
            ? (prev.nightmareClearedStageCodes ?? [])
            : prev.clearedStageCodes;
          const isFirstClear = !clearedList.includes(stage.code);
          const nextUnlocked = isNightmare
            ? prev.highestUnlockedStageIndex
            : Math.min(
                CAMPAIGN_STAGES.length - 1,
                Math.max(prev.highestUnlockedStageIndex, clearedIdx + 1),
              );
          const rewardMult = isNightmare ? NIGHTMARE_REWARD_MULT : 1.0;
          const gemMult = isNightmare ? 2.0 : 1.0;
          const bonusGold = Math.round(
            (isFirstClear ? stage.firstClearReward.gold : stage.firstClearReward.gold * 0.35) *
              rewardMult,
          );
          const bonusShards = Math.round(
            (isFirstClear ? stage.firstClearReward.soulShards : stage.firstClearReward.soulShards * 0.35) *
              rewardMult,
          );
          const bonusGems = isFirstClear
            ? Math.round(stage.firstClearReward.astralGems * gemMult)
            : isNightmare
              ? 25
              : 0;

          const setByChapter =
            stage.chapter === 1
              ? 'solarion_flame'
              : stage.chapter === 2
                ? 'sylvan_vitality'
                : stage.chapter === 3
                  ? 'astral_storm'
                  : stage.chapter === 4
                    ? 'void_stalker'
                    : stage.chapter === 5
                      ? 'glacial_bastion'
                      : null;
          const pool = setByChapter
            ? EQUIPMENT_TEMPLATES.filter((t) => t.setId === setByChapter)
            : EQUIPMENT_TEMPLATES.filter((t) => t.rarity === 'epic' || t.rarity === 'legendary');
          const picked = pool[Math.floor(Math.random() * pool.length)] ?? EQUIPMENT_TEMPLATES[0];
          const droppedEquip: EquipmentItem = {
            ...picked,
            rarity: isNightmare && Math.random() < 0.55 ? 'legendary' : picked.rarity,
            uid: `eq_boss_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          };
          const expNext = applyChroniclerExp(prev.chroniclerLevel, prev.chroniclerExp, isNightmare ? 80 : 45);
          const isChapterFinalBoss = (clearedIdx + 1) % 10 === 0;
          let nextWeaponBag = prev.weaponBag;
          if (isChapterFinalBoss && (isFirstClear || Math.random() < 0.35)) {
            const pick4 = F2P_WEAPONS_4STAR[Math.floor(Math.random() * F2P_WEAPONS_4STAR.length)];
            if (pick4) nextWeaponBag = grantWeaponToBag(prev.weaponBag, pick4.id).nextBag;
          } else if (Math.random() < 0.35) {
            const pick3 = F2P_WEAPONS_3STAR[Math.floor(Math.random() * F2P_WEAPONS_3STAR.length)];
            if (pick3) nextWeaponBag = grantWeaponToBag(prev.weaponBag, pick3.id).nextBag;
          }

          return {
            ...prev,
            chroniclerLevel: expNext.level,
            chroniclerExp: expNext.exp,
            highestUnlockedStageIndex: nextUnlocked,
            currentStageIndex: isNightmare ? Math.min(CAMPAIGN_STAGES.length - 1, clearedIdx + 1) : nextUnlocked,
            clearedStageCodes:
              !isNightmare && isFirstClear ? [...prev.clearedStageCodes, stage.code] : prev.clearedStageCodes,
            nightmareClearedStageCodes:
              isNightmare && isFirstClear
                ? [...(prev.nightmareClearedStageCodes ?? []), stage.code]
                : (prev.nightmareClearedStageCodes ?? []),
            resources: {
              ...prev.resources,
              gold: prev.resources.gold + bonusGold,
              soulShards: prev.resources.soulShards + bonusShards,
              astralGems: prev.resources.astralGems + bonusGems,
            },
            equipmentBag: [droppedEquip, ...prev.equipmentBag],
            weaponBag: nextWeaponBag,
            dailyQuests: incrementDailyQuest(prev.dailyQuests, 'win_battles', 1),
          };
        });
        showToast(`พิชิตบอสด่าน ${stage.code} สำเร็จ! รับอุปกรณ์ประจำบทและ +45 Chronicler EXP`);
        if (stage.code === '8-10') {
          setState((prev) => ({ ...prev, seenCh8PostCredit: true }));
          setActiveCutsceneId('ch8_post_credit');
        }
      },
    });
  }, [showToast]);

  // Persistent Background Loop (Combat + Idle Clock + Date Rollover Check — respects 30/60 FPS & cutscene pause)
  useEffect(() => {
    if (!inGame) return;
    const getStepMs = () => (performanceSettings.getSnapshot().targetFps === 30 ? 150 : 100);
    let combatInterval = window.setInterval(() => combatEngine.step(getStepMs()), getStepMs());
    const unsubPerf = performanceSettings.subscribe(() => {
      window.clearInterval(combatInterval);
      const ms = getStepMs();
      combatInterval = window.setInterval(() => combatEngine.step(ms), ms);
    });
    const clockInterval = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      setState((prev) => {
        const today = getEffectiveDateString(prev.simulatedDayOffset);
        const lastClaim = prev.lastAfkClaimTime ?? prev.idleStartedAt;
        const bankedSec = Math.min(43200, Math.max(0, Math.floor((now - lastClaim) / 1000)));
        if (prev.dailyQuests.dateStr !== today) {
          return {
            ...prev,
            lastActiveAt: now,
            offlineBankedSeconds: bankedSec,
            dailyQuests: createFreshDailyQuests(today),
            quickDispatchUsedToday: 0,
            dungeonEntries: { shard_mine: 5, tome_tower: 5, relic_ruins: 5 },
          };
        }
        return { ...prev, lastActiveAt: now, offlineBankedSeconds: bankedSec };
      });
    }, 10000);

    // Native Android app resume listener: show Offline Rewards if away >= 30 minutes
    let removeAppListener: (() => void) | null = null;
    if (Capacitor.isNativePlatform()) {
      try {
        void CapApp.addListener('appStateChange', ({ isActive }) => {
          if (!isActive) return;
          const now = Date.now();
          setNowMs(now);
          setState((prev) => {
            const awayMs = Math.max(0, now - (prev.lastActiveAt || now));
            const awayMins = awayMs / 60000;
            if (awayMins >= 30 && prev.seenCutscenes.includes('prologue')) {
              const totalMins = Math.min(
                720,
                Math.max(1, (now - (prev.lastAfkClaimTime ?? prev.idleStartedAt)) / 60000),
              );
              const nightmareBonus = 1 + (prev.nightmareClearedStageCodes?.length ?? 0) * 0.015;
              const baseSummary = calculateIdleRewards(
                totalMins,
                prev.highestUnlockedStageIndex,
                prev.chroniclerLevel,
                'รางวัลระหว่างที่คุณไม่อยู่',
              );
              setPendingOfflinePopup({
                ...baseSummary,
                maxCapMinutes: 720,
                gold: Math.round(baseSummary.gold * nightmareBonus),
                soulShards: Math.round(baseSummary.soulShards * nightmareBonus),
              });
            }
            return { ...prev, lastActiveAt: now };
          });
        }).then((handle) => {
          removeAppListener = () => {
            void handle.remove();
          };
        });
      } catch {
        // Ignore on unsupported environments
      }
    }

    return () => {
      unsubPerf();
      window.clearInterval(combatInterval);
      window.clearInterval(clockInterval);
      removeAppListener?.();
    };
  }, [inGame]);

  // Live Idle Chest preview using 12-hour (43,200s) cap + 7-Chapter & Nightmare scaling
  const idleChest: IdleChestPreview = useMemo(() => {
    const baseClaimTime = state.lastAfkClaimTime ?? state.idleStartedAt;
    const elapsedSeconds = Math.min(43200, Math.max(0, Math.floor((nowMs - baseClaimTime) / 1000)));
    const nightmareMult = 1 + (state.nightmareClearedStageCodes?.length ?? 0) * 0.015;
    const summary = calculateIdleRewards(
      elapsedSeconds / 60,
      state.highestUnlockedStageIndex,
      state.chroniclerLevel,
    );
    return {
      elapsedSeconds,
      maxCapMinutes: 720,
      gold: Math.round(summary.gold * nightmareMult),
      soulShards: Math.round(summary.soulShards * nightmareMult),
      skillTomes: summary.skillTomes,
      equipmentBoxes: summary.equipmentBoxes,
    };
  }, [
    nowMs,
    state.lastAfkClaimTime,
    state.idleStartedAt,
    state.highestUnlockedStageIndex,
    state.chroniclerLevel,
    state.nightmareClearedStageCodes?.length,
  ]);

  // Enter Game -> play Prologue cutscene on first entry, or check 30+ min Offline Rewards
  const startGame = useCallback(() => {
    const now = Date.now();
    setNowMs(now);
    const awayMinutes = Math.max(0, (now - state.lastActiveAt) / 60000);
    if (awayMinutes >= 30 && state.seenCutscenes.includes('prologue')) {
      const bankedMins = Math.min(
        720,
        Math.max(awayMinutes, (now - (state.lastAfkClaimTime ?? state.idleStartedAt)) / 60000),
      );
      const nightmareMult = 1 + (state.nightmareClearedStageCodes?.length ?? 0) * 0.015;
      const summary = calculateIdleRewards(
        bankedMins,
        state.highestUnlockedStageIndex,
        state.chroniclerLevel,
        'รางวัลระหว่างที่คุณไม่อยู่',
      );
      setPendingOfflinePopup({
        ...summary,
        maxCapMinutes: 720,
        gold: Math.round(summary.gold * nightmareMult),
        soulShards: Math.round(summary.soulShards * nightmareMult),
      });
    }
    setInGame(true);

    if (!state.seenCutscenes.includes('prologue')) {
      playCutscene('prologue', () => {
        setState((prev) => ({
          ...prev,
          currentStageIndex: 0,
        }));
        setActiveTab('battle');
        setStarterSelectorOpen(true);
        soundEngine.playReward();
        showToast('จบบทนำแล้ว! เลือกตัวละคร 5★ เริ่มต้น 1 ตัวเพื่อเข้าสู่สนามรบ!');
      });
    } else if (state.ownedHeroIds.length === 0 && state.free5StarSelectors > 0) {
      setStarterSelectorOpen(true);
    }
  }, [
    state.lastActiveAt,
    state.highestUnlockedStageIndex,
    state.chroniclerLevel,
    state.seenCutscenes,
    state.ownedHeroIds.length,
    state.free5StarSelectors,
    playCutscene,
    showToast,
  ]);

  const resetSave = useCallback(() => {
    const saveKey = activeAccount ? getSaveKeyForUid(activeAccount.uid) : SAVE_KEY;
    nativeStorage.removeItem(saveKey);
    const fresh = createDefaultState();
    setState(fresh);
    setHasExistingSave(false);
    setPendingOfflinePopup(null);
    setStarterSelectorOpen(false);
    setNowMs(Date.now());
    combatEngine.reset(0, []);
    showToast('ล้างข้อมูลเซฟไอดีปัจจุบันเรียบร้อยแล้ว');
  }, [activeAccount, showToast]);

  // Multi-Account Actions (100% Isolated Per-UID Saves — zero state leak!)
  const applyAccountSwitch = useCallback(
    (acc: AccountRecord, toastText: string, forceFreshState?: PersistedGameState) => {
      const loaded = forceFreshState
        ? { state: forceFreshState, hasSave: false }
        : loadSavedState(acc.uid);
      loadedUidRef.current = acc.uid;
      setActiveAccount(acc);
      setAccounts(listAccounts());
      setState(loaded.state);
      setHasExistingSave(loaded.hasSave);
      setPendingOfflinePopup(null);
      setActiveCutsceneId(null);
      setStarterSelectorOpen(false);
      setInGame(false);
      setNowMs(Date.now());
      const formIds = loaded.state.formation.filter((id): id is string => Boolean(id));
      combatEngine.reset(loaded.state.currentStageIndex, formIds);
      showToast(toastText);
    },
    [showToast],
  );

  const registerAccountAction = useCallback(
    (username: string, password: string, displayName: string): { ok: boolean; error?: string } => {
      const res = registerAccount(username, password, displayName);
      if (!res.ok) return { ok: false, error: res.error };
      const fresh = createDefaultState();
      nativeStorage.setItem(getSaveKeyForUid(res.account.uid), JSON.stringify(fresh));
      applyAccountSwitch(
        res.account,
        `สมัครไอดีสำเร็จ! ยินดีต้อนรับ ${res.account.displayName} (UID: ${res.account.uid})`,
        fresh,
      );
      soundEngine.playReward();
      return { ok: true };
    },
    [applyAccountSwitch],
  );

  const loginAccountAction = useCallback(
    (username: string, password: string): { ok: boolean; error?: string } => {
      const res = loginAccount(username, password);
      if (!res.ok) return { ok: false, error: res.error };
      applyAccountSwitch(res.account, `เข้าสู่ระบบสำเร็จ: ${res.account.displayName} (UID: ${res.account.uid})`);
      soundEngine.playClick();
      return { ok: true };
    },
    [applyAccountSwitch],
  );

  const quickSwitchAccountAction = useCallback(
    (uid: string) => {
      const acc = quickSwitchAccount(uid);
      if (!acc) return;
      applyAccountSwitch(acc, `สลับไอดีเป็น ${acc.displayName} (UID: ${acc.uid}) แล้ว`);
      soundEngine.playClick();
    },
    [applyAccountSwitch],
  );

  const logoutAction = useCallback(() => {
    logoutAccount();
    loadedUidRef.current = null;
    setActiveAccount(null);
    setInGame(false);
    setPendingOfflinePopup(null);
    setActiveCutsceneId(null);
    setStarterSelectorOpen(false);
    soundEngine.playClick();
    showToast('ออกจากระบบเรียบร้อยแล้ว');
  }, [showToast]);

  // Starter Pack Free 5★ Character Selector (auto-deploys into first empty team slot!)
  const claimFree5StarSelector = useCallback(
    (heroId: string): { heroName: string; isEidolon: boolean; eidolonRank?: number } | null => {
      const hero = CHARACTER_MAP[heroId];
      if (!hero || state.free5StarSelectors <= 0) return null;

      const alreadyOwned = state.ownedHeroIds.includes(heroId);
      const nextEidolon = Math.min(6, (state.heroEidolons[heroId] ?? 0) + 1);

      setState((prev) => {
        if (prev.free5StarSelectors <= 0) return prev;
        const owned = prev.ownedHeroIds.includes(heroId);
        const nextForm = [...prev.formation];
        if (!nextForm.includes(heroId)) {
          const emptyIdx = nextForm.findIndex((slot) => slot === null);
          if (emptyIdx !== -1) {
            nextForm[emptyIdx] = heroId;
          }
        }
        return {
          ...prev,
          free5StarSelectors: prev.free5StarSelectors - 1,
          ownedHeroIds: owned ? prev.ownedHeroIds : [...prev.ownedHeroIds, heroId],
          formation: nextForm,
          heroEidolons: owned
            ? { ...prev.heroEidolons, [heroId]: Math.min(6, (prev.heroEidolons[heroId] ?? 0) + 1) }
            : prev.heroEidolons,
        };
      });

      soundEngine.playGachaPull(5);
      showToast(
        alreadyOwned
          ? `รับกล่องพันธสัญญาดารา: ${hero.name} อัปขั้นเป็น Eidolon E${nextEidolon}!`
          : `เลือก ${hero.name} (5★) เข้าทีมเริ่มต้นแล้ว! เริ่มการผจญภัยได้เลย!`,
      );
      return { heroName: hero.name, isEidolon: alreadyOwned, eidolonRank: alreadyOwned ? nextEidolon : 0 };
    },
    [state.free5StarSelectors, state.ownedHeroIds, state.heroEidolons, showToast],
  );

  // Conqueror Path Event ("เส้นทางผู้พิชิตเอเธอร์เนีย")
  const claimConquerorMilestone = useCallback(
    (stageCode: string): { title: string; summary: string } | null => {
      const milestone = CONQUEROR_PATH_MILESTONES.find((m) => m.stageCode === stageCode);
      if (!milestone) return null;
      if (!state.clearedStageCodes.includes(stageCode)) return null;
      if (state.claimedConquerorSteps.includes(stageCode)) return null;

      const heroDef = milestone.heroId ? CHARACTER_MAP[milestone.heroId] : null;
      const alreadyOwnedHero = milestone.heroId ? state.ownedHeroIds.includes(milestone.heroId) : false;
      const nextEidolon = milestone.heroId ? Math.min(6, (state.heroEidolons[milestone.heroId] ?? 0) + 1) : 0;

      setState((prev) => {
        if (prev.claimedConquerorSteps.includes(stageCode)) return prev;
        const nextBag = [...prev.equipmentBag];
        if (milestone.weapon4StarBox) {
          nextBag.unshift({
            uid: `conq_wpn4_${Date.now()}`,
            templateId: 'conqueror_blade_4',
            nameTh: 'ศาสตราผู้พิชิตประจำวิถี (4★)',
            slot: 'weapon',
            setId: 'solarion_flame',
            rarity: 'epic',
            rarityStar: 4,
            refinement: 1,
            bonuses: [
              { stat: 'atk', mode: 'flat', value: 115 },
              { stat: 'critRate', mode: 'pct', value: 8 },
            ],
          });
        }

        let nextOwned = prev.ownedHeroIds;
        let nextEidolons = prev.heroEidolons;
        if (milestone.heroId) {
          if (prev.ownedHeroIds.includes(milestone.heroId)) {
            nextEidolons = {
              ...prev.heroEidolons,
              [milestone.heroId]: Math.min(6, (prev.heroEidolons[milestone.heroId] ?? 0) + 1),
            };
          } else {
            nextOwned = [...prev.ownedHeroIds, milestone.heroId];
          }
        }

        return {
          ...prev,
          resources: {
            ...prev.resources,
            astralGems: prev.resources.astralGems + milestone.gems,
            soulShards: prev.resources.soulShards + (milestone.soulShards ?? 0),
            skillTomes: prev.resources.skillTomes + (milestone.skillTomes ?? 0),
            summonTickets: prev.resources.summonTickets + (milestone.summonTickets ?? 0),
          },
          free5StarSelectors: prev.free5StarSelectors + (milestone.free5StarSelectors ?? 0),
          ownedHeroIds: nextOwned,
          heroEidolons: nextEidolons,
          equipmentBag: nextBag,
          claimedConquerorSteps: [...prev.claimedConquerorSteps, stageCode],
        };
      });

      const heroNote = heroDef
        ? alreadyOwnedHero
          ? ` (${heroDef.name} → Eidolon E${nextEidolon}!)`
          : ` (รับ 5★ ${heroDef.name} ใหม่!)`
        : '';
      const summary = `${milestone.rewardSummaryTh}${heroNote}`;
      if (milestone.heroId || milestone.free5StarSelectors) {
        soundEngine.playGachaPull(5);
      } else {
        soundEngine.playReward();
      }
      showToast(`รับรางวัลเส้นทางผู้พิชิต (${stageCode}): ${summary}`);
      return { title: milestone.titleTh, summary };
    },
    [state.clearedStageCodes, state.claimedConquerorSteps, state.ownedHeroIds, state.heroEidolons, showToast],
  );

  const conquerorClaimableCount = useMemo(
    () =>
      CONQUEROR_PATH_MILESTONES.filter(
        (m) =>
          state.clearedStageCodes.includes(m.stageCode) &&
          !state.claimedConquerorSteps.includes(m.stageCode),
      ).length,
    [state.clearedStageCodes, state.claimedConquerorSteps],
  );

  const claimIdleChest = useCallback(() => {
    if (idleChest.gold <= 0 && idleChest.soulShards <= 0) {
      showToast('ยังไม่มีรางวัลสะสม รอสักครู่แล้วกดรับใหม่');
      return;
    }
    const now = Date.now();
    const newBoxes = rollRandomEquipmentBoxes(idleChest.equipmentBoxes);
    const expGain = Math.max(5, Math.floor((idleChest.elapsedSeconds / 60) * 2));

    setState((prev) => {
      const expNext = applyChroniclerExp(prev.chroniclerLevel, prev.chroniclerExp, expGain);
      return {
        ...prev,
        chroniclerLevel: expNext.level,
        chroniclerExp: expNext.exp,
        idleStartedAt: now,
        resources: {
          ...prev.resources,
          gold: prev.resources.gold + idleChest.gold,
          soulShards: prev.resources.soulShards + idleChest.soulShards,
          skillTomes: prev.resources.skillTomes + idleChest.skillTomes,
        },
        equipmentBag: [...newBoxes, ...prev.equipmentBag],
        achievementStats: {
          ...prev.achievementStats,
          totalAfkClaims: (prev.achievementStats?.totalAfkClaims ?? 0) + 1,
        },
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'claim_idle', 1),
      };
    });
    setNowMs(now);
    soundEngine.playReward();
    showToast(
      `รับหีบฟาร์ม: +${idleChest.gold} ทอง, +${idleChest.soulShards} ศิลา${idleChest.skillTomes ? `, +${idleChest.skillTomes} ตำรา` : ''}${newBoxes.length ? `, +${newBoxes.length} อุปกรณ์` : ''}`,
    );
  }, [idleChest, showToast]);

  const claimOfflineRewards = useCallback(() => {
    if (!pendingOfflinePopup) return;
    const reward = pendingOfflinePopup;
    const now = Date.now();
    const newBoxes = rollRandomEquipmentBoxes(reward.equipmentBoxes);
    const relicEssenceBonus = Math.max(10, Math.floor(reward.cappedMinutes * 1.5));
    const earned4hBonus = reward.cappedMinutes >= 240;
    let bonusLabel = '';
    let bonusGiftId: BondGiftId | null = null;
    let bonusWeaponItem: OwnedWeaponItem | null = null;

    if (earned4hBonus) {
      if (Math.random() < 0.5 && BOND_GIFTS.length > 0) {
        const picked = BOND_GIFTS[Math.floor(Math.random() * BOND_GIFTS.length)];
        bonusGiftId = picked.id;
        bonusLabel = ` + ของขวัญสายสัมพันธ์ [${picked.nameTh}] x1`;
      } else if (F2P_WEAPONS_3STAR.length > 0) {
        const pickedW = F2P_WEAPONS_3STAR[Math.floor(Math.random() * F2P_WEAPONS_3STAR.length)];
        bonusWeaponItem = {
          uid: `wpn_afk_${now}_${Math.floor(Math.random() * 10000)}`,
          weaponId: pickedW.id,
          level: 1,
          refinement: 1,
        };
        bonusLabel = ` + อาวุธ 3★ [${pickedW.name}]`;
      }
    }

    setState((prev) => {
      const expNext = applyChroniclerExp(prev.chroniclerLevel, prev.chroniclerExp, reward.chroniclerExp);
      const nextBondGifts = bonusGiftId
        ? {
            ...(prev.bondGifts ?? DEFAULT_BOND_GIFTS),
            [bonusGiftId]: ((prev.bondGifts ?? DEFAULT_BOND_GIFTS)[bonusGiftId] ?? 0) + 1,
          }
        : prev.bondGifts;
      const nextWeaponBag = bonusWeaponItem ? [bonusWeaponItem, ...prev.weaponBag] : prev.weaponBag;
      return {
        ...prev,
        chroniclerLevel: expNext.level,
        chroniclerExp: expNext.exp,
        idleStartedAt: now,
        lastActiveAt: now,
        lastAfkClaimTime: now,
        offlineBankedSeconds: 0,
        resources: {
          ...prev.resources,
          gold: prev.resources.gold + reward.gold,
          soulShards: prev.resources.soulShards + reward.soulShards,
          skillTomes: prev.resources.skillTomes + reward.skillTomes,
          relicEssence: (prev.resources.relicEssence ?? 0) + relicEssenceBonus,
        },
        bondGifts: nextBondGifts,
        weaponBag: nextWeaponBag,
        equipmentBag: [...newBoxes, ...prev.equipmentBag],
        achievementStats: {
          ...prev.achievementStats,
          totalAfkClaims: (prev.achievementStats?.totalAfkClaims ?? 0) + 1,
        },
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'claim_idle', 1),
      };
    });
    setPendingOfflinePopup(null);
    setNowMs(now);
    try {
      audioEngine.playReward();
      void haptics.mediumImpact();
    } catch {
      // Safe fallback
    }
    showToast(
      `รับรางวัลออฟไลน์สำเร็จ! (+${reward.gold.toLocaleString()} ทอง, +${relicEssenceBonus} ผงอาร์ติแฟกต์, +${reward.chroniclerExp} EXP${bonusLabel})`,
    );
  }, [pendingOfflinePopup, showToast]);

  const dismissOfflinePopup = useCallback(() => setPendingOfflinePopup(null), []);

  // Quick Dispatch: instant 2 hours (120 min) of Idle Rewards
  const runQuickDispatch = useCallback(() => {
    const cost = getQuickDispatchCostGems(state.quickDispatchUsedToday);
    if (state.resources.astralGems < cost) {
      showToast(`Astral Gems ไม่พอ (ต้องการ ${cost} อัญมณี)`);
      return;
    }

    const reward = calculateIdleRewards(
      120,
      state.highestUnlockedStageIndex,
      state.chroniclerLevel,
      'เร่งเวลาสำรวจ 2 ชั่วโมง',
      false,
    );
    const newBoxes = rollRandomEquipmentBoxes(reward.equipmentBoxes);

    setState((prev) => {
      const expNext = applyChroniclerExp(prev.chroniclerLevel, prev.chroniclerExp, reward.chroniclerExp);
      let dq = incrementDailyQuest(prev.dailyQuests, 'summon_or_dispatch', 1);
      dq = incrementDailyQuest(dq, 'claim_idle', 1);
      return {
        ...prev,
        chroniclerLevel: expNext.level,
        chroniclerExp: expNext.exp,
        quickDispatchUsedToday: prev.quickDispatchUsedToday + 1,
        resources: {
          ...prev.resources,
          astralGems: prev.resources.astralGems - cost,
          gold: prev.resources.gold + reward.gold,
          soulShards: prev.resources.soulShards + reward.soulShards,
          skillTomes: prev.resources.skillTomes + reward.skillTomes,
        },
        equipmentBag: [...newBoxes, ...prev.equipmentBag],
        dailyQuests: dq,
      };
    });

    soundEngine.playReward();
    showToast(
      `เร่งเวลาสำรวจ 2 ชม.! +${reward.gold.toLocaleString()} ทอง, +${reward.soulShards} ศิลา, +${reward.skillTomes} ตำรา, +${newBoxes.length} อุปกรณ์`,
    );
  }, [state.quickDispatchUsedToday, state.resources.astralGems, state.highestUnlockedStageIndex, state.chroniclerLevel, showToast]);

  // Daily Quests
  const claimDailyQuest = useCallback(
    (questId: DailyQuestId) => {
      setState((prev) => {
        const q = prev.dailyQuests.quests[questId];
        if (!q || q.claimed || q.progress < q.target) return prev;
        const expNext = applyChroniclerExp(prev.chroniclerLevel, prev.chroniclerExp, 25);
        return {
          ...prev,
          chroniclerLevel: expNext.level,
          chroniclerExp: expNext.exp,
          dailyQuests: {
            ...prev.dailyQuests,
            activityPoints: prev.dailyQuests.activityPoints + q.points,
            quests: {
              ...prev.dailyQuests.quests,
              [questId]: { ...q, claimed: true },
            },
          },
        };
      });
      soundEngine.playReward();
      showToast('รับแต้มภารกิจรายวัน +20 แต้ม & +25 Chronicler EXP!');
    },
    [showToast],
  );

  const claimDailyMilestone = useCallback(
    (points: number) => {
      const m = DAILY_MILESTONES.find((x) => x.points === points);
      if (!m) return;
      setState((prev) => {
        if (prev.dailyQuests.activityPoints < points) return prev;
        if (prev.dailyQuests.claimedMilestones.includes(points)) return prev;
        const expNext = applyChroniclerExp(prev.chroniclerLevel, prev.chroniclerExp, m.chroniclerExp);
        return {
          ...prev,
          chroniclerLevel: expNext.level,
          chroniclerExp: expNext.exp,
          resources: {
            ...prev.resources,
            gold: prev.resources.gold + m.gold,
            soulShards: prev.resources.soulShards + m.soulShards,
            skillTomes: prev.resources.skillTomes + m.skillTomes,
            astralGems: prev.resources.astralGems + m.astralGems,
            summonTickets: prev.resources.summonTickets + m.summonTickets,
          },
          dailyQuests: {
            ...prev.dailyQuests,
            claimedMilestones: [...prev.dailyQuests.claimedMilestones, points],
          },
        };
      });
      soundEngine.playReward();
      showToast(
        `รับหีบภารกิจ ${points} แต้ม! +${m.astralGems} อัญมณี${m.summonTickets ? ` +${m.summonTickets} ตั๋วสุ่ม` : ''} +${m.chroniclerExp} EXP`,
      );
    },
    [showToast],
  );

  // 7-Day Welcome Check-In
  const nextCheckInDay = useMemo(() => {
    for (let d = 1; d <= 7; d++) {
      if (!state.checkIn.claimedDays.includes(d)) return d;
    }
    return null;
  }, [state.checkIn.claimedDays]);

  const canClaimCheckInToday =
    nextCheckInDay !== null && state.checkIn.lastClaimDateStr !== effectiveDateStr;

  const claimCheckInDay = useCallback(
    (day: number, selectedHeroIdForDay7?: string) => {
      const reward = CHECK_IN_7_DAYS.find((r) => r.day === day);
      if (!reward) return;

      setState((prev) => {
        const today = getEffectiveDateString(prev.simulatedDayOffset);
        if (prev.checkIn.claimedDays.includes(day)) return prev;
        if (prev.checkIn.lastClaimDateStr === today) return prev;

        let nextBag = [...prev.equipmentBag];
        if (reward.grantsSolarion4Piece) {
          const solarion4 = ['sol_weapon', 'sol_head', 'sol_hands', 'sol_feet']
            .map((tplId, idx) => {
              const tpl = EQUIPMENT_TEMPLATES.find((t) => t.templateId === tplId);
              return tpl ? { ...tpl, uid: `eq_checkin3_${Date.now()}_${idx}` } : null;
            })
            .filter((x): x is EquipmentItem => x !== null);
          nextBag = [...solarion4, ...nextBag];
        }

        const nextOwned = [...prev.ownedHeroIds];
        const nextEidolons = { ...prev.heroEidolons };
        let extraDust = 0;

        if (reward.grants5StarSelector && selectedHeroIdForDay7 && CHARACTER_MAP[selectedHeroIdForDay7]) {
          if (!nextOwned.includes(selectedHeroIdForDay7)) {
            nextOwned.push(selectedHeroIdForDay7);
          } else {
            const curE = nextEidolons[selectedHeroIdForDay7] ?? 0;
            if (curE < 6) {
              nextEidolons[selectedHeroIdForDay7] = curE + 1;
              extraDust = 10;
            } else {
              extraDust = 40;
            }
          }
        }

        const expNext = applyChroniclerExp(prev.chroniclerLevel, prev.chroniclerExp, 50);

        return {
          ...prev,
          chroniclerLevel: expNext.level,
          chroniclerExp: expNext.exp,
          ownedHeroIds: nextOwned,
          heroEidolons: nextEidolons,
          equipmentBag: nextBag,
          resources: {
            ...prev.resources,
            gold: prev.resources.gold + (reward.gold ?? 0),
            soulShards: prev.resources.soulShards + (reward.soulShards ?? 0),
            skillTomes: prev.resources.skillTomes + (reward.skillTomes ?? 0),
            astralGems: prev.resources.astralGems + (reward.astralGems ?? 0),
            summonTickets: prev.resources.summonTickets + (reward.summonTickets ?? 0),
          },
          gacha: {
            ...prev.gacha,
            stardust: prev.gacha.stardust + extraDust,
          },
          checkIn: {
            claimedDays: [...prev.checkIn.claimedDays, day],
            lastClaimDateStr: today,
          },
        };
      });

      const heroSuffix =
        selectedHeroIdForDay7 && CHARACTER_MAP[selectedHeroIdForDay7]
          ? ` (${CHARACTER_MAP[selectedHeroIdForDay7].name}!)`
          : '';
      soundEngine.playReward();
      showToast(`รับรางวัลล็อกอินวันที่ ${day} สำเร็จ!${heroSuffix}`);
    },
    [showToast],
  );

  // Debug Time Simulation Controls
  const simulateOffline4Hours = useCallback(() => {
    const fourHoursMs = 4 * 3600 * 1000;
    const summary = calculateIdleRewards(
      240,
      state.highestUnlockedStageIndex,
      state.chroniclerLevel,
      'จำลองฟาร์มออฟไลน์ 4 ชั่วโมง',
    );
    setState((prev) => ({
      ...prev,
      idleStartedAt: prev.idleStartedAt - fourHoursMs,
      lastActiveAt: Date.now() - fourHoursMs,
    }));
    setPendingOfflinePopup(summary);
  }, [state.highestUnlockedStageIndex, state.chroniclerLevel]);

  const simulateNextDay = useCallback(() => {
    setState((prev) => {
      const nextOffset = prev.simulatedDayOffset + 1;
      const nextDate = getEffectiveDateString(nextOffset);
      return {
        ...prev,
        simulatedDayOffset: nextOffset,
        dailyQuests: createFreshDailyQuests(nextDate),
        quickDispatchUsedToday: 0,
        dungeonEntries: { shard_mine: 5, tome_tower: 5, relic_ruins: 5 },
      };
    });
    showToast('จำลองขึ้นวันใหม่แล้ว! รีเซ็ตภารกิจรายวัน & ปลดล็อกล็อกอินวันถัดไป');
  }, [showToast]);

  // Stage, Dungeon, Character, Formation, Gacha
  const selectStage = useCallback(
    (stageIndex: number) => {
      if (stageIndex > state.highestUnlockedStageIndex) return;
      setState((prev) => ({ ...prev, currentStageIndex: stageIndex }));
      showToast(`เปลี่ยนพื้นที่ฟาร์มเป็นด่าน ${CAMPAIGN_STAGES[stageIndex].code}`);
    },
    [state.highestUnlockedStageIndex, showToast],
  );

  const challengeStageBoss = useCallback(
    (stageIndex: number) => {
      if (stageIndex > state.highestUnlockedStageIndex) return;
      const stage = CAMPAIGN_STAGES[stageIndex];
      const bossCutsceneMap: Record<string, CutsceneId> = {
        '1-10': 'boss_1',
        '2-10': 'boss_2',
        '3-10': 'boss_3',
        '4-10': 'boss_4',
        '5-5': 'boss_5_mid',
        '5-10': 'boss_5',
        '6-5': 'boss_6_mid',
        '6-10': 'boss_6',
        '8-1': 'ch8_part1',
        '8-5': 'ch8_part2',
        '8-10': 'ch8_finale',
      };
      const bossCutsceneId = stage ? bossCutsceneMap[stage.code] : undefined;

      const launchBossFight = () => {
        setState((prev) => ({ ...prev, currentStageIndex: stageIndex }));
        combatEngine.startBossChallenge(stageIndex);
        setActiveTab('battle');
        showToast(`เข้าสู่ศึกท้าทายบอสด่าน ${CAMPAIGN_STAGES[stageIndex].code}!`);
      };

      if (bossCutsceneId && !state.seenCutscenes.includes(bossCutsceneId)) {
        playCutscene(bossCutsceneId, launchBossFight);
      } else {
        launchBossFight();
      }
    },
    [state.highestUnlockedStageIndex, state.seenCutscenes, playCutscene, showToast],
  );

  const unlockAllChaptersForTest = useCallback(() => {
    setState((prev) => ({ ...prev, highestUnlockedStageIndex: CAMPAIGN_STAGES.length - 1 }));
    showToast('ปลดล็อกครบทั้ง 4 บท (1-1 ถึง 4-5) สำหรับทดสอบแล้ว!');
  }, [showToast]);

  const runDungeon = useCallback(
    (dungeonId: DungeonDefinition['id']) => {
      const dungeon = RESOURCE_DUNGEONS.find((d) => d.id === dungeonId);
      if (!dungeon) return;

      setState((prev) => {
        const remaining = prev.dungeonEntries[dungeonId] ?? 0;
        if (remaining <= 0) return prev;

        const scale = 1 + prev.highestUnlockedStageIndex * 0.25;
        const goldGain = Math.round(dungeon.baseReward.gold * scale);
        const shardGain = Math.round(dungeon.baseReward.soulShards * scale);
        const tomeGain = Math.round(dungeon.baseReward.skillTomes * scale);

        const nextEquipBag = [...prev.equipmentBag];
        let dropText = '';
        if (dungeon.baseReward.dropsEquipment) {
          const tpl = EQUIPMENT_TEMPLATES[Math.floor(Math.random() * EQUIPMENT_TEMPLATES.length)];
          const newEquip: EquipmentItem = { ...tpl, uid: `eq_drop_${Date.now()}_${Math.floor(Math.random() * 1000)}` };
          nextEquipBag.unshift(newEquip);
          dropText = ` + ${newEquip.nameTh}`;
        }

        const expNext = applyChroniclerExp(prev.chroniclerLevel, prev.chroniclerExp, 20);
        showToast(`เคลียร์ ${dungeon.nameTh}: +${goldGain} ทอง${shardGain ? ` +${shardGain} ศิลา` : ''}${tomeGain ? ` +${tomeGain} ตำรา` : ''}${dropText}`);

        return {
          ...prev,
          chroniclerLevel: expNext.level,
          chroniclerExp: expNext.exp,
          dungeonEntries: { ...prev.dungeonEntries, [dungeonId]: remaining - 1 },
          resources: {
            ...prev.resources,
            gold: prev.resources.gold + goldGain,
            soulShards: prev.resources.soulShards + shardGain,
            skillTomes: prev.resources.skillTomes + tomeGain,
          },
          equipmentBag: nextEquipBag,
          dailyQuests: incrementDailyQuest(prev.dailyQuests, 'win_battles', 1),
        };
      });
    },
    [showToast],
  );

  const refillDungeons = useCallback(() => {
    setState((prev) => ({ ...prev, dungeonEntries: { shard_mine: 5, tome_tower: 5, relic_ruins: 5 } }));
    showToast('รีเซ็ตจำนวนรอบดันเจี้ยนเป็น 5/5 ทุกแห่งแล้ว');
  }, [showToast]);

  const upgradeHeroLevel = useCallback(
    (heroId: string, delta: number, freeDebug = false) => {
      setState((prev) => {
        const currentLv = prev.heroLevels[heroId] ?? 1;
        const nextLv = Math.min(80, currentLv + delta);
        if (nextLv === currentLv) return prev;

        if (!freeDebug) {
          const goldCost = (20 + currentLv * 12) * delta;
          const shardCost = (10 + currentLv * 5) * delta;
          if (prev.resources.gold < goldCost || prev.resources.soulShards < shardCost) {
            showToast(`ทรัพยากรไม่พอ (ต้องการ ${goldCost} ทอง, ${shardCost} ศิลา)`);
            return prev;
          }
          return {
            ...prev,
            resources: {
              ...prev.resources,
              gold: prev.resources.gold - goldCost,
              soulShards: prev.resources.soulShards - shardCost,
            },
            heroLevels: { ...prev.heroLevels, [heroId]: nextLv },
            dailyQuests: incrementDailyQuest(prev.dailyQuests, 'upgrade_hero', 1),
          };
        }
        return {
          ...prev,
          heroLevels: { ...prev.heroLevels, [heroId]: nextLv },
          dailyQuests: incrementDailyQuest(prev.dailyQuests, 'upgrade_hero', 1),
        };
      });
    },
    [showToast],
  );

  const upgradeHeroSkill = useCallback(
    (heroId: string, skillKey: keyof HeroSkillLevels) => {
      setState((prev) => {
        const currentLevels = prev.heroSkillLevels[heroId] ?? createDefaultSkillLevels();
        const currentLv = currentLevels[skillKey];
        const maxLv = skillKey === 'basic' ? 6 : 10;
        if (currentLv >= maxLv) return prev;

        const goldCost = 40 * currentLv;
        const tomeCost = 2 * currentLv;
        if (prev.resources.gold < goldCost || prev.resources.skillTomes < tomeCost) {
          showToast(`ทรัพยากรไม่พอ (ต้องการ ${goldCost} ทอง, ${tomeCost} ตำราสกิล)`);
          return prev;
        }

        showToast(`อัปเกรดสกิลเป็น Lv.${currentLv + 1} สำเร็จ!`);
        return {
          ...prev,
          resources: {
            ...prev.resources,
            gold: prev.resources.gold - goldCost,
            skillTomes: prev.resources.skillTomes - tomeCost,
          },
          heroSkillLevels: {
            ...prev.heroSkillLevels,
            [heroId]: { ...currentLevels, [skillKey]: currentLv + 1 },
          },
          dailyQuests: incrementDailyQuest(prev.dailyQuests, 'upgrade_hero', 1),
        };
      });
    },
    [showToast],
  );

  const equipItem = useCallback(
    (heroId: string, slot: EquipSlot, itemUid: string) => {
      setState((prev) => {
        const nextEquip: Record<string, HeroEquipmentLoadout> = {};
        for (const [hid, loadout] of Object.entries(prev.heroEquipment)) {
          const copy = { ...loadout };
          (Object.keys(copy) as EquipSlot[]).forEach((s) => {
            if (copy[s] === itemUid) copy[s] = null;
          });
          nextEquip[hid] = copy;
        }
        const targetLoadout = nextEquip[heroId] ?? createEmptyLoadout();
        nextEquip[heroId] = { ...targetLoadout, [slot]: itemUid };
        return {
          ...prev,
          heroEquipment: nextEquip,
          dailyQuests: incrementDailyQuest(prev.dailyQuests, 'equip_gear', 1),
        };
      });
      showToast('สวมใส่อุปกรณ์เรียบร้อยแล้ว');
    },
    [showToast],
  );

  const unequipItem = useCallback(
    (heroId: string, slot: EquipSlot) => {
      setState((prev) => {
        const target = prev.heroEquipment[heroId] ?? createEmptyLoadout();
        return {
          ...prev,
          heroEquipment: { ...prev.heroEquipment, [heroId]: { ...target, [slot]: null } },
        };
      });
      showToast('ถอดอุปกรณ์ออกแล้ว');
    },
    [showToast],
  );

  const setFormationSlot = useCallback(
    (slotIndex: number, heroId: string | null) => {
      setState((prev) => {
        const next = [...prev.formation];
        if (heroId === null) {
          if (next.filter(Boolean).length <= 1) {
            showToast('ต้องมีตัวละครในทีมอย่างน้อย 1 ตัว');
            return prev;
          }
          next[slotIndex] = null;
          return { ...prev, formation: next };
        }
        const existingIdx = next.indexOf(heroId);
        if (existingIdx !== -1) next[existingIdx] = next[slotIndex];
        next[slotIndex] = heroId;
        return { ...prev, formation: next };
      });
    },
    [showToast],
  );

  const toggleHeroInFormation = useCallback(
    (heroId: string) => {
      setState((prev) => {
        const next = [...prev.formation];
        const existingIdx = next.indexOf(heroId);
        if (existingIdx !== -1) {
          if (next.filter(Boolean).length <= 1) {
            showToast('ต้องมีตัวละครในทีมอย่างน้อย 1 ตัว');
            return prev;
          }
          next[existingIdx] = null;
          return { ...prev, formation: next };
        }
        const emptyIdx = next.indexOf(null);
        if (emptyIdx === -1) {
          showToast('ทีมเต็ม 4 ช่องแล้ว กดถอดตัวละครออกก่อน');
          return prev;
        }
        next[emptyIdx] = heroId;
        return { ...prev, formation: next };
      });
    },
    [showToast],
  );

  const setFeaturedCharacter = useCallback((heroId: string) => {
    setState((prev) => ({ ...prev, gacha: { ...prev.gacha, featuredCharacterId: heroId } }));
  }, []);

  const setFeaturedWeapon = useCallback((templateId: string) => {
    setState((prev) => ({ ...prev, gacha: { ...prev.gacha, featuredWeaponTemplateId: templateId } }));
  }, []);

  const performSummon = useCallback(
    (banner: BannerType, count: 1 | 10): SummonPullOutcome[] | null => {
      const ticketsUsed = Math.min(state.resources.summonTickets, count);
      const remainingPulls = count - ticketsUsed;
      const gemCost = PULL_COST_GEMS * remainingPulls;

      if (state.resources.astralGems < gemCost) {
        showToast(`Astral Gems ไม่พอ (ต้องการ ${gemCost.toLocaleString()} อัญมณี)`);
        return null;
      }

      const result = executeGachaPulls({
        banner,
        count,
        gacha: state.gacha,
        ownedHeroIds: state.ownedHeroIds,
        heroEidolons: state.heroEidolons,
        equipmentBag: state.equipmentBag,
        weaponBag: state.weaponBag,
      });

      setState((prev) => ({
        ...prev,
        resources: {
          ...prev.resources,
          summonTickets: prev.resources.summonTickets - ticketsUsed,
          astralGems: prev.resources.astralGems - gemCost,
          starlightDust: (prev.resources.starlightDust ?? 0) + (result.starlightDustGained ?? 0),
        },
        ownedHeroIds: result.ownedHeroIds,
        heroEidolons: result.heroEidolons,
        constellations: result.heroEidolons,
        equipmentBag: result.equipmentBag,
        weaponBag: result.weaponBag,
        gacha: result.gacha,
        gachaPity: {
          limited: result.gacha.banners.character.pity5 ?? 0,
          standard: result.gacha.banners.standard.pity5 ?? 0,
          weapon: result.gacha.banners.weapon.pity5 ?? 0,
        },
        gachaHistory: [...result.outcomes, ...(prev.gachaHistory ?? [])].slice(0, 50),
        achievementStats: {
          ...prev.achievementStats,
          totalSummons: (prev.achievementStats?.totalSummons ?? 0) + count,
        },
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'summon_or_dispatch', 1),
      }));

      const highestRarity = result.outcomes.reduce<3 | 4 | 5>(
        (max, o) => (o.rarity > max ? o.rarity : max),
        3,
      );
      soundEngine.playGachaPull(highestRarity);

      return result.outcomes;
    },
    [
      state.resources.summonTickets,
      state.resources.astralGems,
      state.gacha,
      state.ownedHeroIds,
      state.heroEidolons,
      state.equipmentBag,
      state.weaponBag,
      showToast,
    ],
  );

  const claimStandard300Selector = useCallback(
    (heroId: string) => {
      const def = CHARACTER_MAP[heroId];
      if (!def) return;
      setState((prev) => {
        const availableClaims =
          Math.floor(prev.gacha.banners.standard.totalPulls / 300) -
          prev.gacha.standardSelectorClaimedCount;
        if (availableClaims <= 0) return prev;

        const curE = prev.heroEidolons[heroId] ?? 0;
        const alreadyOwned = prev.ownedHeroIds.includes(heroId);
        let nextE = curE;
        let bonusDust = 0;

        if (alreadyOwned) {
          if (curE < 6) {
            nextE = curE + 1;
            bonusDust = 10;
          } else {
            bonusDust = 40;
          }
        }

        return {
          ...prev,
          ownedHeroIds: alreadyOwned ? prev.ownedHeroIds : [...prev.ownedHeroIds, heroId],
          heroEidolons: { ...prev.heroEidolons, [heroId]: nextE },
          gacha: {
            ...prev.gacha,
            standardSelectorClaimedCount: prev.gacha.standardSelectorClaimedCount + 1,
            stardust: prev.gacha.stardust + bonusDust,
          },
        };
      });
      showToast(`เลือกรับตัวละคร 5★ ฟรี: ${def.name} สำเร็จ!`);
    },
    [showToast],
  );

  // Dedicated Weapon Actions (Path-validated, Lv.1..80, R1..R5) & Artifact Enhance (+0..+15)
  const equipWeapon = useCallback(
    (heroId: string, weaponUid: string) => {
      const heroDef = CHARACTER_MAP[heroId];
      const owned = state.weaponBag.find((w) => w.uid === weaponUid);
      const wpnDef = owned ? WEAPON_MAP[owned.weaponId] : null;
      if (!heroDef || !owned || !wpnDef) return;
      if (wpnDef.weaponType !== heroDef.weaponType) {
        showToast(
          `ไม่สามารถสวมใส่ได้! ${heroDef.name} ใช้อาวุธประเภท "${WEAPON_TYPES[heroDef.weaponType].nameTh}" เท่านั้น`,
        );
        return;
      }
      setState((prev) => {
        const nextMap = { ...prev.heroEquippedWeapons };
        Object.keys(nextMap).forEach((hid) => {
          if (nextMap[hid] === weaponUid) nextMap[hid] = null;
        });
        nextMap[heroId] = weaponUid;
        return { ...prev, heroEquippedWeapons: nextMap };
      });
      soundEngine.playClick();
      showToast(
        wpnDef.signatureCharacterId === heroId
          ? `★ ${heroDef.name} สวมใส่อาวุธประจำตัว [${wpnDef.name}] ปลดล็อกพลังพิเศษ!`
          : `${heroDef.name} สวมใส่ [${wpnDef.name}] แล้ว`,
      );
    },
    [state.weaponBag, showToast],
  );

  const unequipWeapon = useCallback(
    (heroId: string) => {
      setState((prev) => ({
        ...prev,
        heroEquippedWeapons: { ...prev.heroEquippedWeapons, [heroId]: null },
      }));
      soundEngine.playClick();
      showToast('ถอดอาวุธออกแล้ว');
    },
    [showToast],
  );

  const upgradeWeaponLevel = useCallback(
    (weaponUid: string, delta = 5) => {
      const target = state.weaponBag.find((w) => w.uid === weaponUid);
      if (!target) return;
      if (target.level >= 80) {
        showToast('อาวุธนี้ถึงเลเวลสูงสุด (Lv.80) แล้ว');
        return;
      }
      const nextLv = Math.min(80, target.level + delta);
      const steps = nextLv - target.level;
      const goldCost = steps * (35 + target.level * 4);
      if (state.resources.gold < goldCost) {
        showToast(`ทองไม่พออัปเกรดอาวุธ (ต้องการ ${goldCost.toLocaleString()} Gold)`);
        return;
      }
      setState((prev) => ({
        ...prev,
        resources: { ...prev.resources, gold: prev.resources.gold - goldCost },
        weaponBag: prev.weaponBag.map((w) =>
          w.uid === weaponUid ? { ...w, level: Math.min(80, w.level + delta) } : w,
        ),
      }));
      soundEngine.playReward();
      showToast(`อัปเกรดอาวุธเป็น Lv.${nextLv} สำเร็จ!`);
    },
    [state.weaponBag, state.resources.gold, showToast],
  );

  const refineWeapon = useCallback(
    (weaponUid: string) => {
      const target = state.weaponBag.find((w) => w.uid === weaponUid);
      if (!target) return;
      if (target.refinement >= 5) {
        showToast('อาวุธนี้ขัดเกลาเต็มขั้น (R5) แล้ว');
        return;
      }
      const wpnDef = WEAPON_MAP[target.weaponId];
      // 5★ weapons can use Universal Refinement Core OR 1,500 Gold + 150 Shards for testing; 3★/4★ use Gold
      const canUseCore = wpnDef?.rarity === 5 && state.resources.universalRefinementCores > 0;
      const goldCost = wpnDef?.rarity === 5 ? 1200 : 400;
      if (!canUseCore && state.resources.gold < goldCost) {
        showToast(`ทองไม่พอขัดเกลา (ต้องการ ${goldCost.toLocaleString()} Gold หรือ 1 ผลึกขัดเกลาสากล)`);
        return;
      }
      const nextR = target.refinement + 1;
      setState((prev) => ({
        ...prev,
        resources: {
          ...prev.resources,
          gold: canUseCore ? prev.resources.gold : prev.resources.gold - goldCost,
          universalRefinementCores: canUseCore
            ? prev.resources.universalRefinementCores - 1
            : prev.resources.universalRefinementCores,
        },
        weaponBag: prev.weaponBag.map((w) =>
          w.uid === weaponUid ? { ...w, refinement: Math.min(5, w.refinement + 1) } : w,
        ),
      }));
      soundEngine.playReward();
      showToast(`ขัดเกลาอาวุธเป็น R${nextR}/5 สำเร็จ!`);
    },
    [state.weaponBag, state.resources.gold, state.resources.universalRefinementCores, showToast],
  );

  const enhanceArtifact = useCallback(
    (artifactUid: string) => {
      const target = state.equipmentBag.find((e) => e.uid === artifactUid);
      if (!target) return;
      const cur = target.enhanceLevel ?? 0;
      if (cur >= 15) {
        showToast('อาร์ติแฟกต์นี้ตีบวกเต็ม +15 แล้ว');
        return;
      }
      const goldCost = 120 + cur * 60;
      if (state.resources.gold < goldCost) {
        showToast(`ทองไม่พอตีบวก (ต้องการ ${goldCost.toLocaleString()} Gold)`);
        return;
      }
      setState((prev) => ({
        ...prev,
        resources: { ...prev.resources, gold: prev.resources.gold - goldCost },
        equipmentBag: prev.equipmentBag.map((e) =>
          e.uid === artifactUid ? { ...e, enhanceLevel: Math.min(15, (e.enhanceLevel ?? 0) + 1) } : e,
        ),
      }));
      soundEngine.playReward();
      showToast(`ตีบวก ${target.nameTh} เป็น +${cur + 1} สำเร็จ!`);
    },
    [state.equipmentBag, state.resources.gold, showToast],
  );

  const exchangeStardustForGems = useCallback(
    (stardustCost: number, gemsGain: number) => {
      setState((prev) => {
        if (prev.gacha.stardust < stardustCost) {
          showToast(`ละอองดาวไม่พอ (ต้องการ ${stardustCost})`);
          return prev;
        }
        showToast(`แลก +${gemsGain.toLocaleString()} Astral Gems สำเร็จ!`);
        return {
          ...prev,
          resources: { ...prev.resources, astralGems: prev.resources.astralGems + gemsGain },
          gacha: { ...prev.gacha, stardust: prev.gacha.stardust - stardustCost },
        };
      });
    },
    [showToast],
  );

  const exchangeStardustForWeapon = useCallback(
    (templateId: string, stardustCost: number) => {
      const tpl = GACHA_WEAPONS_5STAR.find((w) => w.templateId === templateId);
      if (!tpl) return;
      setState((prev) => {
        if (prev.gacha.stardust < stardustCost) {
          showToast(`ละอองดาวไม่พอ (ต้องการ ${stardustCost})`);
          return prev;
        }
        const nextBag = prev.equipmentBag.map((i) => ({ ...i }));
        const existing = nextBag.find((i) => i.templateId === tpl.templateId);
        if (existing && (existing.refinement ?? 1) < 5) {
          existing.refinement = (existing.refinement ?? 1) + 1;
          showToast(`แลก ${tpl.nameTh} สำเร็จ! ขัดเกลาเป็น R${existing.refinement}`);
        } else {
          nextBag.unshift({
            ...tpl,
            uid: `eq_shop_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            refinement: 1,
          });
          showToast(`แลกอาวุธ 5★ ${tpl.nameTh} สำเร็จ!`);
        }
        return {
          ...prev,
          equipmentBag: nextBag,
          gacha: { ...prev.gacha, stardust: prev.gacha.stardust - stardustCost },
        };
      });
    },
    [showToast],
  );

  const addTestGems = useCallback(
    (amount: number) => {
      setState((prev) => ({
        ...prev,
        resources: { ...prev.resources, astralGems: prev.resources.astralGems + amount },
      }));
      showToast(`เติม +${amount.toLocaleString()} Astral Gems (Test) เรียบร้อย!`);
    },
    [showToast],
  );

  // --- Endgame: Astral Tower & Weekly Raid ---

  const startTowerFloor = useCallback(
    (towerId: 'main' | FactionId, floor: number) => {
      if (towerId !== 'main') {
        const deployed = state.formation.filter((id): id is string => Boolean(id && CHARACTER_MAP[id]));
        const invalid = deployed.filter((id) => CHARACTER_MAP[id].faction !== towerId);
        if (invalid.length > 0) {
          showToast(`หอคอยฝ่ายนี้ลงได้เฉพาะตัวละครฝ่ายเดียวกัน! (ถอด ${invalid.map((id) => CHARACTER_MAP[id].name).join(', ')} ในหน้าจัดทีม)`);
          return;
        }
      }
      soundEngine.playClick();
      combatEngine.startTowerBattle(towerId, floor);
      setActiveTab('battle');
    },
    [state.formation, showToast],
  );

  const claimTowerStarMilestone = useCallback(
    (starThreshold: number) => {
      setState((prev) => {
        const totalStars = Object.values(prev.endgame.mainTowerStars).reduce((s, v) => s + v, 0);
        if (totalStars < starThreshold || prev.endgame.claimedTowerStarMilestones.includes(starThreshold)) {
          return prev;
        }
        return {
          ...prev,
          resources: {
            ...prev.resources,
            astralGems: prev.resources.astralGems + 120,
            astralSeals: prev.resources.astralSeals + 25,
            gold: prev.resources.gold + 1000,
          },
          endgame: {
            ...prev.endgame,
            claimedTowerStarMilestones: [...prev.endgame.claimedTowerStarMilestones, starThreshold],
          },
        };
      });
      soundEngine.playReward();
      showToast(`รับหีบโบนัสครบ ${starThreshold} ดาว! +120 อัญมณี, +25 Astral Seals`);
    },
    [showToast],
  );

  const startWeeklyRaid = useCallback(
    (difficultyLevel: 30 | 50 | 70 | 80) => {
      if (state.endgame.raidTickets <= 0) {
        showToast('ตั๋วท้าทายบอสเรดสัปดาห์นี้หมดแล้ว (รีเซ็ตได้ในเมนูตั้งค่า)');
        return;
      }
      setState((prev) => ({
        ...prev,
        endgame: { ...prev.endgame, raidTickets: Math.max(0, prev.endgame.raidTickets - 1) },
      }));
      soundEngine.playClick();
      combatEngine.startRaidBattle(state.endgame.raidBossIndex, difficultyLevel);
      setActiveTab('battle');
    },
    [state.endgame.raidTickets, state.endgame.raidBossIndex, showToast],
  );

  const claimRaidScoreMilestone = useCallback(
    (scoreThreshold: number) => {
      const m = RAID_SCORE_MILESTONES.find((x) => x.score === scoreThreshold);
      if (!m) return;
      setState((prev) => {
        if (
          prev.endgame.raidBestScore < scoreThreshold ||
          prev.endgame.raidClaimedScoreMilestones.includes(scoreThreshold)
        ) {
          return prev;
        }
        return {
          ...prev,
          resources: {
            ...prev.resources,
            astralGems: prev.resources.astralGems + m.gems,
            astralSeals: prev.resources.astralSeals + m.seals,
          },
          endgame: {
            ...prev.endgame,
            raidClaimedScoreMilestones: [...prev.endgame.raidClaimedScoreMilestones, scoreThreshold],
          },
        };
      });
      soundEngine.playReward();
      showToast(`รับรางวัลเรดเกณฑ์ ${scoreThreshold.toLocaleString()} แต้ม! +${m.gems} อัญมณี, +${m.seals} Seals`);
    },
    [showToast],
  );

  const buyUniversalRefinementCore = useCallback(() => {
    setState((prev) => {
      if (prev.resources.astralSeals < UNIVERSAL_REFINEMENT_CORE_COST) {
        showToast(`Astral Seals ไม่พอ (ต้องการ ${UNIVERSAL_REFINEMENT_CORE_COST} Seals)`);
        return prev;
      }
      return {
        ...prev,
        resources: {
          ...prev.resources,
          astralSeals: prev.resources.astralSeals - UNIVERSAL_REFINEMENT_CORE_COST,
          universalRefinementCores: prev.resources.universalRefinementCores + 1,
        },
      };
    });
    soundEngine.playReward();
    showToast('แลก ผลึกขัดเกลาสากล (Universal Refinement Core) +1 สำเร็จ!');
  }, [showToast]);

  const useUniversalRefinementCore = useCallback(
    (weaponUid: string) => {
      setState((prev) => {
        if (prev.resources.universalRefinementCores <= 0) {
          showToast('ไม่มีผลึกขัดเกลาสากลในคลัง');
          return prev;
        }
        const nextWeaponBag = prev.weaponBag.map((w) => ({ ...w }));
        const targetWeapon = nextWeaponBag.find((w) => w.uid === weaponUid);
        if (targetWeapon) {
          if (targetWeapon.refinement >= 5) return prev;
          targetWeapon.refinement += 1;
          const def = WEAPON_MAP[targetWeapon.weaponId];
          showToast(`ขัดเกลาอาวุธ ${def?.name ?? targetWeapon.weaponId} เป็น R${targetWeapon.refinement} สำเร็จ!`);
          soundEngine.playReward();
          return {
            ...prev,
            resources: {
              ...prev.resources,
              universalRefinementCores: prev.resources.universalRefinementCores - 1,
            },
            weaponBag: nextWeaponBag,
          };
        }
        const nextBag = prev.equipmentBag.map((i) => ({ ...i }));
        const target = nextBag.find((i) => i.uid === weaponUid);
        if (!target || (target.refinement ?? 1) >= 5) return prev;
        target.refinement = (target.refinement ?? 1) + 1;
        showToast(`ขัดเกลา ${target.nameTh} เป็น R${target.refinement} สำเร็จ!`);
        soundEngine.playReward();
        return {
          ...prev,
          resources: {
            ...prev.resources,
            universalRefinementCores: prev.resources.universalRefinementCores - 1,
          },
          equipmentBag: nextBag,
        };
      });
    },
    [showToast],
  );

  const debugResetRaidAndNextBoss = useCallback(() => {
    setState((prev) => {
      const nextIdx = (prev.endgame.raidBossIndex + 1) % WEEKLY_RAID_BOSSES.length;
      const nextBoss = WEEKLY_RAID_BOSSES[nextIdx];
      showToast(`รีเซ็ตตั๋วเรด (3/3) และสลับบอสสัปดาห์ใหม่เป็น: ${nextBoss.nameTh}!`);
      return {
        ...prev,
        endgame: {
          ...prev.endgame,
          raidBossIndex: nextIdx,
          raidTickets: 3,
          raidBestScore: 0,
          raidClaimedScoreMilestones: [],
        },
      };
    });
    soundEngine.playClick();
  }, [showToast]);

  const claimChapterChest = useCallback(
    (chapter: ChapterId) => {
      const chapterStages = CAMPAIGN_STAGES.filter((s) => s.chapter === chapter);
      const clearedCount = chapterStages.filter((s) => state.clearedStageCodes.includes(s.code)).length;
      if (clearedCount < 3) {
        showToast(`ต้องผ่านด่านในบทที่ ${chapter} อย่างน้อย 3/5 ด่านเพื่อเปิดหีบโบนัส!`);
        return;
      }
      if (state.claimedChapterChests.includes(chapter)) {
        showToast(`รับหีบสมบัติโบนัสประจำบทที่ ${chapter} ไปแล้ว`);
        return;
      }
      const gemReward = 200 + chapter * 100; // Ch1: 300, Ch2: 400, Ch3: 500, Ch4: 600
      const goldReward = 1500 * chapter;
      setState((prev) => {
        if (prev.claimedChapterChests.includes(chapter)) return prev;
        return {
          ...prev,
          claimedChapterChests: [...prev.claimedChapterChests, chapter],
          resources: {
            ...prev.resources,
            astralGems: prev.resources.astralGems + gemReward,
            gold: prev.resources.gold + goldReward,
          },
        };
      });
      soundEngine.playReward();
      showToast(`เปิดหีบสมบัติบทที่ ${chapter} สำเร็จ! รับ +${gemReward} เพชรดารา และ +${goldReward.toLocaleString()} ทอง`);
    },
    [state.clearedStageCodes, state.claimedChapterChests, showToast],
  );

  const openEventsHub = useCallback((tab?: EventsHubTab) => {
    if (tab) setEventsHubTab(tab);
    setEventsHubOpen(true);
  }, []);

  const closeEventsHub = useCallback(() => {
    setEventsHubOpen(false);
  }, []);

  const startHeroTrial = useCallback(
    (heroId: string) => {
      const def = CHARACTER_MAP[heroId];
      if (!def) return;
      soundEngine.playClick();
      setEventsHubOpen(false);
      setEventCenterOpen(false);
      setActiveTab('battle');
      combatEngine.startTrialBattle(heroId);
      if (heroId === 'lorelei') {
        audioEngine.playBgm('bgm_lorelei_aria');
      }
      showToast(`เข้าสู่เวทีประลองดารา: ${def.name} Lv.80 + อาวุธประจำตัว R1!`);
    },
    [showToast],
  );

  const startAstreaStoryQuest = useCallback(
    (stageId: 'astrea_q1' | 'astrea_q2' | 'astrea_q3' | 'astrea_q4') => {
      audioEngine.playUiTap();
      setEventCenterOpen(false);
      setEventsHubOpen(false);
      setActiveTab('battle');
      setActiveCutsceneId(stageId);
      combatEngine.startAstreaStoryBattle(stageId);
      showToast('✦ บทตำนานปฐมเทพี: Trial แอสเทรีย Lv.80 เข้าร่วมทีมพร้อมพลังงานเต็ม 100%!');
    },
    [showToast],
  );

  const startAuroraStoryQuest = useCallback(
    (stageId: 'aurora_q1' | 'aurora_q2' | 'aurora_q3') => {
      setEventCenterOpen(false);
      setEventsHubOpen(false);
      setActiveTab('battle');
      setActiveCutsceneId(stageId);
      combatEngine.startAuroraStoryBattle(stageId);
      showToast('⏳ เควสต์ตำนานออโรรา: Trial ออโรรา Lv.80 เข้าร่วมทีมพร้อมพลังงานเต็ม 100%!');
    },
    [showToast],
  );

  const playStoryCutscene = useCallback((cutsceneId: CutsceneId) => {
    setEventCenterOpen(false);
    setEventsHubOpen(false);
    setActiveCutsceneId(cutsceneId);
  }, []);

  const markPatch12Seen = useCallback(() => {
    setState((prev) => (prev.seenPatch12 ? prev : { ...prev, seenPatch12: true }));
  }, []);

  const markPatch13Seen = useCallback(() => {
    setState((prev) => (prev.seenPatch13 ? prev : { ...prev, seenPatch13: true, seenPatch12: true }));
  }, []);

  const openParallelRift = useCallback(() => {
    audioEngine.playUiTap();
    setParallelRiftOpen(true);
  }, []);

  const closeParallelRift = useCallback(() => {
    setParallelRiftOpen(false);
  }, []);

  const startParallelRiftBattle = useCallback(
    (floor: number, teamA: string[], teamB: string[]) => {
      setParallelRiftOpen(false);
      setActiveTab('battle');
      combatEngine.startParallelRiftBattle(floor, teamA, teamB);
      showToast(`🌀 เข้าสู่รอยแยกคู่ขนาน ชั้น ${floor} (ห้องมิติที่ 1: ทีม A)!`);
    },
    [showToast],
  );

  const claimParallelRiftStarMilestone = useCallback(
    (starsRequired: number) => {
      const m = PARALLEL_RIFT_STAR_MILESTONES.find((x) => x.starsRequired === starsRequired);
      if (!m) return;
      let ok = false;
      setState((prev) => {
        const claimed = prev.parallelRiftClaimedStars ?? [];
        if (claimed.includes(starsRequired)) return prev;
        const total = Object.values(prev.parallelRiftProgress ?? {}).reduce((s, v) => s + (v || 0), 0);
        if (total < starsRequired) return prev;
        ok = true;
        return {
          ...prev,
          parallelRiftClaimedStars: [...claimed, starsRequired],
          resources: {
            ...prev.resources,
            astralGems: prev.resources.astralGems + m.astralGems,
            relicEssence: prev.resources.relicEssence + m.relicEssence,
            gold: prev.resources.gold + m.gold,
          },
        };
      });
      if (!ok) return;
      audioEngine.playReward();
      showToast(`รับรางวัลรอยแยกคู่ขนาน ${starsRequired}★! (+${m.astralGems} เพชร, +${m.relicEssence} ผงผลึก)`);
    },
    [showToast],
  );

  const switchTeamPreset = useCallback(
    (index: 0 | 1 | 2) => {
      audioEngine.playUiTap();
      setState((prev) => {
        const currentIdx = prev.activeTeamPresetIndex ?? 0;
        const basePresets: (string | null)[][] =
          Array.isArray(prev.teamPresets) && prev.teamPresets.length === 3
            ? prev.teamPresets.map((p) => [...p])
            : [[...prev.formation], [null, null, null, null], [null, null, null, null]];
        basePresets[currentIdx] = [...prev.formation];
        const nextFormation =
          basePresets[index] && basePresets[index].some(Boolean)
            ? [...basePresets[index]]
            : [...prev.formation];
        basePresets[index] = [...nextFormation];
        return {
          ...prev,
          formation: nextFormation,
          teamPresets: basePresets,
          activeTeamPresetIndex: index,
        };
      });
      showToast(`สลับไปยังชุดทีมที่ ${index + 1} แล้ว`);
    },
    [showToast],
  );

  const redeemGiftCode = useCallback(
    (codeInput: string): { ok: boolean; message: string } => {
      const normalized = codeInput.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, message: 'กรุณากรอกรหัสลับก่อนกดยืนยัน' };
      }
      const reward = findRedeemCode(normalized);
      if (!reward) {
        return { ok: false, message: 'รหัสลับไม่ถูกต้องหรือหมดอายุแล้ว' };
      }
      const redeemed = state.redeemedCodes ?? [];
      if (redeemed.includes(reward.code)) {
        return { ok: false, message: 'ไอดีนี้เคยใช้รหัสลับนี้ไปแล้ว ไม่สามารถรับซ้ำได้' };
      }
      const summary = formatRedeemRewardSummary(reward);
      const rolledArtifacts: EquipmentItem[] = [];
      const count5 = reward.random5StarArtifacts ?? 0;
      for (let i = 0; i < count5; i++) {
        const tpl = EQUIPMENT_TEMPLATES[Math.floor(Math.random() * EQUIPMENT_TEMPLATES.length)] ?? EQUIPMENT_TEMPLATES[0];
        rolledArtifacts.push({
          ...tpl,
          uid: `redeem_art_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
          rarity: 'legendary',
          enhanceLevel: 0,
        });
      }
      const ticketGain =
        (reward.standardTickets ?? 0) + (reward.limitedTickets ?? 0) + (reward.summonTickets ?? 0);
      setState((prev) => {
        const prevRedeemed = prev.redeemedCodes ?? [];
        if (prevRedeemed.includes(reward.code)) return prev;
        return {
          ...prev,
          redeemedCodes: [...prevRedeemed, reward.code],
          equipmentBag:
            rolledArtifacts.length > 0 ? [...prev.equipmentBag, ...rolledArtifacts] : prev.equipmentBag,
          resources: {
            ...prev.resources,
            astralGems: prev.resources.astralGems + (reward.astralGems ?? 0),
            gold: prev.resources.gold + (reward.gold ?? 0),
            summonTickets: prev.resources.summonTickets + ticketGain,
            skillTomes: prev.resources.skillTomes + (reward.skillTomes ?? 0),
            soulShards: prev.resources.soulShards + (reward.soulShards ?? 0),
            starlightDust: (prev.resources.starlightDust ?? 0) + (reward.starlightDust ?? 0),
            relicEssence: (prev.resources.relicEssence ?? 0) + (reward.relicEssence ?? 0),
          },
        };
      });
      soundEngine.playReward();
      const msg = `แลกรหัส ${reward.code} สำเร็จ! รับ ${summary}`;
      showToast(msg);
      return { ok: true, message: msg };
    },
    [state.redeemedCodes, showToast],
  );

  const openShop = useCallback((tab?: ShopTab) => {
    if (tab) setShopTab(tab);
    setShopOpen(true);
  }, []);

  const closeShop = useCallback(() => {
    setShopOpen(false);
  }, []);

  const canClaimDailyFreeSupply = useMemo(() => {
    const today = effectiveDateStr;
    const usedToday =
      state.shop?.dailyResetStr === today ? (state.shop.dailyPurchases['supply_free_daily'] ?? 0) : 0;
    return usedToday < 1;
  }, [effectiveDateStr, state.shop]);

  const buyGoldSupplyItem = useCallback(
    (offerId: string) => {
      const offer = GOLD_SUPPLY_OFFERS.find((o) => o.id === offerId);
      if (!offer) return;
      const today = effectiveDateStr;
      const currentDaily =
        state.shop?.dailyResetStr === today ? (state.shop.dailyPurchases ?? {}) : {};
      const boughtCount = currentDaily[offer.id] ?? 0;

      if (boughtCount >= offer.maxDaily) {
        showToast('ซื้อสินค้านี้ครบโควตาประจำวันแล้ว');
        return;
      }
      if (state.resources.gold < offer.goldCost) {
        showToast(`ทองไม่พอ (ต้องการ ${offer.goldCost.toLocaleString()} Gold)`);
        return;
      }

      let droppedArtifactName = '';
      let droppedArtifact: EquipmentItem | null = null;
      if (offer.reward.artifactBoxRarity === 'epic_or_legendary') {
        const pool = EQUIPMENT_TEMPLATES.filter(
          (t) => t.rarity === 'epic' || t.rarity === 'legendary',
        );
        const tpl = pool[Math.floor(Math.random() * pool.length)] ?? EQUIPMENT_TEMPLATES[0];
        droppedArtifact = {
          ...tpl,
          uid: `eq_shop_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
          enhanceLevel: 0,
        };
        droppedArtifactName = `${droppedArtifact.nameTh} (${droppedArtifact.rarity === 'legendary' ? '5★' : '4★'})`;
      }

      let droppedWeaponId: string | null = null;
      let droppedWeaponName = '';
      if (offer.reward.f2pWeapon4Box) {
        const pick = F2P_WEAPONS_4STAR[Math.floor(Math.random() * F2P_WEAPONS_4STAR.length)];
        if (pick) {
          droppedWeaponId = pick.id;
          droppedWeaponName = `${pick.name} (4★ · ${WEAPON_TYPES[pick.weaponType].shortTh})`;
        }
      }

      setState((prev) => {
        const prevDaily =
          prev.shop?.dailyResetStr === today ? { ...(prev.shop.dailyPurchases ?? {}) } : {};
        prevDaily[offer.id] = (prevDaily[offer.id] ?? 0) + 1;
        const nextWeaponBag = droppedWeaponId
          ? grantWeaponToBag(prev.weaponBag, droppedWeaponId).nextBag
          : prev.weaponBag;

        return {
          ...prev,
          resources: {
            ...prev.resources,
            gold: prev.resources.gold - offer.goldCost + (offer.reward.gold ?? 0),
            soulShards: prev.resources.soulShards + (offer.reward.soulShards ?? 0),
            skillTomes: prev.resources.skillTomes + (offer.reward.skillTomes ?? 0),
            astralGems: prev.resources.astralGems + (offer.reward.astralGems ?? 0),
          },
          equipmentBag: droppedArtifact ? [droppedArtifact, ...prev.equipmentBag] : prev.equipmentBag,
          weaponBag: nextWeaponBag,
          shop: {
            dailyResetStr: today,
            monthResetStr: prev.shop?.monthResetStr ?? today.slice(0, 7),
            dailyPurchases: prevDaily,
            monthlyPurchases: prev.shop?.monthlyPurchases ?? {},
          },
          achievementStats: {
            ...prev.achievementStats,
            totalShopPurchases: (prev.achievementStats?.totalShopPurchases ?? 0) + 1,
          },
        };
      });

      soundEngine.playReward();
      showToast(
        droppedWeaponName
          ? `เปิดหีบอาวุธ 4★ สำเร็จ! ได้รับ ${droppedWeaponName}`
          : droppedArtifactName
            ? `เปิดกล่องอาร์ติแฟกต์สำเร็จ! ได้รับ ${droppedArtifactName}`
            : `รับ ${offer.nameTh} สำเร็จ!`,
      );
    },
    [effectiveDateStr, state.shop, state.resources.gold, showToast],
  );

  const buyStarlightItem = useCallback(
    (offerId: string) => {
      const offer = STARLIGHT_OFFERS.find((o) => o.id === offerId);
      if (!offer) return;
      const monthKey = effectiveDateStr.slice(0, 7);
      const currentMonthly =
        state.shop?.monthResetStr === monthKey ? (state.shop.monthlyPurchases ?? {}) : {};
      const boughtCount = currentMonthly[offer.id] ?? 0;

      if (offer.maxMonthly !== undefined && boughtCount >= offer.maxMonthly) {
        showToast('แลกสินค้านี้ครบโควตาประจำเดือนแล้ว');
        return;
      }
      const curDust = state.resources.starlightDust ?? 0;
      if (curDust < offer.dustCost) {
        showToast(`เศษแสงดาราไม่พอ (ต้องการ ${offer.dustCost} เศษแสงดารา)`);
        return;
      }

      let toastDetail = `แลก ${offer.nameTh} สำเร็จ!`;

      setState((prev) => {
        const prevMonthly =
          prev.shop?.monthResetStr === monthKey ? { ...(prev.shop.monthlyPurchases ?? {}) } : {};
        prevMonthly[offer.id] = (prevMonthly[offer.id] ?? 0) + 1;

        let nextOwned = prev.ownedHeroIds;
        let nextEidolons = prev.heroEidolons;
        let nextWeaponBag = prev.weaponBag;

        if (offer.heroId) {
          if (!prev.ownedHeroIds.includes(offer.heroId)) {
            nextOwned = [...prev.ownedHeroIds, offer.heroId];
            toastDetail = `อัญเชิญ ${CHARACTER_MAP[offer.heroId]?.name ?? offer.heroId} (4★) เข้าทีมสำเร็จ!`;
          } else {
            const curE = prev.heroEidolons[offer.heroId] ?? 0;
            const nextE = Math.min(6, curE + 1);
            nextEidolons = { ...prev.heroEidolons, [offer.heroId]: nextE };
            toastDetail = `ปลดล็อก Eidolon E${nextE} ให้ ${CHARACTER_MAP[offer.heroId]?.name ?? offer.heroId} สำเร็จ!`;
          }
        }

        if (offer.weaponId) {
          const existing = prev.weaponBag.find((w) => w.weaponId === offer.weaponId);
          if (existing && existing.refinement < 5) {
            nextWeaponBag = prev.weaponBag.map((w) =>
              w.uid === existing.uid ? { ...w, refinement: w.refinement + 1 } : w,
            );
            toastDetail = `แลก ${offer.nameTh} สำเร็จ! ขัดเกลาเป็น R${existing.refinement + 1}`;
          } else {
            nextWeaponBag = [
              {
                uid: `wpn_sl_${offer.weaponId}_${Date.now()}`,
                weaponId: offer.weaponId,
                level: 1,
                refinement: 1,
              },
              ...prev.weaponBag,
            ];
            toastDetail = `แลกอาวุธประจำตัว 5★ [${offer.nameTh}] สำเร็จ!`;
          }
        }

        return {
          ...prev,
          resources: {
            ...prev.resources,
            starlightDust: Math.max(0, (prev.resources.starlightDust ?? 0) - offer.dustCost),
            summonTickets: prev.resources.summonTickets + (offer.summonTickets ?? 0),
            astralGems: prev.resources.astralGems + (offer.astralGems ?? 0),
          },
          ownedHeroIds: nextOwned,
          heroEidolons: nextEidolons,
          weaponBag: nextWeaponBag,
          shop: {
            dailyResetStr: prev.shop?.dailyResetStr ?? effectiveDateStr,
            monthResetStr: monthKey,
            dailyPurchases: prev.shop?.dailyPurchases ?? {},
            monthlyPurchases: prevMonthly,
          },
          achievementStats: {
            ...prev.achievementStats,
            totalShopPurchases: (prev.achievementStats?.totalShopPurchases ?? 0) + 1,
          },
        };
      });

      soundEngine.playReward();
      showToast(toastDetail);
    },
    [effectiveDateStr, state.shop, state.resources.starlightDust, showToast],
  );

  const salvageUnequippedArtifacts = useCallback(() => {
    const equippedUids = new Set<string>();
    Object.values(state.heroEquipment).forEach((loadout) => {
      Object.values(loadout).forEach((uid) => {
        if (uid) equippedUids.add(uid);
      });
    });

    const targets = state.equipmentBag.filter(
      (item) =>
        !equippedUids.has(item.uid) &&
        !(item.isLocked ?? false) &&
        (item.rarity === 'rare' || item.rarity === 'epic'),
    );

    if (targets.length === 0) {
      showToast('ไม่มีอาร์ติแฟกต์ 3★–4★ ที่ไม่ได้สวมใส่ให้ย่อย');
      return;
    }

    const essenceGain = targets.reduce(
      (sum, item) =>
        sum +
        (item.rarity === 'epic'
          ? SALVAGE_REWARDS.artifactEpicEssence
          : SALVAGE_REWARDS.artifactRareEssence),
      0,
    );
    const targetUids = new Set(targets.map((t) => t.uid));

    setState((prev) => ({
      ...prev,
      equipmentBag: prev.equipmentBag.filter((item) => !targetUids.has(item.uid)),
      resources: {
        ...prev.resources,
        relicEssence: (prev.resources.relicEssence ?? 0) + essenceGain,
      },
      achievementStats: {
        ...prev.achievementStats,
        totalSalvaged: (prev.achievementStats?.totalSalvaged ?? 0) + targets.length,
      },
    }));

    soundEngine.playReward();
    showToast(`ย่อยอาร์ติแฟกต์ ${targets.length} ชิ้นสำเร็จ! รับ +${essenceGain.toLocaleString()} ผงผลึกอาร์ติแฟกต์`);
  }, [state.heroEquipment, state.equipmentBag, showToast]);

  const salvageExcess3StarWeapons = useCallback(() => {
    const equippedWpnUids = new Set(
      Object.values(state.heroEquippedWeapons).filter((uid): uid is string => Boolean(uid)),
    );
    const targets = state.weaponBag.filter((w) => {
      if (equippedWpnUids.has(w.uid)) return false;
      const def = WEAPON_MAP[w.weaponId];
      return def?.rarity === 3 && w.refinement >= 5;
    });

    if (targets.length === 0) {
      showToast('ไม่มีอาวุธ 3★ ขั้น R5 ที่ไม่ได้สวมใส่ให้ย่อย');
      return;
    }

    const dustGain = targets.length * SALVAGE_REWARDS.weapon3ExcessDust;
    const targetUids = new Set(targets.map((w) => w.uid));

    setState((prev) => ({
      ...prev,
      weaponBag: prev.weaponBag.filter((w) => !targetUids.has(w.uid)),
      resources: {
        ...prev.resources,
        starlightDust: (prev.resources.starlightDust ?? 0) + dustGain,
      },
      achievementStats: {
        ...prev.achievementStats,
        totalSalvaged: (prev.achievementStats?.totalSalvaged ?? 0) + targets.length,
      },
    }));

    soundEngine.playReward();
    showToast(`ย่อยอาวุธ 3★ R5 จำนวน ${targets.length} ชิ้นสำเร็จ! รับ +${dustGain} เศษแสงดารา`);
  }, [state.heroEquippedWeapons, state.weaponBag, showToast]);

  const craftCustom5StarArtifact = useCallback(
    (setId: EquipmentSetId, slot: EquipSlot) => {
      const cost = SALVAGE_REWARDS.custom5StarCraftCost;
      const curEssence = state.resources.relicEssence ?? 0;
      if (curEssence < cost) {
        showToast(`ผงผลึกอาร์ติแฟกต์ไม่พอ (ต้องการ ${cost} ผงผลึก)`);
        return;
      }

      const setDef = EQUIPMENT_SETS[setId];
      const slotMeta = EQUIP_SLOTS.find((s) => s.id === slot);
      const matchingTemplate =
        EQUIPMENT_TEMPLATES.find((t) => t.setId === setId && t.slot === slot) ??
        EQUIPMENT_TEMPLATES.find((t) => t.slot === slot) ??
        EQUIPMENT_TEMPLATES[0];

      const crafted: EquipmentItem = {
        ...matchingTemplate,
        uid: `eq_craft5_${setId}_${slot}_${Date.now()}`,
        setId,
        slot,
        rarity: 'legendary',
        nameTh: `${setDef?.nameTh ?? 'ดาราจักร'} · ${slotMeta?.labelTh ?? slot} (5★)`,
        enhanceLevel: 0,
        bonuses: [
          { stat: slot === 'head' || slot === 'body' ? 'hp' : 'atk', mode: 'pct', value: 0.16 },
          { stat: slot === 'feet' ? 'speed' : 'critRate', mode: slot === 'feet' ? 'flat' : 'pct', value: slot === 'feet' ? 12 : 0.1 },
        ],
      };

      setState((prev) => ({
        ...prev,
        resources: {
          ...prev.resources,
          relicEssence: Math.max(0, (prev.resources.relicEssence ?? 0) - cost),
        },
        equipmentBag: [crafted, ...prev.equipmentBag],
      }));

      soundEngine.playReward();
      showToast(`หลอมอาร์ติแฟกต์ 5★ [${crafted.nameTh}] สำเร็จ!`);
    },
    [state.resources.relicEssence, showToast],
  );

  // --- Hall of Achievements ---
  const openAchievements = useCallback(() => setAchievementsOpen(true), []);
  const closeAchievements = useCallback(() => setAchievementsOpen(false), []);

  const achievementProgressInput: RetroactiveProgressInput = useMemo(() => {
    const totalGachaPullsFallback =
      (state.gacha.banners.character?.totalPulls ?? 0) +
      (state.gacha.banners.weapon?.totalPulls ?? 0) +
      (state.gacha.banners.standard?.totalPulls ?? 0);
    return {
      stats: state.achievementStats ?? DEFAULT_ACHIEVEMENT_STATS,
      clearedStageCodes: state.clearedStageCodes,
      mainTowerClearedFloor: state.endgame.mainTowerClearedFloor,
      ownedHeroIds: state.ownedHeroIds,
      heroLevels: state.heroLevels,
      heroEquippedWeapons: state.heroEquippedWeapons,
      weaponBag: state.weaponBag,
      equipmentBag: state.equipmentBag,
      totalGachaPullsFallback,
      explorationChestsOpened: state.exploration?.claimedChests?.length ?? 0,
      explorationAnchorsUnlocked: state.exploration?.unlockedAnchors?.length ?? 0,
    };
  }, [
    state.achievementStats,
    state.clearedStageCodes,
    state.endgame.mainTowerClearedFloor,
    state.ownedHeroIds,
    state.heroLevels,
    state.heroEquippedWeapons,
    state.weaponBag,
    state.equipmentBag,
    state.gacha.banners,
    state.exploration?.claimedChests,
    state.exploration?.unlockedAnchors,
  ]);

  const totalAchievementPoints = useMemo(() => {
    return ACHIEVEMENTS_LIST.reduce((sum, ach) => {
      if (state.claimedAchievements.includes(ach.id)) return sum + ach.points;
      return sum;
    }, 0);
  }, [state.claimedAchievements]);

  const unclaimedAchievementsCount = useMemo(() => {
    const achReady = ACHIEVEMENTS_LIST.filter((ach) => {
      if (state.claimedAchievements.includes(ach.id)) return false;
      return evaluateAchievementProgress(ach, achievementProgressInput) >= ach.targetCount;
    }).length;
    const chestReady = ACHIEVEMENT_MILESTONE_CHESTS.filter(
      (c) =>
        totalAchievementPoints >= c.points &&
        !state.claimedAchievementMilestones.includes(c.points),
    ).length;
    return achReady + chestReady;
  }, [
    state.claimedAchievements,
    state.claimedAchievementMilestones,
    achievementProgressInput,
    totalAchievementPoints,
  ]);

  const claimAchievement = useCallback(
    (achievementId: string) => {
      const ach = ACHIEVEMENTS_LIST.find((a) => a.id === achievementId);
      if (!ach) return;
      if (state.claimedAchievements.includes(ach.id)) return;
      const cur = evaluateAchievementProgress(ach, achievementProgressInput);
      if (cur < ach.targetCount) {
        showToast('ยังไม่ครบเงื่อนไขความสำเร็จนี้');
        return;
      }
      const ticketsGain = (ach.rewards.limitedTickets ?? 0) + (ach.rewards.standardTickets ?? 0);
      setState((prev) => {
        if (prev.claimedAchievements.includes(ach.id)) return prev;
        return {
          ...prev,
          claimedAchievements: [...prev.claimedAchievements, ach.id],
          resources: {
            ...prev.resources,
            astralGems: prev.resources.astralGems + (ach.rewards.starGems ?? 0),
            starlightDust: (prev.resources.starlightDust ?? 0) + (ach.rewards.starlightDust ?? 0),
            summonTickets: prev.resources.summonTickets + ticketsGain,
          },
        };
      });
      soundEngine.playReward();
      showToast(`รับความสำเร็จ [${ach.titleTh}] สำเร็จ! ${formatAchievementRewardLabel(ach.rewards)}`);
    },
    [state.claimedAchievements, achievementProgressInput, showToast],
  );

  const claimAchievementMilestone = useCallback(
    (pointsThreshold: number) => {
      const chest = ACHIEVEMENT_MILESTONE_CHESTS.find((c) => c.points === pointsThreshold);
      if (!chest) return;
      if (totalAchievementPoints < chest.points) {
        showToast(`ต้องการแต้มความสำเร็จครบ ${chest.points} แต้ม`);
        return;
      }
      if (state.claimedAchievementMilestones.includes(chest.points)) return;
      const ticketsGain = (chest.rewards.limitedTickets ?? 0) + (chest.rewards.standardTickets ?? 0);
      setState((prev) => {
        if (prev.claimedAchievementMilestones.includes(chest.points)) return prev;
        return {
          ...prev,
          claimedAchievementMilestones: [...prev.claimedAchievementMilestones, chest.points],
          resources: {
            ...prev.resources,
            astralGems: prev.resources.astralGems + (chest.rewards.starGems ?? 0),
            starlightDust: (prev.resources.starlightDust ?? 0) + (chest.rewards.starlightDust ?? 0),
            summonTickets: prev.resources.summonTickets + ticketsGain,
          },
        };
      });
      soundEngine.playReward();
      showToast(`เปิด [${chest.titleTh}] สำเร็จ! ${formatAchievementRewardLabel(chest.rewards)}`);
    },
    [totalAchievementPoints, state.claimedAchievementMilestones, showToast],
  );

  const claimAllAchievements = useCallback(() => {
    const readyAchs = ACHIEVEMENTS_LIST.filter((ach) => {
      if (state.claimedAchievements.includes(ach.id)) return false;
      return evaluateAchievementProgress(ach, achievementProgressInput) >= ach.targetCount;
    });

    const projectedPoints =
      totalAchievementPoints + readyAchs.reduce((sum, a) => sum + a.points, 0);

    const readyChests = ACHIEVEMENT_MILESTONE_CHESTS.filter(
      (c) =>
        projectedPoints >= c.points && !state.claimedAchievementMilestones.includes(c.points),
    );

    if (readyAchs.length === 0 && readyChests.length === 0) {
      showToast('ไม่มีรางวัลความสำเร็จที่รอรับในขณะนี้');
      return;
    }

    let gemsTotal = 0;
    let dustTotal = 0;
    let ticketsTotal = 0;
    readyAchs.forEach((a) => {
      gemsTotal += a.rewards.starGems ?? 0;
      dustTotal += a.rewards.starlightDust ?? 0;
      ticketsTotal += (a.rewards.limitedTickets ?? 0) + (a.rewards.standardTickets ?? 0);
    });
    readyChests.forEach((c) => {
      gemsTotal += c.rewards.starGems ?? 0;
      dustTotal += c.rewards.starlightDust ?? 0;
      ticketsTotal += (c.rewards.limitedTickets ?? 0) + (c.rewards.standardTickets ?? 0);
    });

    const newAchIds = readyAchs.map((a) => a.id);
    const newChestPts = readyChests.map((c) => c.points);

    setState((prev) => ({
      ...prev,
      claimedAchievements: Array.from(new Set([...prev.claimedAchievements, ...newAchIds])),
      claimedAchievementMilestones: Array.from(
        new Set([...prev.claimedAchievementMilestones, ...newChestPts]),
      ),
      resources: {
        ...prev.resources,
        astralGems: prev.resources.astralGems + gemsTotal,
        starlightDust: (prev.resources.starlightDust ?? 0) + dustTotal,
        summonTickets: prev.resources.summonTickets + ticketsTotal,
      },
    }));

    soundEngine.playReward();
    const summaryParts: string[] = [];
    if (gemsTotal > 0) summaryParts.push(`+${gemsTotal.toLocaleString()} เพชรดารา`);
    if (ticketsTotal > 0) summaryParts.push(`+${ticketsTotal} ตั๋วอัญเชิญ`);
    if (dustTotal > 0) summaryParts.push(`+${dustTotal} เศษแสงดารา`);
    showToast(`รับรางวัลความสำเร็จทั้งหมด (${readyAchs.length + readyChests.length} รายการ): ${summaryParts.join(' · ')}`);
  }, [
    state.claimedAchievements,
    state.claimedAchievementMilestones,
    achievementProgressInput,
    totalAchievementPoints,
    showToast,
  ]);

  const exportSaveCode = useCallback((): string => {
    const json = JSON.stringify(state);
    try {
      return encodeCompressedSave(json);
    } catch {
      return json;
    }
  }, [state]);

  const importSaveCode = useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const decoded = decodeSaveString(rawCode);
      if (!decoded.ok) {
        return { ok: false, message: decoded.errorTh };
      }
      try {
        const parsed = JSON.parse(decoded.json) as Partial<PersistedGameState>;
        if (!parsed || typeof parsed !== 'object' || !parsed.resources) {
          return { ok: false, message: 'รูปแบบรหัสเซฟไม่ถูกต้อง' };
        }
        const saveKey = activeAccount ? getSaveKeyForUid(activeAccount.uid) : SAVE_KEY;
        nativeStorage.setItem(saveKey, JSON.stringify(parsed));
        const reloaded = loadSavedState(activeAccount?.uid ?? null);
        setState(reloaded.state);
        const formIds = reloaded.state.formation.filter((id): id is string => Boolean(id));
        combatEngine.reset(reloaded.state.currentStageIndex, formIds);
        soundEngine.playReward();
        const msg = 'นำเข้าข้อมูลเซฟสำเร็จ! ตรวจสอบ Checksum ผ่านและกู้คืนข้อมูลเรียบร้อยแล้ว';
        showToast(msg);
        return { ok: true, message: msg };
      } catch {
        return { ok: false, message: 'ไม่สามารถถอดรหัสเซฟได้ กรุณาตรวจสอบข้อความที่คัดลอกมา' };
      }
    },
    [activeAccount, showToast],
  );

  // Sync ExplorationBridge with per-UID saved exploration state & party
  useEffect(() => {
    const exp = state.exploration ?? {
      chapter: 1 as const,
      x: ZONE_CONFIGS[1].spawnX,
      y: ZONE_CONFIGS[1].spawnY,
      defeatedIds: [],
      claimedChests: [],
      unlockedAnchors: [],
      activatedSwitches: [],
    };
    const partyIds = state.formation.filter((id): id is string => Boolean(id));
    explorationBridge.syncFromStore({
      chapter: exp.chapter,
      playerX: exp.x,
      playerY: exp.y,
      defeatedIds: exp.defeatedIds ?? [],
      claimedChests: exp.claimedChests ?? [],
      unlockedAnchors: exp.unlockedAnchors ?? [],
      activatedSwitches: exp.activatedSwitches ?? [],
      partyHeroIds: partyIds,
      mcGender: state.mcGender,
      wispElement: state.wispElement ?? 'light',
      solvedPuzzles: state.solvedPuzzles ?? [],
    });
  }, [state.exploration, state.formation, state.mcGender, state.wispElement, state.solvedPuzzles]);

  const openExplorationChest = useCallback(
    (chest: ZoneChestSpec) => {
      let alreadyClaimed = false;
      let craftedArtifactName: string | null = null;

      setState((prev) => {
        const exp = prev.exploration ?? {
          chapter: chest.chapter,
          x: ZONE_CONFIGS[chest.chapter].spawnX,
          y: ZONE_CONFIGS[chest.chapter].spawnY,
          defeatedIds: [],
          claimedChests: [],
          unlockedAnchors: [],
          activatedSwitches: [],
        };
        if (exp.claimedChests.includes(chest.id)) {
          alreadyClaimed = true;
          return prev;
        }

        let nextBag = prev.equipmentBag;
        if (chest.rewards.artifactRarity) {
          const targetRarity = chest.rewards.artifactRarity === 5 ? 'legendary' : 'epic';
          const pool = EQUIPMENT_TEMPLATES.filter((t) => t.rarity === targetRarity);
          const tpl =
            pool[Math.floor(Math.random() * pool.length)] ??
            EQUIPMENT_TEMPLATES[Math.floor(Math.random() * EQUIPMENT_TEMPLATES.length)];
          if (tpl) {
            craftedArtifactName = `${tpl.nameTh} (${chest.rewards.artifactRarity}★)`;
            nextBag = [
              ...prev.equipmentBag,
              {
                ...tpl,
                uid: `eq_zchest_${chest.id}_${Date.now()}`,
              },
            ];
          }
        }

        let nextWeaponBag = prev.weaponBag;
        if (Math.random() < 0.5) {
          const pick3 = F2P_WEAPONS_3STAR[Math.floor(Math.random() * F2P_WEAPONS_3STAR.length)];
          if (pick3) {
            nextWeaponBag = grantWeaponToBag(prev.weaponBag, pick3.id).nextBag;
          }
        }

        return {
          ...prev,
          resources: {
            ...prev.resources,
            astralGems: prev.resources.astralGems + chest.rewards.astralGems,
            gold: prev.resources.gold + chest.rewards.gold,
          },
          equipmentBag: nextBag,
          weaponBag: nextWeaponBag,
          exploration: {
            ...exp,
            claimedChests: [...exp.claimedChests, chest.id],
          },
        };
      });

      if (alreadyClaimed) return;
      audioEngine.playChestOpen();
      const artText = craftedArtifactName ? ` + อาร์ติแฟกต์ ${craftedArtifactName}` : '';
      showToast(
        `เปิด${chest.nameTh}! รับ +${chest.rewards.astralGems} เพชรดารา, +${chest.rewards.gold.toLocaleString()} Gold${artText}`,
      );
    },
    [showToast],
  );

  const activateExplorationAnchor = useCallback(
    (anchor: ZoneAnchorSpec) => {
      let firstUnlock = false;
      setState((prev) => {
        const exp = prev.exploration ?? {
          chapter: anchor.chapter,
          x: anchor.x,
          y: anchor.y + 42,
          defeatedIds: [],
          claimedChests: [],
          unlockedAnchors: [],
          activatedSwitches: [],
        };
        const already = exp.unlockedAnchors.includes(anchor.id);
        firstUnlock = !already;
        return {
          ...prev,
          resources: already
            ? prev.resources
            : { ...prev.resources, astralGems: prev.resources.astralGems + 50 },
          exploration: {
            ...exp,
            x: anchor.x,
            y: anchor.y + 42,
            unlockedAnchors: already ? exp.unlockedAnchors : [...exp.unlockedAnchors, anchor.id],
          },
        };
      });

      soundEngine.playReward();
      if (firstUnlock) {
        showToast(
          `ปลดล็อก ${anchor.nameTh} แล้ว! (+50 เพชรดารา · วาร์ปจากแผนที่โลกได้ทันที & ฟื้นฟูทีมเต็ม 100%)`,
        );
      } else {
        showToast(`แสงแห่ง ${anchor.nameTh} ฟื้นฟูพลังชีวิตและพลังงานทีมครบ 100% แล้ว!`);
      }
    },
    [showToast],
  );

  const activateExplorationSwitch = useCallback(
    (runeSwitch: ZoneSwitchSpec) => {
      let newlyActivated = false;
      setState((prev) => {
        const exp = prev.exploration ?? {
          chapter: runeSwitch.chapter,
          x: runeSwitch.x,
          y: runeSwitch.y,
          defeatedIds: [],
          claimedChests: [],
          unlockedAnchors: [],
          activatedSwitches: [],
        };
        if (exp.activatedSwitches.includes(runeSwitch.id)) return prev;
        newlyActivated = true;
        return {
          ...prev,
          resources: {
            ...prev.resources,
            astralGems: prev.resources.astralGems + 30,
          },
          exploration: {
            ...exp,
            activatedSwitches: [...exp.activatedSwitches, runeSwitch.id],
          },
        };
      });

      if (!newlyActivated) return;
      audioEngine.playInteract();
      showToast('เปิดกลไกรูนสำเร็จ! (+30 เพชรดารา) ประตูพลังงานสู่เขตบอสประจำโซนเปิดออกแล้ว!');
    },
    [showToast],
  );

  // Connect ExplorationBridge callbacks (Save coordinates, engage enemies & interactables)
  useEffect(() => {
    explorationBridge.setCallbacks({
      onPositionCommit: (chapter, x, y) => {
        setState((prev) => ({
          ...prev,
          exploration: {
            ...(prev.exploration ?? {
              chapter,
              x,
              y,
              defeatedIds: [],
              claimedChests: [],
              unlockedAnchors: [],
              activatedSwitches: [],
            }),
            chapter,
            x: Math.round(x),
            y: Math.round(y),
          },
        }));
      },
      onEngageEnemy: (enemy, px, py) => {
        activeEncounterIdRef.current = enemy.id;
        setState((prev) => ({
          ...prev,
          exploration: {
            ...(prev.exploration ?? {
              chapter: enemy.chapter,
              x: px,
              y: py,
              defeatedIds: [],
              claimedChests: [],
              unlockedAnchors: [],
              activatedSwitches: [],
            }),
            chapter: enemy.chapter,
            x: Math.round(px),
            y: Math.round(py),
          },
        }));
        soundEngine.playClick();
        setSceneTransition('to-battle');
        window.setTimeout(() => {
          setHubMode('battle');
          setActiveTab('battle');
          combatEngine.startExplorationEncounter(enemy.chapter, enemy.isBoss);
        }, 210);
        window.setTimeout(() => {
          setSceneTransition('idle');
        }, 460);
        showToast(`ปะทะ ${enemy.nameTh}! เข้าสู่ฉากต่อสู้ทันที`);
      },
      onOpenChest: (chest) => openExplorationChest(chest),
      onActivateAnchor: (anchor) => activateExplorationAnchor(anchor),
      onActivateSwitch: (sw) => activateExplorationSwitch(sw),
    });
  }, [showToast, openExplorationChest, activateExplorationAnchor, activateExplorationSwitch]);

  const enterZoneExploration = useCallback(
    (targetChapter?: ChapterId) => {
      const ch = targetChapter ?? state.exploration?.chapter ?? 1;
      const switchingChapter = ch !== state.exploration?.chapter;
      if (switchingChapter) {
        const cfg = ZONE_CONFIGS[ch];
        setState((prev) => ({
          ...prev,
          exploration: {
            ...(prev.exploration ?? {
              chapter: ch,
              x: cfg.spawnX,
              y: cfg.spawnY,
              defeatedIds: [],
              claimedChests: [],
              unlockedAnchors: [],
              activatedSwitches: [],
            }),
            chapter: ch,
            x: cfg.spawnX,
            y: cfg.spawnY,
          },
        }));
      }
      soundEngine.playClick();
      setActiveTab('adventure');
      showToast(`เข้าสู่โซนสำรวจ: ${ZONE_CONFIGS[ch].nameTh}`);
    },
    [state.exploration?.chapter, showToast],
  );

  const warpToAstralAnchor = useCallback(
    (targetChapter: ChapterId) => {
      const cfg = ZONE_CONFIGS[targetChapter];
      const unlocked = state.exploration?.unlockedAnchors?.includes(cfg.anchor.id) ?? false;
      if (!unlocked) {
        showToast(`ยังไม่ได้ปลดล็อก ${cfg.anchor.nameTh} — กรุณาเดินสำรวจโซนบทที่ ${targetChapter} ก่อน`);
        return;
      }
      setState((prev) => ({
        ...prev,
        exploration: {
          ...(prev.exploration ?? {
            chapter: targetChapter,
            x: cfg.anchor.x,
            y: cfg.anchor.y + 42,
            defeatedIds: [],
            claimedChests: [],
            unlockedAnchors: [],
            activatedSwitches: [],
          }),
          chapter: targetChapter,
          x: cfg.anchor.x,
          y: cfg.anchor.y + 42,
        },
      }));
      soundEngine.playReward();
      setSceneTransition('to-explore');
      window.setTimeout(() => {
        setActiveTab('adventure');
      }, 180);
      window.setTimeout(() => {
        setSceneTransition('idle');
      }, 420);
      showToast(`✦ วาร์ปดาราจักรสู่ ${cfg.anchor.nameTh} สำเร็จ!`);
    },
    [state.exploration?.unlockedAnchors, showToast],
  );

  const openResonance = useCallback(() => setResonanceOpen(true), []);
  const closeResonance = useCallback(() => setResonanceOpen(false), []);

  const addHeroToResonance = useCallback(
    (heroId: string) => {
      if (resonanceAnchorHeroIds.includes(heroId)) {
        showToast('ตัวละครนี้เป็นผู้ค้ำจุนหลัก 4 อันดับแรกอยู่แล้ว');
        return;
      }
      setState((prev) => {
        const slots = prev.resonanceSlots ?? [];
        const cap = prev.resonanceUnlockedSlots ?? 4;
        if (slots.includes(heroId)) return prev;
        if (slots.length >= cap) {
          showToast('ช่องเชื่อมพลังเต็มแล้ว กรุณาปลดล็อกช่องเพิ่มหรือถอดตัวอื่นออกก่อน');
          return prev;
        }
        return {
          ...prev,
          resonanceSlots: [...slots, heroId],
        };
      });
      soundEngine.playReward();
      showToast(`เชื่อมพลัง ${CHARACTER_MAP[heroId]?.name ?? heroId} ขึ้นเป็น Lv.${resonanceLevel} แล้ว!`);
    },
    [resonanceAnchorHeroIds, resonanceLevel, showToast],
  );

  const removeHeroFromResonance = useCallback(
    (heroId: string) => {
      setState((prev) => ({
        ...prev,
        resonanceSlots: (prev.resonanceSlots ?? []).filter((id) => id !== heroId),
      }));
      soundEngine.playClick();
      showToast(`ถอด ${CHARACTER_MAP[heroId]?.name ?? heroId} ออกจากแท่นเชื่อมพลังแล้ว`);
    },
    [showToast],
  );

  const unlockResonanceSlot = useCallback(() => {
    const cost = 200;
    let unlocked = false;
    setState((prev) => {
      const cur = prev.resonanceUnlockedSlots ?? 4;
      if (cur >= 8) {
        showToast('ปลดล็อกช่องเชื่อมพลังครบสูงสุด 8 ช่องแล้ว');
        return prev;
      }
      if (prev.resources.astralGems < cost) {
        showToast(`เพชรดาราไม่พอ (ต้องการ ${cost} เพชรดารา)`);
        return prev;
      }
      unlocked = true;
      return {
        ...prev,
        resources: { ...prev.resources, astralGems: prev.resources.astralGems - cost },
        resonanceUnlockedSlots: cur + 1,
      };
    });
    if (unlocked) {
      soundEngine.playReward();
      showToast('ปลดล็อกช่องเชื่อมพลังใหม่สำเร็จ (+1 ช่อง)!');
    }
  }, [showToast]);

  const getHeroResetRefund = useCallback(
    (heroId: string): { gold: number; soulShards: number; skillTomes: number } => {
      const rawLv = state.heroLevels[heroId] ?? 1;
      const skills = state.heroSkillLevels[heroId] ?? createDefaultSkillLevels();
      let gold = 0;
      let soulShards = 0;
      let skillTomes = 0;

      for (let lv = 1; lv < rawLv; lv++) {
        gold += 20 + lv * 12;
        soulShards += 10 + lv * 5;
      }
      (['basic', 'skill', 'ultimate', 'talent'] as (keyof HeroSkillLevels)[]).forEach((k) => {
        const sLv = skills[k] ?? 1;
        for (let lv = 1; lv < sLv; lv++) {
          gold += 40 * lv;
          skillTomes += 2 * lv;
        }
      });
      return { gold, soulShards, skillTomes };
    },
    [state.heroLevels, state.heroSkillLevels],
  );

  const getWeeklyFreeResetsLeft = useCallback((): number => {
    const curWeek = getCurrentRiftWeekKey();
    const used = state.resetWeekKey === curWeek ? (state.weeklyResetCount ?? 0) : 0;
    return Math.max(0, 3 - used);
  }, [state.resetWeekKey, state.weeklyResetCount]);

  const resetHeroLevel = useCallback(
    (heroId: string) => {
      if ((state.resonanceSlots ?? []).includes(heroId)) {
        showToast('กรุณาถอดตัวละครออกจากแท่นเชื่อมพลังก่อนรีเซ็ตเลเวล');
        return;
      }
      const refund = getHeroResetRefund(heroId);
      if (refund.gold === 0 && refund.soulShards === 0 && refund.skillTomes === 0) {
        showToast('ตัวละครนี้อยู่ที่ Lv.1 และยังไม่ได้อัปเกรดสกิล');
        return;
      }
      const curWeek = getCurrentRiftWeekKey();
      const usedThisWeek = state.resetWeekKey === curWeek ? (state.weeklyResetCount ?? 0) : 0;
      const isFree = usedThisWeek < 3;
      const resetFeeGold = isFree ? 0 : 500;
      if (!isFree && state.resources.gold < resetFeeGold) {
        showToast(`สิทธิ์รีเซ็ตฟรีสัปดาห์นี้ครบ 3 ครั้งแล้ว (ต้องใช้ ${resetFeeGold} Gold)`);
        return;
      }

      setState((prev) => ({
        ...prev,
        resetWeekKey: curWeek,
        weeklyResetCount: (prev.resetWeekKey === curWeek ? (prev.weeklyResetCount ?? 0) : 0) + 1,
        resources: {
          ...prev.resources,
          gold: prev.resources.gold - resetFeeGold + refund.gold,
          soulShards: prev.resources.soulShards + refund.soulShards,
          skillTomes: prev.resources.skillTomes + refund.skillTomes,
        },
        heroLevels: { ...prev.heroLevels, [heroId]: 1 },
        heroSkillLevels: { ...prev.heroSkillLevels, [heroId]: createDefaultSkillLevels() },
      }));
      try {
        audioEngine.playReward();
        void haptics.mediumImpact();
      } catch {
        // Safe fallback
      }
      showToast(
        `รีเซ็ต ${CHARACTER_MAP[heroId]?.name ?? heroId} คืนทรัพยากร 100%! (+${refund.gold.toLocaleString()} Gold, +${refund.soulShards.toLocaleString()} ศิลา, +${refund.skillTomes} ตำรา)${isFree ? ` · ฟรีเหลือ ${Math.max(0, 2 - usedThisWeek)}/3` : ` · หักค่าธรรมเนียม ${resetFeeGold} Gold`}`,
      );
    },
    [state.resonanceSlots, state.resetWeekKey, state.weeklyResetCount, state.resources.gold, getHeroResetRefund, showToast],
  );

  const toggleArtifactLock = useCallback(
    (artifactUid: string) => {
      let nextLocked = false;
      setState((prev) => ({
        ...prev,
        equipmentBag: prev.equipmentBag.map((item) => {
          if (item.uid !== artifactUid) return item;
          nextLocked = !(item.isLocked ?? false);
          return { ...item, isLocked: nextLocked };
        }),
      }));
      try {
        audioEngine.playUiTap();
        void haptics.lightTap();
      } catch {
        // Safe fallback
      }
      showToast(nextLocked ? '🔒 ล็อกอาร์ติแฟกต์แล้ว (ป้องกันการย่อย)' : '🔓 ปลดล็อกอาร์ติแฟกต์แล้ว');
    },
    [showToast],
  );

  const toggleAutoSalvage3Star = useCallback(() => {
    setState((prev) => ({
      ...prev,
      autoSalvage3StarArtifacts: !(prev.autoSalvage3StarArtifacts ?? false),
    }));
    try {
      audioEngine.playUiTap();
    } catch {
      // Safe fallback
    }
  }, []);

  const setWispElement = useCallback(
    (el: ElementId) => {
      setState((prev) => ({ ...prev, wispElement: el }));
      try {
        audioEngine.playUiTap();
      } catch {
        // Safe fallback
      }
      showToast('เปลี่ยนธาตุภูตแสงดาวติดตามตัวเรียบร้อยแล้ว!');
    },
    [showToast],
  );

  const activateCampfireBuff = useCallback(() => {
    setState((prev) => ({ ...prev, campfireBuffBattles: 3 }));
    combatEngine.setCampfireBuffBattles(3);
    try {
      audioEngine.playReward();
      void haptics.mediumImpact();
    } catch {
      // Safe fallback
    }
    showToast('🔥 พักแรมที่แคมป์ไฟดาราจักร! รับบัฟ +15% ATK & +15% DEF สำหรับการต่อสู้ 3 รอบถัดไป!');
  }, [showToast]);

  const buyWanderingMerchantItem = useCallback(
    (itemId: string) => {
      const today = effectiveDateStr;
      const boughtToday =
        state.wanderingMerchantDate === today ? (state.wanderingMerchantBoughtIds ?? []) : [];
      if (boughtToday.includes(itemId)) {
        showToast('ซื้อสินค้ารายการนี้จากพ่อค้าพเนจรวันนี้ไปแล้ว');
        return;
      }
      const catalog: Record<
        string,
        {
          label: string;
          goldCost: number;
          skillTomes?: number;
          relicEssence?: number;
          bondGiftId?: BondGiftId;
        }
      > = {
        wm_tomes: { label: 'ตำราสกิล x6 (ลดพิเศษ)', goldCost: 600, skillTomes: 6 },
        wm_essence: { label: 'ผงผลึกอาร์ติแฟกต์ x60', goldCost: 750, relicEssence: 60 },
        wm_gift: { label: 'ของขวัญสายสัมพันธ์ x2', goldCost: 500, bondGiftId: BOND_GIFTS[0]?.id ?? 'star_tea' },
      };
      const item = catalog[itemId];
      if (!item) return;
      if (state.resources.gold < item.goldCost) {
        showToast(`ทองไม่พอ (ต้องการ ${item.goldCost.toLocaleString()} Gold)`);
        return;
      }
      setState((prev) => {
        const prevBought =
          prev.wanderingMerchantDate === today ? (prev.wanderingMerchantBoughtIds ?? []) : [];
        const nextGifts = item.bondGiftId
          ? {
              ...(prev.bondGifts ?? DEFAULT_BOND_GIFTS),
              [item.bondGiftId]: ((prev.bondGifts ?? DEFAULT_BOND_GIFTS)[item.bondGiftId] ?? 0) + 2,
            }
          : prev.bondGifts;
        return {
          ...prev,
          wanderingMerchantDate: today,
          wanderingMerchantBoughtIds: [...prevBought, itemId],
          bondGifts: nextGifts,
          resources: {
            ...prev.resources,
            gold: prev.resources.gold - item.goldCost,
            skillTomes: prev.resources.skillTomes + (item.skillTomes ?? 0),
            relicEssence: (prev.resources.relicEssence ?? 0) + (item.relicEssence ?? 0),
          },
        };
      });
      try {
        audioEngine.playReward();
        void haptics.lightTap();
      } catch {
        // Safe fallback
      }
      showToast(`🛒 ซื้อ "${item.label}" จากพ่อค้าพเนจรสำเร็จ!`);
    },
    [effectiveDateStr, state.wanderingMerchantDate, state.wanderingMerchantBoughtIds, state.resources.gold, showToast],
  );

  const solveExplorationPuzzle = useCallback(
    (puzzleId: string, chapter: ChapterId) => {
      if ((state.solvedPuzzles ?? []).includes(puzzleId)) {
        showToast('ไขปริศนาเสาหินธาตุในโซนนี้ไปแล้ว');
        return;
      }
      const rewardGems = 120 + chapter * 20;
      const rewardGold = 1500 + chapter * 500;
      setState((prev) => ({
        ...prev,
        solvedPuzzles: Array.from(new Set([...(prev.solvedPuzzles ?? []), puzzleId])),
        resources: {
          ...prev.resources,
          astralGems: prev.resources.astralGems + rewardGems,
          gold: prev.resources.gold + rewardGold,
          relicEssence: (prev.resources.relicEssence ?? 0) + 40,
        },
      }));
      try {
        audioEngine.playReward();
        void haptics.heavyImpact();
      } catch {
        // Safe fallback
      }
      showToast(
        `✨ ไขปริศนาเสาธาตุบทที่ ${chapter} สำเร็จ! ปลดล็อกหีบลับ: +${rewardGems} เพชร, +${rewardGold.toLocaleString()} ทอง, +40 ผงผลึก`,
      );
    },
    [state.solvedPuzzles, showToast],
  );

  const quickEquipHero = useCallback(
    (heroId: string) => {
      const def = CHARACTER_MAP[heroId];
      if (!def) return;

      setState((prev) => {
        // 1. Find all weapons currently equipped by OTHER heroes
        const otherEquippedWeapons = new Set<string>();
        Object.entries(prev.heroEquippedWeapons).forEach(([hid, wUid]) => {
          if (hid !== heroId && wUid) otherEquippedWeapons.add(wUid);
        });

        const candidateWeapons = prev.weaponBag
          .filter((w) => !otherEquippedWeapons.has(w.uid))
          .filter((w) => WEAPON_MAP[w.weaponId]?.weaponType === def.weaponType)
          .sort((a, b) => {
            const da = WEAPON_MAP[a.weaponId];
            const db = WEAPON_MAP[b.weaponId];
            const sigA = da?.signatureCharacterId === heroId ? 1 : 0;
            const sigB = db?.signatureCharacterId === heroId ? 1 : 0;
            if (sigB !== sigA) return sigB - sigA;
            if ((db?.rarity ?? 0) !== (da?.rarity ?? 0)) return (db?.rarity ?? 0) - (da?.rarity ?? 0);
            if (b.level !== a.level) return b.level - a.level;
            return b.refinement - a.refinement;
          });
        const currentEquippedUid = prev.heroEquippedWeapons[heroId] ?? null;
        const currentOwned = currentEquippedUid
          ? prev.weaponBag.find((w) => w.uid === currentEquippedUid)
          : null;
        const currentValid =
          currentOwned && WEAPON_MAP[currentOwned.weaponId]?.weaponType === def.weaponType
            ? currentEquippedUid
            : null;
        const bestWeaponUid = candidateWeapons[0]?.uid ?? currentValid ?? null;

        // 2. Find all artifacts currently equipped by OTHER heroes
        const otherEquippedArtifacts = new Set<string>();
        Object.entries(prev.heroEquipment).forEach(([hid, loadout]) => {
          if (hid === heroId) return;
          (Object.values(loadout) as (string | null)[]).forEach((u) => {
            if (u) otherEquippedArtifacts.add(u);
          });
        });

        const rarityRank: Record<EquipmentItem['rarity'], number> = {
          legendary: 3,
          epic: 2,
          rare: 1,
        };
        const availableArtifacts = prev.equipmentBag.filter(
          (item) => !otherEquippedArtifacts.has(item.uid),
        );

        // Pick best preferred set (most high-rarity distinct slots)
        const setScores = new Map<EquipmentSetId, number>();
        availableArtifacts.forEach((it) => {
          setScores.set(it.setId, (setScores.get(it.setId) ?? 0) + rarityRank[it.rarity] * 10 + (it.enhanceLevel ?? 0));
        });
        let preferredSet: EquipmentSetId | null = null;
        let bestSetScore = -1;
        setScores.forEach((sc, sid) => {
          if (sc > bestSetScore) {
            bestSetScore = sc;
            preferredSet = sid;
          }
        });

        const nextLoadout = createEmptyLoadout();
        EQUIP_SLOTS.forEach(({ id: slot }) => {
          const slotCandidates = availableArtifacts
            .filter((it) => it.slot === slot)
            .sort((a, b) => {
              const rDiff = rarityRank[b.rarity] - rarityRank[a.rarity];
              if (rDiff !== 0) return rDiff;
              const setA = a.setId === preferredSet ? 1 : 0;
              const setB = b.setId === preferredSet ? 1 : 0;
              if (setB !== setA) return setB - setA;
              return (b.enhanceLevel ?? 0) - (a.enhanceLevel ?? 0);
            });
          nextLoadout[slot] = slotCandidates[0]?.uid ?? null;
        });

        return {
          ...prev,
          heroEquippedWeapons: { ...prev.heroEquippedWeapons, [heroId]: bestWeaponUid },
          heroEquipment: { ...prev.heroEquipment, [heroId]: nextLoadout },
        };
      });

      soundEngine.playReward();
      showToast(`สวมใส่อาวุธและอาร์ติแฟกต์ที่ดีที่สุดให้ ${def.name} เรียบร้อยแล้ว!`);
    },
    [showToast],
  );

  const unequipAllHero = useCallback(
    (heroId: string) => {
      setState((prev) => ({
        ...prev,
        heroEquippedWeapons: { ...prev.heroEquippedWeapons, [heroId]: null },
        heroEquipment: { ...prev.heroEquipment, [heroId]: createEmptyLoadout() },
      }));
      soundEngine.playClick();
      showToast(`ถอดอาวุธและอาร์ติแฟกต์ทั้งหมดของ ${CHARACTER_MAP[heroId]?.name ?? heroId} แล้ว`);
    },
    [showToast],
  );

  const openLabyrinth = useCallback(() => setLabyrinthOpen(true), []);
  const closeLabyrinth = useCallback(() => setLabyrinthOpen(false), []);

  const startLabyrinthRun = useCallback(() => {
    setState((prev) => ({
      ...prev,
      labyrinth: {
        ...prev.labyrinth,
        active: true,
        currentRoom: 1,
        blessings: [],
        pendingBlessingChoices: [],
        labyrinthCoins: 50,
        heroCarryState: {},
      },
    }));
    soundEngine.playClick();
    showToast('เริ่มการสำรวจเขาวงกตดาราจักร (7 ห้อง) พร้อมเหรียญเริ่มต้น 50 เหรียญ!');
  }, [showToast]);

  const enterCurrentLabyrinthRoom = useCallback(() => {
    const lab = state.labyrinth;
    const spec = LABYRINTH_ROOMS.find((r) => r.room === lab.currentRoom);
    if (!spec) return;
    if (spec.kind === 'combat' || spec.kind === 'elite' || spec.kind === 'boss') {
      setLabyrinthOpen(false);
      setActiveTab('battle');
      combatEngine.startLabyrinthRoom(spec.room, spec.kind, lab.blessings, lab.heroCarryState);
      showToast(`เข้าสู่ ${spec.titleTh}!`);
    }
  }, [state.labyrinth, showToast]);

  const pickLabyrinthBlessing = useCallback(
    (blessingId: LabyrinthBlessingId) => {
      setState((prev) => ({
        ...prev,
        labyrinth: {
          ...prev.labyrinth,
          blessings: prev.labyrinth.blessings.includes(blessingId)
            ? prev.labyrinth.blessings
            : [...prev.labyrinth.blessings, blessingId],
          pendingBlessingChoices: [],
        },
      }));
      soundEngine.playReward();
      showToast('รับการ์ดบัฟดาราจักรเรียบร้อยแล้ว!');
    },
    [showToast],
  );

  const resolveLabyrinthEvent = useCallback(
    (choice: 'blessing' | 'heal') => {
      setState((prev) => {
        const lab = prev.labyrinth;
        const nextCleared = Math.max(lab.highestRoomClearedThisWeek, lab.currentRoom);
        if (choice === 'blessing') {
          return {
            ...prev,
            labyrinth: {
              ...lab,
              currentRoom: lab.currentRoom + 1,
              pendingBlessingChoices: rollBlessingChoices(lab.blessings),
              labyrinthCoins: lab.labyrinthCoins + 50,
              highestRoomClearedThisWeek: nextCleared,
            },
          };
        }
        const healedCarry: Record<string, { hpPct: number; energy: number }> = { ...lab.heroCarryState };
        prev.formation.forEach((hid) => {
          if (!hid) return;
          const cur = healedCarry[hid] ?? { hpPct: 1, energy: 0 };
          healedCarry[hid] = {
            hpPct: Math.min(1, (cur.hpPct <= 0 ? 0.5 : cur.hpPct) + 0.5),
            energy: 100,
          };
        });
        return {
          ...prev,
          labyrinth: {
            ...lab,
            currentRoom: lab.currentRoom + 1,
            heroCarryState: healedCarry,
            labyrinthCoins: lab.labyrinthCoins + 50,
            highestRoomClearedThisWeek: nextCleared,
          },
        };
      });
      soundEngine.playReward();
      showToast(
        choice === 'blessing'
          ? 'เปิดแท่นพรดาราจักร! เลือกการ์ดบัฟฟรี 1 ใบ'
          : 'บ่อน้ำศักดิ์สิทธิ์ฟื้นฟู HP ทีม +50% และเติมพลังงานเต็ม 100%!',
      );
    },
    [showToast],
  );

  const buyLabyrinthShopOffer = useCallback(
    (offer: 'heal' | 'blessing' | 'skip') => {
      if (offer === 'skip') {
        setState((prev) => ({
          ...prev,
          labyrinth: {
            ...prev.labyrinth,
            currentRoom: prev.labyrinth.currentRoom + 1,
            highestRoomClearedThisWeek: Math.max(
              prev.labyrinth.highestRoomClearedThisWeek,
              prev.labyrinth.currentRoom,
            ),
          },
        }));
        soundEngine.playClick();
        return;
      }

      const cost = offer === 'blessing' ? 80 : 60;
      if (state.labyrinth.labyrinthCoins < cost) {
        showToast(`เหรียญเขาวงกตไม่พอ (ต้องการ ${cost} เหรียญ)`);
        return;
      }

      setState((prev) => {
        const lab = prev.labyrinth;
        const nextCleared = Math.max(lab.highestRoomClearedThisWeek, lab.currentRoom);
        if (offer === 'blessing') {
          return {
            ...prev,
            labyrinth: {
              ...lab,
              labyrinthCoins: lab.labyrinthCoins - cost,
              pendingBlessingChoices: rollBlessingChoices(lab.blessings),
              currentRoom: lab.currentRoom + 1,
              highestRoomClearedThisWeek: nextCleared,
            },
          };
        }
        const fullHeal: Record<string, { hpPct: number; energy: number }> = {};
        prev.formation.forEach((hid) => {
          if (hid) fullHeal[hid] = { hpPct: 1, energy: 100 };
        });
        return {
          ...prev,
          labyrinth: {
            ...lab,
            labyrinthCoins: lab.labyrinthCoins - cost,
            heroCarryState: fullHeal,
            currentRoom: lab.currentRoom + 1,
            highestRoomClearedThisWeek: nextCleared,
          },
        };
      });
      soundEngine.playReward();
      showToast(offer === 'blessing' ? 'ซื้อการ์ดบัฟจากร้านค้าลับสำเร็จ!' : 'ฟื้นฟูทีมเต็ม 100% พร้อมลุยห้องถัดไป!');
    },
    [state.labyrinth.labyrinthCoins, showToast],
  );

  const claimLabyrinthWeeklyMilestone = useCallback(
    (roomsRequired: number) => {
      const m = LABYRINTH_WEEKLY_MILESTONES.find((x) => x.roomsRequired === roomsRequired);
      if (!m) return;
      if (state.labyrinth.highestRoomClearedThisWeek < m.roomsRequired) {
        showToast(`ต้องผ่านห้องที่ ${m.roomsRequired} ก่อนจึงจะรับรางวัลนี้ได้`);
        return;
      }
      if (state.labyrinth.claimedWeeklyMilestones.includes(m.roomsRequired)) return;

      setState((prev) => ({
        ...prev,
        resources: {
          ...prev.resources,
          astralGems: prev.resources.astralGems + m.astralGems,
          starlightDust: (prev.resources.starlightDust ?? 0) + m.starlightDust,
          relicEssence: (prev.resources.relicEssence ?? 0) + m.relicEssence,
        },
        labyrinth: {
          ...prev.labyrinth,
          claimedWeeklyMilestones: [...prev.labyrinth.claimedWeeklyMilestones, m.roomsRequired],
        },
      }));
      soundEngine.playReward();
      showToast(
        `รับรางวัลเขาวงกตรายสัปดาห์ (${m.titleTh}): +${m.astralGems} เพชร, +${m.starlightDust} เศษดารา, +${m.relicEssence} ผงผลึก!`,
      );
    },
    [state.labyrinth.highestRoomClearedThisWeek, state.labyrinth.claimedWeeklyMilestones, showToast],
  );

  const abandonLabyrinthRun = useCallback(() => {
    setState((prev) => ({
      ...prev,
      labyrinth: {
        ...prev.labyrinth,
        active: false,
        currentRoom: 1,
        blessings: [],
        pendingBlessingChoices: [],
        labyrinthCoins: 0,
        heroCarryState: {},
      },
    }));
    soundEngine.playClick();
    showToast('จบการสำรวจเขาวงกตรอบปัจจุบันแล้ว');
  }, [showToast]);

  // Mailbox Actions
  const openMailbox = useCallback(() => setMailboxOpen(true), []);
  const closeMailbox = useCallback(() => setMailboxOpen(false), []);

  const unreadOrUnclaimedMailCount = useMemo(
    () =>
      (state.mailbox ?? []).filter(
        (m) => !m.read || (hasMailRewards(m.rewards) && !m.claimed),
      ).length,
    [state.mailbox],
  );

  const markMailRead = useCallback((mailId: string) => {
    setState((prev) => ({
      ...prev,
      mailbox: (prev.mailbox ?? []).map((m) => (m.id === mailId ? { ...m, read: true } : m)),
    }));
  }, []);

  const claimMailReward = useCallback(
    (mailId: string) => {
      const target = (state.mailbox ?? []).find((m) => m.id === mailId);
      if (!target || target.claimed || !hasMailRewards(target.rewards)) return;
      const r = target.rewards;
      setState((prev) => ({
        ...prev,
        resources: {
          ...prev.resources,
          astralGems: prev.resources.astralGems + (r.astralGems ?? 0),
          summonTickets: prev.resources.summonTickets + (r.summonTickets ?? 0),
          gold: prev.resources.gold + (r.gold ?? 0),
          starlightDust: (prev.resources.starlightDust ?? 0) + (r.starlightDust ?? 0),
          relicEssence: (prev.resources.relicEssence ?? 0) + (r.relicEssence ?? 0),
        },
        mailbox: (prev.mailbox ?? []).map((m) =>
          m.id === mailId ? { ...m, read: true, claimed: true } : m,
        ),
      }));
      soundEngine.playReward();
      showToast(`รับของรางวัลจากจดหมาย "${target.titleTh}" เรียบร้อยแล้ว!`);
    },
    [state.mailbox, showToast],
  );

  const claimAllMailRewards = useCallback(() => {
    const claimable = (state.mailbox ?? []).filter((m) => !m.claimed && hasMailRewards(m.rewards));
    if (claimable.length === 0) {
      showToast('ไม่มีของรางวัลที่รอรับในกล่องจดหมาย');
      return;
    }
    let gems = 0;
    let tickets = 0;
    let gold = 0;
    let dust = 0;
    let essence = 0;
    claimable.forEach((m) => {
      gems += m.rewards.astralGems ?? 0;
      tickets += m.rewards.summonTickets ?? 0;
      gold += m.rewards.gold ?? 0;
      dust += m.rewards.starlightDust ?? 0;
      essence += m.rewards.relicEssence ?? 0;
    });
    setState((prev) => ({
      ...prev,
      resources: {
        ...prev.resources,
        astralGems: prev.resources.astralGems + gems,
        summonTickets: prev.resources.summonTickets + tickets,
        gold: prev.resources.gold + gold,
        starlightDust: (prev.resources.starlightDust ?? 0) + dust,
        relicEssence: (prev.resources.relicEssence ?? 0) + essence,
      },
      mailbox: (prev.mailbox ?? []).map((m) => ({ ...m, read: true, claimed: true })),
    }));
    soundEngine.playReward();
    showToast(`รับของรางวัลจากจดหมายทั้งหมด ${claimable.length} ฉบับเรียบร้อยแล้ว!`);
  }, [state.mailbox, showToast]);

  const deleteReadMails = useCallback(() => {
    const toDelete = (state.mailbox ?? []).filter(
      (m) => m.read && (!hasMailRewards(m.rewards) || m.claimed),
    );
    if (toDelete.length === 0) {
      showToast('ไม่มีจดหมายที่อ่านและรับรางวัลแล้วสำหรับลบ');
      return;
    }
    const delIds = toDelete.map((m) => m.id);
    setState((prev) => ({
      ...prev,
      mailbox: (prev.mailbox ?? []).filter((m) => !delIds.includes(m.id)),
      deletedMailIds: Array.from(new Set([...(prev.deletedMailIds ?? []), ...delIds])),
    }));
    soundEngine.playClick();
    showToast(`ลบจดหมายที่อ่านแล้ว ${delIds.length} ฉบับเรียบร้อยแล้ว`);
  }, [state.mailbox, showToast]);

  const openMcProfile = useCallback(() => setMcProfileOpen(true), []);
  const closeMcProfile = useCallback(() => setMcProfileOpen(false), []);
  const dismissBattleReport = useCallback(() => {
    const shouldReturnExplore = Boolean(pendingBattleReport?.returnToExplore);
    setPendingBattleReport(null);
    if (shouldReturnExplore) {
      setSceneTransition('to-explore');
      window.setTimeout(() => {
        setHubMode('battle');
        setActiveTab('adventure');
      }, 180);
      window.setTimeout(() => {
        setSceneTransition('idle');
      }, 420);
    }
  }, [pendingBattleReport?.returnToExplore]);
  const setMcProfile = useCallback(
    (gender: 'male' | 'female', name?: string) => {
      setState((prev) => ({
        ...prev,
        mcGender: gender,
        mcName: typeof name === 'string' ? name : prev.mcName,
      }));
      showToast(
        gender === 'female'
          ? 'อัปเดตตัวละครหลักเป็น "ผู้จารึกหญิง" เรียบร้อยแล้ว!'
          : 'อัปเดตตัวละครหลักเป็น "ผู้จารึกชาย" เรียบร้อยแล้ว!',
      );
    },
    [showToast],
  );

  const resetZoneMonsters = useCallback(
    (targetChapter: ChapterId) => {
      const prefix = `z${targetChapter}_`;
      setState((prev) => {
        const exp = prev.exploration ?? {
          chapter: targetChapter,
          x: ZONE_CONFIGS[targetChapter].spawnX,
          y: ZONE_CONFIGS[targetChapter].spawnY,
          defeatedIds: [],
          claimedChests: [],
          unlockedAnchors: [],
          activatedSwitches: [],
        };
        return {
          ...prev,
          exploration: {
            ...exp,
            defeatedIds: exp.defeatedIds.filter((id) => !id.startsWith(prefix)),
          },
        };
      });
      soundEngine.playClick();
      showToast(`รีเซ็ตมอนสเตอร์และบอสประจำโซนบทที่ ${targetChapter} แล้ว พร้อมกลับมาฟาร์มใหม่!`);
    },
    [showToast],
  );

  const engageExplorationEnemy = useCallback((enemy: ZoneEnemySpec) => {
    explorationBridge.triggerEngage(enemy);
  }, []);

  // Real-time Astral Stamina regeneration tick (every 30s)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setState((prev) => {
        const cur = prev.astralStamina ?? MAX_ASTRAL_STAMINA;
        if (cur >= MAX_ASTRAL_STAMINA) return prev;
        const regen = computeRegeneratedStamina(cur, prev.lastStaminaRegenAt ?? Date.now());
        if (regen.stamina === cur) return prev;
        return {
          ...prev,
          astralStamina: regen.stamina,
          lastStaminaRegenAt: regen.lastRegenAt,
        };
      });
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const openArtifactDungeon = useCallback(() => {
    // Sync regenerated stamina immediately when opening modal
    setState((prev) => {
      const regen = computeRegeneratedStamina(
        prev.astralStamina ?? MAX_ASTRAL_STAMINA,
        prev.lastStaminaRegenAt ?? Date.now(),
      );
      if (regen.stamina === (prev.astralStamina ?? MAX_ASTRAL_STAMINA)) return prev;
      return {
        ...prev,
        astralStamina: regen.stamina,
        lastStaminaRegenAt: regen.lastRegenAt,
      };
    });
    setArtifactDungeonOpen(true);
  }, []);

  const closeArtifactDungeon = useCallback(() => {
    setArtifactDungeonOpen(false);
  }, []);

  const clearLastArtifactDropResult = useCallback(() => {
    setLastArtifactDropResult(null);
  }, []);

  const startArtifactDungeon = useCallback(
    (dungeonId: ArtifactDungeonId, tier: ArtifactDungeonTier) => {
      const now = Date.now();
      const regen = computeRegeneratedStamina(
        state.astralStamina ?? MAX_ASTRAL_STAMINA,
        state.lastStaminaRegenAt ?? now,
        now,
      );
      if (regen.stamina < ARTIFACT_DUNGEON_STAMINA_COST) {
        showToast(`พลังงานดาราไม่พอ (ต้องการ ${ARTIFACT_DUNGEON_STAMINA_COST} หน่วย)`);
        return;
      }
      setArtifactDungeonOpen(false);
      setActiveTab('battle');
      setHubMode('battle');
      combatEngine.startArtifactDungeonBattle(dungeonId, tier);
    },
    [state.astralStamina, state.lastStaminaRegenAt, showToast],
  );

  const sweepArtifactDungeon = useCallback(
    (dungeonId: ArtifactDungeonId, tier: ArtifactDungeonTier, times: 1 | 3 = 1) => {
      const tierKey = getArtifactTierKey(dungeonId, tier);
      if (!(state.clearedArtifactTiers ?? []).includes(tierKey)) {
        showToast('ต้องผ่านระดับความยากนี้ในฉากต่อสู้ก่อนอย่างน้อย 1 ครั้งจึงจะกวาดล้างได้');
        return;
      }
      const totalCost = ARTIFACT_DUNGEON_STAMINA_COST * times;
      const now = Date.now();
      const regen = computeRegeneratedStamina(
        state.astralStamina ?? MAX_ASTRAL_STAMINA,
        state.lastStaminaRegenAt ?? now,
        now,
      );
      if (regen.stamina < totalCost) {
        showToast(`พลังงานดาราไม่พอ (ต้องการ ${totalCost} หน่วย สำหรับกวาดล้าง x${times})`);
        return;
      }
      const allItems: EquipmentItem[] = [];
      let totalGold = 0;
      let totalDust = 0;
      for (let i = 0; i < times; i++) {
        const drop = rollArtifactDungeonRewards(dungeonId, tier);
        allItems.push(...drop.items);
        totalGold += drop.gold;
        totalDust += drop.enhancementDust;
      }
      const autoSalvage = state.autoSalvage3StarArtifacts ?? false;
      let autoSalvagedCount = 0;
      let autoSalvagedDust = 0;
      const keptItems = autoSalvage
        ? allItems.filter((it) => {
            const is3Star = (it.rarityStar ?? (it.rarity === 'rare' ? 3 : 4)) <= 3;
            if (is3Star && !(it.isLocked ?? false)) {
              autoSalvagedCount += 1;
              autoSalvagedDust += SALVAGE_REWARDS.artifactRareEssence;
              return false;
            }
            return true;
          })
        : allItems;

      const dungeon = ARTIFACT_DUNGEON_MAP[dungeonId];
      const cfg = ARTIFACT_DUNGEON_TIERS[tier - 1] ?? ARTIFACT_DUNGEON_TIERS[0];
      setState((prev) => ({
        ...prev,
        astralStamina: Math.max(0, regen.stamina - totalCost),
        lastStaminaRegenAt: regen.stamina >= MAX_ASTRAL_STAMINA ? now : regen.lastRegenAt,
        resources: {
          ...prev.resources,
          gold: prev.resources.gold + totalGold,
          relicEssence: (prev.resources.relicEssence ?? 0) + totalDust + autoSalvagedDust,
        },
        equipmentBag: [...prev.equipmentBag, ...keptItems],
        achievementStats: {
          ...prev.achievementStats,
          artifactDungeonClears: (prev.achievementStats.artifactDungeonClears ?? 0) + times,
        },
      }));
      setLastArtifactDropResult({
        dungeonId,
        tier,
        items: keptItems,
        gold: totalGold,
        enhancementDust: totalDust + autoSalvagedDust,
      });
      try {
        audioEngine.playReward();
        void haptics.mediumImpact();
      } catch {
        // Safe fallback
      }
      showToast(
        `⚡ กวาดล้าง ${dungeon.nameTh} ระดับ ${cfg.roman} (x${times}) สำเร็จ! รับอาร์ติแฟกต์ ${keptItems.length} ชิ้น + ผงผลึก ${totalDust + autoSalvagedDust}${autoSalvagedCount > 0 ? ` (ย่อย 3★ อัตโนมัติ ${autoSalvagedCount} ชิ้น)` : ''}`,
      );
    },
    [
      state.clearedArtifactTiers,
      state.astralStamina,
      state.lastStaminaRegenAt,
      state.autoSalvage3StarArtifacts,
      showToast,
    ],
  );

  const refillAstralStamina = useCallback(() => {
    const today = effectiveDateStr;
    const usedToday = state.staminaRefillDate === today ? (state.staminaRefillsToday ?? 0) : 0;
    if (usedToday >= MAX_STAMINA_REFILLS_PER_DAY) {
      showToast(`ใช้สิทธิ์ฟื้นฟูพลังงานดาราครบ ${MAX_STAMINA_REFILLS_PER_DAY} ครั้ง/วันแล้ว`);
      return;
    }
    if (state.resources.astralGems < STAMINA_REFILL_GEM_COST) {
      showToast(`เพชรดาราไม่พอ (ต้องการ ${STAMINA_REFILL_GEM_COST} เพชร)`);
      return;
    }
    const now = Date.now();
    const regen = computeRegeneratedStamina(
      state.astralStamina ?? MAX_ASTRAL_STAMINA,
      state.lastStaminaRegenAt ?? now,
      now,
    );
    setState((prev) => ({
      ...prev,
      astralStamina: regen.stamina + STAMINA_REFILL_AMOUNT,
      lastStaminaRegenAt: now,
      staminaRefillsToday: usedToday + 1,
      staminaRefillDate: today,
      resources: {
        ...prev.resources,
        astralGems: prev.resources.astralGems - STAMINA_REFILL_GEM_COST,
      },
    }));
    soundEngine.playReward();
    showToast(`ฟื้นฟูพลังงานดารา +${STAMINA_REFILL_AMOUNT} หน่วยสำเร็จ!`);
  }, [
    effectiveDateStr,
    state.staminaRefillDate,
    state.staminaRefillsToday,
    state.resources.astralGems,
    state.astralStamina,
    state.lastStaminaRegenAt,
    showToast,
  ]);

  // Sync Character Bond Lv.1-10 into combatEngine so +ATK% / +HP% apply in battle
  useEffect(() => {
    const map: Record<string, number> = {};
    for (const [heroId, prog] of Object.entries(state.heroBonds ?? {})) {
      map[heroId] = prog?.level ?? 1;
    }
    combatEngine.syncHeroBondLevels(map);
  }, [state.heroBonds]);

  const openDragonRaid = useCallback(() => setDragonRaidOpen(true), []);
  const closeDragonRaid = useCallback(() => setDragonRaidOpen(false), []);

  const startDragonRaid = useCallback(() => {
    const usedToday =
      state.dragonRaidDate === effectiveDateStr ? (state.dragonRaidEntriesToday ?? 0) : 0;
    if (usedToday >= MAX_DRAGON_RAID_DAILY_ENTRIES) {
      showToast(`ใช้สิทธิ์เข้าท้าทายบอสโลกครบ ${MAX_DRAGON_RAID_DAILY_ENTRIES} ครั้งของวันนี้แล้ว`);
      return;
    }
    setDragonRaidOpen(false);
    setActiveTab('battle');
    setHubMode('battle');
    combatEngine.startDragonRaidBattle();
  }, [state.dragonRaidDate, state.dragonRaidEntriesToday, effectiveDateStr, showToast]);

  const giveHeroBondGift = useCallback(
    (heroId: string, giftId: BondGiftId) => {
      const gift = BOND_GIFTS.find((g) => g.id === giftId);
      if (!gift) return;
      const owned = state.bondGifts?.[giftId] ?? 0;
      if (owned <= 0) {
        showToast(`ไม่มี ${gift.nameTh} ในกระเป๋า (หาได้จากร้านค้า หีบสำรวจ และเควสต์รายวัน)`);
        return;
      }
      const prevProg = state.heroBonds?.[heroId] ?? { level: 1, exp: 0 };
      if (prevProg.level >= MAX_BOND_LEVEL) {
        showToast('สายสัมพันธ์ตัวละครนี้ถึงระดับสูงสุด Lv.10 แล้ว!');
        return;
      }
      const nextProg = applyBondExp(prevProg, gift.bondExp);
      setState((prev) => ({
        ...prev,
        bondGifts: {
          ...DEFAULT_BOND_GIFTS,
          ...(prev.bondGifts ?? {}),
          [giftId]: Math.max(0, (prev.bondGifts?.[giftId] ?? 0) - 1),
        },
        heroBonds: {
          ...(prev.heroBonds ?? {}),
          [heroId]: nextProg,
        },
      }));
      soundEngine.playReward();
      const heroName = CHARACTER_MAP[heroId]?.name ?? heroId;
      showToast(
        nextProg.level > prevProg.level
          ? `💖 สายสัมพันธ์กับ ${heroName} เลื่อนเป็น Lv.${nextProg.level}! (+ATK% / +HP% ถาวร)`
          : `💖 มอบ ${gift.nameTh} ให้ ${heroName} (+${gift.bondExp} Bond EXP)`,
      );
    },
    [state.bondGifts, state.heroBonds, showToast],
  );

  const claimHeroBondStory = useCallback(
    (heroId: string, episode: 1 | 2 | 3) => {
      const reqLv = episode === 1 ? 3 : episode === 2 ? 6 : 10;
      const curLv = state.heroBonds?.[heroId]?.level ?? 1;
      const key = `${heroId}:${episode}`;
      if (curLv < reqLv) {
        showToast(`ต้องมีสายสัมพันธ์ถึง Lv.${reqLv} เพื่อปลดล็อกตอนนี้`);
        return;
      }
      if ((state.claimedBondStories ?? []).includes(key)) return;
      setState((prev) => ({
        ...prev,
        claimedBondStories: [...(prev.claimedBondStories ?? []), key],
        resources: {
          ...prev.resources,
          astralGems: prev.resources.astralGems + BOND_STORY_GEM_REWARD,
        },
      }));
      soundEngine.playReward();
      showToast(`ปลดล็อกบันทึกเรื่องราวส่วนตัวตอนที่ ${episode}! รับ +${BOND_STORY_GEM_REWARD} เพชรดารา`);
    },
    [state.heroBonds, state.claimedBondStories, showToast],
  );

  const buyBondGift = useCallback(
    (giftId: BondGiftId) => {
      const gift = BOND_GIFTS.find((g) => g.id === giftId);
      if (!gift) return;
      if (state.resources.gold < gift.goldPrice) {
        showToast(`ทองไม่พอ (ต้องการ ${gift.goldPrice.toLocaleString()} Gold)`);
        return;
      }
      setState((prev) => ({
        ...prev,
        resources: {
          ...prev.resources,
          gold: prev.resources.gold - gift.goldPrice,
        },
        bondGifts: {
          ...DEFAULT_BOND_GIFTS,
          ...(prev.bondGifts ?? {}),
          [giftId]: (prev.bondGifts?.[giftId] ?? 0) + 1,
        },
      }));
      soundEngine.playReward();
      showToast(`ซื้อ ${gift.nameTh} x1 สำเร็จ!`);
    },
    [state.resources.gold, showToast],
  );

  const codexCompletionPercent = useMemo(() => {
    const allEnemiesCount = ([1, 2, 3, 4, 5, 6] as const).reduce(
      (sum, ch) => sum + 1 + CHAPTER_ENEMIES[ch].length,
      0,
    );
    const totalEntries =
      PLAYABLE_CHARACTERS.length +
      SIGNATURE_WEAPONS_5STAR.length +
      allEnemiesCount +
      STORY_DIALOGUE_ORDER.length;
    if (totalEntries <= 0) return 0;
    const ownedWeaponIds = new Set(state.weaponBag.map((w) => w.weaponId));
    const unlockedEntries =
      state.ownedHeroIds.length +
      SIGNATURE_WEAPONS_5STAR.filter((w) => ownedWeaponIds.has(w.id)).length +
      state.codexDiscoveredEnemyIds.length +
      state.seenCutscenes.length;
    return Math.min(100, Math.round((unlockedEntries / totalEntries) * 100));
  }, [
    state.ownedHeroIds,
    state.weaponBag,
    state.codexDiscoveredEnemyIds,
    state.seenCutscenes,
  ]);

  const equipAvatarFrame = useCallback(
    (frameId: string) => {
      const unlocked = isCosmeticUnlocked(frameId, {
        clearedChapter6: (state.clearedStageCodes ?? []).includes('6-10'),
        codexPercent: codexCompletionPercent,
        reachedDragonSSS: evaluateDragonRank(state.highestDragonDamage ?? 0).rank === 'SSS',
        clearedAstreaQuest: ['astrea_q1', 'astrea_q2', 'astrea_q3', 'astrea_q4'].every((id) =>
          (state.clearedAstreaQuestIds ?? []).includes(id),
        ),
      });
      if (!unlocked) {
        showToast('ยังไม่ผ่านเงื่อนไขปลดล็อกกรอบโปรไฟล์นี้');
        return;
      }
      setState((prev) => ({ ...prev, equippedFrameId: frameId }));
      soundEngine.playClick();
      showToast('เปลี่ยนกรอบโปรไฟล์เรียบร้อยแล้ว!');
    },
    [state.clearedStageCodes, state.highestDragonDamage, codexCompletionPercent, showToast],
  );

  const equipProfileTitle = useCallback(
    (titleId: string) => {
      const unlocked = isCosmeticUnlocked(titleId, {
        clearedChapter6: (state.clearedStageCodes ?? []).includes('6-10'),
        codexPercent: codexCompletionPercent,
        reachedDragonSSS: evaluateDragonRank(state.highestDragonDamage ?? 0).rank === 'SSS',
        clearedAstreaQuest: ['astrea_q1', 'astrea_q2', 'astrea_q3', 'astrea_q4'].every((id) =>
          (state.clearedAstreaQuestIds ?? []).includes(id),
        ),
      });
      if (!unlocked) {
        showToast('ยังไม่ผ่านเงื่อนไขปลดล็อกฉายานี้');
        return;
      }
      setState((prev) => ({ ...prev, equippedTitleId: titleId }));
      soundEngine.playClick();
      showToast('สวมใส่ฉายาโปรไฟล์เรียบร้อยแล้ว!');
    },
    [state.clearedStageCodes, state.highestDragonDamage, codexCompletionPercent, showToast],
  );

  const openEventCenter = useCallback(() => setEventCenterOpen(true), []);
  const closeEventCenter = useCallback(() => setEventCenterOpen(false), []);

  const claimEventLoginDay = useCallback(() => {
    const today = effectiveDateStr;
    if ((state.lastEventLoginDate ?? '') === today) {
      showToast('เช็กอินกิจกรรมวันนี้ไปแล้ว กลับมาใหม่พรุ่งนี้นะ!');
      return;
    }
    const nextDay = (state.eventLoginDays ?? 0) + 1;
    if (nextDay > 7) {
      showToast('รับรางวัลเช็กอินกิจกรรมครบทั้ง 7 วันแล้ว!');
      return;
    }
    const reward = EVENT_LOGIN_REWARDS[nextDay - 1];
    if (!reward) return;

    setState((prev) => {
      const owned = prev.ownedHeroIds ?? [];
      const addHero = reward.heroId && !owned.includes(reward.heroId);
      const nextEidolons = { ...prev.heroEidolons };
      if (reward.heroId && owned.includes(reward.heroId)) {
        nextEidolons[reward.heroId] = Math.min(6, (nextEidolons[reward.heroId] ?? 0) + 1);
      }
      return {
        ...prev,
        eventLoginDays: nextDay,
        lastEventLoginDate: today,
        astralPassExp: (prev.astralPassExp ?? 0) + 80,
        ownedHeroIds: addHero && reward.heroId ? [...owned, reward.heroId] : owned,
        heroEidolons: nextEidolons,
        bondGifts:
          reward.bondGiftId && reward.bondGiftQty
            ? {
                ...DEFAULT_BOND_GIFTS,
                ...(prev.bondGifts ?? {}),
                [reward.bondGiftId]: (prev.bondGifts?.[reward.bondGiftId] ?? 0) + reward.bondGiftQty,
              }
            : prev.bondGifts,
        resources: {
          ...prev.resources,
          astralGems: prev.resources.astralGems + (reward.astralGems ?? 0),
          summonTickets: prev.resources.summonTickets + (reward.summonTickets ?? 0),
          relicEssence: (prev.resources.relicEssence ?? 0) + (reward.relicEssence ?? 0),
        },
      };
    });
    soundEngine.playReward();
    showToast(`เช็กอินวันที่ ${nextDay} สำเร็จ! รับ ${reward.labelTh} (+80 Pass EXP)`);
  }, [effectiveDateStr, state.lastEventLoginDate, state.eventLoginDays, showToast]);

  const completeMatch3Run = useCallback(
    (score: number): { tokensEarned: number; passExpEarned: number } => {
      const today = effectiveDateStr;
      const usedToday = state.lastMatch3Date === today ? (state.match3DailyPlays ?? 0) : 0;
      const safeScore = Math.max(0, Math.round(score));
      const tokensEarned = Math.max(25, Math.min(350, Math.round(safeScore / 18)));
      const passExpEarned = 75;
      if (usedToday >= MATCH3_DAILY_PLAYS) {
        return { tokensEarned: 0, passExpEarned: 0 };
      }
      setState((prev) => ({
        ...prev,
        eventTokens: (prev.eventTokens ?? 0) + tokensEarned,
        match3HighScore: Math.max(prev.match3HighScore ?? 0, safeScore),
        match3DailyPlays: usedToday + 1,
        lastMatch3Date: today,
        astralPassExp: (prev.astralPassExp ?? 0) + passExpEarned,
      }));
      soundEngine.playReward();
      showToast(
        `💎 จบรอบอัญมณีดาราจักร! คะแนน ${safeScore.toLocaleString()} → รับ +${tokensEarned} เหรียญเทศกาล (+${passExpEarned} Pass EXP)`,
      );
      return { tokensEarned, passExpEarned };
    },
    [effectiveDateStr, state.lastMatch3Date, state.match3DailyPlays, showToast],
  );

  const buyFestivalOffer = useCallback(
    (offerId: string) => {
      const offer = FESTIVAL_SHOP_OFFERS.find((o) => o.id === offerId);
      if (!offer) return;
      if ((state.eventTokens ?? 0) < offer.tokenCost) {
        showToast(`เหรียญเทศกาลไม่พอ (ต้องการ ${offer.tokenCost} เหรียญ)`);
        return;
      }
      let extraEquip: EquipmentItem | null = null;
      if (offer.reward.random5StarArtifact) {
        const tpl = EQUIPMENT_TEMPLATES[Math.floor(Math.random() * EQUIPMENT_TEMPLATES.length)] ?? EQUIPMENT_TEMPLATES[0];
        extraEquip = {
          ...tpl,
          uid: `fest_art_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          rarity: 'legendary',
          enhanceLevel: 0,
        };
      }
      setState((prev) => ({
        ...prev,
        eventTokens: Math.max(0, (prev.eventTokens ?? 0) - offer.tokenCost),
        equipmentBag: extraEquip ? [extraEquip, ...prev.equipmentBag] : prev.equipmentBag,
        bondGifts:
          offer.reward.bondGiftId && offer.reward.bondGiftQty
            ? {
                ...DEFAULT_BOND_GIFTS,
                ...(prev.bondGifts ?? {}),
                [offer.reward.bondGiftId]:
                  (prev.bondGifts?.[offer.reward.bondGiftId] ?? 0) + offer.reward.bondGiftQty,
              }
            : prev.bondGifts,
        resources: {
          ...prev.resources,
          summonTickets: prev.resources.summonTickets + (offer.reward.summonTickets ?? 0),
          relicEssence: (prev.resources.relicEssence ?? 0) + (offer.reward.relicEssence ?? 0),
        },
      }));
      soundEngine.playReward();
      showToast(`แลกซื้อ ${offer.nameTh} สำเร็จ!`);
    },
    [state.eventTokens, showToast],
  );

  const claimAstralPassLevel = useCallback(
    (level: number) => {
      const tier = ASTRAL_PASS_TIERS.find((t) => t.level === level);
      if (!tier) return;
      if ((state.astralPassExp ?? 0) < tier.expRequired) {
        showToast(`ต้องการ ${tier.expRequired} Pass EXP เพื่อรับรางวัล Lv.${level}`);
        return;
      }
      if ((state.astralPassClaimedLevels ?? []).includes(level)) return;
      setState((prev) => ({
        ...prev,
        astralPassClaimedLevels: [...(prev.astralPassClaimedLevels ?? []), level],
        bondGifts:
          tier.bondGiftId && tier.bondGiftQty
            ? {
                ...DEFAULT_BOND_GIFTS,
                ...(prev.bondGifts ?? {}),
                [tier.bondGiftId]: (prev.bondGifts?.[tier.bondGiftId] ?? 0) + tier.bondGiftQty,
              }
            : prev.bondGifts,
        resources: {
          ...prev.resources,
          astralGems: prev.resources.astralGems + (tier.astralGems ?? 0),
          gold: prev.resources.gold + (tier.gold ?? 0),
          summonTickets: prev.resources.summonTickets + (tier.summonTickets ?? 0),
          relicEssence: (prev.resources.relicEssence ?? 0) + (tier.relicEssence ?? 0),
        },
      }));
      soundEngine.playReward();
      showToast(`รับรางวัล Astral Pass Lv.${level} (${tier.labelTh}) สำเร็จ!`);
    },
    [state.astralPassExp, state.astralPassClaimedLevels, showToast],
  );

  // Sync campaign difficulty (Normal / Nightmare) to combatEngine
  useEffect(() => {
    combatEngine.setCampaignDifficulty(state.campaignDifficulty ?? 'normal');
  }, [state.campaignDifficulty]);

  const isNightmareUnlocked = useMemo(
    () => (state.clearedStageCodes ?? []).includes('6-10'),
    [state.clearedStageCodes],
  );

  const setCampaignDifficulty = useCallback(
    (mode: CampaignDifficulty) => {
      if (mode === 'nightmare' && !(state.clearedStageCodes ?? []).includes('6-10')) {
        showToast('ต้องเคลียร์บทที่ 6 ด่าน 6-10 ในโหมดปกติก่อน เพื่อปลดล็อกโหมดฝันร้าย!');
        return;
      }
      setState((prev) => ({
        ...prev,
        campaignDifficulty: mode,
      }));
      combatEngine.setCampaignDifficulty(mode);
      soundEngine.playClick();
      showToast(
        mode === 'nightmare'
          ? '🔥 เปิดใช้งานโหมดฝันร้าย (Nightmare)! ศัตรูแกร่งขึ้น 2.6x · รางวัลเพชร & ทรัพยากรสูงขึ้นมาก!'
          : 'สลับกลับสู่โหมดปกติ (Normal) แล้ว',
      );
    },
    [state.clearedStageCodes, showToast],
  );

  return (
    <GameContext.Provider
      value={{
        state,
        effectiveDateStr,
        hasExistingSave,
        inGame,
        activeTab,
        idleChest,
        pendingOfflinePopup,
        codexOpen,
        codexCategory,
        unclaimedCodexCount,
        toastMessage,
        openCodex,
        closeCodex,
        claimCodexEntryReward,
        claimCodexReward,
        startGame,
        setActiveTab,
        resetSave,
        claimIdleChest,
        claimOfflineRewards,
        dismissOfflinePopup,
        runQuickDispatch,
        claimDailyQuest,
        claimDailyMilestone,
        canClaimCheckInToday,
        nextCheckInDay,
        claimCheckInDay,
        simulateOffline4Hours,
        simulateNextDay,
        selectStage,
        challengeStageBoss,
        unlockAllChaptersForTest,
        runDungeon,
        refillDungeons,
        upgradeHeroLevel,
        upgradeHeroSkill,
        equipItem,
        unequipItem,
        enhanceArtifact,
        equipWeapon,
        unequipWeapon,
        upgradeWeaponLevel,
        refineWeapon,
        setFormationSlot,
        toggleHeroInFormation,
        setFeaturedCharacter,
        setFeaturedWeapon,
        performSummon,
        claimStandard300Selector,
        exchangeStardustForGems,
        exchangeStardustForWeapon,
        addTestGems,
        startTowerFloor,
        claimTowerStarMilestone,
        startWeeklyRaid,
        claimRaidScoreMilestone,
        buyUniversalRefinementCore,
        useUniversalRefinementCore,
        debugResetRaidAndNextBoss,
        activeCutsceneId,
        playCutscene,
        finishActiveCutscene,
        accounts,
        activeAccount,
        registerAccountAction,
        loginAccountAction,
        quickSwitchAccountAction,
        logoutAction,
        starterSelectorOpen,
        setStarterSelectorOpen,
        claimFree5StarSelector,
        claimConquerorMilestone,
        conquerorClaimableCount,
        claimChapterChest,
        eventsHubOpen,
        eventsHubTab,
        openEventsHub,
        closeEventsHub,
        setEventsHubTab,
        startHeroTrial,
        startAstreaStoryQuest,
        startAuroraStoryQuest,
        playStoryCutscene,
        markPatch12Seen,
        markPatch13Seen,
        parallelRiftOpen,
        openParallelRift,
        closeParallelRift,
        startParallelRiftBattle,
        claimParallelRiftStarMilestone,
        switchTeamPreset,
        redeemGiftCode,
        shopOpen,
        shopTab,
        openShop,
        closeShop,
        setShopTab,
        canClaimDailyFreeSupply,
        buyGoldSupplyItem,
        buyStarlightItem,
        salvageUnequippedArtifacts,
        salvageExcess3StarWeapons,
        craftCustom5StarArtifact,
        achievementsOpen,
        openAchievements,
        closeAchievements,
        achievementProgressInput,
        totalAchievementPoints,
        unclaimedAchievementsCount,
        claimAchievement,
        claimAchievementMilestone,
        claimAllAchievements,
        exportSaveCode,
        importSaveCode,
        showToast,
        hubMode,
        setHubMode,
        enterZoneExploration,
        engageExplorationEnemy,
        openExplorationChest,
        activateExplorationAnchor,
        activateExplorationSwitch,
        warpToAstralAnchor,
        resetZoneMonsters,
        mcProfileOpen,
        openMcProfile,
        closeMcProfile,
        setMcProfile,
        sceneTransition,
        pendingBattleReport,
        dismissBattleReport,
        resonanceOpen,
        openResonance,
        closeResonance,
        resonanceLevel,
        resonanceAnchorHeroIds,
        effectiveHeroLevels,
        addHeroToResonance,
        removeHeroFromResonance,
        unlockResonanceSlot,
        getHeroResetRefund,
        getWeeklyFreeResetsLeft,
        resetHeroLevel,
        toggleArtifactLock,
        toggleAutoSalvage3Star,
        setWispElement,
        activateCampfireBuff,
        buyWanderingMerchantItem,
        solveExplorationPuzzle,
        quickEquipHero,
        unequipAllHero,
        labyrinthOpen,
        openLabyrinth,
        closeLabyrinth,
        startLabyrinthRun,
        enterCurrentLabyrinthRoom,
        pickLabyrinthBlessing,
        resolveLabyrinthEvent,
        buyLabyrinthShopOffer,
        claimLabyrinthWeeklyMilestone,
        abandonLabyrinthRun,
        mailboxOpen,
        openMailbox,
        closeMailbox,
        unreadOrUnclaimedMailCount,
        markMailRead,
        claimMailReward,
        claimAllMailRewards,
        deleteReadMails,
        artifactDungeonOpen,
        openArtifactDungeon,
        closeArtifactDungeon,
        lastArtifactDropResult,
        clearLastArtifactDropResult,
        startArtifactDungeon,
        sweepArtifactDungeon,
        refillAstralStamina,
        isNightmareUnlocked,
        setCampaignDifficulty,
        dragonRaidOpen,
        openDragonRaid,
        closeDragonRaid,
        startDragonRaid,
        giveHeroBondGift,
        claimHeroBondStory,
        buyBondGift,
        codexCompletionPercent,
        equipAvatarFrame,
        equipProfileTitle,
        eventCenterOpen,
        openEventCenter,
        closeEventCenter,
        claimEventLoginDay,
        completeMatch3Run,
        buyFestivalOffer,
        claimAstralPassLevel,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
