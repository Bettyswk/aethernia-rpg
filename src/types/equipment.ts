import type { ElementId } from '../data/lore';

export type EquipSlot = 'weapon' | 'head' | 'hands' | 'body' | 'feet' | 'relic';

export type EquipmentSetId =
  | 'solarion_flame'
  | 'astral_storm'
  | 'sylvan_vitality'
  | 'glacial_bastion'
  | 'void_stalker';

export type StatKey =
  | 'hp'
  | 'atk'
  | 'def'
  | 'speed'
  | 'critRate'
  | 'critDmg'
  | 'breakEffect'
  | 'energyRegen';

export interface StatModifier {
  stat: StatKey;
  mode: 'flat' | 'pct'; // flat adds to Flat Bonus, pct adds to %Bonus
  value: number;
}

export interface EquipmentSetDefinition {
  id: EquipmentSetId;
  nameTh: string;
  twoPieceDesc: string;
  fourPieceDesc: string;
  twoPieceBonuses: StatModifier[];
  fourPieceBonuses: StatModifier[];
}

export interface EquipmentItem {
  uid: string;
  templateId: string;
  nameTh: string;
  slot: EquipSlot;
  setId: EquipmentSetId;
  rarity: 'rare' | 'epic' | 'legendary';
  rarityStar?: 3 | 4 | 5;
  refinement?: number; // 1..5, each rank adds +25% to weapon stats
  enhanceLevel?: number; // 0..15 for Artifacts (+8% stat scaling per level)
  isLocked?: boolean; // Lock artifact to prevent accidental salvage
  bonuses: StatModifier[];
}

export interface HeroSkillLevels {
  basic: number; // 1..6
  skill: number; // 1..10
  ultimate: number; // 1..10
  talent: number; // 1..10
}

export type HeroEquipmentLoadout = Record<EquipSlot, string | null>; // maps slot -> EquipmentItem.uid

export interface ComputedHeroStats {
  hp: number;
  atk: number;
  def: number;
  speed: number;
  critRate: number;
  critDmg: number;
  breakEffect: number;
  energyRegen: number;
  activeSetBonuses: { setId: EquipmentSetId; nameTh: string; pieces: number }[];
}

export interface ElementalReactionResult {
  nameTh: string;
  damageMultiplier: number;
  aoeBonusMultiplier?: number;
  trueDamageMultiplier?: number;
  appliesShock?: boolean;
  appliesFreeze?: boolean;
  swirlElement?: ElementId;
}
