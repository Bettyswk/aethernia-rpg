import { CHARACTER_MAP, PLAYABLE_CHARACTERS } from '../data/characters';
import {
  CHAPTER_BOSSES,
  CHAPTER_ENEMIES,
  TOXIC_SHOOT_SUMMON,
  type ChapterId,
  type EnemyDefinition,
} from '../data/enemies';
import {
  getMainTowerFloor,
  RAID_DIFFICULTIES,
  WEEKLY_RAID_BOSSES,
  type TowerAnomalyId,
} from '../data/endgame';
import { createDefaultSkillLevels } from '../data/equipment';
import type { LabyrinthBlessingId } from '../data/labyrinth';
import {
  ARTIFACT_DUNGEON_MAP,
  ARTIFACT_DUNGEON_TIERS,
  type ArtifactDungeonId,
  type ArtifactDungeonTier,
} from '../data/artifactDungeons';
import { ELEMENTS, type ElementId, type FactionId } from '../data/lore';
import { SIGNATURE_WEAPONS_5STAR, type OwnedWeaponItem } from '../data/weapons';
import {
  DRAGON_RAID_MAX_TURNS,
  evaluateDragonRank,
} from '../data/dragonRaid';
import {
  PARALLEL_RIFT_FLOORS,
  type RiftBuffId,
} from '../data/parallelRift';
import {
  CAMPAIGN_STAGES,
  NIGHTMARE_ENEMY_SCALE_MULT,
  NIGHTMARE_REWARD_MULT,
  type CampaignDifficulty,
} from '../data/world';
import type {
  CharacterDefinition,
  CombatLogEntry,
  CombatLogKind,
  CombatVisualEvent,
  EnemyRuntimeState,
  HeroRuntimeState,
  PassiveEffectId,
} from '../types/character';
import type {
  ElementalReactionResult,
  EquipmentItem,
  HeroEquipmentLoadout,
  HeroSkillLevels,
} from '../types/equipment';
import { computeHeroTotalStats, computeTeamResonance, getEffectiveSkillMultipliers } from './statCalculator';
import { audioEngine } from '../utils/audioEngine';
import { performanceSettings } from '../utils/performanceSettings';
import { soundEngine } from '../utils/soundEngine';

export interface ActionOrderEntry {
  id: string;
  nameTh: string;
  isHero: boolean;
  cssColor: string;
  av: number;
  speed: number;
  isUltimateInterrupt?: boolean;
}

export interface HeroBattleStat {
  heroId: string;
  damageDealt: number;
  directSkillDamage?: number;
  reactionDamage?: number;
  damageTaken: number;
  healingAndShield: number;
}

export interface BattleReportReward {
  labelTh: string;
  amountText: string;
  colorClass?: string;
}

export interface BattleReportPayload {
  outcome: 'victory' | 'defeat';
  mode: CombatMode;
  titleTh: string;
  turnsUsed: number;
  mvpHeroId: string;
  heroStats: HeroBattleStat[];
  rewards: BattleReportReward[];
  returnToExplore?: boolean;
}

export type CombatMode =
  | 'campaign'
  | 'tower'
  | 'raid'
  | 'trial'
  | 'astrea_story'
  | 'aurora_story'
  | 'parallel_rift'
  | 'exploration'
  | 'labyrinth'
  | 'artifact_dungeon'
  | 'dragon_raid';

export interface CombatSnapshot {
  combatMode: CombatMode;
  trialHeroId: string | null;
  towerLabel: string | null;
  towerAnomalyTitle: string | null;
  towerTurnsUsed: number;
  raidBossName: string | null;
  raidBossTurnsRemaining: number;
  raidTotalDamage: number;
  wave: number;
  stageIndex: number;
  stageCode: string;
  chapter: ChapterId;
  isBossChallenge: boolean;
  parallelRiftFloor?: number;
  parallelRiftHalf?: 1 | 2;
  battleBgOverride?: string | null;
  doomsdayClock?: number | null;
  starlightPrisonHeroId?: string | null;
  starlightPrisonBreaksLeft?: number;
  energySuppressTurns: number;
  turn: number;
  sp: number;
  maxSp: number;
  combatSpeed: 1 | 2 | 3;
  autoUltimate: boolean;
  cutinEnabled: boolean;
  activeUltimateCutin: { heroId: string; startedAt: number; durationMs: number } | null;
  activeActorId: string | null;
  activeActorName: string;
  activeActorIsHero: boolean;
  activeActorIsUltimate: boolean;
  actionOrder: ActionOrderEntry[];
  paused: boolean;
  latestActionBanner: {
    id: number;
    text: string;
    kind: 'skill' | 'ultimate' | 'talent' | 'break' | 'reaction';
  } | null;
  heroes: HeroRuntimeState[];
  enemies: EnemyRuntimeState[];
  logs: CombatLogEntry[];
}

export interface CombatCallbacks {
  onGoldEarned?: (amount: number) => void;
  onBossDefeated?: (stageIndex: number) => void;
  onEnemiesEncountered?: (enemyDefIds: string[]) => void;
  onTowerCleared?: (payload: { towerId: 'main' | FactionId; floor: number; stars: number }) => void;
  onRaidFinished?: (payload: { bossIndex: number; difficultyLevel: number; totalDamage: number }) => void;
  onTrialCleared?: (heroId: string) => void;
  onAstreaStoryCleared?: (stageId: 'astrea_q1' | 'astrea_q2' | 'astrea_q3' | 'astrea_q4') => void;
  onAuroraStoryCleared?: (stageId: 'aurora_q1' | 'aurora_q2' | 'aurora_q3') => void;
  onParallelRiftCleared?: (payload: { floor: number; stars: number }) => void;
  onExplorationWon?: (payload: { chapter: ChapterId; isBoss: boolean }) => void;
  onWeaknessBreak?: () => void;
  onElementalReaction?: () => void;
  onBattleFinished?: (report: BattleReportPayload) => void;
  onLabyrinthRoomWon?: (payload: {
    room: number;
    carryState: Record<string, { hpPct: number; energy: number }>;
  }) => void;
  onLabyrinthRoomLost?: (room: number) => void;
  onArtifactDungeonWon?: (payload: {
    dungeonId: ArtifactDungeonId;
    tier: ArtifactDungeonTier;
  }) => void;
  onArtifactDungeonLost?: (payload: {
    dungeonId: ArtifactDungeonId;
    tier: ArtifactDungeonTier;
  }) => void;
  onDragonRaidFinished?: (payload: { totalDamage: number }) => void;
}

type StateListener = () => void;
type VisualListener = (event: CombatVisualEvent) => void;

const MAX_SP = 5;
const INITIAL_SP = 3;
const ACTION_THRESHOLD = 10000;
const MAX_LOGS = 65;

export function isPassiveUnlocked(heroLevel: number, unlockLevel: number): boolean {
  return heroLevel >= unlockLevel;
}

function hasPassive(hero: HeroRuntimeState, effectId: PassiveEffectId): boolean {
  const def = CHARACTER_MAP[hero.id];
  if (!def) return false;
  const passive = def.passives.find((p) => p.effectId === effectId);
  return passive ? hero.level >= passive.unlockLevel : false;
}

function resolveElementalReaction(aura: ElementId, trigger: ElementId): ElementalReactionResult | null {
  if (aura === trigger) return null;
  const pair = new Set<ElementId>([aura, trigger]);

  // 1. Light + Dark (Highest-tier exclusive pair)
  if (pair.has('light') && pair.has('dark')) {
    return { nameTh: 'สุริยคราส (Eclipse x1.35 + True DMG)', damageMultiplier: 1.35, trueDamageMultiplier: 0.65 };
  }

  // 2. Fire specific pairs
  if (pair.has('fire') && pair.has('ice')) {
    return { nameTh: 'หลอมละลาย (Melt x1.6)', damageMultiplier: 1.6 };
  }
  if (pair.has('fire') && pair.has('water')) {
    return { nameTh: 'ระเหย (Vaporize x1.5)', damageMultiplier: 1.5 };
  }
  if (pair.has('fire') && pair.has('lightning')) {
    return { nameTh: 'โอเวอร์โหลด (Overload AoE)', damageMultiplier: 1.0, aoeBonusMultiplier: 0.85 };
  }
  if (pair.has('fire') && pair.has('earth')) {
    return { nameTh: 'เผาผลาญพฤกษา (Burning Bloom)', damageMultiplier: 1.35, aoeBonusMultiplier: 0.5 };
  }

  // 3. Water specific pairs
  if (pair.has('water') && pair.has('ice')) {
    return { nameTh: 'แช่แข็ง (Freeze x1.25)', damageMultiplier: 1.25, aoeBonusMultiplier: 0.4, appliesFreeze: true };
  }
  if (pair.has('water') && pair.has('lightning')) {
    return { nameTh: 'ช็อตไฟฟ้า (Electro-Charged)', damageMultiplier: 1.15, appliesShock: true };
  }
  if (pair.has('water') && pair.has('earth')) {
    return { nameTh: 'งอกงาม (Bloom AoE)', damageMultiplier: 1.1, aoeBonusMultiplier: 0.75 };
  }

  // 4. Lightning specific pairs
  if (pair.has('lightning') && pair.has('ice')) {
    return { nameTh: 'นำยิ่งยวด (Superconduct AoE)', damageMultiplier: 1.15, aoeBonusMultiplier: 0.75 };
  }
  if (pair.has('lightning') && pair.has('earth')) {
    return { nameTh: 'เร่งปฏิกิริยา (Quicken x1.35)', damageMultiplier: 1.35 };
  }

  // 5. Earth + Ice specific pair
  if (pair.has('earth') && pair.has('ice')) {
    return { nameTh: 'ผลึกเหมันต์แตก (Shatter x1.4)', damageMultiplier: 1.4 };
  }

  // 6. Wind + Any (Swirl)
  if (pair.has('wind')) {
    const other = aura === 'wind' ? trigger : aura;
    return {
      nameTh: `กระจายธาตุ${ELEMENTS[other].nameTh} (Swirl AoE)`,
      damageMultiplier: 1.0,
      aoeBonusMultiplier: 0.65,
      swirlElement: other,
    };
  }

  // 7. Generic catch-alls (Dark + Other, Light + Other)
  if (pair.has('dark')) {
    return { nameTh: 'สุริยคราสเงา (Void True DMG)', damageMultiplier: 1.1, trueDamageMultiplier: 0.35 };
  }
  if (pair.has('light')) {
    return { nameTh: 'แสงหักเหดารา (Radiant Prism)', damageMultiplier: 1.15, trueDamageMultiplier: 0.25 };
  }
  return null;
}

function createRuntimeHero(
  def: CharacterDefinition,
  level: number,
  loadout: HeroEquipmentLoadout | undefined,
  equipmentBag: EquipmentItem[],
  eidolonLevel = 0,
  equippedWeapon?: OwnedWeaponItem | null,
  bondLevel = 1,
): HeroRuntimeState {
  const stats = computeHeroTotalStats(def, level, loadout, equipmentBag, eidolonLevel, equippedWeapon, bondLevel);
  const startStacks = def.id === 'mordred' && level >= 20 ? 2 : 0;
  const isDps =
    def.path === 'striker' ||
    def.path === 'marksman' ||
    def.path === 'arcanist' ||
    def.path === 'reaver';
  const c1GaugeBonus = eidolonLevel >= 1 && !isDps ? 1500 : 0;
  const startGauge =
    (def.id === 'fenris' && level >= 20
      ? 9500
      : def.id === 'seraphine' && level >= 20
        ? 2500
        : 0) + c1GaugeBonus;
  const baseStartEnergy =
    def.id === 'aurora' && level >= 20
      ? Math.min(def.ultimate.maxEnergy, 60)
      : 30;
  const startEnergy = Math.min(
    def.ultimate.maxEnergy,
    baseStartEnergy + (eidolonLevel >= 1 ? 20 : 0),
  );
  const deathSaveReady =
    (def.id === 'caleb' && level >= 20) || (def.path === 'warden' && eidolonLevel >= 6);

  return {
    id: def.id,
    level,
    hp: stats.hp,
    maxHp: stats.hp,
    atk: stats.atk,
    def: stats.def,
    speed: stats.speed,
    critRate: stats.critRate + (eidolonLevel >= 1 && isDps ? 0.1 : 0),
    critDmg: stats.critDmg,
    breakEffect: stats.breakEffect,
    energyRegen: stats.energyRegen,
    energy: startEnergy,
    maxEnergy: def.ultimate.maxEnergy,
    talentStacks: startStacks,
    maxTalentStacks: def.talent.maxStacks,
    atkBuffPct: 0,
    atkBuffTurns: 0,
    critBuffPct: 0,
    critDmgBuffPct: 0,
    critDmgBuffTurns: 0,
    dmgBonusPct: 0,
    nextUltDmgBonusPct: 0,
    shieldHp: 0,
    deathSaveReady,
    berserkTurns: 0,
    stunnedTurns: 0,
    actionGauge: startGauge,
    alive: true,
  };
}

function createRuntimeEnemy(
  def: EnemyDefinition,
  uid: string,
  scale: number,
  displayName?: string,
  initialGauge = 0,
): EnemyRuntimeState {
  const maxHp = Math.round(280 * def.hpMult * scale);
  return {
    id: uid,
    nameTh: displayName ?? def.nameTh,
    element: def.element,
    weaknesses: [...def.weaknesses],
    colorHex: def.colorHex,
    eyeHex: def.eyeHex,
    size: def.size,
    pixelSprite: def.pixelSprite,
    isBoss: Boolean(def.isBoss),
    bossMechanicId: def.bossMechanicId,
    hp: maxHp,
    maxHp,
    shieldHp: 0,
    toughness: def.toughness,
    maxToughness: def.toughness,
    isBroken: false,
    stunnedTurns: 0,
    elementalAura: null,
    chargingUltimate: false,
    chargeWarningTh: null,
    damageReductionPct: 0,
    reflectMode: false,
    lockedTargetHeroId: null,
    sinStacks: 0,
    bossTurnCounter: 0,
    atk: Math.round(35 * def.atkMult * Math.sqrt(scale)),
    def: Math.round(18 * def.defMult * Math.sqrt(scale)),
    speed: def.speed,
    actionGauge: initialGauge,
    dots: [],
    alive: true,
  };
}

class CombatEngine {
  private listeners = new Set<StateListener>();
  private visualListeners = new Set<VisualListener>();
  private callbacks: CombatCallbacks = {};

  private wave = 1;
  private stageIndex = 0;
  private isBossChallenge = false;
  private combatMode: CombatMode = 'campaign';
  private activeTrialHeroId: string | null = null;
  private activeAstreaStoryStageId: 'astrea_q1' | 'astrea_q2' | 'astrea_q3' | 'astrea_q4' | null = null;
  private activeAuroraStoryStageId: 'aurora_q1' | 'aurora_q2' | 'aurora_q3' | null = null;
  private doomsdayClock: number | null = null;
  private starlightPrisonHeroId: string | null = null;
  private starlightPrisonBreaksLeft = 0;
  private activeRiftFloor = 1;
  private activeRiftHalf: 1 | 2 = 1;
  private activeRiftTeamBIds: string[] = [];
  private activeRiftBuffId: RiftBuffId | null = null;
  private riftAnyHeroDied = false;
  private campfireBuffBattles = 0;
  private activeLabyrinthRoom = 1;
  private activeLabyrinthBlessings: LabyrinthBlessingId[] = [];
  private activeArtifactDungeonId: ArtifactDungeonId = 'solar_astral_sanctum';
  private activeArtifactDungeonTier: ArtifactDungeonTier = 1;
  private campaignDifficulty: CampaignDifficulty = 'normal';
  private activeTowerId: 'main' | FactionId = 'main';
  private activeTowerFloor = 1;
  private activeTowerAnomaly: TowerAnomalyId | null = null;
  private activeTowerAnomalyTitle: string | null = null;
  private towerTurnsUsed = 0;
  private towerAnyHeroDied = false;
  private activeRaidBossIndex = 0;
  private activeRaidDifficulty = 30;
  private raidScoreMult = 1.0;
  private raidBossTurnsRemaining = 15;
  private raidTotalDamage = 0;
  private energySuppressTurns = 0;
  private reactionAmpTurns = 0;
  private abyssalZoneTurns = 0;
  private primordialDomainTurns = 0;
  private fieldReactionCount = 0;
  private starfallMarkedEnemyIds = new Set<string>();
  private eclipseRiftMarkedEnemyIds = new Map<string, number>();
  private turn = 0;
  private sp = INITIAL_SP;
  private combatSpeed: 1 | 2 | 3 = 1;
  private autoUltimate = true;
  private cutinEnabled = performanceSettings.getSnapshot().cutinEnabled;
  private activeUltimateCutin: { heroId: string; startedAt: number; durationMs: number } | null = null;
  private pendingCutinHeroId: string | null = null;
  private cutinTimerMs = 0;
  private activeActorId: string | null = null;
  private activeActorName = 'ลูเซียนา';
  private activeActorIsHero = true;
  private activeActorIsUltimate = false;
  private battleStatsMap: Record<string, HeroBattleStat> = {};
  private battleStartTurn = 0;
  private hero4pcSets: Record<string, Set<string>> = {};
  private voidStalkerStacks: Record<string, number> = {};
  private paused = false;
  private externalPause = false;
  private latestActionBanner: CombatSnapshot['latestActionBanner'] = null;
  private bannerIdCounter = 1;

  private heroLevels: Record<string, number> = Object.fromEntries(PLAYABLE_CHARACTERS.map((c) => [c.id, 1]));
  private heroBondLevels: Record<string, number> = {};
  private heroEidolons: Record<string, number> = Object.fromEntries(PLAYABLE_CHARACTERS.map((c) => [c.id, 0]));
  private heroSkillLevels: Record<string, HeroSkillLevels> = Object.fromEntries(
    PLAYABLE_CHARACTERS.map((c) => [c.id, createDefaultSkillLevels()]),
  );
  private heroEquipment: Record<string, HeroEquipmentLoadout> = {};
  private equipmentBag: EquipmentItem[] = [];
  private heroEquippedWeapons: Record<string, string | null> = {};
  private weaponBag: OwnedWeaponItem[] = [];
  private activeFormationIds: string[] = [];

  private heroes: HeroRuntimeState[] = [];
  private enemies: EnemyRuntimeState[] = [];
  private logs: CombatLogEntry[] = [];

  private ultimateQueue: string[] = [];
  private followUpQueue: string[] = [];

  private actionTimerMs = 0;
  private nextLogId = 1;
  private nextVisualId = 1;
  private summonCounter = 1;
  private snapshot: CombatSnapshot;

  constructor() {
    this.rebuildActiveHeroes(true);
    this.spawnWave(1, false);
    this.pushLog('system', 'เริ่มการต่อสู้ บทที่ 1 ด่าน 1-1! (ทีม 5★ จาก 4 ฝ่ายพร้อมรบ)');
    this.snapshot = this.buildSnapshot();
  }

  setCallbacks(callbacks: CombatCallbacks): void {
    this.callbacks = callbacks;
  }

  setExternalPause(paused: boolean): void {
    if (this.externalPause === paused) return;
    this.externalPause = paused;
    this.emit();
  }

  setCampfireBuffBattles(count: number): void {
    this.campfireBuffBattles = Math.max(0, count);
  }

  isExternalPaused(): boolean {
    return this.externalPause;
  }

  private setActionBanner(
    kind: 'skill' | 'ultimate' | 'talent' | 'break' | 'reaction',
    text: string,
  ): void {
    this.latestActionBanner = { id: this.bannerIdCounter++, kind, text };
  }

  subscribe = (listener: StateListener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  subscribeVisuals = (listener: VisualListener): (() => void) => {
    this.visualListeners.add(listener);
    return () => this.visualListeners.delete(listener);
  };

  getSnapshot = (): CombatSnapshot => {
    return this.snapshot;
  };

  private buildActionOrder(): ActionOrderEntry[] {
    const entries: ActionOrderEntry[] = [];

    this.getAliveHeroes().forEach((h) => {
      const def = CHARACTER_MAP[h.id];
      if (!def) return;
      entries.push({
        id: h.id,
        nameTh: def.name,
        isHero: true,
        cssColor: def.cssColor,
        av: Math.max(0, Math.ceil((ACTION_THRESHOLD - h.actionGauge) / Math.max(1, h.speed))),
        speed: h.speed,
      });
    });

    this.getAliveEnemies().forEach((e) => {
      entries.push({
        id: e.id,
        nameTh: e.nameTh.replace('[BOSS] ', ''),
        isHero: false,
        cssColor: `#${e.colorHex.toString(16).padStart(6, '0')}`,
        av: Math.max(0, Math.ceil((ACTION_THRESHOLD - e.actionGauge) / Math.max(1, e.speed))),
        speed: e.speed,
      });
    });

    entries.sort((a, b) => (a.av !== b.av ? a.av - b.av : a.isHero ? -1 : 1));

    // If an Ultimate Cut-in is active or queued, insert that hero at the very top with ULTIMATE badge!
    const ultHeroId = this.activeUltimateCutin?.heroId ?? this.ultimateQueue[0];
    if (ultHeroId && CHARACTER_MAP[ultHeroId]) {
      const def = CHARACTER_MAP[ultHeroId];
      const h = this.heroes.find((hero) => hero.id === ultHeroId);
      const filtered = entries.filter((e) => e.id !== ultHeroId);
      filtered.unshift({
        id: ultHeroId,
        nameTh: def.name,
        isHero: true,
        cssColor: def.cssColor,
        av: 0,
        speed: h?.speed ?? def.baseStats.speed,
        isUltimateInterrupt: true,
      });
      return filtered.slice(0, 6);
    }

    return entries.slice(0, 6);
  }

  private buildSnapshot(): CombatSnapshot {
    const stage = CAMPAIGN_STAGES[this.stageIndex] ?? CAMPAIGN_STAGES[0];
    const raidBoss = WEEKLY_RAID_BOSSES[this.activeRaidBossIndex] ?? WEEKLY_RAID_BOSSES[0];
    return {
      combatMode: this.combatMode,
      trialHeroId: this.combatMode === 'trial' ? this.activeTrialHeroId : null,
      towerLabel:
        this.combatMode === 'tower'
          ? `${this.activeTowerId === 'main' ? 'หอคอยแกนกลาง' : 'หอคอยฝ่าย'} ชั้น ${this.activeTowerFloor}`
          : null,
      towerAnomalyTitle: this.combatMode === 'tower' ? this.activeTowerAnomalyTitle : null,
      towerTurnsUsed: this.towerTurnsUsed,
      raidBossName: this.combatMode === 'raid' ? `${raidBoss.nameTh} (Lv.${this.activeRaidDifficulty})` : null,
      raidBossTurnsRemaining: this.raidBossTurnsRemaining,
      raidTotalDamage: this.raidTotalDamage,
      wave: this.wave,
      stageIndex: this.stageIndex,
      stageCode: stage.code,
      chapter: stage.chapter,
      isBossChallenge: this.isBossChallenge,
      parallelRiftFloor: this.combatMode === 'parallel_rift' ? this.activeRiftFloor : undefined,
      parallelRiftHalf: this.combatMode === 'parallel_rift' ? this.activeRiftHalf : undefined,
      battleBgOverride: this.computeBattleBgOverride(stage),
      doomsdayClock: this.doomsdayClock,
      starlightPrisonHeroId: this.starlightPrisonHeroId,
      starlightPrisonBreaksLeft: this.starlightPrisonBreaksLeft,
      energySuppressTurns: this.energySuppressTurns,
      turn: this.turn,
      sp: this.sp,
      maxSp: MAX_SP,
      combatSpeed: this.combatSpeed,
      autoUltimate: this.autoUltimate,
      cutinEnabled: this.cutinEnabled,
      activeUltimateCutin: this.activeUltimateCutin ? { ...this.activeUltimateCutin } : null,
      activeActorId: this.activeActorId,
      activeActorName: this.activeActorName,
      activeActorIsHero: this.activeActorIsHero,
      activeActorIsUltimate: this.activeActorIsUltimate,
      actionOrder: this.buildActionOrder(),
      paused: this.paused,
      latestActionBanner: this.latestActionBanner ? { ...this.latestActionBanner } : null,
      heroes: this.heroes.map((h) => ({ ...h })),
      enemies: this.enemies.map((e) => ({
        ...e,
        weaknesses: [...e.weaknesses],
        dots: e.dots.map((d) => ({ ...d })),
      })),
      logs: [...this.logs],
    };
  }

  private emit(): void {
    this.snapshot = this.buildSnapshot();
    this.listeners.forEach((l) => l());
  }

  private emitVisual(event: Omit<CombatVisualEvent, 'id'>): void {
    if (event.kind === 'weakness_break') this.callbacks.onWeaknessBreak?.();
    if (event.kind === 'elemental_reaction') this.callbacks.onElementalReaction?.();
    const fullEvent: CombatVisualEvent = { ...event, id: this.nextVisualId++ };
    this.visualListeners.forEach((l) => l(fullEvent));
  }

  private pushLog(kind: CombatLogKind, message: string): void {
    this.logs.unshift({ id: this.nextLogId++, turn: this.turn, kind, message });
    if (this.logs.length > MAX_LOGS) this.logs.length = MAX_LOGS;
  }

  syncFromStore(params: {
    stageIndex: number;
    heroLevels: Record<string, number>;
    heroEidolons: Record<string, number>;
    heroSkillLevels: Record<string, HeroSkillLevels>;
    heroEquipment: Record<string, HeroEquipmentLoadout>;
    equipmentBag: EquipmentItem[];
    heroEquippedWeapons?: Record<string, string | null>;
    weaponBag?: OwnedWeaponItem[];
    formation: (string | null)[];
  }): void {
    this.heroLevels = { ...this.heroLevels, ...params.heroLevels };
    this.heroEidolons = { ...this.heroEidolons, ...params.heroEidolons };
    this.heroSkillLevels = { ...this.heroSkillLevels, ...params.heroSkillLevels };
    this.heroEquipment = params.heroEquipment;
    this.equipmentBag = params.equipmentBag;
    if (params.heroEquippedWeapons) {
      this.heroEquippedWeapons = params.heroEquippedWeapons;
    }
    if (params.weaponBag) {
      this.weaponBag = params.weaponBag;
    }

    const validIds = params.formation.filter((id): id is string => Boolean(id && CHARACTER_MAP[id]));
    const nextFormation = validIds;
    const formationChanged =
      nextFormation.length !== this.activeFormationIds.length ||
      nextFormation.some((id, i) => id !== this.activeFormationIds[i]);

    this.activeFormationIds = nextFormation;
    if (this.combatMode !== 'trial') {
      this.rebuildActiveHeroes(formationChanged);
    }

    if (params.stageIndex !== this.stageIndex && !this.isBossChallenge) {
      this.stageIndex = Math.max(0, Math.min(CAMPAIGN_STAGES.length - 1, params.stageIndex));
      this.wave = 1;
      this.energySuppressTurns = 0;
      this.spawnWave(1, false);
      const st = CAMPAIGN_STAGES[this.stageIndex];
      this.pushLog('system', `ย้ายสนามรบไปยัง บทที่ ${st.chapter} ด่าน ${st.code}: ${st.nameTh}`);
    }

    this.emit();
  }

  startBossChallenge(stageIndex: number): void {
    const clamped = Math.max(0, Math.min(CAMPAIGN_STAGES.length - 1, stageIndex));
    this.stageIndex = clamped;
    this.combatMode = 'campaign';
    this.isBossChallenge = true;
    soundEngine.setBossMode(true);
    this.energySuppressTurns = 0;
    this.reactionAmpTurns = 0;
    this.abyssalZoneTurns = 0;
    this.primordialDomainTurns = 0;
    this.fieldReactionCount = 0;
    this.starfallMarkedEnemyIds.clear();
    this.wave = 1;
    this.ultimateQueue = [];
    this.followUpQueue = [];
    this.rebuildActiveHeroes(true);
    this.resetBattleStats();
    const hasVulcanStart4Sp = this.heroes.some((h) => hasPassive(h, 'vulcan_p1_start_4sp'));
    this.sp = hasVulcanStart4Sp ? 4 : INITIAL_SP;
    this.spawnWave(1, true);
    const stage = CAMPAIGN_STAGES[this.stageIndex];
    this.pushLog('system', `⚔️ ท้าทายบอสด่าน ${stage.code}: ${stage.bossNameTh}! (SP ${this.sp}/${MAX_SP})`);
    this.emit();
  }

  startTrialBattle(heroId: string): void {
    const def = CHARACTER_MAP[heroId];
    if (!def) return;
    const sigWeaponDef = SIGNATURE_WEAPONS_5STAR.find((w) => w.signatureCharacterId === heroId);
    const trialWeapon: OwnedWeaponItem | null = sigWeaponDef
      ? { uid: `trial_wpn_${heroId}`, weaponId: sigWeaponDef.id, level: 80, refinement: 1 }
      : null;

    this.combatMode = 'trial';
    this.activeTrialHeroId = heroId;
    this.isBossChallenge = false;
    this.energySuppressTurns = 0;
    this.ultimateQueue = [];
    this.followUpQueue = [];
    this.cutinEnabled = true;
    this.sp = MAX_SP;
    soundEngine.setBossMode(false);

    const trialHero = createRuntimeHero(def, 80, undefined, [], 0, trialWeapon);
    if (heroId === 'astrea') {
      trialHero.energy = trialHero.maxEnergy;
      this.ultimateQueue.push(heroId);
    }
    // Start with 100% Energy so the player can unleash the 2D Ultimate Cut-in immediately!
    trialHero.energy = trialHero.maxEnergy;
    this.heroes = [trialHero];
    if (this.autoUltimate) {
      this.ultimateQueue.push(trialHero.id);
    }

    const pool = CHAPTER_ENEMIES[1];
    const targetA = createRuntimeEnemy(pool[0], `trial_dummy_${heroId}_1`, 2.6, 'หุ่นจำลองดาราจักร I', 0);
    const targetB = createRuntimeEnemy(pool[1], `trial_dummy_${heroId}_2`, 2.8, 'หุ่นจำลองดาราจักร II', 1400);
    targetA.weaknesses = [def.element];
    targetB.weaknesses = [def.element];
    this.enemies = [targetA, targetB];

    this.setActionBanner(
      'ultimate',
      `เวทีประลองดารา: ทดลอง ${def.name} Lv.80 + ${sigWeaponDef?.name ?? 'อาวุธประจำตัว'} (R1)`,
    );
    this.pushLog('system', `🌟 เริ่มเวทีประลองดารา: ${def.name} Lv.80 พร้อมอาวุธประจำตัว R1!`);
    this.emit();
  }

  private computeBattleBgOverride(stage: { chapter: ChapterId; stageInChapter: number }): string | null {
    if (this.combatMode === 'parallel_rift') return './assets/backgrounds/bg_parallel_rift.png';
    if (this.combatMode === 'aurora_story') return './assets/backgrounds/bg_chronos_tower.png';
    if (stage.chapter === 8) {
      const hollow = this.enemies.find((e) => e.bossMechanicId === 'hollow_empress');
      if (hollow && (hollow.bossPhase ?? 1) === 2) {
        return './assets/backgrounds/bg_shattered_mirror_p2.png';
      }
      if (stage.stageInChapter >= 6) {
        return './assets/backgrounds/bg_shattered_mirror_p1.png';
      }
      return './assets/backgrounds/bg_abyssal_trench.png';
    }
    return null;
  }

  /**
   * Starts 1 of the 3 Aurora Story Quest stages ("เข็มนาฬิกาที่ห้ามเดิน") with Trial Aurora Lv.80!
   */
  startAuroraStoryBattle(stageId: 'aurora_q1' | 'aurora_q2' | 'aurora_q3'): void {
    const auroraDef = CHARACTER_MAP['aurora'];
    if (!auroraDef) return;
    this.combatMode = 'aurora_story';
    this.activeAuroraStoryStageId = stageId;
    this.isBossChallenge = stageId === 'aurora_q3';
    this.doomsdayClock = null;
    this.starlightPrisonHeroId = null;
    this.starlightPrisonBreaksLeft = 0;
    this.ultimateQueue = [];
    this.followUpQueue = [];
    this.sp = MAX_SP;
    soundEngine.setBossMode(stageId === 'aurora_q3');

    this.rebuildActiveHeroes(true);
    const trialAurora = createRuntimeHero(auroraDef, 80, undefined, [], 0, null);
    trialAurora.energy = trialAurora.maxEnergy;
    const rest = this.heroes.filter((h) => h.id !== 'aurora').slice(0, 3);
    this.heroes = [trialAurora, ...rest];
    this.ultimateQueue.push('aurora');

    const pool = CHAPTER_ENEMIES[8];
    const idx = Number(stageId.slice(-1)) || 1;
    const scale = 1.4 + idx * 0.35;
    this.enemies = pool.slice(0, idx === 3 ? 3 : 2).map((e, i) =>
      createRuntimeEnemy(e, `${stageId}_e${i}`, scale, idx === 2 ? `ปีศาจความทรงจำ ${i + 1}` : e.nameTh, 2200 + i * 900),
    );
    this.battleStatsMap = {};
    this.battleStartTurn = this.turn;
    this.setActionBanner('ultimate', `⏳ เควสต์ตำนานออโรรา ด่าน ${idx}/3 (Trial ออโรรา Lv.80 เข้าร่วม!)`);
    this.emit();
  }

  /**
   * Starts 1 of the 4 Astrea Story Quest stages ("บทตำนานปฐมเทพี: ลำนำแห่งวงโคจรที่ศูนย์").
   * Automatically deploys a Lv.80 Trial Astrea (with wpn_astrea R1 & 100% Energy) in the party!
   */
  startAstreaStoryBattle(stageId: 'astrea_q1' | 'astrea_q2' | 'astrea_q3' | 'astrea_q4'): void {
    const astreaDef = CHARACTER_MAP['astrea'];
    if (!astreaDef) return;
    const astreaWpn: OwnedWeaponItem = {
      uid: 'trial_wpn_astrea_story',
      weaponId: 'wpn_astrea',
      level: 80,
      refinement: 1,
    };

    this.combatMode = 'astrea_story';
    this.activeAstreaStoryStageId = stageId;
    this.isBossChallenge = stageId === 'astrea_q4';
    this.energySuppressTurns = 0;
    this.reactionAmpTurns = 0;
    this.abyssalZoneTurns = 0;
    this.primordialDomainTurns = 0;
    this.fieldReactionCount = 0;
    this.starfallMarkedEnemyIds.clear();
    this.ultimateQueue = [];
    this.followUpQueue = [];
    this.cutinEnabled = performanceSettings.getSnapshot().cutinEnabled;
    this.sp = MAX_SP;
    soundEngine.setBossMode(stageId === 'astrea_q4');

    // Build player's current heroes (up to 3) + auto-include Trial Astrea Lv.80 at 100% Energy!
    this.rebuildActiveHeroes(true);
    const trialAstrea = createRuntimeHero(astreaDef, 80, undefined, [], 0, astreaWpn);
    trialAstrea.energy = trialAstrea.maxEnergy;
    const withoutAstrea = this.heroes.filter((h) => h.id !== 'astrea').slice(0, 3);
    this.heroes = [trialAstrea, ...withoutAstrea];
    this.ultimateQueue.push('astrea');

    const ch7Pool = CHAPTER_ENEMIES[7];
    const stageIdx = Number(stageId.slice(-1)) || 1;
    const scale = 1.6 + stageIdx * 0.45;
    if (stageId === 'astrea_q4') {
      const nox = CHAPTER_BOSSES[7];
      const bossRuntime = createRuntimeEnemy(nox, 'astrea_q4_nox', scale * 0.85, `${nox.nameTh} (ร่างเงา)`, 3500);
      bossRuntime.bossPhase = 1;
      this.enemies = [bossRuntime];
    } else {
      this.enemies = ch7Pool.slice(0, 3).map((eDef, idx) =>
        createRuntimeEnemy(eDef, `${stageId}_e_${idx}`, scale, eDef.nameTh, 2000 + idx * 1200),
      );
    }

    this.battleStatsMap = {};
    this.battleStartTurn = this.turn;
    this.setActionBanner('ultimate', '✦ บทตำนานปฐมเทพี: แอสเทรียร่วมต่อสู้ในทีม!');
    this.pushLog('system', `✦ [เควสต์ปฐมเทพี] แอสเทรีย (Trial Lv.80) เข้าร่วมทีมพร้อมพลังงานเต็ม 100%!`);
    this.emit();
  }

  /**
   * Starts a 2-Team Parallel Rift Endgame challenge (Half 1 Team A -> Half 2 Team B).
   */
  startParallelRiftBattle(floor: number, teamAIds: string[], teamBIds: string[]): void {
    const spec = PARALLEL_RIFT_FLOORS.find((f) => f.floor === floor) ?? PARALLEL_RIFT_FLOORS[0];
    this.combatMode = 'parallel_rift';
    this.activeRiftFloor = spec.floor;
    this.activeRiftHalf = 1;
    this.activeRiftTeamBIds = [...teamBIds];
    this.activeRiftBuffId = spec.buffId;
    this.riftAnyHeroDied = false;
    this.isBossChallenge = spec.halfA.isBoss;
    this.energySuppressTurns = 0;
    this.reactionAmpTurns = 0;
    this.abyssalZoneTurns = 0;
    this.primordialDomainTurns = 0;
    this.fieldReactionCount = 0;
    this.starfallMarkedEnemyIds.clear();
    this.ultimateQueue = [];
    this.followUpQueue = [];
    this.sp = INITIAL_SP;
    soundEngine.setBossMode(spec.halfA.isBoss);

    this.deployCustomRiftParty(teamAIds, spec.buffId);
    this.spawnRiftHalfEnemies(spec.halfA, `rift_${spec.floor}_a`);
    this.battleStatsMap = {};
    this.battleStartTurn = this.turn;
    this.setActionBanner('ultimate', `🌀 รอยแยกคู่ขนาน ชั้น ${spec.floor} — ห้องมิติที่ 1 (ทีม A)`);
    this.pushLog('system', `🌀 [รอยแยกคู่ขนาน ชั้น ${spec.floor}] ห้องมิติที่ 1 (ทีม A) · บัฟ: ${spec.buffTitleTh}`);
    this.emit();
  }

  private deployCustomRiftParty(heroIds: string[], buffId: RiftBuffId | null): void {
    const validIds = heroIds.filter((id) => Boolean(CHARACTER_MAP[id])).slice(0, 4);
    this.heroes = validIds.map((id) => {
      const def = CHARACTER_MAP[id];
      const equippedUid = this.heroEquippedWeapons[id];
      const wpn = equippedUid ? this.weaponBag.find((w) => w.uid === equippedUid) ?? null : null;
      const runtime = createRuntimeHero(
        def,
        this.heroLevels[id] ?? 1,
        this.heroEquipment[id],
        this.equipmentBag,
        this.heroEidolons[id] ?? 0,
        wpn,
      );
      if (buffId === 'shield_heal_amp') {
        runtime.shieldHp = Math.round(runtime.maxHp * 0.25);
      }
      return runtime;
    });
  }

  private spawnRiftHalfEnemies(
    half: { chapter: ChapterId; isBoss: boolean; enemyScale: number },
    prefix: string,
  ): void {
    const pool = CHAPTER_ENEMIES[half.chapter] ?? CHAPTER_ENEMIES[1];
    if (half.isBoss) {
      const bossDef = CHAPTER_BOSSES[half.chapter] ?? CHAPTER_BOSSES[1];
      const boss = createRuntimeEnemy(bossDef, `${prefix}_boss`, half.enemyScale, bossDef.nameTh, 3000);
      if (boss.bossMechanicId === 'nox_aeternum') boss.bossPhase = 1;
      const guard = createRuntimeEnemy(pool[0], `${prefix}_g1`, half.enemyScale * 0.72, pool[0].nameTh, 1800);
      this.enemies = [boss, guard];
    } else {
      this.enemies = pool.slice(0, 3).map((eDef, idx) =>
        createRuntimeEnemy(eDef, `${prefix}_e${idx}`, half.enemyScale, eDef.nameTh, 1800 + idx * 1000),
      );
    }
  }

  exitTrialBattle(): void {
    if (this.combatMode !== 'trial') return;
    this.combatMode = 'campaign';
    this.activeTrialHeroId = null;
    this.ultimateQueue = [];
    this.followUpQueue = [];
    this.rebuildActiveHeroes(true);
    this.spawnWave(1, false);
    this.pushLog('system', 'ออกจากเวทีประลองดารา กลับสู่การฟาร์มเนื้อเรื่อง');
    this.emit();
  }

  setCampaignDifficulty(mode: CampaignDifficulty): void {
    if (this.campaignDifficulty === mode) return;
    this.campaignDifficulty = mode;
    if (this.combatMode === 'campaign') {
      this.rebuildActiveHeroes(true);
      this.spawnWave(1, false);
    }
    this.emit();
  }

  startExplorationEncounter(chapter: ChapterId, isBoss: boolean): void {
    const stageIdx = Math.max(0, Math.min(CAMPAIGN_STAGES.length - 1, (chapter - 1) * 10 + (isBoss ? 9 : 2)));
    this.stageIndex = stageIdx;
    this.combatMode = 'exploration';
    this.isBossChallenge = isBoss;
    this.energySuppressTurns = 0;
    this.ultimateQueue = [];
    this.followUpQueue = [];
    this.rebuildActiveHeroes(true);
    this.resetBattleStats();
    this.sp = INITIAL_SP;
    soundEngine.setBossMode(isBoss);
    this.spawnWave(1, isBoss);
    this.pushLog('system', isBoss ? `⚔️ ปะทะบอสโซน บทที่ ${chapter}!` : `⚔️ ปะทะศัตรูลาดตระเวนในโซน บทที่ ${chapter}!`);
    this.emit();
  }

  startLabyrinthRoom(
    room: number,
    kind: 'combat' | 'elite' | 'boss',
    blessings: LabyrinthBlessingId[],
    carryState?: Record<string, { hpPct: number; energy: number }>,
  ): void {
    this.combatMode = 'labyrinth';
    this.activeLabyrinthRoom = room;
    this.activeLabyrinthBlessings = [...blessings];
    this.isBossChallenge = kind === 'boss';
    this.energySuppressTurns = 0;
    this.ultimateQueue = [];
    this.followUpQueue = [];
    this.rebuildActiveHeroes(true);
    this.resetBattleStats();
    this.sp = INITIAL_SP;
    soundEngine.setBossMode(kind === 'boss');

    const has = (b: LabyrinthBlessingId) => blessings.includes(b);

    // Apply Roguelike Blessings + Carry-Over HP% & Energy across Labyrinth rooms!
    this.heroes.forEach((h) => {
      if (has('atk_overdrive')) h.atk = Math.round(h.atk * 1.25);
      if (has('crit_mastery')) {
        h.critRate = Math.min(1, h.critRate + 0.18);
        h.critDmg += 0.3;
      }
      if (has('speed_wind')) h.speed += 18;
      if (has('break_shatter')) h.breakEffect += 0.5;
      if (has('energy_surge')) h.energyRegen = Number((h.energyRegen + 0.3).toFixed(3));
      if (has('aegis_start')) {
        h.shieldHp = Math.max(h.shieldHp, Math.round(h.maxHp * 0.25));
      }

      const carry = carryState?.[h.id];
      if (carry) {
        if (carry.hpPct <= 0) {
          h.hp = 0;
          h.alive = false;
        } else {
          h.hp = Math.max(1, Math.round(h.maxHp * Math.min(1, carry.hpPct)));
          h.energy = Math.min(h.maxEnergy, Math.max(0, Math.round(carry.energy)));
        }
      }
    });

    const chapterKey = (((room - 1) % 4) + 1) as 1 | 2 | 3 | 4;
    const scale = 1.05 + (room - 1) * 0.26 + (kind === 'elite' ? 0.2 : kind === 'boss' ? 0.45 : 0);
    const pool = CHAPTER_ENEMIES[chapterKey];

    if (kind === 'boss') {
      const bossDef = CHAPTER_BOSSES[4];
      const boss = createRuntimeEnemy(
        bossDef,
        `lab_boss_${room}`,
        scale,
        `[BOSS เขาวงกต] ${bossDef.nameTh}`,
        0,
      );
      const guard = createRuntimeEnemy(pool[0], `lab_guard_${room}`, scale * 0.85, pool[0].nameTh, 1400);
      this.enemies = [boss, guard];
    } else if (kind === 'elite') {
      const bossDef = CHAPTER_BOSSES[chapterKey];
      const elite = createRuntimeEnemy(
        bossDef,
        `lab_elite_${room}`,
        scale * 0.78,
        `[ผู้พิทักษ์แกร่ง] ${bossDef.nameTh}`,
        0,
      );
      const mob = createRuntimeEnemy(pool[1] ?? pool[0], `lab_mob_${room}`, scale * 0.8, pool[0].nameTh, 1300);
      this.enemies = [elite, mob];
    } else {
      this.enemies = pool.slice(0, 3).map((d, idx) =>
        createRuntimeEnemy(d, `lab_c_${room}_${idx}`, scale, `${d.nameTh} (ห้อง ${room})`, idx * 1200),
      );
    }

    this.pushLog('system', `🌀 เข้าสู่เขาวงกตดาราจักร ห้องที่ ${room} (บัฟที่ใช้งาน: ${blessings.length} ใบ)`);
    this.emit();
  }

  startArtifactDungeonBattle(dungeonId: ArtifactDungeonId, tier: ArtifactDungeonTier): void {
    const dungeon = ARTIFACT_DUNGEON_MAP[dungeonId];
    const cfg = ARTIFACT_DUNGEON_TIERS[tier - 1] ?? ARTIFACT_DUNGEON_TIERS[0];

    this.combatMode = 'artifact_dungeon';
    this.activeArtifactDungeonId = dungeonId;
    this.activeArtifactDungeonTier = tier;
    this.isBossChallenge = tier >= 3;
    this.energySuppressTurns = 0;
    this.ultimateQueue = [];
    this.followUpQueue = [];
    this.rebuildActiveHeroes(true);
    this.resetBattleStats();
    const hasVulcanStart4Sp = this.heroes.some((h) => hasPassive(h, 'vulcan_p1_start_4sp'));
    this.sp = hasVulcanStart4Sp ? 4 : INITIAL_SP;
    soundEngine.setBossMode(tier >= 3);

    if (dungeonId === 'solar_astral_sanctum') {
      const ch1Pool = CHAPTER_ENEMIES[1];
      const ch3Pool = CHAPTER_ENEMIES[3];
      const bossDef = tier >= 4 ? CHAPTER_BOSSES[3] : CHAPTER_BOSSES[1];
      const leader = createRuntimeEnemy(
        bossDef,
        `art_boss_${dungeonId}_${tier}`,
        cfg.enemyScale * 0.92,
        `[ผู้พิทักษ์ระดับ ${cfg.roman}] ${bossDef.nameTh}`,
        0,
      );
      const guard1 = createRuntimeEnemy(
        ch1Pool[0],
        `art_m1_${dungeonId}_${tier}`,
        cfg.enemyScale * 0.78,
        `${ch1Pool[0].nameTh} (Lv.${cfg.recommendedLevel})`,
        1100,
      );
      const guard2 = createRuntimeEnemy(
        ch3Pool[0],
        `art_m2_${dungeonId}_${tier}`,
        cfg.enemyScale * 0.78,
        `${ch3Pool[0].nameTh} (Lv.${cfg.recommendedLevel})`,
        2200,
      );
      this.enemies = [leader, guard1, guard2];
    } else {
      const ch4Pool = CHAPTER_ENEMIES[4];
      const ch2Pool = CHAPTER_ENEMIES[2];
      const bossDef = CHAPTER_BOSSES[4];
      const leader = createRuntimeEnemy(
        bossDef,
        `art_boss_${dungeonId}_${tier}`,
        cfg.enemyScale * 0.92,
        `[อสูรเหมันต์ระดับ ${cfg.roman}] ${bossDef.nameTh}`,
        0,
      );
      const guard1 = createRuntimeEnemy(
        ch4Pool[0],
        `art_m1_${dungeonId}_${tier}`,
        cfg.enemyScale * 0.8,
        `${ch4Pool[0].nameTh} (Lv.${cfg.recommendedLevel})`,
        1100,
      );
      const guard2 = createRuntimeEnemy(
        ch2Pool[1] ?? ch4Pool[1] ?? ch4Pool[0],
        `art_m2_${dungeonId}_${tier}`,
        cfg.enemyScale * 0.78,
        `ผู้คุมสุญญากาศ (Lv.${cfg.recommendedLevel})`,
        2200,
      );
      this.enemies = [leader, guard1, guard2];
    }

    this.pushLog(
      'system',
      `🏛️ เข้าสู่ดันเจี้ยนอาร์ติแฟกต์: ${dungeon.nameTh} ระดับ ${cfg.roman} (แนะนำ Lv.${cfg.recommendedLevel})`,
    );
    this.emit();
  }

  startTowerBattle(towerId: 'main' | FactionId, floor: number): void {
    const floorInfo = getMainTowerFloor(floor);
    this.combatMode = 'tower';
    this.activeTowerId = towerId;
    this.activeTowerFloor = floor;
    this.activeTowerAnomaly = floorInfo.anomalyId;
    this.activeTowerAnomalyTitle = `${floorInfo.anomalyTitleTh}: ${floorInfo.anomalyDescTh}`;
    this.towerTurnsUsed = 0;
    this.towerAnyHeroDied = false;
    this.isBossChallenge = floorInfo.isBoss;
    this.energySuppressTurns = 0;
    this.ultimateQueue = [];
    this.followUpQueue = [];
    this.rebuildActiveHeroes(true);
    this.resetBattleStats();
    const hasVulcanStart4Sp = this.heroes.some((h) => hasPassive(h, 'vulcan_p1_start_4sp'));
    this.sp = hasVulcanStart4Sp ? 4 : INITIAL_SP;
    soundEngine.setBossMode(floorInfo.isBoss);

    const chapterKey = (((floor - 1) % 4) + 1) as 1 | 2 | 3 | 4;
    const pool = CHAPTER_ENEMIES[chapterKey];
    if (floorInfo.isBoss) {
      const bossDef = CHAPTER_BOSSES[chapterKey];
      const boss = createRuntimeEnemy(bossDef, `tower_boss_${floor}`, floorInfo.enemyScale, `[BOSS ชั้น ${floor}] ${bossDef.nameTh}`, 0);
      const guard = createRuntimeEnemy(pool[0], `tower_guard_${floor}`, floorInfo.enemyScale * 0.8, pool[0].nameTh, 1400);
      this.enemies = [boss, guard];
    } else {
      this.enemies = pool.map((def, idx) =>
        createRuntimeEnemy(def, `tower_${floor}_${idx}`, floorInfo.enemyScale, `${def.nameTh} (ชั้น ${floor})`, idx * 1200),
      );
    }

    this.pushLog('system', `🗼 เข้าสู่${towerId === 'main' ? 'หอคอยแกนกลาง' : 'หอคอยฝ่าย'} ชั้น ${floor} (${floorInfo.anomalyTitleTh})`);
    this.emit();
  }

  startRaidBattle(bossIndex: number, difficultyLevel: 30 | 50 | 70 | 80): void {
    const bossDef = WEEKLY_RAID_BOSSES[bossIndex % WEEKLY_RAID_BOSSES.length] ?? WEEKLY_RAID_BOSSES[0];
    const diff = RAID_DIFFICULTIES.find((d) => d.level === difficultyLevel) ?? RAID_DIFFICULTIES[0];

    this.combatMode = 'raid';
    this.activeRaidBossIndex = bossIndex % WEEKLY_RAID_BOSSES.length;
    this.activeRaidDifficulty = difficultyLevel;
    this.raidScoreMult = diff.scoreMultiplier;
    this.raidBossTurnsRemaining = 15;
    this.raidTotalDamage = 0;
    this.isBossChallenge = true;
    this.energySuppressTurns = 0;
    this.ultimateQueue = [];
    this.followUpQueue = [];
    this.rebuildActiveHeroes(true);
    this.resetBattleStats();
    const hasVulcanStart4Sp = this.heroes.some((h) => hasPassive(h, 'vulcan_p1_start_4sp'));
    this.sp = hasVulcanStart4Sp ? 4 : INITIAL_SP;
    soundEngine.setBossMode(true);

    // Infinite HP Weekly Raid Boss!
    const INFINITE_HP = 999_999_999;
    this.enemies = [
      {
        id: bossDef.id,
        nameTh: `[RAID] ${bossDef.nameTh}`,
        element: bossDef.element,
        weaknesses: [...bossDef.weaknesses],
        colorHex: bossDef.colorHex,
        eyeHex: bossDef.eyeHex,
        size: 27,
        isBoss: true,
        hp: INFINITE_HP,
        maxHp: INFINITE_HP,
        shieldHp: 0,
        toughness: bossDef.toughness,
        maxToughness: bossDef.toughness,
        isBroken: false,
        stunnedTurns: 0,
        elementalAura: null,
        chargingUltimate: false,
        chargeWarningTh: null,
        damageReductionPct: 0,
        reflectMode: false,
        lockedTargetHeroId: null,
        sinStacks: 0,
        bossTurnCounter: 0,
        atk: Math.round(46 * diff.enemyAtkScale),
        def: Math.round(24 * diff.enemyAtkScale),
        speed: 98,
        actionGauge: 0,
        dots: [],
        alive: true,
      },
    ];

    this.pushLog('system', `🌌 เริ่มศึกบอสเรดรายสัปดาห์: ${bossDef.nameTh} (Lv.${difficultyLevel} · 15 เทิร์นบอส)`);
    this.emit();
  }

  syncHeroBondLevels(levels: Record<string, number>): void {
    this.heroBondLevels = { ...levels };
    this.rebuildActiveHeroes(false);
    this.emit();
  }

  startDragonRaidBattle(): void {
    const dragonDef = CHAPTER_BOSSES[6];
    this.combatMode = 'dragon_raid';
    this.raidBossTurnsRemaining = DRAGON_RAID_MAX_TURNS;
    this.raidTotalDamage = 0;
    this.isBossChallenge = true;
    this.energySuppressTurns = 0;
    this.ultimateQueue = [];
    this.followUpQueue = [];
    this.rebuildActiveHeroes(true);
    this.resetBattleStats();
    const hasVulcanStart4Sp = this.heroes.some((h) => hasPassive(h, 'vulcan_p1_start_4sp'));
    this.sp = hasVulcanStart4Sp ? 4 : INITIAL_SP;
    soundEngine.setBossMode(true);

    const INFINITE_HP = 999_999_999;
    this.enemies = [
      {
        id: dragonDef.id,
        nameTh: `[บอสโลก] ${dragonDef.nameTh}`,
        element: dragonDef.element,
        weaknesses: [...dragonDef.weaknesses],
        colorHex: dragonDef.colorHex,
        eyeHex: dragonDef.eyeHex,
        size: 30,
        isBoss: true,
        bossMechanicId: 'astral_dragon',
        hp: INFINITE_HP,
        maxHp: INFINITE_HP,
        shieldHp: 0,
        atk: 118,
        def: 52,
        speed: 96,
        toughness: 280,
        maxToughness: 280,
        isBroken: false,
        stunnedTurns: 0,
        elementalAura: null,
        dots: [],
        alive: true,
        actionGauge: 0,
        bossTurnCounter: 0,
        damageReductionPct: 0,
        chargingUltimate: false,
        chargeWarningTh: null,
        lockedTargetHeroId: null,
        sinStacks: 0,
        reflectMode: false,
      },
    ];
    this.pushLog('system', `🐉 เข้าสู่ศึกบอสโลก: ${dragonDef.nameTh} (HP ไม่จำกัด · ${DRAGON_RAID_MAX_TURNS} เทิร์น)!`);
    this.emit();
  }

  private completeDragonRaidAndReturn(): void {
    const totalDmg = Math.round(this.raidTotalDamage);
    const tier = evaluateDragonRank(totalDmg);
    const report = this.buildBattleReport(
      'victory',
      'dragon_raid',
      `บอสโลก · มังกรดาราจักรนิรันดร์ (Rank ${tier.rank})`,
      [
        { labelTh: 'ดาเมจรวม', amountText: `${totalDmg.toLocaleString()}`, colorClass: 'text-amber-300' },
        { labelTh: 'เพชรดารา', amountText: `+${tier.astralGems}`, colorClass: 'text-violet-300' },
        { labelTh: 'ผงผลึก', amountText: `+${tier.relicEssence}`, colorClass: 'text-cyan-300' },
        { labelTh: 'แต้มเกียรติยศ', amountText: `+${tier.honorPoints}`, colorClass: 'text-emerald-300' },
      ],
    );
    this.combatMode = 'campaign';
    this.isBossChallenge = false;
    soundEngine.setBossMode(false);
    this.pushLog('system', `🐉 จบศึกบอสโลกมังกรดาราจักร! ดาเมจรวม ${totalDmg.toLocaleString()} (Rank ${tier.rank})`);
    this.callbacks.onDragonRaidFinished?.({ totalDamage: totalDmg });
    this.callbacks.onBattleFinished?.(report);
    this.rebuildActiveHeroes(true);
    this.spawnWave(1, false);
    this.emit();
  }

  finishRaidEarly(): void {
    if (this.combatMode === 'dragon_raid') {
      this.completeDragonRaidAndReturn();
      return;
    }
    if (this.combatMode !== 'raid') return;
    this.completeRaidAndReturn();
  }

  private completeRaidAndReturn(): void {
    const finalScore = Math.round(this.raidTotalDamage * this.raidScoreMult);
    const bossIdx = this.activeRaidBossIndex;
    const diffLv = this.activeRaidDifficulty;
    const raidBoss = WEEKLY_RAID_BOSSES[bossIdx % WEEKLY_RAID_BOSSES.length] ?? WEEKLY_RAID_BOSSES[0];
    const report = this.buildBattleReport(
      'victory',
      'raid',
      `บอสเรดรายสัปดาห์ · ${raidBoss.nameTh} (Lv.${diffLv})`,
      [{ labelTh: 'คะแนนความเสียหายรวม', amountText: `${finalScore.toLocaleString()} แต้ม`, colorClass: 'text-amber-300' }],
    );
    this.combatMode = 'campaign';
    this.isBossChallenge = false;
    soundEngine.setBossMode(false);
    this.pushLog('system', `🏆 จบศึกบอสเรด! คะแนนความเสียหายรวม: ${finalScore.toLocaleString()} แต้ม`);
    this.callbacks.onRaidFinished?.({ bossIndex: bossIdx, difficultyLevel: diffLv, totalDamage: finalScore });
    this.callbacks.onBattleFinished?.(report);
    this.rebuildActiveHeroes(true);
    this.spawnWave(1, false);
    this.emit();
  }

  reset(stageIndex = 0, formationIds: string[] = []): void {
    this.stageIndex = Math.max(0, Math.min(CAMPAIGN_STAGES.length - 1, stageIndex));
    this.combatMode = 'campaign';
    this.isBossChallenge = false;
    soundEngine.setBossMode(false);
    this.energySuppressTurns = 0;
    this.reactionAmpTurns = 0;
    this.abyssalZoneTurns = 0;
    this.primordialDomainTurns = 0;
    this.fieldReactionCount = 0;
    this.starfallMarkedEnemyIds.clear();
    this.wave = 1;
    this.turn = 0;
    this.sp = INITIAL_SP;
    this.autoUltimate = true;
    this.paused = false;
    this.latestActionBanner = null;
    this.activeUltimateCutin = null;
    this.pendingCutinHeroId = null;
    this.cutinTimerMs = 0;
    this.ultimateQueue = [];
    this.followUpQueue = [];
    this.logs = [];
    this.heroLevels = Object.fromEntries(PLAYABLE_CHARACTERS.map((c) => [c.id, 1]));
    this.heroSkillLevels = Object.fromEntries(PLAYABLE_CHARACTERS.map((c) => [c.id, createDefaultSkillLevels()]));
    this.heroEquipment = {};
    this.equipmentBag = [];
    this.activeFormationIds = formationIds.filter((id) => Boolean(CHARACTER_MAP[id]));
    this.rebuildActiveHeroes(true);
    this.spawnWave(1, false);
    this.pushLog('system', 'รีเซ็ตเซฟเรียบร้อย! เริ่มต้นใหม่ที่ด่าน 1-1');
    this.emit();
  }

  private rebuildActiveHeroes(resetHpAndGauges: boolean): void {
    const prevMap = new Map(this.heroes.map((h) => [h.id, h]));
    const weaponMap = new Map(this.weaponBag.map((w) => [w.uid, w]));
    const bagMap = new Map(this.equipmentBag.map((it) => [it.uid, it]));
    const resonance = computeTeamResonance(this.activeFormationIds);

    this.hero4pcSets = {};
    if (resetHpAndGauges) this.voidStalkerStacks = {};
    this.activeFormationIds.forEach((hid) => {
      const loadout = this.heroEquipment[hid];
      const counts: Record<string, number> = {};
      if (loadout) {
        Object.values(loadout).forEach((uid) => {
          if (!uid) return;
          const item = bagMap.get(uid);
          if (item) counts[item.setId] = (counts[item.setId] ?? 0) + 1;
        });
      }
      const active4 = new Set<string>();
      Object.entries(counts).forEach(([sid, cnt]) => {
        if (cnt >= 4) active4.add(sid);
      });
      this.hero4pcSets[hid] = active4;
    });
    this.heroes = this.activeFormationIds.map((id) => {
      const def = CHARACTER_MAP[id];
      const lv = this.heroLevels[id] ?? 1;
      const eidolon = this.heroEidolons[id] ?? 0;
      const loadout = this.heroEquipment[id];
      const equippedWpnUid = this.heroEquippedWeapons[id] ?? null;
      const equippedWeapon = equippedWpnUid ? (weaponMap.get(equippedWpnUid) ?? null) : null;
      const existing = prevMap.get(id);
      if (existing && !resetHpAndGauges) {
        const prevMaxHp = existing.maxHp;
        const stats = computeHeroTotalStats(def, lv, loadout, this.equipmentBag, eidolon, equippedWeapon);
        const boostedHp = Math.round(stats.hp * (1 + resonance.hpPct));
        const boostedAtk = Math.round(stats.atk * (1 + resonance.atkPct));
        const boostedEn = Number((stats.energyRegen + resonance.energyRegenBonus).toFixed(3));
        return {
          ...existing,
          level: lv,
          maxHp: boostedHp,
          atk: boostedAtk,
          def: stats.def,
          speed: stats.speed,
          critRate: stats.critRate,
          critDmg: stats.critDmg,
          breakEffect: stats.breakEffect,
          energyRegen: boostedEn,
          hp: Math.min(boostedHp, existing.hp + Math.max(0, boostedHp - prevMaxHp)),
        };
      }
      const bondLv = this.heroBondLevels[def.id] ?? 1;
      const runtime = createRuntimeHero(def, lv, loadout, this.equipmentBag, eidolon, equippedWeapon, bondLv);
      runtime.maxHp = Math.round(runtime.maxHp * (1 + resonance.hpPct));
      runtime.hp = runtime.maxHp;
      runtime.atk = Math.round(runtime.atk * (1 + resonance.atkPct));
      runtime.energyRegen = Number((runtime.energyRegen + resonance.energyRegenBonus).toFixed(3));
      return runtime;
    });
  }

  cycleCombatSpeed(): void {
    this.combatSpeed = this.combatSpeed === 1 ? 2 : this.combatSpeed === 2 ? 3 : 1;
    this.pushLog('system', `ปรับความเร็วการต่อสู้เป็น ${this.combatSpeed}x`);
    this.emit();
  }

  toggleAutoUltimate(): void {
    this.autoUltimate = !this.autoUltimate;
    this.pushLog('system', `สลับโหมด Ultimate เป็น: ${this.autoUltimate ? 'AUTO' : 'MANUAL'}`);
    if (this.autoUltimate) {
      this.heroes.forEach((h) => {
        if (h.alive && h.energy >= h.maxEnergy && !this.ultimateQueue.includes(h.id)) {
          this.ultimateQueue.push(h.id);
        }
      });
    }
    this.emit();
  }

  togglePause(): void {
    this.paused = !this.paused;
    this.emit();
  }

  private resetBattleStats(): void {
    this.battleStatsMap = {};
    this.battleStartTurn = this.turn;
    this.heroes.forEach((h) => {
      this.battleStatsMap[h.id] = {
        heroId: h.id,
        damageDealt: 0,
        damageTaken: 0,
        healingAndShield: 0,
      };
    });
  }

  private ensureHeroStat(heroId: string): HeroBattleStat {
    if (!this.battleStatsMap[heroId]) {
      this.battleStatsMap[heroId] = {
        heroId,
        damageDealt: 0,
        damageTaken: 0,
        healingAndShield: 0,
      };
    }
    return this.battleStatsMap[heroId];
  }

  private buildBattleReport(
    outcome: 'victory' | 'defeat',
    mode: CombatMode,
    titleTh: string,
    rewards: BattleReportReward[] = [],
    returnToExplore = false,
  ): BattleReportPayload {
    const stats: HeroBattleStat[] = this.heroes.map((h) => {
      const s = this.battleStatsMap[h.id];
      return {
        heroId: h.id,
        damageDealt: Math.round(s?.damageDealt ?? 0),
        damageTaken: Math.round(s?.damageTaken ?? 0),
        healingAndShield: Math.round(s?.healingAndShield ?? 0),
      };
    });

    let mvpHeroId = stats[0]?.heroId ?? this.heroes[0]?.id ?? 'luciana';
    let bestScore = -1;
    for (const s of stats) {
      const score = s.damageDealt + s.healingAndShield * 1.15 + s.damageTaken * 0.45;
      if (score > bestScore) {
        bestScore = score;
        mvpHeroId = s.heroId;
      }
    }

    return {
      outcome,
      mode,
      titleTh,
      turnsUsed: Math.max(1, this.turn - this.battleStartTurn),
      mvpHeroId,
      heroStats: stats,
      rewards,
      returnToExplore,
    };
  }

  setCutinEnabled(enabled: boolean): void {
    if (this.cutinEnabled === enabled) return;
    this.cutinEnabled = enabled;
    if (!this.cutinEnabled && this.pendingCutinHeroId) {
      this.skipUltimateCutin();
      return;
    }
    this.emit();
  }

  /** Immediately finishes an active Ultimate Cut-in / Video Cutscene and triggers Ultimate impact. */
  skipUltimateCutin(): void {
    if (!this.pendingCutinHeroId) return;
    const hero = this.heroes.find((h) => h.id === this.pendingCutinHeroId);
    this.pendingCutinHeroId = null;
    this.activeUltimateCutin = null;
    this.cutinTimerMs = 0;
    if (hero && hero.alive && hero.energy >= hero.maxEnergy) {
      this.performUltimate(hero);
    }
    this.emit();
  }

  toggleCutin(): void {
    const next = !this.cutinEnabled;
    performanceSettings.setCutinEnabled(next);
    this.setCutinEnabled(next);
    this.pushLog('system', `อนิเมชั่นอัลติเมท 2D Cut-in: ${this.cutinEnabled ? 'ON (เปิด)' : 'OFF (ฟาร์มไว)'}`);
  }

  triggerManualUltimate(heroId: string): void {
    const hero = this.heroes.find((h) => h.id === heroId);
    if (!hero || !hero.alive || hero.energy < hero.maxEnergy) return;
    if (!this.ultimateQueue.includes(hero.id)) {
      this.ultimateQueue.push(hero.id);
      this.actionTimerMs = Math.max(this.actionTimerMs, 420);
      this.emit();
    }
  }

  private spawnWave(waveNum: number, bossMode: boolean): void {
    this.wave = waveNum;
    const stage = CAMPAIGN_STAGES[this.stageIndex] ?? CAMPAIGN_STAGES[0];
    const chapterPool = CHAPTER_ENEMIES[stage.chapter];
    const diffMult = this.campaignDifficulty === 'nightmare' ? NIGHTMARE_ENEMY_SCALE_MULT : 1.0;
    const stageScale = stage.enemyScale * diffMult;
    const scale = stageScale * (1 + (waveNum - 1) * 0.1);
    const nmTag = this.campaignDifficulty === 'nightmare' ? '[ฝันร้าย] ' : '';

    if (bossMode) {
      const bossDef = CHAPTER_BOSSES[stage.chapter];
      const boss = createRuntimeEnemy(bossDef, `boss_${stage.code}_${Date.now()}`, stageScale, `${nmTag}[BOSS] ${bossDef.nameTh}`, 0);
      if (!stage.isChapterBoss) {
        boss.maxHp = Math.round(boss.maxHp * (stage.isMiniBoss ? 0.82 : 0.72));
        boss.hp = boss.maxHp;
      }
      const guardDef = chapterPool[0];
      const guard = createRuntimeEnemy(guardDef, `guard_${stage.code}_1`, stageScale * 0.85, `องครักษ์${guardDef.nameTh}`, 1400);
      this.enemies = [boss, guard];
      this.callbacks.onEnemiesEncountered?.([bossDef.id, guardDef.id]);
    } else {
      this.enemies = chapterPool.map((def, idx) =>
        createRuntimeEnemy(def, `enemy_${stage.code}_${waveNum}_${idx}`, scale, `${nmTag}${def.nameTh}`, idx * 1300),
      );
      this.callbacks.onEnemiesEncountered?.(chapterPool.map((d) => d.id));
    }

    // Apply start-of-battle passives (Lv.20) & Glacial Bastion 4-piece Start Shield (18% Max HP)
    const hasGlacial4pc = this.heroes.some(
      (h) => h.alive && this.hero4pcSets[h.id]?.has('glacial_bastion'),
    );
    if (hasGlacial4pc) {
      this.getAliveHeroes().forEach((a) => {
        a.shieldHp = Math.max(a.shieldHp, Math.round(a.maxHp * 0.18));
      });
    }
    const luciana = this.heroes.find((h) => h.alive && hasPassive(h, 'luciana_p1_start_shield'));
    if (luciana) {
      this.getAliveHeroes().forEach((a) => {
        a.shieldHp = Math.max(a.shieldHp, Math.round(a.maxHp * 0.2));
      });
    }
    const electra = this.heroes.find((h) => h.alive && hasPassive(h, 'electra_p1_start_charge'));
    if (electra) {
      this.enemies.forEach((e) => {
        e.elementalAura = 'lightning';
      });
    }
    const serena = this.heroes.find((h) => h.alive && hasPassive(h, 'serena_p1_start_debuff'));
    if (serena) {
      this.enemies.forEach((e) => {
        e.elementalAura = 'water';
        e.def = Math.round(e.def * 0.85);
      });
    }
  }

  step(deltaMs: number): void {
    if (this.paused || this.externalPause || this.heroes.length === 0) return;

    // If a 1.2s 2D Ultimate Cut-in is currently playing, hold combat until it finishes, then deal real damage!
    if (this.pendingCutinHeroId) {
      this.cutinTimerMs -= deltaMs;
      if (this.cutinTimerMs <= 0) {
        const hero = this.heroes.find((h) => h.id === this.pendingCutinHeroId);
        this.pendingCutinHeroId = null;
        this.activeUltimateCutin = null;
        this.cutinTimerMs = 0;
        if (hero && hero.alive && hero.energy >= hero.maxEnergy) {
          this.performUltimate(hero);
        }
        this.emit();
      }
      return;
    }

    this.actionTimerMs += deltaMs * this.combatSpeed;
    const hasInterrupt = this.ultimateQueue.length > 0 || this.followUpQueue.length > 0;
    const requiredInterval = hasInterrupt ? 500 : 850;
    if (this.actionTimerMs < requiredInterval) return;

    this.actionTimerMs = 0;
    this.executeNextStep();
  }

  private executeNextStep(): void {
    if (this.getAliveEnemies().length === 0) {
      if (this.combatMode === 'parallel_rift') {
        const spec =
          PARALLEL_RIFT_FLOORS.find((f) => f.floor === this.activeRiftFloor) ??
          PARALLEL_RIFT_FLOORS[0];
        if (this.activeRiftHalf === 1) {
          this.activeRiftHalf = 2;
          this.isBossChallenge = spec.halfB.isBoss;
          this.ultimateQueue = [];
          this.followUpQueue = [];
          this.sp = INITIAL_SP;
          soundEngine.setBossMode(spec.halfB.isBoss);
          this.deployCustomRiftParty(this.activeRiftTeamBIds, spec.buffId);
          this.spawnRiftHalfEnemies(spec.halfB, `rift_${spec.floor}_b`);
          this.setActionBanner('ultimate', `🌀 ผ่านครึ่งแรก! ส่งทีม B เข้าห้องมิติที่ 2 (ชั้น ${spec.floor})`);
          this.pushLog('system', `🌀 [รอยแยกคู่ขนาน ชั้น ${spec.floor}] ผ่านห้องมิติที่ 1! ส่งทีม B ลุยห้องมิติที่ 2 ต่อทันที!`);
          this.emit();
          return;
        }
        const turnsUsed = Math.max(1, this.turn - this.battleStartTurn);
        const stars = turnsUsed <= 24 && !this.riftAnyHeroDied ? 3 : turnsUsed <= 36 ? 2 : 1;
        const clearedFloor = this.activeRiftFloor;
        this.combatMode = 'campaign';
        this.activeRiftBuffId = null;
        this.isBossChallenge = false;
        this.ultimateQueue = [];
        this.followUpQueue = [];
        this.rebuildActiveHeroes(true);
        this.spawnWave(1, false);
        this.pushLog('system', `🏆 พิชิต รอยแยกคู่ขนาน ชั้น ${clearedFloor} ครบ 2 ครึ่ง! (${stars}★ · ${turnsUsed} เทิร์น)`);
        this.callbacks.onParallelRiftCleared?.({ floor: clearedFloor, stars });
        this.emit();
        return;
      }

      if (this.combatMode === 'aurora_story') {
        const clearedStageId = this.activeAuroraStoryStageId;
        this.combatMode = 'campaign';
        this.activeAuroraStoryStageId = null;
        this.isBossChallenge = false;
        this.ultimateQueue = [];
        this.followUpQueue = [];
        this.rebuildActiveHeroes(true);
        this.spawnWave(1, false);
        if (clearedStageId) {
          this.pushLog('system', `⏳ พิชิตเควสต์ตำนานออโรรา (${clearedStageId}) สำเร็จ!`);
          this.callbacks.onAuroraStoryCleared?.(clearedStageId);
        }
        this.emit();
        return;
      }
      if (this.combatMode === 'astrea_story') {
        const clearedStageId = this.activeAstreaStoryStageId;
        this.combatMode = 'campaign';
        this.activeAstreaStoryStageId = null;
        this.isBossChallenge = false;
        this.ultimateQueue = [];
        this.followUpQueue = [];
        this.rebuildActiveHeroes(true);
        this.spawnWave(1, false);
        if (clearedStageId) {
          this.pushLog('system', `✦ พิชิตบทตำนานปฐมเทพี (${clearedStageId}) สำเร็จ!`);
          this.callbacks.onAstreaStoryCleared?.(clearedStageId);
        }
        this.emit();
        return;
      }

      if (this.combatMode === 'trial') {
        const clearedHeroId = this.activeTrialHeroId;
        this.combatMode = 'campaign';
        this.activeTrialHeroId = null;
        this.ultimateQueue = [];
        this.followUpQueue = [];
        this.rebuildActiveHeroes(true);
        this.spawnWave(1, false);
        if (clearedHeroId) {
          this.pushLog('system', `🌟 ผ่านเวทีประลองดาราของ ${CHARACTER_MAP[clearedHeroId]?.name ?? clearedHeroId} สำเร็จ!`);
          this.callbacks.onTrialCleared?.(clearedHeroId);
        }
        this.emit();
        return;
      }

      if (this.combatMode === 'artifact_dungeon') {
        const dId = this.activeArtifactDungeonId;
        const dTier = this.activeArtifactDungeonTier;
        const dungeon = ARTIFACT_DUNGEON_MAP[dId];
        const cfg = ARTIFACT_DUNGEON_TIERS[dTier - 1] ?? ARTIFACT_DUNGEON_TIERS[0];
        const report = this.buildBattleReport(
          'victory',
          'artifact_dungeon',
          `${dungeon.nameTh} · ระดับ ${cfg.roman}`,
          [
            { labelTh: 'ทอง (Gold)', amountText: `+${cfg.goldReward.toLocaleString()}`, colorClass: 'text-amber-300' },
            { labelTh: 'ผงผลึกอาร์ติแฟกต์', amountText: `+${cfg.dustReward}`, colorClass: 'text-cyan-300' },
            { labelTh: 'อาร์ติแฟกต์ดรอป', amountText: cfg.guaranteed5StarMin >= 1 ? 'การันตี 5★!' : '1–2 ชิ้น', colorClass: 'text-emerald-300' },
          ],
        );
        this.combatMode = 'campaign';
        this.isBossChallenge = false;
        soundEngine.setBossMode(false);
        this.rebuildActiveHeroes(true);
        this.spawnWave(1, false);
        this.pushLog('system', `🏆 เคลียร์ ${dungeon.nameTh} ระดับ ${cfg.roman} สำเร็จ!`);
        this.callbacks.onArtifactDungeonWon?.({ dungeonId: dId, tier: dTier });
        this.callbacks.onBattleFinished?.(report);
        this.emit();
        return;
      }

      if (this.combatMode === 'labyrinth') {
        const clearedRoom = this.activeLabyrinthRoom;
        const carryState: Record<string, { hpPct: number; energy: number }> = {};
        this.heroes.forEach((h) => {
          carryState[h.id] = {
            hpPct: h.alive ? Math.max(0.01, h.hp / Math.max(1, h.maxHp)) : 0,
            energy: h.energy,
          };
        });
        this.combatMode = 'campaign';
        this.isBossChallenge = false;
        this.activeLabyrinthBlessings = [];
        soundEngine.setBossMode(false);
        this.rebuildActiveHeroes(true);
        this.spawnWave(1, false);
        this.pushLog('system', `🌀 ผ่านเขาวงกตดาราจักร ห้องที่ ${clearedRoom} สำเร็จ!`);
        this.callbacks.onLabyrinthRoomWon?.({ room: clearedRoom, carryState });
        this.emit();
        return;
      }

      if (this.combatMode === 'exploration') {
        const stage = CAMPAIGN_STAGES[this.stageIndex] ?? CAMPAIGN_STAGES[0];
        const wasBoss = this.isBossChallenge;
        const goldGain = wasBoss ? 800 * stage.chapter : 220 * stage.chapter;
        const gemGain = wasBoss ? 80 : 15;
        const report = this.buildBattleReport(
          'victory',
          'exploration',
          wasBoss ? `พิชิตบอสโซน บทที่ ${stage.chapter}` : `ชนะศึกสำรวจโซน บทที่ ${stage.chapter}`,
          [
            { labelTh: 'เพชรดารา', amountText: `+${gemGain}`, colorClass: 'text-violet-300' },
            { labelTh: 'ทอง (Gold)', amountText: `+${goldGain.toLocaleString()}`, colorClass: 'text-amber-300' },
          ],
          true,
        );
        this.combatMode = 'campaign';
        this.isBossChallenge = false;
        soundEngine.setBossMode(false);
        this.rebuildActiveHeroes(true);
        this.spawnWave(1, false);
        this.pushLog('system', `🏆 ชนะศึกสำรวจโซนบทที่ ${stage.chapter}! กำลังกลับเข้าสู่แผนที่สำรวจ`);
        this.callbacks.onExplorationWon?.({ chapter: stage.chapter, isBoss: wasBoss });
        this.callbacks.onBattleFinished?.(report);
        this.emit();
        return;
      }

      if (this.combatMode === 'tower') {
        const stars = 1 + (this.towerTurnsUsed <= 12 ? 1 : 0) + (!this.towerAnyHeroDied ? 1 : 0);
        const clearedTowerId = this.activeTowerId;
        const clearedFloor = this.activeTowerFloor;
        const report = this.buildBattleReport(
          'victory',
          'tower',
          `${clearedTowerId === 'main' ? 'หอคอยแกนกลาง' : 'หอคอยฝ่าย'} ชั้น ${clearedFloor}`,
          [
            { labelTh: 'ดาวหอคอย', amountText: `${stars}★`, colorClass: 'text-amber-300' },
            { labelTh: 'เพชรดารา & ทรัพยากร', amountText: 'รับรางวัลชั้นสำเร็จ', colorClass: 'text-cyan-300' },
          ],
        );
        this.combatMode = 'campaign';
        this.activeTowerAnomaly = null;
        this.activeTowerAnomalyTitle = null;
        this.isBossChallenge = false;
        soundEngine.setBossMode(false);
        this.pushLog('system', `🗼 ผ่านหอคอยชั้น ${clearedFloor} สำเร็จ! ได้รับ ${stars}★ (${this.towerTurnsUsed} เทิร์น)`);
        this.callbacks.onTowerCleared?.({ towerId: clearedTowerId, floor: clearedFloor, stars });
        this.callbacks.onBattleFinished?.(report);
        this.rebuildActiveHeroes(true);
        this.spawnWave(1, false);
        this.emit();
        return;
      }

      if (this.isBossChallenge) {
        const clearedIdx = this.stageIndex;
        const stage = CAMPAIGN_STAGES[clearedIdx];
        const report = this.buildBattleReport(
          'victory',
          'campaign',
          `ด่าน ${stage.code} · ${stage.bossNameTh}`,
          [
            { labelTh: 'เพชรดารา', amountText: `+${stage.firstClearReward.astralGems}`, colorClass: 'text-violet-300' },
            { labelTh: 'ทอง (Gold)', amountText: `+${stage.firstClearReward.gold.toLocaleString()}`, colorClass: 'text-amber-300' },
            { labelTh: 'ศิลาวิญญาณ', amountText: `+${stage.firstClearReward.soulShards}`, colorClass: 'text-cyan-300' },
            { labelTh: 'อาร์ติแฟกต์ดรอป', amountText: '+1 ชิ้น', colorClass: 'text-emerald-300' },
          ],
        );
        this.isBossChallenge = false;
        soundEngine.setBossMode(false);
        this.energySuppressTurns = 0;
        this.pushLog('system', `🏆 พิชิตบอสด่าน ${stage.code} (${stage.bossNameTh}) สำเร็จ!`);
        this.callbacks.onBossDefeated?.(clearedIdx);
        this.callbacks.onBattleFinished?.(report);
        this.spawnWave(1, false);
        this.emit();
        return;
      }

      const stage = CAMPAIGN_STAGES[this.stageIndex] ?? CAMPAIGN_STAGES[0];
      const rewardMult = this.campaignDifficulty === 'nightmare' ? NIGHTMARE_REWARD_MULT : 1.0;
      const reward = Math.round(18 * stage.enemyScale * rewardMult);
      this.callbacks.onGoldEarned?.(reward);
      this.pushLog('system', `เคลียร์เวฟ ${this.wave} (ด่าน ${stage.code}) รับ +${reward} ทอง`);
      this.spawnWave(this.wave + 1, false);
      this.emit();
      return;
    }

    if (this.getAliveHeroes().length === 0) {
      if (this.combatMode === 'parallel_rift') {
        this.combatMode = 'campaign';
        this.activeRiftBuffId = null;
        this.isBossChallenge = false;
        this.rebuildActiveHeroes(true);
        this.spawnWave(1, false);
        this.pushLog('system', `พ่ายแพ้ในรอยแยกคู่ขนาน ชั้น ${this.activeRiftFloor} (ห้องมิติที่ ${this.activeRiftHalf}) — ปรับทีม A/B แล้วลองใหม่!`);
        this.emit();
        return;
      }
      if (this.combatMode === 'aurora_story') {
        const clearedStageId = this.activeAuroraStoryStageId;
        this.combatMode = 'campaign';
        this.activeAuroraStoryStageId = null;
        this.isBossChallenge = false;
        this.ultimateQueue = [];
        this.followUpQueue = [];
        this.rebuildActiveHeroes(true);
        this.spawnWave(1, false);
        if (clearedStageId) {
          this.pushLog('system', `⏳ พิชิตเควสต์ตำนานออโรรา (${clearedStageId}) สำเร็จ!`);
          this.callbacks.onAuroraStoryCleared?.(clearedStageId);
        }
        this.emit();
        return;
      }
      if (this.combatMode === 'astrea_story') {
        this.combatMode = 'campaign';
        this.activeAstreaStoryStageId = null;
        this.isBossChallenge = false;
        this.rebuildActiveHeroes(true);
        this.spawnWave(1, false);
        this.pushLog('system', 'พ่ายแพ้ในเควสต์ปฐมเทพี! ลองจัดทีมแล้วท้าทายใหม่ได้ตลอดเวลา');
        this.emit();
        return;
      }
      if (this.combatMode === 'trial') {
        this.exitTrialBattle();
        return;
      }
      if (this.combatMode === 'artifact_dungeon') {
        const dId = this.activeArtifactDungeonId;
        const dTier = this.activeArtifactDungeonTier;
        const dungeon = ARTIFACT_DUNGEON_MAP[dId];
        const cfg = ARTIFACT_DUNGEON_TIERS[dTier - 1] ?? ARTIFACT_DUNGEON_TIERS[0];
        const report = this.buildBattleReport(
          'defeat',
          'artifact_dungeon',
          `${dungeon.nameTh} · ระดับ ${cfg.roman}`,
        );
        this.combatMode = 'campaign';
        this.isBossChallenge = false;
        soundEngine.setBossMode(false);
        this.rebuildActiveHeroes(true);
        this.spawnWave(1, false);
        this.pushLog('system', `พ่ายแพ้ใน ${dungeon.nameTh} ระดับ ${cfg.roman}! (ไม่เสียพลังงานดารา)`);
        this.callbacks.onArtifactDungeonLost?.({ dungeonId: dId, tier: dTier });
        this.callbacks.onBattleFinished?.(report);
        this.emit();
        return;
      }

      if (this.combatMode === 'labyrinth') {
        const failedRoom = this.activeLabyrinthRoom;
        const report = this.buildBattleReport(
          'defeat',
          'labyrinth',
          `เขาวงกตดาราจักร · ห้องที่ ${failedRoom}`,
        );
        this.combatMode = 'campaign';
        this.isBossChallenge = false;
        this.activeLabyrinthBlessings = [];
        soundEngine.setBossMode(false);
        this.rebuildActiveHeroes(true);
        this.spawnWave(1, false);
        this.pushLog('system', `พ่ายแพ้ในเขาวงกตดาราจักร ห้องที่ ${failedRoom}!`);
        this.callbacks.onLabyrinthRoomLost?.(failedRoom);
        this.callbacks.onBattleFinished?.(report);
        this.emit();
        return;
      }

      if (this.combatMode === 'exploration') {
        const stage = CAMPAIGN_STAGES[this.stageIndex] ?? CAMPAIGN_STAGES[0];
        const report = this.buildBattleReport(
          'defeat',
          'exploration',
          `ศึกสำรวจโซน บทที่ ${stage.chapter}`,
          [],
          true,
        );
        this.combatMode = 'campaign';
        this.isBossChallenge = false;
        soundEngine.setBossMode(false);
        this.rebuildActiveHeroes(true);
        this.spawnWave(1, false);
        this.pushLog('system', 'พ่ายแพ้ในการปะทะ! กลับสู่จุดพักฟื้น');
        this.callbacks.onBattleFinished?.(report);
        this.emit();
        return;
      }
      if (this.combatMode === 'dragon_raid') {
        this.completeDragonRaidAndReturn();
        return;
      }
      if (this.combatMode === 'raid') {
        this.completeRaidAndReturn();
        return;
      }
      if (this.combatMode === 'tower') {
        const report = this.buildBattleReport(
          'defeat',
          'tower',
          `${this.activeTowerId === 'main' ? 'หอคอยแกนกลาง' : 'หอคอยฝ่าย'} ชั้น ${this.activeTowerFloor}`,
        );
        this.combatMode = 'campaign';
        this.activeTowerAnomaly = null;
        this.activeTowerAnomalyTitle = null;
        this.isBossChallenge = false;
        soundEngine.setBossMode(false);
        this.rebuildActiveHeroes(true);
        this.spawnWave(1, false);
        this.pushLog('system', 'พ่ายแพ้ในหอคอยดาราจักร! กลับสู่การฟาร์มด่านเนื้อเรื่อง');
        this.callbacks.onBattleFinished?.(report);
        this.emit();
        return;
      }
      const wasBoss = this.isBossChallenge;
      const stage = CAMPAIGN_STAGES[this.stageIndex] ?? CAMPAIGN_STAGES[0];
      const bossDefeatReport = wasBoss
        ? this.buildBattleReport('defeat', 'campaign', `ด่าน ${stage.code} · ${stage.bossNameTh}`)
        : null;
      this.isBossChallenge = false;
      this.energySuppressTurns = 0;
      this.rebuildActiveHeroes(true);
      this.spawnWave(1, false);
      this.pushLog('system', wasBoss ? 'พ่ายแพ้ต่อบอส! อัปเกรดตัวละครแล้วลองใหม่' : 'ทีมฟื้นคืนชีพและกลับเข้าสู่การฟาร์มอัตโนมัติ');
      if (bossDefeatReport) {
        this.callbacks.onBattleFinished?.(bossDefeatReport);
      }
      this.emit();
      return;
    }

    if (this.ultimateQueue.length > 0) {
      const heroId = this.ultimateQueue.shift()!;
      const hero = this.heroes.find((h) => h.id === heroId);
      const def = CHARACTER_MAP[heroId];
      if (hero && def && hero.alive && hero.energy >= hero.maxEnergy) {
        this.activeActorId = hero.id;
        this.activeActorName = def.name;
        this.activeActorIsHero = true;
        this.activeActorIsUltimate = true;

        // Snappy ~0.7s diagonal Ultimate Cut-in Banner (or full Video Cutscene for MYTHIC Astrea)
        if (this.cutinEnabled) {
          const isLowGfx = performanceSettings.getSnapshot().graphicsQuality === 'low';
          const durationMs =
            hero.id === 'astrea' || hero.id === 'sirius'
              ? isLowGfx
                ? 950
                : 7500
              : this.combatSpeed === 3
                ? 400
                : this.combatSpeed === 2
                  ? 540
                  : 720;
          this.pendingCutinHeroId = hero.id;
          this.cutinTimerMs = durationMs;
          this.activeUltimateCutin = { heroId: hero.id, startedAt: Date.now(), durationMs };
          if (hero.id === 'astrea') {
            audioEngine.playAstreaUltimateSfx();
          } else if (hero.id === 'sirius') {
            audioEngine.playSiriusUltimateSfx();
          } else {
            audioEngine.playUltimate();
            if (def.rarity === 5) soundEngine.playUltimate5Star();
            else soundEngine.playMagicSkill(def.element);
          }
          this.emit();
          return;
        }

        audioEngine.playUltimate();
        if (def.rarity === 5) {
          soundEngine.playUltimate5Star();
        } else {
          soundEngine.playMagicSkill(def.element);
        }
        this.performUltimate(hero);
        this.emit();
        return;
      }
    }

    if (this.followUpQueue.length > 0) {
      const heroId = this.followUpQueue.shift()!;
      const hero = this.heroes.find((h) => h.id === heroId);
      if (hero && hero.alive && this.getAliveEnemies().length > 0) {
        this.activeActorId = hero.id;
        this.activeActorName = CHARACTER_MAP[hero.id]?.name ?? hero.id;
        this.activeActorIsHero = true;
        this.activeActorIsUltimate = false;
        this.performFollowUp(hero);
        this.emit();
        return;
      }
    }

    const actor = this.pickNextActor();
    if (!actor) return;

    this.turn += 1;
    if (this.combatMode === 'tower') this.towerTurnsUsed += 1;
    this.activeActorIsUltimate = false;
    if (actor.type === 'hero') {
      this.activeActorId = actor.hero.id;
      this.activeActorName = CHARACTER_MAP[actor.hero.id]?.name ?? actor.hero.id;
      this.activeActorIsHero = true;
      this.performHeroTurn(actor.hero);
    } else {
      this.activeActorId = actor.enemy.id;
      this.activeActorName = actor.enemy.nameTh;
      this.activeActorIsHero = false;
      this.performEnemyTurn(actor.enemy);
    }
    this.emit();
  }

  private pickNextActor():
    | { type: 'hero'; hero: HeroRuntimeState }
    | { type: 'enemy'; enemy: EnemyRuntimeState }
    | null {
    const aliveHeroes = this.getAliveHeroes();
    const aliveEnemies = this.getAliveEnemies();
    if (aliveHeroes.length === 0 || aliveEnemies.length === 0) return null;

    let minTicks = Infinity;
    aliveHeroes.forEach((h) => {
      minTicks = Math.min(minTicks, Math.max(0, ACTION_THRESHOLD - h.actionGauge) / h.speed);
    });
    aliveEnemies.forEach((e) => {
      minTicks = Math.min(minTicks, Math.max(0, ACTION_THRESHOLD - e.actionGauge) / e.speed);
    });

    aliveHeroes.forEach((h) => (h.actionGauge += h.speed * minTicks));
    aliveEnemies.forEach((e) => (e.actionGauge += e.speed * minTicks));

    let bestHero: HeroRuntimeState | null = null;
    for (const h of aliveHeroes) {
      if (h.actionGauge >= ACTION_THRESHOLD - 0.01 && (!bestHero || h.actionGauge > bestHero.actionGauge)) {
        bestHero = h;
      }
    }
    if (bestHero) {
      bestHero.actionGauge -= ACTION_THRESHOLD;
      return { type: 'hero', hero: bestHero };
    }

    let bestEnemy: EnemyRuntimeState | null = null;
    for (const e of aliveEnemies) {
      if (e.actionGauge >= ACTION_THRESHOLD - 0.01 && (!bestEnemy || e.actionGauge > bestEnemy.actionGauge)) {
        bestEnemy = e;
      }
    }
    if (bestEnemy) {
      bestEnemy.actionGauge -= ACTION_THRESHOLD;
      return { type: 'enemy', enemy: bestEnemy };
    }
    return null;
  }

  private shouldUseSkill(hero: HeroRuntimeState, def: CharacterDefinition): boolean {
    if (this.sp < def.skill.spCost) return false;
    // Caleb in Berserk mode uses free enhanced Basic ATK!
    if (def.id === 'caleb' && hero.berserkTurns > 0) return false;

    const aliveHeroes = this.getAliveHeroes();
    const lowestHpRatio = Math.min(...aliveHeroes.map((h) => h.hp / h.maxHp));
    const teamNeedsHeal = lowestHpRatio < 0.78;
    const teamNeedsShield = aliveHeroes.some((h) => h.shieldHp <= 0);

    if (def.roleArchetype === 'abundance_support') return teamNeedsHeal;
    if (def.roleArchetype === 'shield_tank') return teamNeedsShield && this.sp >= 2;
    if (def.roleArchetype === 'harmony_buffer') return this.sp >= 2;
    if (lowestHpRatio < 0.5 && this.sp === 1) return false;
    return true;
  }

  private performHeroTurn(hero: HeroRuntimeState): void {
    const def = CHARACTER_MAP[hero.id];
    if (hero.stunnedTurns > 0) {
      hero.stunnedTurns -= 1;
      this.pushLog('enemy', `🌿 ${def.name} ถูกพันธนาการ! ข้ามเทิร์นนี้`);
      return;
    }

    if (this.shouldUseSkill(hero, def)) {
      this.executeSkill(hero, def);
    } else {
      this.executeBasicAtk(hero, def);
    }

    if (hero.berserkTurns > 0) hero.berserkTurns -= 1;
    if (hero.atkBuffTurns > 0) {
      hero.atkBuffTurns -= 1;
      if (hero.atkBuffTurns === 0) {
        hero.atkBuffPct = 0;
        hero.critBuffPct = 0;
        hero.dmgBonusPct = 0;
      }
    }
    if (hero.critDmgBuffTurns > 0) {
      hero.critDmgBuffTurns -= 1;
      if (hero.critDmgBuffTurns === 0) {
        hero.critDmgBuffPct = 0;
      }
    }
    if (def.id === 'lorelei' && this.abyssalZoneTurns > 0) {
      this.abyssalZoneTurns -= 1;
    }
    if (def.id === 'astrea' && this.primordialDomainTurns > 0) {
      this.primordialDomainTurns -= 1;
    }
  }

  private getMultipliers(def: CharacterDefinition) {
    const levels = this.heroSkillLevels[def.id] ?? createDefaultSkillLevels();
    const eidolon = this.heroEidolons[def.id] ?? 0;
    const base = getEffectiveSkillMultipliers(def, levels, eidolon);
    // C3: +18% Skill Multiplier | C5: +25% Ultimate Multiplier
    return {
      ...base,
      skill: eidolon >= 3 ? Number((base.skill * 1.18).toFixed(3)) : base.skill,
      ultimate: eidolon >= 5 ? Number((base.ultimate * 1.25).toFixed(3)) : base.ultimate,
    };
  }

  private executeBasicAtk(hero: HeroRuntimeState, def: CharacterDefinition): void {
    const mults = this.getMultipliers(def);
    this.sp = Math.min(MAX_SP, this.sp + def.basicAtk.spGain);

    // Caleb Enhanced Basic ATK during Berserk Mode (AoE splash, 0 SP cost!)
    if (def.id === 'caleb' && hero.berserkTurns > 0) {
      const targets = this.getAliveEnemies();
      let total = 0;
      targets.forEach((e) => {
        total += this.strikeEnemy(hero, def, e, mults.basic * 1.65, 25).damage;
      });
      this.pushLog('basic', `🔥 ${def.name} [โหมดเพลิงคลั่ง] ตีกระจาย ${total} ดาเมจ (ไม่เสีย SP | +1 SP)`);
      this.emitVisual({ kind: 'hero_skill', actorId: hero.id, targetIds: targets.map((t) => t.id), value: total });
      this.gainEnergy(hero, def.basicAtk.energyGain);
      this.addTalentStack(hero, 1);
      return;
    }

    const target = this.getPrimaryEnemy();
    if (!target) return;

    const { damage, isCrit } = this.strikeEnemy(hero, def, target, mults.basic, 20);
    // Astrea Basic ATK: Apply Starfall Mark + bonus True DMG scaling with field reactions
    if (def.id === 'astrea' && target.alive) {
      this.starfallMarkedEnemyIds.add(target.id);
      const stacks = Math.min(5, this.fieldReactionCount);
      if (stacks > 0) {
        const perStack = hasPassive(hero, 'astrea_p1_starfall_true_dmg') ? 0.25 : 0.15;
        const trueDmg = Math.max(15, Math.round(hero.atk * stacks * perStack));
        this.applyDamageToEnemy(target, trueDmg, hero);
      }
    }
    // Sirius Basic ATK: Ricochet to 1 adjacent enemy if primary has debuff or Eclipse Rift Mark
    if (
      def.id === 'sirius' &&
      (target.dots.length > 0 || target.stunnedTurns > 0 || this.eclipseRiftMarkedEnemyIds.has(target.id))
    ) {
      const adjacent = this.getAliveEnemies().find((e) => e.id !== target.id);
      if (adjacent) {
        this.strikeEnemy(hero, def, adjacent, mults.basic * 0.75, 10);
      }
    }
    this.pushLog(
      'basic',
      `${def.name} Basic ATK [${def.basicAtk.nameTh}] → ${target.nameTh} ${damage}${isCrit ? ' CRIT!' : ''} | +1 SP (${this.sp}/${MAX_SP})`,
    );
    this.emitVisual({ kind: 'hero_attack', actorId: hero.id, targetIds: [target.id], value: damage, isCrit });

    this.gainEnergy(hero, def.basicAtk.energyGain);
    if (def.id === 'caleb') this.addTalentStack(hero, 1);
  }

  private executeSkill(hero: HeroRuntimeState, def: CharacterDefinition): void {
    this.sp = Math.max(0, this.sp - def.skill.spCost);
    soundEngine.playMagicSkill(def.element);
    this.setActionBanner('skill', `${def.name} ใช้สกิล: ${def.skill.nameTh}`);
    audioEngine.playHeroSkillSfx(def.id, def.element, def.weaponType, false);
    const mults = this.getMultipliers(def);
    const cLv = this.heroEidolons[def.id] ?? 0;
    // C4: Bonus Energy on Skill cast (+8 EN for DPS, +10 EN for Support/Tank/Healer)
    if (cLv >= 4) {
      const isDpsRole =
        def.path === 'striker' || def.path === 'marksman' || def.path === 'arcanist' || def.path === 'reaver';
      this.gainEnergy(hero, isDpsRole ? 8 : 10);
    }
    // C2 Sovereign: Extra +10% team ATK buff on Skill
    if (cLv >= 2 && def.path === 'sovereign') {
      this.getAliveHeroes().forEach((a) => {
        a.atkBuffPct = Math.max(a.atkBuffPct, 0.1 + a.atkBuffPct * 0.5);
        a.atkBuffTurns = Math.max(a.atkBuffTurns, 2);
      });
    }

    // Luciana: Team DEF Shield + Cleanse
    if (def.id === 'luciana') {
      const shieldAmt = Math.round(hero.def * mults.skill * 10);
      const alive = this.getAliveHeroes();
      alive.forEach((a) => {
        a.shieldHp = Math.max(a.shieldHp, shieldAmt);
        a.stunnedTurns = 0;
      });
      this.pushLog('skill', `🛡️ ${def.name} [${def.skill.nameTh}] กางโล่ทีม +${shieldAmt} & ลบดีบัฟ | -1 SP (${this.sp}/${MAX_SP})`);
      this.emitVisual({ kind: 'hero_heal', actorId: hero.id, targetIds: alive.map((a) => a.id), value: shieldAmt });
      this.gainEnergy(hero, def.skill.energyGain);
      this.addTalentStack(hero, 1);
      this.onAnyAllyUsedSkill(hero.id);
      return;
    }

    // Aurora: Hypercarry Single-Target 100% Action Advance + Single-Target CRIT DMG Buff
    if (def.id === 'aurora') {
      const alive = this.getAliveHeroes();
      const allies = alive.filter((a) => a.id !== hero.id);
      const bestDps = allies.sort((a, b) => b.atk - a.atk)[0] ?? hero;
      bestDps.actionGauge = ACTION_THRESHOLD;
      const critDmgBonus = hasPassive(hero, 'aurora_p2_team_crit') ? 0.53 : 0.35;
      bestDps.critDmgBuffPct = Math.max(bestDps.critDmgBuffPct, critDmgBonus);
      bestDps.critDmgBuffTurns = Math.max(bestDps.critDmgBuffTurns, 2);
      const critPctLabel = Math.round(critDmgBonus * 100);
      this.pushLog(
        'skill',
        `✨ ${def.name} [${def.skill.nameTh}] เร่ง Action Bar ${CHARACTER_MAP[bestDps.id].name} 100% + บัฟ CRIT DMG +${critPctLabel}% (2 เทิร์น)!`,
      );
      this.emitVisual({ kind: 'hero_heal', actorId: hero.id, targetIds: [bestDps.id], value: critPctLabel });
      this.gainEnergy(hero, def.skill.energyGain);
      this.onAnyAllyUsedSkill(hero.id);
      return;
    }

    // Seraphine: Team-wide ATK +30% & DMG +15% Buff (all 4 allies) + Light Heal
    if (def.id === 'seraphine') {
      const alive = this.getAliveHeroes();
      const healAmt = Math.round(hero.maxHp * mults.skill);
      alive.forEach((ally) => {
        this.healHero(ally, healAmt);
        ally.atkBuffPct = Math.max(ally.atkBuffPct, 0.3);
        ally.dmgBonusPct = Math.max(ally.dmgBonusPct, 0.15);
        ally.atkBuffTurns = Math.max(ally.atkBuffTurns, 2);
      });
      this.pushLog(
        'skill',
        `🎵 ${def.name} [${def.skill.nameTh}] บัฟทั้งทีม ATK +30% & ดาเมจ +15% (2 เทิร์น) + ฮีลเบาๆ +${healAmt} | -1 SP`,
      );
      this.emitVisual({ kind: 'hero_heal', actorId: hero.id, targetIds: alive.map((a) => a.id), value: healAmt });
      this.gainEnergy(hero, def.skill.energyGain);
      this.onAnyAllyUsedSkill(hero.id);
      return;
    }

    // Vulcan: Action Advance 100% + ATK Buff to strongest DPS
    if (def.id === 'vulcan') {
      const allies = this.getAliveHeroes().filter((a) => a.id !== hero.id);
      const bestDps = allies.sort((a, b) => b.atk - a.atk)[0] ?? hero;
      bestDps.actionGauge = ACTION_THRESHOLD;
      bestDps.atkBuffPct = Math.max(bestDps.atkBuffPct, 0.32);
      bestDps.atkBuffTurns = 2;
      this.pushLog('skill', `⚙️ ${def.name} [${def.skill.nameTh}] เร่งแอ็กชัน ${CHARACTER_MAP[bestDps.id].name} 100% & ATK +32% | -1 SP`);
      this.emitVisual({ kind: 'hero_heal', actorId: hero.id, targetIds: [bestDps.id], value: 100 });
      this.gainEnergy(hero, def.skill.energyGain);
      this.onAnyAllyUsedSkill(hero.id);
      return;
    }

    // Gustav (Standard 5★): Team DEF Shield
    if (def.id === 'gustav') {
      const shieldAmt = Math.round(hero.def * mults.skill + 120);
      const alive = this.getAliveHeroes();
      alive.forEach((a) => {
        a.shieldHp = Math.max(a.shieldHp, shieldAmt);
      });
      this.pushLog('skill', `🛡️ ${def.name} [${def.skill.nameTh}] กางโล่ทีม +${shieldAmt} (ลดดาเมจ 15% เมื่อมีโล่)`);
      this.emitVisual({ kind: 'hero_heal', actorId: hero.id, targetIds: alive.map((a) => a.id), value: shieldAmt });
      this.gainEnergy(hero, def.skill.energyGain);
      this.addTalentStack(hero, 1);
      this.onAnyAllyUsedSkill(hero.id);
      return;
    }

    // Aurelia (Standard 5★): Team ATK +25% & Break Effect +30%
    if (def.id === 'aurelia') {
      const alive = this.getAliveHeroes();
      alive.forEach((ally) => {
        ally.atkBuffPct = Math.max(ally.atkBuffPct, 0.25);
        ally.atkBuffTurns = Math.max(ally.atkBuffTurns, 2);
        ally.breakEffect = Math.max(ally.breakEffect, 0.3);
      });
      this.pushLog('skill', `🔥 ${def.name} [${def.skill.nameTh}] เพิ่ม ATK +25% & Break +30% ทั้งทีม`);
      this.emitVisual({ kind: 'hero_heal', actorId: hero.id, targetIds: alive.map((a) => a.id), value: 25 });
      this.gainEnergy(hero, def.skill.energyGain);
      this.addTalentStack(hero, 1);
      this.onAnyAllyUsedSkill(hero.id);
      return;
    }

    // Lilith (Standard 5★): Single-Ally Heal + Cleanse 1 Debuff
    if (def.id === 'lilith') {
      const alive = this.getAliveHeroes();
      const lowest = [...alive].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0] ?? hero;
      const healAmt = Math.round(hero.maxHp * mults.skill);
      this.healHero(lowest, healAmt);
      lowest.stunnedTurns = 0;
      this.pushLog('skill', `💧 ${def.name} [${def.skill.nameTh}] ฟื้นฟู ${CHARACTER_MAP[lowest.id]?.name ?? lowest.id} +${healAmt} HP & ลบดีบัฟ`);
      this.emitVisual({ kind: 'hero_heal', actorId: hero.id, targetIds: [lowest.id], value: healAmt });
      this.gainEnergy(hero, def.skill.energyGain);
      this.addTalentStack(hero, 1);
      this.onAnyAllyUsedSkill(hero.id);
      return;
    }

    // Vesper (4★): +15 SPD & +12% Crit Rate to 1 strongest ally
    if (def.id === 'vesper') {
      const allies = this.getAliveHeroes().filter((a) => a.id !== hero.id);
      const bestDps = allies.sort((a, b) => b.atk - a.atk)[0] ?? hero;
      bestDps.speed = Math.min(200, bestDps.speed + 15);
      bestDps.critBuffPct = Math.max(bestDps.critBuffPct, 0.12);
      bestDps.atkBuffTurns = Math.max(bestDps.atkBuffTurns, 2);
      this.pushLog('skill', `⏳ ${def.name} [${def.skill.nameTh}] เพิ่ม +15 SPD & +12% Crit ให้ ${CHARACTER_MAP[bestDps.id]?.name ?? bestDps.id}`);
      this.emitVisual({ kind: 'hero_heal', actorId: hero.id, targetIds: [bestDps.id], value: 15 });
      this.gainEnergy(hero, def.skill.energyGain);
      this.addTalentStack(hero, 1);
      this.onAnyAllyUsedSkill(hero.id);
      return;
    }

    // Sylphia: Team Heal + Overheal -> Pollen Shield
    if (def.skill.kind === 'heal_buff') {
      const alive = this.getAliveHeroes();
      const healAmt = Math.round(hero.maxHp * mults.skill);
      alive.forEach((ally) => {
        const overflow = Math.max(0, ally.hp + healAmt - ally.maxHp);
        this.healHero(ally, healAmt);
        if (overflow > 0) ally.shieldHp = Math.min(Math.round(ally.maxHp * 0.4), ally.shieldHp + overflow);
        if (def.skill.teamAtkBuff) {
          ally.atkBuffPct = Math.max(ally.atkBuffPct, def.skill.teamAtkBuff.bonusPct);
          ally.atkBuffTurns = Math.max(ally.atkBuffTurns, def.skill.teamAtkBuff.durationTurns);
        }
      });
      this.pushLog('skill', `🌿 ${def.name} [${def.skill.nameTh}] ฮีลหมู่ +${healAmt} HP (ฮีลเกินเป็นโล่เกสร) | -1 SP`);
      this.emitVisual({ kind: 'hero_heal', actorId: hero.id, targetIds: alive.map((a) => a.id), value: healAmt });
      this.gainEnergy(hero, def.skill.energyGain);
      this.addTalentStack(hero, 1);
      this.onAnyAllyUsedSkill(hero.id);
      return;
    }

    // Caleb Skill: Spend 15% HP to enter Berserk Mode
    if (def.id === 'caleb') {
      const hpCost = Math.round(hero.maxHp * 0.15);
      hero.hp = Math.max(1, hero.hp - hpCost);
      hero.berserkTurns = 3;
      this.addTalentStack(hero, 2);
    }

    const targets =
      def.skill.target === 'all_enemies'
        ? this.getAliveEnemies()
        : ([this.getPrimaryEnemy()].filter(Boolean) as EnemyRuntimeState[]);
    if (targets.length === 0) return;

    let totalDmg = 0;
    let anyCrit = false;
    const targetIds: string[] = [];

    const skillToughness = def.id === 'cassandra' ? 45 : 30;
    targets.forEach((enemy) => {
      const { damage, isCrit } = this.strikeEnemy(hero, def, enemy, mults.skill, skillToughness);
      totalDmg += damage;
      if (isCrit) anyCrit = true;
      targetIds.push(enemy.id);
      if (enemy.alive && def.skill.dotEffect) this.applyDot(enemy, hero, def.skill.dotEffect);
      // Serena Skill: -30% DEF + Freeze chance
      if (def.id === 'serena' && enemy.alive) {
        enemy.def = Math.max(5, Math.round(enemy.def * 0.7));
        if (Math.random() < 0.3) enemy.stunnedTurns = Math.max(enemy.stunnedTurns, 1);
      }
      // Lorelei Skill: Stackable DEF shred (-20% / -28% Lv.20) + SPD slow (-15%) + Freeze/Ice aura
      if (def.id === 'lorelei' && enemy.alive) {
        const defMult = hasPassive(hero, 'lorelei_p1_def_shred') ? 0.72 : 0.8;
        enemy.def = Math.max(5, Math.round(enemy.def * defMult));
        enemy.speed = Math.max(40, Math.round(enemy.speed * 0.85));
        const freezeChance = hasPassive(hero, 'lorelei_p2_freeze_bonus') ? 0.5 : 0.35;
        if (Math.random() < freezeChance) {
          enemy.stunnedTurns = Math.max(enemy.stunnedTurns, 1);
        }
        if (!enemy.elementalAura) enemy.elementalAura = 'ice';
      }
      // Astrea Skill: Starfall Mark + True DMG scaling with field reactions
      if (def.id === 'astrea' && enemy.alive) {
        this.starfallMarkedEnemyIds.add(enemy.id);
        const stacks = Math.min(5, this.fieldReactionCount);
        const perStack = hasPassive(hero, 'astrea_p1_starfall_true_dmg') ? 0.25 : 0.15;
        const trueDmg = Math.max(20, Math.round(hero.atk * (0.35 + stacks * perStack)));
        this.applyDamageToEnemy(enemy, trueDmg, hero);
        totalDmg += trueDmg;
      }
      // Sirius Skill: Eclipse Meteor Rain (260% primary + 130% splash + Eclipse Rift Mark 2 turns)
      if (def.id === 'sirius') {
        if (enemy.alive) {
          this.eclipseRiftMarkedEnemyIds.set(enemy.id, 2);
        }
        const splashTargets = this.getAliveEnemies().filter((e) => e.id !== enemy.id).slice(0, 2);
        splashTargets.forEach((adj) => {
          const splashHit = this.strikeEnemy(hero, def, adj, 1.3, 15);
          totalDmg += splashHit.damage;
          targetIds.push(adj.id);
        });
      }
    });
    if (def.id === 'cassandra' || def.id === 'lorelei') {
      this.addTalentStack(hero, 1);
    }

    this.pushLog(
      'skill',
      `${def.name} Skill [${def.skill.nameTh}] ทำดาเมจ ${totalDmg}${anyCrit ? ' CRIT!' : ''} | -1 SP (${this.sp}/${MAX_SP})`,
    );
    this.emitVisual({ kind: 'hero_skill', actorId: hero.id, targetIds, value: totalDmg, isCrit: anyCrit, label: def.skill.nameTh });

    this.gainEnergy(hero, def.skill.energyGain);
    this.onAnyAllyUsedSkill(hero.id);
  }

  private performUltimate(hero: HeroRuntimeState): void {
    const def = CHARACTER_MAP[hero.id];
    const mults = this.getMultipliers(def);
    hero.energy = 0;
    this.setActionBanner('ultimate', `${def.name} ปลดปล่อยอัลติเมท: ${def.ultimate.nameTh}`);
    audioEngine.playHeroSkillSfx(def.id, def.element, def.weaponType, true);
    const ultConstellation = this.heroEidolons[def.id] ?? 0;
    // C6 Tank/Sovereign: Grant +25% CRIT DMG to all 4 allies on Ultimate!
    if (ultConstellation >= 6 && (def.path === 'vanguard' || def.path === 'sovereign')) {
      this.getAliveHeroes().forEach((a) => {
        a.critDmgBuffPct = Math.max(a.critDmgBuffPct, 0.25);
        a.critDmgBuffTurns = Math.max(a.critDmgBuffTurns, 2);
      });
      this.pushLog('talent', `✦ [กลุ่มดาว C6] ${def.name} มอบบัฟ CRIT DMG +25% ให้เพื่อนทั้งทีม (2 เทิร์น)!`);
    }

    // Glacial Bastion 4-piece Set Effect: Grant 18% Max HP team shield after casting Ultimate!
    if (this.hero4pcSets[hero.id]?.has('glacial_bastion')) {
      this.getAliveHeroes().forEach((a) => {
        a.shieldHp = Math.max(a.shieldHp, Math.round(a.maxHp * 0.18));
      });
      this.pushLog('heal', `❄️ [เซ็ตเกราะเหมันต์ 4/4] กางโล่ 18% Max HP ให้ทั้งทีมหลังใช้อัลติเมท!`);
    }

    // Aurora Ult: Emergency Time Rewind (restore 50% missing HP, min 30% Max HP, extra +20% to lowest HP ally) + Cleanse 1 debuff
    if (def.id === 'aurora') {
      const alive = this.getAliveHeroes();
      const lowest = [...alive].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      let totalRewindHeal = 0;
      alive.forEach((a) => {
        const missingHeal = Math.round((a.maxHp - a.hp) * 0.5);
        const minHeal = Math.round(a.maxHp * mults.ultimate);
        const extraLowHeal = lowest && a.id === lowest.id ? Math.round(a.maxHp * 0.2) : 0;
        const healAmt = Math.max(minHeal, missingHeal) + extraLowHeal;
        this.healHero(a, healAmt);
        a.stunnedTurns = 0;
        totalRewindHeal += healAmt;
      });
      if (hasPassive(hero, 'aurora_p3_sp_save')) {
        this.sp = Math.min(MAX_SP, this.sp + 1);
      }
      const spText = hasPassive(hero, 'aurora_p3_sp_save') ? ' + คืน 1 SP' : '';
      this.pushLog(
        'ultimate',
        `★ ${def.name} ULTIMATE [${def.ultimate.nameTh}] ย้อนเวลาฟื้นฟู HP รวม +${totalRewindHeal} & ล้างดีบัฟทั้งทีม${spText}!`,
      );
      this.emitVisual({ kind: 'hero_heal', actorId: hero.id, targetIds: alive.map((a) => a.id), value: Math.round(totalRewindHeal / Math.max(1, alive.length)) });
      return;
    }

    // Seraphine Ult: Team Energy Battery (+30 EN) + Team ATK +35% / DMG +20% / Crit +15% + Light Shield (Lv.60) + +15% Team AV
    if (def.id === 'seraphine') {
      const alive = this.getAliveHeroes();
      const grantShield = hasPassive(hero, 'seraphine_p3_ult_shield');
      alive.forEach((a) => {
        if (a.id !== hero.id) this.gainEnergy(a, 30);
        a.atkBuffPct = Math.max(a.atkBuffPct, 0.35);
        a.dmgBonusPct = Math.max(a.dmgBonusPct, 0.2);
        a.critBuffPct = Math.max(a.critBuffPct, 0.15);
        a.atkBuffTurns = Math.max(a.atkBuffTurns, 2);
        a.actionGauge = Math.min(ACTION_THRESHOLD - 1, a.actionGauge + 1500);
        if (grantShield) {
          a.shieldHp = Math.max(a.shieldHp, Math.round(a.maxHp * 0.12));
        }
      });
      const shieldText = grantShield ? ' + โล่แสง 12% Max HP' : '';
      this.pushLog(
        'ultimate',
        `★ ${def.name} ULTIMATE [${def.ultimate.nameTh}] ฟื้นพลังงานทั้งทีม +30 EN, บัฟ ATK +35%/ดาเมจ +20% & เร่งเกจ +15% AV${shieldText}!`,
      );
      this.emitVisual({ kind: 'hero_heal', actorId: hero.id, targetIds: alive.map((a) => a.id), value: 30 });
      return;
    }

    // Lyra Ult: Massive Team Heal + Cleanse
    if (def.id === 'lyra') {
      const alive = this.getAliveHeroes();
      const healAmt = Math.round(hero.maxHp * mults.ultimate);
      alive.forEach((a) => {
        this.healHero(a, healAmt);
        a.stunnedTurns = 0;
      });
      this.pushLog('ultimate', `★ ${def.name} ULTIMATE [${def.ultimate.nameTh}] ฟื้นฟู HP ทั้งทีม +${healAmt} & ล้างดีบัฟ!`);
      this.emitVisual({ kind: 'hero_heal', actorId: hero.id, targetIds: alive.map((a) => a.id), value: healAmt });
      return;
    }

    // Aurelia Ult: Restore Energy +15 to all allies & Team ATK/DMG buff
    if (def.id === 'aurelia') {
      const alive = this.getAliveHeroes();
      alive.forEach((a) => {
        if (a.id !== hero.id) this.gainEnergy(a, 15);
        a.atkBuffPct = Math.max(a.atkBuffPct, 0.3);
        a.atkBuffTurns = Math.max(a.atkBuffTurns, 2);
      });
      this.pushLog('ultimate', `★ ${def.name} ULTIMATE [${def.ultimate.nameTh}] ฟื้นพลังงานทีม +15 & บัฟดาเมจทั้งทีม!`);
      this.emitVisual({ kind: 'hero_heal', actorId: hero.id, targetIds: alive.map((a) => a.id), value: 15 });
      return;
    }

    // Gustav Ult: Heavy Team DEF Shield
    if (def.id === 'gustav') {
      const shieldAmt = Math.round(hero.def * mults.ultimate + 180);
      const alive = this.getAliveHeroes();
      alive.forEach((a) => {
        a.shieldHp = Math.max(a.shieldHp, shieldAmt);
      });
      this.pushLog('ultimate', `★ ${def.name} ULTIMATE [${def.ultimate.nameTh}] กางโล่ปฐพีทั้งทีม +${shieldAmt}!`);
      this.emitVisual({ kind: 'hero_heal', actorId: hero.id, targetIds: alive.map((a) => a.id), value: shieldAmt });
      return;
    }

    // Lilith Ult: Full-Team Heal + Cleanse
    if (def.id === 'lilith') {
      const alive = this.getAliveHeroes();
      const healAmt = Math.round(hero.maxHp * mults.ultimate);
      alive.forEach((a) => {
        this.healHero(a, healAmt);
        a.stunnedTurns = 0;
      });
      this.pushLog('ultimate', `★ ${def.name} ULTIMATE [${def.ultimate.nameTh}] ฟื้นฟู HP ทั้งทีม +${healAmt}!`);
      this.emitVisual({ kind: 'hero_heal', actorId: hero.id, targetIds: alive.map((a) => a.id), value: healAmt });
      return;
    }

    // Sylphia Ult: Heal all + apply Earth/Nature aura to all enemies
    if (def.id === 'sylphia') {
      const alive = this.getAliveHeroes();
      const healAmt = Math.round(hero.maxHp * mults.ultimate);
      alive.forEach((a) => this.healHero(a, healAmt));
      this.getAliveEnemies().forEach((e) => {
        if (!e.elementalAura) e.elementalAura = 'earth';
      });
      this.pushLog('ultimate', `★ ULTIMATE! ${def.name} [${def.ultimate.nameTh}] ฮีลทั้งทีม +${healAmt} HP & แปะธาตุพฤกษาหมู่!`);
      this.emitVisual({ kind: 'hero_ultimate', actorId: hero.id, targetIds: alive.map((a) => a.id), value: healAmt, label: `ULT: ${def.ultimate.nameTh}` });
      this.addTalentStack(hero, 1);
      return;
    }

    // Vulcan Ult: Crystal Shield + +2 SP + Team Speed/ATK Buff
    if (def.id === 'vulcan') {
      const shieldBonus = hasPassive(hero, 'vulcan_p2_crystal_shield_up') ? 1.3 : 1.0;
      const shieldAmt = Math.round(hero.maxHp * mults.ultimate * shieldBonus);
      this.sp = Math.min(MAX_SP, this.sp + 2);
      const alive = this.getAliveHeroes();
      alive.forEach((a) => {
        a.shieldHp += shieldAmt;
        a.atkBuffPct = Math.max(a.atkBuffPct, 0.25);
        a.atkBuffTurns = 2;
      });
      this.pushLog('ultimate', `★ ULTIMATE! ${def.name} [${def.ultimate.nameTh}] โล่ผลึก +${shieldAmt} & ฟื้น +2 SP (${this.sp}/${MAX_SP})`);
      this.emitVisual({ kind: 'hero_ultimate', actorId: hero.id, targetIds: alive.map((a) => a.id), value: shieldAmt, label: `ULT: ${def.ultimate.nameTh}` });
      return;
    }

    const targets =
      def.ultimate.target === 'all_enemies'
        ? this.getAliveEnemies()
        : ([this.getPrimaryEnemy()].filter(Boolean) as EnemyRuntimeState[]);
    if (targets.length === 0) return;

    // Luciana Ult grants Death-Save to all allies!
    if (def.id === 'luciana') {
      this.getAliveHeroes().forEach((a) => (a.deathSaveReady = true));
    }

    // Serena Ult amplifies Elemental Reactions by +35%
    if (def.id === 'serena') {
      this.reactionAmpTurns = 3;
    }

    // Astrea MYTHIC Ult: Genesis — 550% AoE Light+True DMG, 100% Toughness Break, -35% DEF, 3-turn Primordial Dimension
    if (def.id === 'astrea') {
      this.primordialDomainTurns = 3;
      targets.forEach((e) => {
        if (!e.alive) return;
        e.def = Math.max(5, Math.round(e.def * 0.65)); // -35% DEF
        this.starfallMarkedEnemyIds.add(e.id);
        if (!e.isBroken) {
          e.toughness = 0;
          this.triggerWeaknessBreak(hero, def, e); // 100% Shield/Toughness Break!
        }
      });
      this.pushLog(
        'ultimate',
        '✦ [ห้วงมิติปฐมกาล] แอสเทรียกางม่านดารา 3 เทิร์น — ลด DEF ศัตรู -35%, ทะลุเกราะขาว 100% และบัฟเพื่อนร่วมทีม +30% DMG!',
      );
    }

    // Lorelei Ult: Open Abyssal Zone (2-3 turns: +20% elemental & reaction dmg taken) + Freeze chance
    if (def.id === 'lorelei') {
      audioEngine.playBgm('bgm_lorelei_aria');
      const zoneTurns = hasPassive(hero, 'lorelei_p2_freeze_bonus') ? 3 : 2;
      this.abyssalZoneTurns = Math.max(this.abyssalZoneTurns, zoneTurns);
      const freezeChance = hasPassive(hero, 'lorelei_p2_freeze_bonus') ? 0.65 : 0.5;
      targets.forEach((e) => {
        if (e.alive) {
          if (Math.random() < freezeChance) {
            e.stunnedTurns = Math.max(e.stunnedTurns, 1);
          }
          if (!e.elementalAura) e.elementalAura = 'ice';
        }
      });
      this.pushLog('reaction', `🌊 [อาณาเขตทะเลลึก] ลอเรไลกางอาณาเขต ${zoneTurns} เทิร์น — ศัตรูรับดาเมจธาตุและปฏิกิริยาธาตุแรงขึ้น +20%!`);
    }

    let totalDmg = 0;
    let anyCrit = false;
    let killsByUlt = 0;
    const targetIds: string[] = [];

    const ultToughness = def.id === 'cassandra' ? 60 : 40;
    targets.forEach((enemy) => {
      const wasAlive = enemy.alive;
      let bonusMult = 1.0;
      let defIgnore = 0;

      if (def.id === 'caleb') {
        const missingHpPct = 1 - hero.hp / hero.maxHp;
        bonusMult += Math.min(0.6, missingHpPct * 0.8);
      } else if (def.id === 'fenris') {
        defIgnore = 0.3;
      } else if (def.id === 'mordred') {
        defIgnore = 1.0; // True Damage!
        bonusMult += (1 - enemy.hp / enemy.maxHp) * 0.5;
      } else if (def.id === 'astrea') {
        defIgnore = 1.0; // True Damage + Light Genesis Blast!
      } else if (def.id === 'sirius') {
        // Sirius Ultimate: Strip enemy buffs + 30% Action Bar pushback + 620% primary (100% crit on Rift Mark) + 280% AoE
        enemy.damageReductionPct = 0;
        enemy.reflectMode = false;
        enemy.actionGauge = Math.max(0, enemy.actionGauge - 3000);
        const isPrimary = enemy.id === targets[0]?.id;
        bonusMult = isPrimary ? 1.0 : 2.8 / Math.max(1, mults.ultimate);
        if (this.eclipseRiftMarkedEnemyIds.has(enemy.id)) {
          defIgnore = Math.min(1, defIgnore + 0.35);
        }
      } else if (def.id === 'cassandra' && hasPassive(hero, 'cassandra_p3_ult_burst')) {
        bonusMult += 0.2;
      }

      const siriusGuaranteedCrit =
        def.id === 'sirius' && this.eclipseRiftMarkedEnemyIds.has(enemy.id) ? 1.0 : 0;
      const { damage, isCrit } = this.strikeEnemy(
        hero,
        def,
        enemy,
        mults.ultimate * bonusMult,
        ultToughness,
        siriusGuaranteedCrit,
        defIgnore,
      );
      totalDmg += damage;
      if (isCrit) anyCrit = true;
      targetIds.push(enemy.id);

      if (def.id === 'electra' && enemy.alive && enemy.dots.length > 0) {
        const burst = enemy.dots.reduce((sum, d) => sum + d.damagePerTick, 0);
        totalDmg += burst;
        this.applyDamageToEnemy(enemy, burst, hero);
      }
      if (wasAlive && !enemy.alive) killsByUlt += 1;
    });

    if (def.id === 'cassandra' && hasPassive(hero, 'cassandra_p3_ult_burst')) {
      this.gainEnergy(hero, 15);
    }

    if (def.id === 'caleb') {
      this.healHero(hero, Math.round(hero.maxHp * 0.25));
    }
    if (def.id === 'mordred' && killsByUlt > 0 && hasPassive(hero, 'mordred_p3_ult_kill_refund_40')) {
      this.gainEnergy(hero, 40);
    }

    // Hollow Empress Phase 2: Ultimate pulls Doomsday Clock back -2 ticks!
    if (this.doomsdayClock !== null) {
      this.doomsdayClock = Math.max(0, this.doomsdayClock - 2);
      // Sirius/Aurora Ult also strips Hollow Empress Constellation Drain Shield!
      if (def.id === 'sirius' || def.id === 'aurora') {
        this.enemies.forEach((e) => {
          if (e.bossMechanicId === 'hollow_empress' && e.shieldHp > 0) {
            e.shieldHp = 0;
            this.pushLog('break', `✨ ${def.name} ล้างม่านสะท้อนเงาของจักรพรรดินีแอสเทรียสำเร็จ!`);
          }
        });
      }
    }

    this.pushLog('ultimate', `★ ULTIMATE! ${def.name} [${def.ultimate.nameTh}] ดาเมจ ${totalDmg}${anyCrit ? ' CRIT!' : ''}`);
    this.emitVisual({ kind: 'hero_ultimate', actorId: hero.id, targetIds, value: totalDmg, isCrit: anyCrit, label: `ULT: ${def.ultimate.nameTh}` });
  }

  private performFollowUp(hero: HeroRuntimeState): void {
    const def = CHARACTER_MAP[hero.id];
    const mults = this.getMultipliers(def);
    const talent = def.talent;

    if (talent.followUpKind === 'heal_and_damage') {
      const alive = this.getAliveHeroes();
      const healAmt = Math.round(hero.maxHp * (talent.followUpHealHpRatio ?? 0.12));
      alive.forEach((a) => this.healHero(a, healAmt));
      const target = this.getPrimaryEnemy();
      const dmg = target ? this.strikeEnemy(hero, def, target, mults.talent, 15).damage : 0;
      this.pushLog('talent', `⚡ FOLLOW-UP! ${def.name} [${talent.followUpName}] ฮีล +${healAmt} & ดาเมจ ${dmg}`);
      this.emitVisual({ kind: 'hero_fua', actorId: hero.id, targetIds: target ? [target.id] : [], value: dmg, label: `FUA: ${talent.followUpName}` });
      this.gainEnergy(hero, talent.followUpEnergyGain);
      return;
    }

    const targets =
      talent.followUpKind === 'aoe_damage'
        ? this.getAliveEnemies()
        : ([this.getPrimaryEnemy()].filter(Boolean) as EnemyRuntimeState[]);
    if (targets.length === 0) return;

    let totalDmg = 0;
    let anyCrit = false;
    const targetIds: string[] = [];
    const fuaAnomalyMult = this.combatMode === 'tower' && this.activeTowerAnomaly === 'fua_boost' ? 1.4 : 1.0;

    targets.forEach((enemy) => {
      const { damage, isCrit } = this.strikeEnemy(hero, def, enemy, mults.talent * fuaAnomalyMult, 15);
      totalDmg += damage;
      if (isCrit) anyCrit = true;
      targetIds.push(enemy.id);
      if (def.id === 'caleb' && enemy.alive && def.skill.dotEffect) this.applyDot(enemy, hero, def.skill.dotEffect);
    });

    if (def.id === 'vulcan') {
      this.getAliveHeroes().forEach((a) => this.gainEnergy(a, 10));
    }

    this.pushLog('talent', `⚡ FOLLOW-UP! ${def.name} [${talent.followUpName}] ดาเมจ ${totalDmg}${anyCrit ? ' CRIT!' : ''}`);
    this.emitVisual({ kind: 'hero_fua', actorId: hero.id, targetIds, value: totalDmg, isCrit: anyCrit, label: `FUA: ${talent.followUpName}` });
    this.gainEnergy(hero, talent.followUpEnergyGain);
  }

  private strikeEnemy(
    hero: HeroRuntimeState,
    def: CharacterDefinition,
    enemy: EnemyRuntimeState,
    multiplier: number,
    toughnessDamage: number,
    extraCritRate = 0,
    defIgnore = 0,
  ): { damage: number; isCrit: boolean } {
    if (!enemy.alive) return { damage: 0, isCrit: false };

    let reactionMult = 1.0;
    let reaction: ElementalReactionResult | null = null;

    if (enemy.elementalAura && enemy.elementalAura !== def.element) {
      reaction = resolveElementalReaction(enemy.elementalAura, def.element);
      if (reaction) {
        reactionMult = reaction.damageMultiplier;
        enemy.elementalAura = null;
      }
    } else if (!enemy.elementalAura) {
      enemy.elementalAura = def.element;
    }

    let passiveDmgBonus = 1.0 + hero.dmgBonusPct;
    const heroCLv = this.heroEidolons[def.id] ?? 0;
    const isHeroDps =
      def.path === 'striker' || def.path === 'marksman' || def.path === 'arcanist' || def.path === 'reaver';
    if (this.combatMode === 'parallel_rift') {
      if (this.activeRiftBuffId === 'shield_heal_amp' && hero.shieldHp > 0) passiveDmgBonus += 0.25;
      if (this.activeRiftBuffId === 'ult_amp' && this.activeActorIsUltimate) passiveDmgBonus += 0.35;
    }
    if (heroCLv >= 6 && isHeroDps && this.activeActorIsUltimate) {
      passiveDmgBonus += 0.3; // C6 DPS: +30% Ultimate DMG
    }
    if (heroCLv >= 2 && (def.id === 'astrea' || def.id === 'raven')) {
      defIgnore = Math.min(1, defIgnore + 0.18); // C2 Astrea/Raven: +18% DEF Ignore
    }
    if (this.primordialDomainTurns > 0) {
      passiveDmgBonus += 0.3; // Astrea's Primordial Dimension: +30% team DMG
    }
    if (this.abyssalZoneTurns > 0) {
      passiveDmgBonus += 0.2; // Lorelei's Abyssal Zone: +20% elemental damage taken
    }
    if (
      def.id === 'astrea' &&
      hasPassive(hero, 'astrea_p3_celestial_crit') &&
      this.starfallMarkedEnemyIds.has(enemy.id)
    ) {
      extraCritRate += 0.15;
    }
    if (
      def.id === 'sirius' &&
      hasPassive(hero, 'sirius_p3_oblivion_crit') &&
      this.eclipseRiftMarkedEnemyIds.has(enemy.id)
    ) {
      defIgnore = Math.min(1, defIgnore + 0.15);
      passiveDmgBonus += 0.35;
    }
    if (heroCLv >= 2 && (def.id === 'astrea' || def.id === 'sirius' || def.id === 'raven')) {
      defIgnore = Math.min(1, defIgnore + 0.18);
    }
    if (hasPassive(hero, 'cassandra_p2_frozen_break_dmg') && (enemy.stunnedTurns > 0 || enemy.isBroken)) {
      passiveDmgBonus += 0.3; // Cassandra Lv.40: +30% DMG vs Frozen or Broken enemies
    }
    if (hasPassive(hero, 'luciana_p2_void_break_dmg') && (enemy.element === 'dark' || enemy.isBroken)) {
      passiveDmgBonus += 0.3;
    }
    if (hasPassive(hero, 'fenris_p2_boss_slayer') && enemy.isBoss) {
      passiveDmgBonus += 0.3;
    }
    if (hasPassive(hero, 'serena_p2_unfreeze_bonus') && (enemy.dots.length > 0 || enemy.stunnedTurns > 0)) {
      passiveDmgBonus += 0.25;
    }
    if (hasPassive(hero, 'serena_p3_debuff_def_ignore')) {
      defIgnore = Math.min(1, defIgnore + Math.min(0.3, enemy.dots.length * 0.1));
    }

    const breakVulnerability = enemy.isBroken ? 1.25 : 1.0;
    const shieldReduction = enemy.damageReductionPct > 0 ? 1 - enemy.damageReductionPct : 1.0;
    const { damage, isCrit } = this.calculateDamage(
      hero,
      enemy,
      multiplier * reactionMult * breakVulnerability * shieldReduction * passiveDmgBonus,
      extraCritRate,
      defIgnore,
    );

    this.applyDamageToEnemy(enemy, damage, hero);
    // C6 DPS: Bonus 25% True DMG repeat strike!
    if (heroCLv >= 6 && isHeroDps && enemy.alive && damage > 0) {
      const c6TrueDmg = Math.max(10, Math.round(damage * 0.25));
      this.applyDamageToEnemy(enemy, c6TrueDmg, hero);
    }
    soundEngine.playAttack(def.element);

    if (enemy.reflectMode && hero.alive && damage > 0) {
      const reflected = Math.max(6, Math.round(damage * 0.2));
      hero.hp = Math.max(1, hero.hp - reflected);
      this.pushLog('enemy', `🪞 [สะท้อนดาเมจ] ${enemy.nameTh} สะท้อน ${reflected} ดาเมจใส่ ${def.name}!`);
    }

    if (reaction) {
      // Artifact 4pc: Void Stalker — Elemental Reaction also builds +8% ATK stack (max 4)
      if (this.hero4pcSets[hero.id]?.has('void_stalker')) {
        const prev = this.voidStalkerStacks[hero.id] ?? 0;
        if (prev < 4) this.voidStalkerStacks[hero.id] = prev + 1;
      }
      let reactBonus = this.reactionAmpTurns > 0 ? 1.35 : 1.0;
      if (this.abyssalZoneTurns > 0) reactBonus += 0.2; // Lorelei's Abyssal Zone: +20% elemental reaction damage
      if (this.eclipseRiftMarkedEnemyIds.has(enemy.id)) reactBonus += 0.25; // Sirius Eclipse Rift Mark: +25% Reaction & True DMG taken
      if (this.combatMode === 'parallel_rift' && this.activeRiftBuffId === 'reaction_amp') reactBonus += 0.38;
      if (heroCLv >= 4 && isHeroDps) reactBonus += 0.2; // C4 DPS: +20% Elemental Reaction DMG
      if (this.heroes.some((h) => h.alive && (this.heroEidolons[h.id] ?? 0) >= 4 && CHARACTER_MAP[h.id]?.path === 'sovereign')) {
        reactBonus += 0.15; // C4 Support: +15% Team Reaction DMG
      }
      if (this.combatMode === 'tower' && this.activeTowerAnomaly === 'reaction_boost') reactBonus += 0.45;
      if (hasPassive(hero, 'caleb_p2_crit_fire_reaction') && def.element === 'fire') reactBonus += 0.35;
      if (hasPassive(hero, 'electra_p2_overload_shock_40')) reactBonus += 0.4;
      if (hasPassive(hero, 'mordred_p2_eclipse_50') && reaction.trueDamageMultiplier) reactBonus += 0.5;

      let extraText = '';
      if (reaction.aoeBonusMultiplier) {
        const aoeDmg = Math.max(10, Math.round(hero.atk * reaction.aoeBonusMultiplier * (1 + hero.breakEffect) * reactBonus));
        this.getAliveEnemies().forEach((e) => {
          this.applyDamageToEnemy(e, aoeDmg, hero);
          if (reaction?.swirlElement && e.alive && !e.elementalAura) e.elementalAura = reaction.swirlElement;
        });
        extraText += ` (+${aoeDmg} AoE)`;
      }
      if (reaction.trueDamageMultiplier && enemy.alive) {
        const trueDmg = Math.max(12, Math.round(hero.atk * reaction.trueDamageMultiplier * (1 + hero.breakEffect) * reactBonus));
        this.applyDamageToEnemy(enemy, trueDmg, hero);
        extraText += ` (+${trueDmg} True DMG)`;
      }
      if (reaction.appliesShock && enemy.alive) {
        this.applyDot(enemy, hero, { type: 'shock', nameTh: 'ช็อตไฟฟ้า', multiplier: 0.45, durationTurns: 2 });
      }
      if (reaction.appliesFreeze && enemy.alive) {
        enemy.actionGauge = Math.max(0, enemy.actionGauge - 3000);
        if (Math.random() < 0.5) {
          enemy.stunnedTurns = Math.max(enemy.stunnedTurns, 1);
          extraText += ' (-30% AV + แช่แข็ง 1 เทิร์น!)';
        } else {
          extraText += ' (-30% AV)';
        }
      }

      // Trigger reaction-based hero talents/passives (Electra, Serena, Sylphia, Fenris, Astrea)
      this.fieldReactionCount += 1;
      // Hollow Empress Phase 1 Starlight Prison shatter check (2 reactions frees ally & stuns boss 1T!)
      if (this.starlightPrisonHeroId && this.starlightPrisonBreaksLeft > 0) {
        this.starlightPrisonBreaksLeft -= 1;
        if (this.starlightPrisonBreaksLeft <= 0) {
          const freed = this.heroes.find((h) => h.id === this.starlightPrisonHeroId);
          if (freed) freed.stunnedTurns = 0;
          this.starlightPrisonHeroId = null;
          this.enemies.forEach((e) => {
            if (e.bossMechanicId === 'hollow_empress') e.stunnedTurns = Math.max(e.stunnedTurns, 1);
          });
          this.setActionBanner('break', '💎 ผนึกเพชรดาราแตกสลาย! ปลดปล่อยเพื่อนและจักรพรรดินีมึนงง 1 เทิร์น!');
          this.pushLog('break', '💎 [ผนึกแตก!] ปฏิกิริยาธาตุทำลายผนึกเพชรดาราสำเร็จ! จักรพรรดินีติดมึนงง 1 เทิร์น!');
        }
      }
      // Hollow Empress Phase 2 Doomsday Clock: Elemental Reaction rewinds -2 ticks!
      if (this.doomsdayClock !== null) {
        this.doomsdayClock = Math.max(0, this.doomsdayClock - 2);
      }
      this.heroes.forEach((h) => {
        if (!h.alive) return;
        if (h.id === 'electra' || h.id === 'serena') this.addTalentStack(h, 1);
        if (h.id === 'astrea') {
          if (this.primordialDomainTurns > 0) {
            if (!this.followUpQueue.includes('astrea')) this.followUpQueue.push('astrea');
          } else {
            this.addTalentStack(h, 1);
          }
        }
        // Sirius Passive "เสียงสะท้อนทวิภพ": Free Follow-up + 15 EN whenever Eclipse (Light+Dark) triggers!
        if (h.id === 'sirius' && reaction.nameTh.includes('สุริยคราส')) {
          if (!this.followUpQueue.includes('sirius')) this.followUpQueue.push('sirius');
          this.gainEnergy(h, 15);
        }
        if (hasPassive(h, 'sylphia_p2_reaction_def_shred') && enemy.alive) {
          enemy.def = Math.max(5, Math.round(enemy.def * 0.92));
        }
        if (hasPassive(h, 'fenris_p3_swirl_energy_spd') && reaction?.swirlElement) {
          this.gainEnergy(h, 15);
        }
      });

      soundEngine.playMagicSkill(def.element);
      this.setActionBanner('reaction', `ปฏิกิริยาธาตุ: ${reaction.nameTh.split(' (')[0]}!`);
      this.pushLog('reaction', `✨ [ปฏิกิริยา: ${reaction.nameTh}] บน ${enemy.nameTh}${extraText}`);
      this.emitVisual({ kind: 'elemental_reaction', actorId: hero.id, targetIds: [enemy.id], label: reaction.nameTh.split(' ')[0] });
    }

    if (enemy.alive && !enemy.isBroken && enemy.weaknesses.includes(def.element)) {
      const effectiveToughnessDmg = hasPassive(hero, 'cassandra_p1_shield_breaker')
        ? Math.round(toughnessDamage * 1.35)
        : toughnessDamage;
      enemy.toughness = Math.max(0, enemy.toughness - effectiveToughnessDmg);
      if (enemy.toughness === 0) {
        this.triggerWeaknessBreak(hero, def, enemy);
        if (def.id === 'cassandra') this.addTalentStack(hero, 1);
      }
    }

    return { damage, isCrit };
  }

  private triggerWeaknessBreak(hero: HeroRuntimeState, def: CharacterDefinition, enemy: EnemyRuntimeState): void {
    enemy.isBroken = true;
    enemy.stunnedTurns = 1;
    enemy.damageReductionPct = 0;
    enemy.reflectMode = false;

    let cancelNote = '';
    if (enemy.chargingUltimate) {
      enemy.chargingUltimate = false;
      enemy.chargeWarningTh = null;
      enemy.lockedTargetHeroId = null;
      cancelNote = ' · ขัดจังหวะท่าไม้ตายสำเร็จ!';
    }

    const breakAnomalyMult = this.combatMode === 'tower' && this.activeTowerAnomaly === 'break_surge' ? 1.5 : 1.0;
    const breakDmg = Math.max(20, Math.round(hero.atk * 1.35 * (1 + hero.breakEffect) * breakAnomalyMult));
    this.applyDamageToEnemy(enemy, breakDmg, hero);

    if (enemy.alive) {
      this.applyDot(enemy, hero, {
        type: def.element === 'lightning' ? 'shock' : 'burn',
        nameTh: `Break (${def.elementLabelTh})`,
        multiplier: 0.4 * (1 + hero.breakEffect),
        durationTurns: 2,
      });
    }

    // Trigger Break passives/talents (Fenris Extra Turn, Caleb Advance, Mordred Black Hole stack)
    if (hero.id === 'fenris') {
      hero.actionGauge = ACTION_THRESHOLD;
      this.addTalentStack(hero, 1);
    }
    if (hasPassive(hero, 'caleb_p3_kill_break_advance')) {
      hero.actionGauge = Math.min(ACTION_THRESHOLD, hero.actionGauge + 5000);
    }
    const mordred = this.heroes.find((h) => h.id === 'mordred' && h.alive);
    if (mordred) this.addTalentStack(mordred, 1);

    this.pushLog(
      'break',
      `💥 WEAKNESS BREAK! ${def.name} ทำลายเกราะ ${enemy.nameTh} ดาเมจ ${breakDmg} · มึนงง 1 เทิร์น & โดนแรงขึ้น 25%${cancelNote}`,
    );
    soundEngine.playBreak();
    this.emitVisual({ kind: 'weakness_break', actorId: hero.id, targetIds: [enemy.id], value: breakDmg, label: 'WEAKNESS BREAK!' });
  }

  private performEnemyTurn(enemy: EnemyRuntimeState): void {
    if (enemy.dots.length > 0) {
      for (let i = enemy.dots.length - 1; i >= 0; i--) {
        const dot = enemy.dots[i];
        this.applyDamageToEnemy(enemy, dot.damagePerTick);
        this.pushLog('dot', `[DoT ${dot.nameTh}] ${enemy.nameTh} -${dot.damagePerTick} HP`);
        this.emitVisual({ kind: 'dot_tick', actorId: dot.sourceHeroId, targetIds: [enemy.id], value: dot.damagePerTick });
        dot.turnsRemaining -= 1;
        if (dot.turnsRemaining <= 0) enemy.dots.splice(i, 1);
        if (!enemy.alive) return;
      }
    }

    if (enemy.stunnedTurns > 0) {
      enemy.stunnedTurns -= 1;
      if (enemy.stunnedTurns === 0) {
        enemy.isBroken = false;
        enemy.toughness = enemy.maxToughness;
      }
      this.pushLog('break', `${enemy.nameTh} มึนงงจาก Weakness Break! (ข้ามเทิร์นและฟื้นเกราะขาว)`);
      if (this.combatMode === 'labyrinth') {
        const clearedRoom = this.activeLabyrinthRoom;
        const carryState: Record<string, { hpPct: number; energy: number }> = {};
        this.heroes.forEach((h) => {
          carryState[h.id] = {
            hpPct: h.alive ? Math.max(0.01, h.hp / Math.max(1, h.maxHp)) : 0,
            energy: h.energy,
          };
        });
        this.combatMode = 'campaign';
        this.isBossChallenge = false;
        this.activeLabyrinthBlessings = [];
        soundEngine.setBossMode(false);
        this.rebuildActiveHeroes(true);
        this.spawnWave(1, false);
        this.pushLog('system', `🌀 ผ่านเขาวงกตดาราจักร ห้องที่ ${clearedRoom} สำเร็จ!`);
        this.callbacks.onLabyrinthRoomWon?.({ room: clearedRoom, carryState });
        this.emit();
        return;
      }

      if (this.combatMode === 'exploration') {
        this.combatMode = 'campaign';
        this.isBossChallenge = false;
        soundEngine.setBossMode(false);
        this.rebuildActiveHeroes(true);
        this.spawnWave(1, false);
        this.pushLog('system', 'พ่ายแพ้ในการปะทะ! กลับสู่จุดพักฟื้น');
        this.emit();
        return;
      }
      if (this.combatMode === 'raid') {
        this.raidBossTurnsRemaining = Math.max(0, this.raidBossTurnsRemaining - 1);
        if (this.raidBossTurnsRemaining === 0) this.completeRaidAndReturn();
      }
      if (this.combatMode === 'dragon_raid') {
        this.raidBossTurnsRemaining = Math.max(0, this.raidBossTurnsRemaining - 1);
        if (this.raidBossTurnsRemaining === 0) this.completeDragonRaidAndReturn();
      }
      return;
    }

    if (this.combatMode === 'dragon_raid') {
      const aliveHeroes = this.getAliveHeroes();
      aliveHeroes.forEach((h) => this.dealEnemyDamageToHero(enemy, h, 0.92));
      this.raidBossTurnsRemaining = Math.max(0, this.raidBossTurnsRemaining - 1);
      this.pushLog(
        'enemy',
        `🐉 ${enemy.nameTh} พ่นลมหายใจดาราจักร! (เหลือ ${this.raidBossTurnsRemaining}/${DRAGON_RAID_MAX_TURNS} เทิร์น)`,
      );
      if (this.raidBossTurnsRemaining === 0) {
        this.completeDragonRaidAndReturn();
      }
      return;
    }

    if (this.combatMode === 'raid') {
      const aliveHeroes = this.getAliveHeroes();
      aliveHeroes.forEach((h) => this.dealEnemyDamageToHero(enemy, h, 0.95));
      this.raidBossTurnsRemaining = Math.max(0, this.raidBossTurnsRemaining - 1);
      this.pushLog('enemy', `🌌 ${enemy.nameTh} โจมตีทั้งทีม! (เหลือ ${this.raidBossTurnsRemaining}/15 เทิร์นบอส)`);
      if (this.raidBossTurnsRemaining === 0) {
        this.completeRaidAndReturn();
      }
      return;
    }

    if (enemy.isBoss && enemy.bossMechanicId) {
      this.performBossAction(enemy);
      return;
    }

    if (enemy.nameTh.includes('หน่อไม้พิษ')) {
      const target = this.pickHeroTarget();
      if (!target) return;
      const dmg = this.dealEnemyDamageToHero(enemy, target, 0.9);
      const boss = this.enemies.find((e) => e.alive && e.bossMechanicId === 'sylvanus');
      if (boss) {
        const heal = Math.round(dmg * 1.4);
        boss.hp = Math.min(boss.maxHp, boss.hp + heal);
        this.pushLog('enemy', `🌱 หน่อไม้พิษดูดเลือด ${CHARACTER_MAP[target.id].name} -${dmg} HP ฟื้นให้ซิลวานัส +${heal} HP`);
      }
      return;
    }

    const target = this.pickHeroTarget();
    if (!target) return;
    const dmg = this.dealEnemyDamageToHero(enemy, target, 1.0);
    this.pushLog('enemy', `${enemy.nameTh} โจมตี ${CHARACTER_MAP[target.id].name} -${dmg} HP (+10 EN)`);
  }

  private performBossAction(boss: EnemyRuntimeState): void {
    boss.bossTurnCounter += 1;
    const aliveHeroes = this.getAliveHeroes();
    if (aliveHeroes.length === 0) return;

    if (boss.bossMechanicId === 'hollow_empress') {
      const isPhase2 = (boss.bossPhase ?? 1) === 2;
      if (!isPhase2) {
        // Phase 1: "บัลลังก์แห่งน้ำแข็งไร้กาล"
        if (boss.chargingUltimate) {
          boss.chargingUltimate = false;
          boss.chargeWarningTh = null;
          aliveHeroes.forEach((h) => this.dealEnemyDamageToHero(boss, h, 1.75));
          this.pushLog('enemy', '❄️ [พิพากษาเหมันต์ไร้กาล] จักรพรรดินีแอสเทรียฟาดคลื่นน้ำแข็ง+มืดหมู่ทั้งทีม!');
          return;
        }
        // Every 3 turns: Starlight Prison traps highest-ATK hero
        if (boss.bossTurnCounter % 3 === 1 && !this.starlightPrisonHeroId) {
          const topAtk = [...aliveHeroes].sort((a, b) => b.atk - a.atk)[0];
          if (topAtk) {
            this.starlightPrisonHeroId = topAtk.id;
            this.starlightPrisonBreaksLeft = 2;
            topAtk.stunnedTurns = 3;
            this.setActionBanner(
              'break',
              `💎 ผนึกเพชรดารา! ${CHARACTER_MAP[topAtk.id]?.name ?? topAtk.id} ถูกขัง (ทำปฏิกิริยาธาตุ 2 ครั้งเพื่อช่วย!)`,
            );
            this.pushLog(
              'enemy',
              `💎 [ผนึกเพชรดารา] จักรพรรดินีขัง ${CHARACTER_MAP[topAtk.id]?.name ?? topAtk.id} ในผลึกแก้ว! (ใช้ปฏิกิริยาธาตุ 2 ครั้งเพื่อปลดปล่อย)`,
            );
            return;
          }
        }
        if (boss.bossTurnCounter % 3 === 0) {
          boss.chargingUltimate = true;
          boss.chargeWarningTh = '⚠️ เตือน! จักรพรรดินีกำลังชาร์จคลื่นน้ำแข็ง+มืดหมู่ (เตรียมโล่/ฮีลใน 1 เทิร์น!)';
          this.setActionBanner('break', '⚠️ จักรพรรดินีชาร์จท่าใหญ่! เตรียมรับมือใน 1 เทิร์น!');
          return;
        }
        const target = this.pickHeroTarget();
        if (target) {
          const dmg = this.dealEnemyDamageToHero(boss, target, 1.25);
          this.pushLog('enemy', `❄️ จักรพรรดินีแอสเทรียฟาดหอกเหมันต์ใส่ ${CHARACTER_MAP[target.id].name} -${dmg} HP`);
        }
        return;
      }

      // Phase 2: "อวตารกลืนเส้นเวลา" — Doomsday Clock (12 Ticks) + Constellation Drain Shield
      const nextClock = Math.min(12, (this.doomsdayClock ?? 0) + 2);
      this.doomsdayClock = nextClock;
      if (nextClock >= 12) {
        this.doomsdayClock = 0;
        aliveHeroes.forEach((h) => {
          const trueDmg = Math.round(h.maxHp * 0.7);
          h.hp = Math.max(1, h.hp - trueDmg);
        });
        this.setActionBanner('break', '⏳ นาฬิกาสูญสลายครบ 12 ขีด! ล้างสนาม True DMG 70% Max HP!');
        this.pushLog('enemy', '⏳ [นาฬิกาสูญสลาย 12/12] เส้นเวลาพังทลาย! ฝั่งเราเสีย HP 70% ทั้งทีม!');
        return;
      }
      if (boss.bossTurnCounter % 2 === 0 && boss.shieldHp <= 0) {
        const teamConstellations = aliveHeroes.reduce((sum, h) => sum + (this.heroEidolons[h.id] ?? 0), 0);
        boss.shieldHp = Math.round(boss.maxHp * (0.18 + Math.min(0.24, teamConstellations * 0.015)));
        this.pushLog('enemy', '🪞 [ม่านสะท้อนเงา] จักรพรรดินีดูดพลังกลุ่มดาวสร้างโล่! (ใช้อัลติเมทซิริอุส/ออโรราล้างโล่หรือ True DMG)');
      }
      const target = this.pickHeroTarget();
      if (target) {
        const dmg = this.dealEnemyDamageToHero(boss, target, 1.35);
        this.pushLog('enemy', `🌑 จักรพรรดินี (เฟส 2) ฟาดคลื่นกาลเวลาใส่ ${CHARACTER_MAP[target.id].name} -${dmg} HP (นาฬิกา ${this.doomsdayClock}/12)`);
      }
      return;
    }

    if (boss.bossMechanicId === 'nox_aeternum') {
      const isPhase2 = (boss.bossPhase ?? 1) === 2;
      if (boss.chargingUltimate) {
        boss.chargingUltimate = false;
        boss.chargeWarningTh = null;
        const mult = isPhase2 ? 2.1 : 1.65;
        aliveHeroes.forEach((h) => this.dealEnemyDamageToHero(boss, h, mult));
        this.pushLog(
          'enemy',
          `🌑 [มหาสุริยคราสทลายฟ้า${isPhase2 ? ' · เฟส 2' : ''}] ${boss.nameTh} ปลดปล่อยคลื่นทำลายล้างทั้งทีม!`,
        );
        return;
      }
      if (boss.bossTurnCounter % 2 === 0) {
        boss.chargingUltimate = true;
        boss.chargeWarningTh = '⚠️ เตือน! น็อกซ์กำลังชาร์จมหาสุริยคราส (กดโล่หรือฮีลในเทิร์นนี้!)';
        this.setActionBanner('break', '⚠️ น็อกซ์ เอเทอร์นัม ชาร์จท่าใหญ่! เตรียมรับมือใน 1 เทิร์น!');
        this.pushLog('enemy', `⚠️ [Telegraph] ${boss.nameTh} ชาร์จพลังสุริยคราส! เตรียมกางโล่หรือฮีลก่อนเทิร์นหน้า!`);
        return;
      }
      const target = this.pickHeroTarget();
      if (target) {
        const dmg = this.dealEnemyDamageToHero(boss, target, isPhase2 ? 1.35 : 1.15);
        this.pushLog('enemy', `🌑 ${boss.nameTh} ฟาดคลื่นสุญญากาศใส่ ${CHARACTER_MAP[target.id].name} -${dmg} HP`);
      }
      return;
    }

    if (boss.bossMechanicId === 'valerian') {
      if (boss.chargingUltimate) {
        boss.chargingUltimate = false;
        boss.chargeWarningTh = null;
        const drainedSp = Math.min(this.sp, 2);
        this.sp = Math.max(0, this.sp - 2);
        aliveHeroes.forEach((h) => this.dealEnemyDamageToHero(boss, h, 1.25));
        this.pushLog('enemy', `☀️ [ท่าไม้ตายบอส] วาเลเรียนปล่อยพิพากษาสุริยันและดูดแต้ม SP -${drainedSp} แต้ม! (เหลือ ${this.sp}/${MAX_SP})`);
        return;
      }
      if (boss.bossTurnCounter % 2 === 1) {
        boss.damageReductionPct = 0.5;
        boss.chargingUltimate = true;
        boss.chargeWarningTh = 'กำลังชาร์จท่าไม้ตายดูด 2 SP! ตีเกราะขาวให้แตกเพื่อขัดจังหวะ!';
        this.pushLog('enemy', '🛡️ วาเลเรียนตั้งโล่ลดดาเมจ 50% และเริ่มชาร์จท่าไม้ตายดูด 2 SP!');
      } else {
        const target = this.pickHeroTarget();
        if (target) {
          const dmg = this.dealEnemyDamageToHero(boss, target, 1.1);
          this.pushLog('enemy', `วาเลเรียนฟัน ${CHARACTER_MAP[target.id].name} -${dmg} HP`);
        }
      }
      return;
    }

    if (boss.bossMechanicId === 'sylvanus') {
      if (boss.chargingUltimate) {
        boss.chargingUltimate = false;
        boss.chargeWarningTh = null;
        const target = this.pickHeroTarget();
        if (target) {
          const dmg = this.dealEnemyDamageToHero(boss, target, 1.35);
          target.stunnedTurns = 1;
          this.pushLog('enemy', `🌿 [ท่าไม้ตายบอส] ซิลวานัสพันธนาการ ${CHARACTER_MAP[target.id].name} -${dmg} HP (มึนงง 1 เทิร์น!)`);
        }
        return;
      }
      const shootCount = this.enemies.filter((e) => e.alive && e.nameTh.includes('หน่อไม้พิษ')).length;
      if (shootCount < 2) {
        const stage = CAMPAIGN_STAGES[this.stageIndex] ?? CAMPAIGN_STAGES[0];
        const needed = 2 - shootCount;
        for (let i = 0; i < needed; i++) {
          this.enemies.push(createRuntimeEnemy(TOXIC_SHOOT_SUMMON, `shoot_${this.summonCounter++}`, stage.enemyScale, `หน่อไม้พิษ #${this.summonCounter - 1}`, 2000));
        }
        boss.chargingUltimate = true;
        boss.chargeWarningTh = 'กำลังชาร์จท่าไม้ตายพันธนาการตัวละคร! ตีเกราะขาวให้แตก!';
        this.pushLog('enemy', `🌱 ซิลวานัสเสกหน่อไม้พิษ ${needed} ต้นและเริ่มชาร์จท่าไม้ตายพันธนาการ!`);
      } else {
        boss.chargingUltimate = true;
        boss.chargeWarningTh = 'กำลังชาร์จท่าไม้ตายพันธนาการตัวละคร!';
      }
      return;
    }

    if (boss.bossMechanicId === 'omega_prime') {
      if (boss.chargingUltimate) {
        boss.chargingUltimate = false;
        boss.chargeWarningTh = null;
        const locked = aliveHeroes.find((h) => h.id === boss.lockedTargetHeroId) ?? this.pickHeroTarget();
        boss.lockedTargetHeroId = null;
        if (locked) {
          const dmg = this.dealEnemyDamageToHero(boss, locked, 1.85);
          this.pushLog('enemy', `🔫 [ปืนใหญ่ล็อกเป้า] โอเมก้า-ไพรม์ยิงใส่ ${CHARACTER_MAP[locked.id].name} -${dmg} HP!`);
        }
        return;
      }
      boss.reflectMode = !boss.reflectMode;
      if (boss.reflectMode) {
        this.pushLog('enemy', '🪞 โอเมก้า-ไพรม์สลับเป็น [โหมดสะท้อนดาเมจ 20%]!');
      } else {
        const target = this.pickHeroTarget();
        if (target) {
          boss.lockedTargetHeroId = target.id;
          boss.chargingUltimate = true;
          boss.chargeWarningTh = `ล็อกเป้า ${CHARACTER_MAP[target.id].name} เตรียมยิงปืนใหญ่แรงสูง!`;
          this.pushLog('enemy', `🎯 โอเมก้า-ไพรม์ล็อกเป้า ${CHARACTER_MAP[target.id].name} ชาร์จปืนใหญ่!`);
        }
      }
      return;
    }

    if (boss.bossMechanicId === 'malakor') {
      if (this.energySuppressTurns > 0) this.energySuppressTurns -= 1;
      if (boss.chargingUltimate) {
        boss.chargingUltimate = false;
        boss.chargeWarningTh = null;
        this.energySuppressTurns = 2;
        aliveHeroes.forEach((h) => this.dealEnemyDamageToHero(boss, h, 1.15));
        this.pushLog('enemy', '🌑 [อาณาเขตเงาจันทรา] มาลากอร์เปิดอาณาเขต ลดฟื้นพลังงานอัลติเมททีม -50% (2 เทิร์น)!');
        return;
      }
      boss.sinStacks += 1;
      if (boss.sinStacks >= 3) {
        boss.sinStacks = 0;
        let totalDrain = 0;
        aliveHeroes.forEach((h) => (totalDrain += this.dealEnemyDamageToHero(boss, h, 0.95)));
        boss.shieldHp += Math.round(totalDrain * 1.8);
        this.pushLog('enemy', `🩸 [ตราบาปครบ 3 ชั้น!] มาลากอร์ดูดเลือดสร้างโล่ ${boss.shieldHp} HP!`);
      } else {
        boss.chargingUltimate = true;
        boss.chargeWarningTh = `กำลังชาร์จอาณาเขตลดฟื้นพลังงาน -50% (ตราบาป ${boss.sinStacks}/3)`;
        this.pushLog('enemy', `🌙 มาลากอร์สะสมตราบาปจันทรา (${boss.sinStacks}/3) และชาร์จอาณาเขต!`);
      }
    }
  }

  private pickHeroTarget(): HeroRuntimeState | undefined {
    const aliveHeroes = this.getAliveHeroes();
    if (aliveHeroes.length === 0) return undefined;
    const tank = aliveHeroes.find((h) => h.id === 'luciana');
    if (tank && Math.random() < 0.5) return tank;
    return aliveHeroes[Math.floor(Math.random() * aliveHeroes.length)];
  }

  private dealEnemyDamageToHero(enemy: EnemyRuntimeState, target: HeroRuntimeState, mult: number): number {
    const hasGlacialShieldDR =
      target.shieldHp > 0 &&
      this.heroes.some((h) => h.alive && this.hero4pcSets[h.id]?.has('glacial_bastion'));
    const drMult = hasGlacialShieldDR ? 0.9 : 1.0;
    const rawDmg = Math.max(8, Math.round(enemy.atk * mult * drMult * (100 / (100 + target.def * 1.4))));
    let remaining = rawDmg;

    const hadShield = target.shieldHp > 0;
    if (target.shieldHp > 0) {
      const absorbed = Math.min(target.shieldHp, remaining);
      target.shieldHp -= absorbed;
      remaining -= absorbed;
      if (absorbed > 0) {
        this.ensureHeroStat(target.id).healingAndShield += absorbed;
      }
    }
    this.ensureHeroStat(target.id).damageTaken += rawDmg;

    // Luciana Lv.60 Passive: Heal ally when their shield breaks
    if (hadShield && target.shieldHp === 0) {
      const luciana = this.heroes.find((h) => h.alive && hasPassive(h, 'luciana_p3_shield_break_heal'));
      if (luciana) this.healHero(target, Math.round(target.maxHp * 0.14));
    }

    if (remaining >= target.hp && target.deathSaveReady) {
      target.hp = 1;
      target.deathSaveReady = false;
      this.pushLog('heal', `✨ [กันตายทำงาน!] ${CHARACTER_MAP[target.id].name} รอดชีวิตเหลือ 1 HP!`);
    } else {
      target.hp = Math.max(0, target.hp - remaining);
      if (target.hp === 0) {
        target.alive = false;
        if (this.combatMode === 'tower') this.towerAnyHeroDied = true;
      }
    }

    this.emitVisual({ kind: 'enemy_attack', actorId: enemy.id, targetIds: [target.id], value: rawDmg });

    if (target.alive) {
      this.gainEnergy(target, 10);
      if (target.id === 'caleb') this.addTalentStack(target, 1);

      // Sylphia Lv.20 Emergency Heal when ally < 50% HP
      if (target.hp / target.maxHp < 0.5) {
        const sylphia = this.heroes.find((h) => h.alive && hasPassive(h, 'sylphia_p1_emergency_heal'));
        if (sylphia) {
          const heal = Math.round(sylphia.maxHp * 0.18);
          this.healHero(target, heal);
          this.pushLog('heal', `🌿 [Passive Lv.20] ซิลเฟียฮีลฉุกเฉินให้ ${CHARACTER_MAP[target.id].name} +${heal} HP!`);
        }
      }
    }

    // Luciana & Sylphia gain Talent Stack when allies are hit
    this.heroes.forEach((h) => {
      if (h.alive && (h.id === 'luciana' || h.id === 'sylphia')) this.addTalentStack(h, 1);
    });

    return rawDmg;
  }

  private calculateDamage(
    hero: HeroRuntimeState,
    enemy: EnemyRuntimeState,
    multiplier: number,
    extraCritRate = 0,
    defIgnore = 0,
  ): { damage: number; isCrit: boolean } {
    const hasVoid4pc = Boolean(this.hero4pcSets[hero.id]?.has('void_stalker'));
    const voidStacks = hasVoid4pc ? (this.voidStalkerStacks[hero.id] ?? 0) : 0;
    const campfireAtkBonus =
      this.campfireBuffBattles > 0 && (this.combatMode === 'campaign' || this.combatMode === 'exploration')
        ? 0.15
        : 0;
    const effectiveAtk = hero.atk * (1 + hero.atkBuffPct + voidStacks * 0.08 + campfireAtkBonus);
    const totalDefIgnore = Math.min(0.85, defIgnore + (hasVoid4pc && this.activeActorIsUltimate ? 0.2 : 0));
    const effectiveDef = enemy.def * (1 - totalDefIgnore);
    const defMult = 120 / (120 + effectiveDef);
    const isCrit = Math.random() < Math.min(1, hero.critRate + hero.critBuffPct + extraCritRate);
    if (isCrit && hasVoid4pc) {
      this.voidStalkerStacks[hero.id] = Math.min(4, (this.voidStalkerStacks[hero.id] ?? 0) + 1);
    }
    const astreaMarkCritDmg =
      hero.id === 'astrea' &&
      hasPassive(hero, 'astrea_p3_celestial_crit') &&
      this.starfallMarkedEnemyIds.has(enemy.id)
        ? 0.3
        : 0;
    const critMult = isCrit ? 1 + hero.critDmg + hero.critDmgBuffPct + astreaMarkCritDmg : 1;
    const damage = Math.max(1, Math.round(effectiveAtk * multiplier * defMult * critMult * (0.96 + Math.random() * 0.08)));
    if (this.combatMode === 'labyrinth') {
      if (isCrit && this.activeLabyrinthBlessings.includes('crit_heal')) {
        this.getAliveHeroes().forEach((ally) => {
          this.healHero(ally, Math.max(1, Math.round(ally.maxHp * 0.05)));
        });
      }
      if (this.activeLabyrinthBlessings.includes('lifesteal_blade')) {
        this.healHero(hero, Math.max(1, Math.round(damage * 0.08)));
      }
    }
    return { damage, isCrit };
  }

  private applyDamageToEnemy(enemy: EnemyRuntimeState, damage: number, killer?: HeroRuntimeState): void {
    if (!enemy.alive) return;
    const attackerId = killer?.id ?? (this.activeActorIsHero ? this.activeActorId : null);
    if (this.combatMode === 'labyrinth' && this.activeLabyrinthBlessings.includes('reaction_amp') && this.latestActionBanner?.kind === 'reaction') {
      damage = Math.round(damage * 1.4);
    }
    if (attackerId && damage > 0) {
      const stat = this.ensureHeroStat(attackerId);
      stat.damageDealt += damage;
      if (this.latestActionBanner?.kind === 'reaction') {
        stat.reactionDamage = (stat.reactionDamage ?? 0) + damage;
      } else {
        stat.directSkillDamage = (stat.directSkillDamage ?? 0) + damage;
      }
    }
    if (this.combatMode === 'raid' || this.combatMode === 'dragon_raid') {
      this.raidTotalDamage += damage;
      return; // Infinite HP boss in Weekly Raid & World Boss Dragon Raid!
    }
    let remaining = damage;
    // Nox Aeternum Phase 2: Eclipse Shield (weak to Elemental Reactions & Ultimates -> 3x break!)
    if (enemy.bossMechanicId === 'nox_aeternum' && (enemy.eclipseShieldHp ?? 0) > 0) {
      const isStrongBreaker =
        this.activeActorIsUltimate || this.latestActionBanner?.kind === 'reaction';
      const shieldHit = Math.round(remaining * (isStrongBreaker ? 3.0 : 0.35));
      enemy.eclipseShieldHp = Math.max(0, (enemy.eclipseShieldHp ?? 0) - shieldHit);
      remaining = Math.round(remaining * (isStrongBreaker ? 0.85 : 0.45));
      if (enemy.eclipseShieldHp <= 0) {
        enemy.damageReductionPct = 0;
        this.setActionBanner('break', '⚡ โล่วิถีสุริยคราสแตกสลาย!');
        this.pushLog('break', `⚡ [โล่แตก!] โล่วิถีสุริยคราสของ ${enemy.nameTh} แตกสลายแล้ว!`);
      }
    }
    if (enemy.shieldHp > 0) {
      const absorbed = Math.min(enemy.shieldHp, remaining);
      enemy.shieldHp -= absorbed;
      remaining -= absorbed;
    }
    enemy.hp = Math.max(0, enemy.hp - remaining);
    if (enemy.hp <= 0) {
      // Hollow Empress 2-Phase Shattered Mirror Transition!
      if (enemy.bossMechanicId === 'hollow_empress' && (enemy.bossPhase ?? 1) === 1) {
        enemy.bossPhase = 2;
        enemy.hp = enemy.maxHp;
        enemy.toughness = enemy.maxToughness;
        enemy.isBroken = false;
        enemy.chargingUltimate = false;
        enemy.chargeWarningTh = null;
        this.starlightPrisonHeroId = null;
        this.starlightPrisonBreaksLeft = 0;
        this.doomsdayClock = 0;
        const teamC = this.getAliveHeroes().reduce((s, h) => s + (this.heroEidolons[h.id] ?? 0), 0);
        enemy.shieldHp = Math.round(enemy.maxHp * (0.18 + Math.min(0.24, teamC * 0.015)));
        soundEngine.setBossMode(true);
        this.emitVisual({ kind: 'weakness_break', actorId: enemy.id, targetIds: [enemy.id], label: 'กระจกกาลเวลาแตกสลาย! เฟส 2!' });
        this.setActionBanner('ultimate', '🪞 เฟส 2: อวตารกลืนเส้นเวลา! นาฬิกาสูญสลาย (0/12) เริ่มเดินแล้ว!');
        this.pushLog('system', '🪞 [เปลี่ยนเฟส 2!] กระจกเงากาลเวลาแตกสลาย! จักรพรรดินีแอสเทรียเข้าสู่ร่างอวตารกลืนเส้นเวลา พร้อมนาฬิกาสูญสลาย 12 ขีด!');
        this.emit();
        return;
      }
      // Nox Aeternum 2-Phase Boss Transition!
      if (enemy.bossMechanicId === 'nox_aeternum' && (enemy.bossPhase ?? 1) === 1) {
        enemy.bossPhase = 2;
        enemy.hp = enemy.maxHp;
        enemy.toughness = enemy.maxToughness;
        enemy.isBroken = false;
        enemy.eclipseShieldHp = Math.round(enemy.maxHp * 0.45);
        enemy.damageReductionPct = 0.35;
        enemy.chargingUltimate = false;
        enemy.chargeWarningTh = null;
        soundEngine.setBossMode(true);
        audioEngine.playUltimate();
        this.setActionBanner('ultimate', '🌑 เฟส 2! น็อกซ์ เอเทอร์นัม ฟื้นคืนชีพกางโล่วิถีสุริยคราส!');
        this.pushLog(
          'enemy',
          `🌑 [เข้าสู่เฟส 2!] ${enemy.nameTh} ฟื้นพลังเต็ม 100% พร้อมกาง "โล่วิถีสุริยคราส" (ใช้ปฏิกิริยาธาตุหรืออัลติเมทเพื่อทำลายโล่ไวขึ้น 3 เท่า!)`,
        );
        this.emitVisual({
          kind: 'weakness_break',
          actorId: enemy.id,
          targetIds: [enemy.id],
          label: 'PHASE 2: ECLIPSE SHIELD!',
        });
        return;
      }
      enemy.alive = false;
      const coinBonus = enemy.isBoss ? 35 : 8;
      this.callbacks.onGoldEarned?.(coinBonus);
      this.emitVisual({ kind: 'enemy_defeated', actorId: enemy.id, targetIds: [enemy.id], value: coinBonus });

      // On-kill triggers (+15 Kill Energy, Fenris Extra Turn, Caleb Advance, Mordred Black Hole)
      if (killer && killer.alive) {
        this.gainEnergy(killer, 15);
        if (killer.id === 'fenris') {
          killer.actionGauge = ACTION_THRESHOLD;
          this.pushLog('talent', '💨 [Extra Turn!] เฟนริสสังหารศัตรูและได้รับเทิร์นเสริมทันที!');
        }
        if (hasPassive(killer, 'caleb_p3_kill_break_advance')) {
          killer.actionGauge = Math.min(ACTION_THRESHOLD, killer.actionGauge + 5000);
        }
      }
      const mordred = this.heroes.find((h) => h.id === 'mordred' && h.alive);
      if (mordred) this.addTalentStack(mordred, 1);
    }
  }

  private applyDot(
    enemy: EnemyRuntimeState,
    source: HeroRuntimeState,
    dotSpec: NonNullable<CharacterDefinition['skill']['dotEffect']>,
  ): void {
    const damagePerTick = Math.max(5, Math.round(source.atk * (1 + source.atkBuffPct) * dotSpec.multiplier));
    const existing = enemy.dots.find((d) => d.type === dotSpec.type);
    if (existing) {
      existing.turnsRemaining = dotSpec.durationTurns;
      existing.damagePerTick = Math.max(existing.damagePerTick, damagePerTick);
    } else {
      enemy.dots.push({ type: dotSpec.type, nameTh: dotSpec.nameTh, sourceHeroId: source.id, damagePerTick, turnsRemaining: dotSpec.durationTurns });
    }
  }

  private healHero(hero: HeroRuntimeState, amount: number): void {
    if (hero.alive) {
      hero.hp = Math.min(hero.maxHp, hero.hp + amount);
      const healerId = this.activeActorIsHero && this.activeActorId ? this.activeActorId : hero.id;
      if (amount > 0) {
        this.ensureHeroStat(healerId).healingAndShield += amount;
      }
    }
  }

  private gainEnergy(hero: HeroRuntimeState, baseAmount: number): void {
    if (!hero.alive) return;
    const domainPenalty = this.energySuppressTurns > 0 ? 0.5 : 1.0;
    const towerEnergyBoost = this.combatMode === 'tower' && this.activeTowerAnomaly === 'ult_energy' ? 1.3 : 1.0;
    const sylphiaTeamBonus = this.heroes.some((h) => h.alive && hasPassive(h, 'sylphia_p3_team_energy_regen')) ? 1.15 : 1.0;
    const seraphineTeamBonus = this.heroes.some((h) => h.alive && hasPassive(h, 'seraphine_p2_team_energy')) ? 1.12 : 1.0;
    const loreleiSelfBonus = hero.id === 'lorelei' && hasPassive(hero, 'lorelei_p3_energy') ? 1.18 : 1.0;
    const scaled = Math.max(
      1,
      Math.round(baseAmount * hero.energyRegen * domainPenalty * sylphiaTeamBonus * seraphineTeamBonus * loreleiSelfBonus * towerEnergyBoost),
    );
    hero.energy = Math.min(hero.maxEnergy, hero.energy + scaled);
    if (hero.energy >= hero.maxEnergy && this.autoUltimate && !this.ultimateQueue.includes(hero.id)) {
      this.ultimateQueue.push(hero.id);
    }
  }

  private addTalentStack(hero: HeroRuntimeState, amount: number): void {
    if (!hero.alive) return;
    hero.talentStacks += amount;
    if (hero.talentStacks >= hero.maxTalentStacks) {
      hero.talentStacks -= hero.maxTalentStacks;
      if (!this.followUpQueue.includes(hero.id)) this.followUpQueue.push(hero.id);
    }
  }

  private onAnyAllyUsedSkill(casterId: string): void {
    const vulcan = this.heroes.find((h) => h.id === 'vulcan' && h.alive);
    if (vulcan && casterId !== 'vulcan') this.addTalentStack(vulcan, 1);

    // Kai: Automatic Follow-Up Attack when any Lightning or Light ally uses a Skill
    const kai = this.heroes.find((h) => h.id === 'kai' && h.alive);
    const casterEl = CHARACTER_MAP[casterId]?.element;
    if (kai && casterId !== 'kai' && (casterEl === 'lightning' || casterEl === 'light')) {
      this.addTalentStack(kai, 1);
    }

    // Iris: Frame Mark builds stack on ally skill hits -> explodes Wind AoE at 3 stacks
    const iris = this.heroes.find((h) => h.id === 'iris' && h.alive);
    if (iris) {
      this.addTalentStack(iris, 1);
    }

    // Seraphine & Aurora: Build Talent stack when allies use skills
    const seraphine = this.heroes.find((h) => h.id === 'seraphine' && h.alive);
    if (seraphine && casterId !== 'seraphine') this.addTalentStack(seraphine, 1);
    const aurora = this.heroes.find((h) => h.id === 'aurora' && h.alive);
    if (aurora && casterId !== 'aurora') this.addTalentStack(aurora, 1);
  }

  private getAliveHeroes(): HeroRuntimeState[] {
    return this.heroes.filter((h) => h.alive);
  }

  private getAliveEnemies(): EnemyRuntimeState[] {
    return this.enemies.filter((e) => e.alive);
  }

  private getPrimaryEnemy(): EnemyRuntimeState | undefined {
    return this.enemies.find((e) => e.alive);
  }
}

export const combatEngine = new CombatEngine();
