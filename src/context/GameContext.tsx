import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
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
import type { CodexCategoryId } from '../data/codex';
import { CONQUEROR_PATH_MILESTONES } from '../data/conquerorPath';
import type { CutsceneId } from '../data/cutscenes';
import {
  getMainTowerFloor,
  RAID_SCORE_MILESTONES,
  UNIVERSAL_REFINEMENT_CORE_COST,
  WEEKLY_RAID_BOSSES,
} from '../data/endgame';
import { CHAPTER_ENEMIES } from '../data/enemies';
import type { FactionId } from '../data/lore';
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
import { WEAPON_MAP, type OwnedWeaponItem } from '../data/weapons';
import {
  CAMPAIGN_STAGES,
  RESOURCE_DUNGEONS,
  STARTER_INVENTORY,
  type DungeonDefinition,
  type InventoryItem,
} from '../data/world';
import { combatEngine } from '../game/combatEngine';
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
  ownedHeroIds: string[];
  heroLevels: Record<string, number>;
  heroEidolons: Record<string, number>;
  heroSkillLevels: Record<string, HeroSkillLevels>;
  heroEquipment: Record<string, HeroEquipmentLoadout>;
  equipmentBag: EquipmentItem[];
  heroEquippedWeapons: Record<string, string | null>;
  weaponBag: OwnedWeaponItem[];
  formation: (string | null)[];
  inventory: InventoryItem[];
  dungeonEntries: Record<DungeonDefinition['id'], number>;
  gacha: GachaState;
  dailyQuests: DailyQuestsState;
  checkIn: CheckInState;
  endgame: EndgameState;
  codexDiscoveredEnemyIds: string[];
  codexClaimedEnemyIds: string[];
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
  claimChapterChest: (chapter: 1 | 2 | 3 | 4) => void;
  // Unified Events Hub, Hero Trials & Redeem Codes
  eventsHubOpen: boolean;
  eventsHubTab: EventsHubTab;
  openEventsHub: (tab?: EventsHubTab) => void;
  closeEventsHub: () => void;
  setEventsHubTab: (tab: EventsHubTab) => void;
  startHeroTrial: (heroId: string) => void;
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
    ownedHeroIds: [],
    heroLevels: Object.fromEntries(PLAYABLE_CHARACTERS.map((c) => [c.id, 1])),
    heroEidolons: Object.fromEntries(PLAYABLE_CHARACTERS.map((c) => [c.id, 0])),
    heroSkillLevels: Object.fromEntries(PLAYABLE_CHARACTERS.map((c) => [c.id, createDefaultSkillLevels()])),
    heroEquipment: Object.fromEntries(PLAYABLE_CHARACTERS.map((c) => [c.id, createEmptyLoadout()])),
    equipmentBag: [],
    heroEquippedWeapons: Object.fromEntries(PLAYABLE_CHARACTERS.map((c) => [c.id, null])),
    weaponBag: [],
    formation: [null, null, null, null],
    inventory: STARTER_INVENTORY.map((item) => ({ ...item })),
    dungeonEntries: { shard_mine: 5, tome_tower: 5, relic_ruins: 5 },
    gacha: createInitialGachaState(),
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
        weaponBag: Array.isArray(parsed.weaponBag) ? parsed.weaponBag : [],
        dungeonEntries: { ...defaults.dungeonEntries, ...(parsed.dungeonEntries ?? {}) },
        formation:
          Array.isArray(parsed.formation) && parsed.formation.length === 4
            ? parsed.formation
            : defaults.formation,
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
        },
        claimedAchievements: Array.isArray(parsed.claimedAchievements)
          ? parsed.claimedAchievements
          : [],
        claimedAchievementMilestones: Array.isArray(parsed.claimedAchievementMilestones)
          ? parsed.claimedAchievementMilestones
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

  const unclaimedCodexCount = useMemo(
    () => state.codexDiscoveredEnemyIds.filter((id) => !state.codexClaimedEnemyIds.includes(id)).length,
    [state.codexDiscoveredEnemyIds, state.codexClaimedEnemyIds],
  );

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
      localStorage.setItem(saveKey, JSON.stringify(payload));
      setHasExistingSave(true);
    } catch {
      // ignore quota errors
    }
  }, [state, activeAccount]);

  // Freeze combat engine completely whenever a cutscene or starter hero selector is open
  useEffect(() => {
    combatEngine.setExternalPause(activeCutsceneId !== null || starterSelectorOpen);
  }, [activeCutsceneId, starterSelectorOpen]);

  // Sync central store into CombatEngine
  useEffect(() => {
    combatEngine.syncFromStore({
      stageIndex: state.currentStageIndex,
      heroLevels: state.heroLevels,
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
    state.heroLevels,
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
          return {
            ...prev,
            endgame: nextEg,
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
          const isFirstClear = !prev.clearedStageCodes.includes(stage.code);
          const nextUnlocked = Math.min(
            CAMPAIGN_STAGES.length - 1,
            Math.max(prev.highestUnlockedStageIndex, clearedIdx + 1),
          );
          const bonusGold = isFirstClear
            ? stage.firstClearReward.gold
            : Math.round(stage.firstClearReward.gold * 0.35);
          const bonusShards = isFirstClear
            ? stage.firstClearReward.soulShards
            : Math.round(stage.firstClearReward.soulShards * 0.35);
          const bonusGems = isFirstClear ? stage.firstClearReward.astralGems : 0;

          const setByChapter =
            stage.chapter === 1
              ? 'solarion_flame'
              : stage.chapter === 2
                ? 'sylvan_vitality'
                : stage.chapter === 3
                  ? 'astral_storm'
                  : null;
          const pool = setByChapter
            ? EQUIPMENT_TEMPLATES.filter((t) => t.setId === setByChapter)
            : EQUIPMENT_TEMPLATES.filter((t) => t.rarity === 'epic' || t.rarity === 'legendary');
          const picked = pool[Math.floor(Math.random() * pool.length)] ?? EQUIPMENT_TEMPLATES[0];
          const droppedEquip: EquipmentItem = {
            ...picked,
            uid: `eq_boss_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          };
          const expNext = applyChroniclerExp(prev.chroniclerLevel, prev.chroniclerExp, 45);

          return {
            ...prev,
            chroniclerLevel: expNext.level,
            chroniclerExp: expNext.exp,
            highestUnlockedStageIndex: nextUnlocked,
            currentStageIndex: nextUnlocked,
            clearedStageCodes: isFirstClear ? [...prev.clearedStageCodes, stage.code] : prev.clearedStageCodes,
            resources: {
              ...prev.resources,
              gold: prev.resources.gold + bonusGold,
              soulShards: prev.resources.soulShards + bonusShards,
              astralGems: prev.resources.astralGems + bonusGems,
            },
            equipmentBag: [droppedEquip, ...prev.equipmentBag],
            dailyQuests: incrementDailyQuest(prev.dailyQuests, 'win_battles', 1),
          };
        });
        showToast(`พิชิตบอสด่าน ${stage.code} สำเร็จ! รับอุปกรณ์ประจำบทและ +45 Chronicler EXP`);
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
        if (prev.dailyQuests.dateStr !== today) {
          return {
            ...prev,
            lastActiveAt: now,
            dailyQuests: createFreshDailyQuests(today),
            quickDispatchUsedToday: 0,
            dungeonEntries: { shard_mine: 5, tome_tower: 5, relic_ruins: 5 },
          };
        }
        return { ...prev, lastActiveAt: now };
      });
    }, 1000);

    return () => {
      unsubPerf();
      window.clearInterval(combatInterval);
      window.clearInterval(clockInterval);
    };
  }, [inGame]);

  // Live Idle Chest preview using the exact Chronicler + Stage formula
  const idleChest: IdleChestPreview = useMemo(() => {
    const elapsedSeconds = Math.max(0, Math.floor((nowMs - state.idleStartedAt) / 1000));
    const summary = calculateIdleRewards(
      elapsedSeconds / 60,
      state.highestUnlockedStageIndex,
      state.chroniclerLevel,
    );
    return {
      elapsedSeconds,
      maxCapMinutes: summary.maxCapMinutes,
      gold: summary.gold,
      soulShards: summary.soulShards,
      skillTomes: summary.skillTomes,
      equipmentBoxes: summary.equipmentBoxes,
    };
  }, [nowMs, state.idleStartedAt, state.highestUnlockedStageIndex, state.chroniclerLevel]);

  // Enter Game -> play Prologue cutscene on first entry (if not yet seen), or check Offline Rewards
  const startGame = useCallback(() => {
    const now = Date.now();
    setNowMs(now);
    const offlineMinutes = (now - state.lastActiveAt) / 60000;
    if (offlineMinutes >= 1 && state.seenCutscenes.includes('prologue')) {
      const summary = calculateIdleRewards(
        offlineMinutes,
        state.highestUnlockedStageIndex,
        state.chroniclerLevel,
        'รางวัลฟาร์มตอนออฟไลน์',
      );
      setPendingOfflinePopup(summary);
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
    localStorage.removeItem(saveKey);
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
      try {
        localStorage.setItem(getSaveKeyForUid(res.account.uid), JSON.stringify(fresh));
      } catch {
        // ignore
      }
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

    setState((prev) => {
      const expNext = applyChroniclerExp(prev.chroniclerLevel, prev.chroniclerExp, reward.chroniclerExp);
      return {
        ...prev,
        chroniclerLevel: expNext.level,
        chroniclerExp: expNext.exp,
        idleStartedAt: now,
        lastActiveAt: now,
        resources: {
          ...prev.resources,
          gold: prev.resources.gold + reward.gold,
          soulShards: prev.resources.soulShards + reward.soulShards,
          skillTomes: prev.resources.skillTomes + reward.skillTomes,
        },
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
    soundEngine.playReward();
    showToast(`รับรางวัลออฟไลน์สำเร็จ! (+${reward.gold.toLocaleString()} ทอง, +${reward.chroniclerExp} EXP)`);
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
        '1-5': 'boss_1',
        '2-5': 'boss_2',
        '3-5': 'boss_3',
        '4-5': 'boss_4',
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
        equipmentBag: result.equipmentBag,
        weaponBag: result.weaponBag,
        gacha: result.gacha,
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
      if (wpnDef.path !== heroDef.path) {
        showToast(`ไม่สามารถสวมใส่ได้! อาวุธนี้เฉพาะวิถีที่ไม่ตรงกับ ${heroDef.name}`);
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
    (chapter: 1 | 2 | 3 | 4) => {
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
      setActiveTab('battle');
      combatEngine.startTrialBattle(heroId);
      showToast(`เข้าสู่เวทีประลองดารา: ${def.name} Lv.80 + อาวุธประจำตัว R1!`);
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
      if (state.redeemedCodes.includes(reward.code)) {
        return { ok: false, message: 'ไอดีนี้เคยใช้รหัสลับนี้ไปแล้ว ไม่สามารถรับซ้ำได้' };
      }
      const summary = formatRedeemRewardSummary(reward);
      setState((prev) => {
        if (prev.redeemedCodes.includes(reward.code)) return prev;
        return {
          ...prev,
          redeemedCodes: [...prev.redeemedCodes, reward.code],
          resources: {
            ...prev.resources,
            astralGems: prev.resources.astralGems + (reward.astralGems ?? 0),
            gold: prev.resources.gold + (reward.gold ?? 0),
            summonTickets: prev.resources.summonTickets + (reward.summonTickets ?? 0),
            skillTomes: prev.resources.skillTomes + (reward.skillTomes ?? 0),
            soulShards: prev.resources.soulShards + (reward.soulShards ?? 0),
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

      setState((prev) => {
        const prevDaily =
          prev.shop?.dailyResetStr === today ? { ...(prev.shop.dailyPurchases ?? {}) } : {};
        prevDaily[offer.id] = (prevDaily[offer.id] ?? 0) + 1;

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
        droppedArtifactName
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
        !equippedUids.has(item.uid) && (item.rarity === 'rare' || item.rarity === 'epic'),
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
      const bytes = new TextEncoder().encode(json);
      let binary = '';
      bytes.forEach((b) => {
        binary += String.fromCharCode(b);
      });
      return `AETH1:${btoa(binary)}`;
    } catch {
      return json;
    }
  }, [state]);

  const importSaveCode = useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const trimmed = rawCode.trim();
      if (!trimmed) return { ok: false, message: 'กรุณาวางรหัสเซฟก่อนกดนำเข้า' };
      try {
        let jsonStr = trimmed;
        if (trimmed.startsWith('AETH1:')) {
          const b64 = trimmed.slice(6).trim();
          const binary = atob(b64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
          jsonStr = new TextDecoder().decode(bytes);
        }
        const parsed = JSON.parse(jsonStr) as Partial<PersistedGameState>;
        if (!parsed || typeof parsed !== 'object' || !parsed.resources) {
          return { ok: false, message: 'รูปแบบรหัสเซฟไม่ถูกต้อง' };
        }
        const saveKey = activeAccount ? getSaveKeyForUid(activeAccount.uid) : SAVE_KEY;
        localStorage.setItem(saveKey, JSON.stringify(parsed));
        const reloaded = loadSavedState(activeAccount?.uid ?? null);
        setState(reloaded.state);
        const formIds = reloaded.state.formation.filter((id): id is string => Boolean(id));
        combatEngine.reset(reloaded.state.currentStageIndex, formIds);
        soundEngine.playReward();
        const msg = 'นำเข้าข้อมูลเซฟสำเร็จ! กู้คืนความคืบหน้าเรียบร้อยแล้ว';
        showToast(msg);
        return { ok: true, message: msg };
      } catch {
        return { ok: false, message: 'ไม่สามารถถอดรหัสเซฟได้ กรุณาตรวจสอบข้อความที่คัดลอกมา' };
      }
    },
    [activeAccount, showToast],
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
