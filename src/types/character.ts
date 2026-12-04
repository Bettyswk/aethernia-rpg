import type { BossMechanicId } from '../data/enemies';
import type { ElementId, FactionId, PathId, WeaponType } from '../data/lore';

export type TargetType = 'single_enemy' | 'all_enemies' | 'single_ally' | 'all_allies' | 'self';

export type DotType = 'burn' | 'shock';

export type PassiveEffectId =
  | 'luciana_p1_start_shield'
  | 'luciana_p2_void_break_dmg'
  | 'luciana_p3_shield_break_heal'
  | 'caleb_p1_survive_1hp'
  | 'caleb_p2_crit_fire_reaction'
  | 'caleb_p3_kill_break_advance'
  | 'sylphia_p1_emergency_heal'
  | 'sylphia_p2_reaction_def_shred'
  | 'sylphia_p3_team_energy_regen'
  | 'fenris_p1_first_turn'
  | 'fenris_p2_boss_slayer'
  | 'fenris_p3_swirl_energy_spd'
  | 'vulcan_p1_start_4sp'
  | 'vulcan_p2_crystal_shield_up'
  | 'vulcan_p3_dps_crit_dmg'
  | 'electra_p1_start_charge'
  | 'electra_p2_overload_shock_40'
  | 'electra_p3_stack_crit_rate'
  | 'serena_p1_start_debuff'
  | 'serena_p2_unfreeze_bonus'
  | 'serena_p3_debuff_def_ignore'
  | 'mordred_p1_start_blackhole_2'
  | 'mordred_p2_eclipse_50'
  | 'mordred_p3_ult_kill_refund_40'
  | 'standard_p1'
  | 'standard_p2'
  | 'standard_p3'
  | 'cassandra_p1_shield_breaker'
  | 'cassandra_p2_frozen_break_dmg'
  | 'cassandra_p3_ult_burst'
  | 'seraphine_p1_opening_tempo'
  | 'seraphine_p2_team_energy'
  | 'seraphine_p3_ult_shield'
  | 'iris_p1_frame_dmg'
  | 'iris_p2_spd_boost'
  | 'iris_p3_ult_refund'
  | 'lorelei_p1_def_shred'
  | 'lorelei_p2_freeze_bonus'
  | 'lorelei_p3_energy'
  | 'aurora_p1_start_en'
  | 'aurora_p2_team_crit'
  | 'aurora_p3_sp_save'
  | 'kai_p1_fua_crit'
  | 'kai_p2_lightning_amp'
  | 'kai_p3_break_boost'
  | 'astrea_p1_starfall_true_dmg'
  | 'astrea_p2_primordial_domain'
  | 'astrea_p3_celestial_crit'
  | 'sirius_p1_eclipse_rift'
  | 'sirius_p2_twin_echo'
  | 'sirius_p3_oblivion_crit';

export interface BasicAtkSkill {
  name: string;
  nameTh: string;
  multiplier: number;
  energyGain: number;
  spGain: number;
  target: 'single_enemy';
  description: string;
}

export interface CombatSkill {
  name: string;
  nameTh: string;
  kind: 'damage' | 'heal_buff';
  multiplier: number; // ATK multiplier for damage, Max HP ratio for heal
  spCost: number;
  energyGain: number;
  target: TargetType;
  dotEffect?: {
    type: DotType;
    nameTh: string;
    multiplier: number;
    durationTurns: number;
  };
  teamAtkBuff?: {
    bonusPct: number;
    durationTurns: number;
  };
  description: string;
}

export interface UltimateSkill {
  name: string;
  nameTh: string;
  kind: 'damage' | 'heal_buff';
  maxEnergy: number;
  multiplier: number;
  target: TargetType;
  bonusConditionDesc: string;
  teamAtkBuff?: {
    bonusPct: number;
    critRateBonus?: number;
    durationTurns: number;
  };
  description: string;
}

export interface TalentAbility {
  name: string;
  nameTh: string;
  maxStacks: number;
  triggerCondition: string;
  followUpName: string;
  followUpKind: 'damage' | 'aoe_damage' | 'heal_and_damage';
  followUpMultiplier: number;
  followUpHealHpRatio?: number;
  followUpEnergyGain: number;
  description: string;
}

export interface PassiveAbility {
  slot: 1 | 2 | 3;
  effectId: PassiveEffectId;
  name: string;
  nameTh: string;
  unlockLevel: 20 | 40 | 60;
  description: string;
}

export interface CharacterBaseStats {
  hp: number;
  hpPerLevel: number;
  atk: number;
  atkPerLevel: number;
  def: number;
  defPerLevel: number;
  speed: number;
  critRate: number; // 0..1
  critDmg: number; // e.g. 0.5 means +50% crit damage
}

export interface CharacterStoryChapter {
  unlockLevel: 1 | 20 | 40 | 60;
  title: string;
  subtitle: string;
  body: string;
}

export interface CharacterChronicle {
  epithet: string;
  constellation: string;
  birthday: string;
  race: string;
  favorite: string;
  voiceLines: {
    greeting: string;
    worldview: string;
    ultimate: string;
  };
  stories: [
    CharacterStoryChapter,
    CharacterStoryChapter,
    CharacterStoryChapter,
    CharacterStoryChapter,
  ];
}

export interface CharacterDefinition {
  id: string;
  name: string;
  titleTh: string;
  bannerTitle: string;
  rarity: 4 | 5;
  isLimited: boolean;
  isMythic?: boolean;
  roleArchetype: 'destruction_dps' | 'erudition_aoe' | 'abundance_support' | 'shield_tank' | 'harmony_buffer';
  faction: FactionId;
  factionLabelTh: string;
  element: ElementId;
  elementLabelTh: string;
  path: PathId;
  pathLabelTh: string;
  weaponType: WeaponType;
  colorHex: number;
  accentHex: number;
  cssColor: string;
  cutinImage: string;
  pixelSprite: string;
  baseStats: CharacterBaseStats;
  basicAtk: BasicAtkSkill;
  skill: CombatSkill;
  ultimate: UltimateSkill;
  ultimateQuote: string;
  talent: TalentAbility;
  passives: [PassiveAbility, PassiveAbility, PassiveAbility];
  chronicle: CharacterChronicle;
}

export interface ActiveDot {
  type: DotType;
  nameTh: string;
  sourceHeroId: string;
  damagePerTick: number;
  turnsRemaining: number;
}

export interface HeroRuntimeState {
  id: string;
  level: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  speed: number;
  critRate: number;
  critDmg: number;
  breakEffect: number;
  energyRegen: number;
  energy: number;
  maxEnergy: number;
  talentStacks: number;
  maxTalentStacks: number;
  atkBuffPct: number;
  atkBuffTurns: number;
  critBuffPct: number;
  critDmgBuffPct: number;
  critDmgBuffTurns: number;
  dmgBonusPct: number;
  nextUltDmgBonusPct: number;
  shieldHp: number;
  deathSaveReady: boolean;
  berserkTurns: number;
  stunnedTurns: number;
  actionGauge: number; // 0..10000 for speed-based turn order
  alive: boolean;
}

export interface EnemyRuntimeState {
  id: string;
  nameTh: string;
  element: ElementId;
  weaknesses: ElementId[];
  colorHex: number;
  eyeHex: number;
  size: number;
  pixelSprite?: string;
  isBoss: boolean;
  bossMechanicId?: BossMechanicId;
  bossPhase?: 1 | 2;
  eclipseShieldHp?: number;
  hp: number;
  maxHp: number;
  shieldHp: number;
  toughness: number;
  maxToughness: number;
  isBroken: boolean;
  stunnedTurns: number;
  elementalAura: ElementId | null;
  chargingUltimate: boolean;
  chargeWarningTh: string | null;
  damageReductionPct: number;
  reflectMode: boolean;
  lockedTargetHeroId: string | null;
  sinStacks: number;
  bossTurnCounter: number;
  atk: number;
  def: number;
  speed: number;
  actionGauge: number;
  dots: ActiveDot[];
  alive: boolean;
}

export type CombatLogKind =
  | 'basic'
  | 'skill'
  | 'ultimate'
  | 'talent'
  | 'dot'
  | 'break'
  | 'reaction'
  | 'enemy'
  | 'heal'
  | 'system';

export interface CombatLogEntry {
  id: number;
  turn: number;
  kind: CombatLogKind;
  message: string;
}

export interface CombatVisualEvent {
  id: number;
  kind:
    | 'hero_attack'
    | 'hero_skill'
    | 'hero_ultimate'
    | 'hero_fua'
    | 'hero_heal'
    | 'enemy_attack'
    | 'dot_tick'
    | 'weakness_break'
    | 'elemental_reaction'
    | 'enemy_defeated';
  actorId: string;
  targetIds: string[];
  value?: number;
  isCrit?: boolean;
  label?: string;
}
