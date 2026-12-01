import { CHARACTER_MAP } from '../data/characters';
import { EQUIPMENT_SETS } from '../data/equipment';
import { ELEMENTS, FACTIONS, type ElementId, type FactionId } from '../data/lore';
import { computeWeaponBaseStats, WEAPON_MAP, type OwnedWeaponItem } from '../data/weapons';
import type { CharacterDefinition } from '../types/character';
import type {
  ComputedHeroStats,
  EquipmentItem,
  EquipmentSetId,
  HeroEquipmentLoadout,
  HeroSkillLevels,
  StatKey,
  StatModifier,
} from '../types/equipment';

/**
 * Core RPG Stat Formula:
 *   Total = Base * (1 + %Bonus) + Flat Bonus
 */
export function computeStatFormula(base: number, pctBonus: number, flatBonus: number): number {
  const safeBase = Number.isFinite(base) ? base : 0;
  const safePct = Number.isFinite(pctBonus) ? pctBonus : 0;
  const safeFlat = Number.isFinite(flatBonus) ? flatBonus : 0;
  return safeBase * (1 + safePct) + safeFlat;
}

export function getSkillMultiplier(baseMultiplier: number, skillLevel: number, isBasic = false): number {
  const step = isBasic ? 0.1 : 0.12;
  return Number((baseMultiplier * (1 + Math.max(0, skillLevel - 1) * step)).toFixed(3));
}

export function getEffectiveSkillLevelsWithEidolon(levels: HeroSkillLevels, eidolonLevel = 0): HeroSkillLevels {
  return {
    basic: levels.basic + (eidolonLevel >= 3 ? 1 : 0),
    skill: levels.skill + (eidolonLevel >= 3 ? 2 : 0),
    ultimate: levels.ultimate + (eidolonLevel >= 5 ? 2 : 0),
    talent: levels.talent + (eidolonLevel >= 5 ? 2 : 0),
  };
}

export function getEffectiveSkillMultipliers(
  def: CharacterDefinition,
  levels: HeroSkillLevels,
  eidolonLevel = 0,
) {
  const eff = getEffectiveSkillLevelsWithEidolon(levels, eidolonLevel);
  return {
    basic: getSkillMultiplier(def.basicAtk.multiplier, eff.basic, true),
    skill: getSkillMultiplier(def.skill.multiplier, eff.skill, false),
    ultimate: getSkillMultiplier(def.ultimate.multiplier, eff.ultimate, false),
    talent: getSkillMultiplier(def.talent.followUpMultiplier, eff.talent, false),
  };
}

export function computeHeroTotalStats(
  def: CharacterDefinition,
  level: number,
  loadout: HeroEquipmentLoadout | undefined,
  equipmentBag: EquipmentItem[],
  eidolonLevel = 0,
  equippedWeapon?: OwnedWeaponItem | null,
): ComputedHeroStats {
  const safeLevel = Number.isFinite(level) ? Math.max(1, Math.floor(level)) : 1;
  const safeEidolon = Number.isFinite(eidolonLevel) ? Math.max(0, Math.min(6, Math.floor(eidolonLevel))) : 0;
  const lvOffset = Math.max(0, safeLevel - 1);

  const base: Record<StatKey, number> = {
    hp: def.baseStats.hp + def.baseStats.hpPerLevel * lvOffset,
    atk: def.baseStats.atk + def.baseStats.atkPerLevel * lvOffset,
    def: def.baseStats.def + def.baseStats.defPerLevel * lvOffset,
    speed: def.baseStats.speed,
    critRate: def.baseStats.critRate,
    critDmg: def.baseStats.critDmg,
    breakEffect: 0,
    energyRegen: 1.0,
  };

  // 0. Equipped Weapon Base ATK & Base HP added BEFORE %Bonus multiplication!
  const weaponDef = equippedWeapon ? WEAPON_MAP[equippedWeapon.weaponId] : undefined;
  const weaponPathMatches = Boolean(weaponDef && weaponDef.path === def.path);
  let weaponPassiveScale = 1;
  if (equippedWeapon && weaponDef && weaponPathMatches) {
    const safeWpnLv = Number.isFinite(equippedWeapon.level) ? equippedWeapon.level : 1;
    const safeWpnRef = Number.isFinite(equippedWeapon.refinement) ? equippedWeapon.refinement : 1;
    const wStats = computeWeaponBaseStats(weaponDef, safeWpnLv, safeWpnRef);
    base.atk += wStats.atk;
    base.hp += wStats.hp;
    weaponPassiveScale = wStats.passiveScale;
  }

  const pctBonus: Record<StatKey, number> = {
    hp: 0,
    atk: 0,
    def: 0,
    speed: 0,
    critRate: 0,
    critDmg: 0,
    breakEffect: 0,
    energyRegen: 0,
  };

  const flatBonus: Record<StatKey, number> = {
    hp: 0,
    atk: 0,
    def: 0,
    speed: 0,
    critRate: 0,
    critDmg: 0,
    breakEffect: 0,
    energyRegen: 0,
  };

  const applyMods = (mods: StatModifier[] | undefined, scale = 1) => {
    if (!Array.isArray(mods)) return;
    const safeScale = Number.isFinite(scale) ? scale : 1;
    mods.forEach((m) => {
      if (!m || !Number.isFinite(m.value)) return;
      const v = m.value * safeScale;
      if (m.mode === 'pct') {
        pctBonus[m.stat] += v;
      } else {
        flatBonus[m.stat] += v;
      }
    });
  };

  // 1. Unlocked Stat Passives (Lv.20 / 40 / 60)
  if (def.id === 'caleb' && safeLevel >= 40) flatBonus.critDmg += 0.3;
  if (def.id === 'sylphia' && safeLevel >= 60) flatBonus.energyRegen += 0.15;
  if (def.id === 'vulcan' && safeLevel >= 60) flatBonus.critDmg += 0.25;
  if (def.id === 'electra' && safeLevel >= 60) flatBonus.critRate += 0.2;

  // 2. Eidolon E1-E6 Stat Bonuses (E3 & E5 boost Skill/Ult/Talent levels in getEffectiveSkillMultipliers!)
  if (safeEidolon >= 1) {
    pctBonus.atk += 0.12;
    pctBonus.hp += 0.1;
  }
  if (safeEidolon >= 2) {
    flatBonus.energyRegen += 0.12;
    flatBonus.breakEffect += 0.15;
  }
  if (safeEidolon >= 4) {
    flatBonus.critRate += 0.1;
    flatBonus.critDmg += 0.18;
  }
  if (safeEidolon >= 6) {
    pctBonus.atk += 0.18;
    flatBonus.critDmg += 0.25;
    flatBonus.energyRegen += 0.1;
  }

  // 2.5 Equipped Weapon Passive & Signature Character Bonus (R1-R5)
  if (equippedWeapon && weaponDef && weaponPathMatches && Array.isArray(weaponDef.bonuses)) {
    weaponDef.bonuses.forEach((m) => {
      if (!m || !Number.isFinite(m.value)) return;
      const scaled = m.value * weaponPassiveScale;
      if (m.mode === 'pct') {
        const dec = scaled > 1 ? scaled / 100 : scaled;
        if (m.stat === 'critRate' || m.stat === 'critDmg' || m.stat === 'breakEffect' || m.stat === 'energyRegen') {
          flatBonus[m.stat] += dec;
        } else {
          pctBonus[m.stat] += dec;
        }
      } else {
        flatBonus[m.stat] += scaled;
      }
    });

    if (weaponDef.signatureCharacterId === def.id) {
      pctBonus.atk += 0.15;
      pctBonus.hp += 0.12;
      flatBonus.critRate += 0.08;
    }
  }

  // 3. Equipped 6-slot Artifacts (4 Armor slots + 2 Planar Ornament slots, +0..+15 enhance = +8%/lv)
  const armorSetCounts: Partial<Record<EquipmentSetId, number>> = {};
  const ornamentSetCounts: Partial<Record<EquipmentSetId, number>> = {};
  if (loadout && Array.isArray(equipmentBag)) {
    const bagMap = new Map(equipmentBag.map((item) => [item.uid, item]));
    (Object.entries(loadout) as [string, string | null][]).forEach(([slotKey, uid]) => {
      if (!uid) return;
      const item = bagMap.get(uid);
      if (!item) return;
      const rawEnh = Number.isFinite(item.enhanceLevel) ? (item.enhanceLevel ?? 0) : 0;
      const enhanceScale = 1 + Math.max(0, Math.min(15, rawEnh)) * 0.08;
      applyMods(item.bonuses, enhanceScale);
      if (slotKey === 'relic' || slotKey === 'weapon') {
        ornamentSetCounts[item.setId] = (ornamentSetCounts[item.setId] ?? 0) + 1;
      } else {
        armorSetCounts[item.setId] = (armorSetCounts[item.setId] ?? 0) + 1;
      }
    });
  }

  // 4. Active 2/4-piece Armor Set Bonuses + 2-piece Planar Ornament Set Bonuses
  const activeSetBonuses: { setId: EquipmentSetId; nameTh: string; pieces: number }[] = [];
  (Object.entries(armorSetCounts) as [EquipmentSetId, number][]).forEach(([setId, count]) => {
    const setDef = EQUIPMENT_SETS[setId];
    if (!setDef) return;
    if (count >= 2) {
      applyMods(setDef.twoPieceBonuses);
      activeSetBonuses.push({ setId, nameTh: setDef.nameTh, pieces: count >= 4 ? 4 : 2 });
    }
    if (count >= 4) {
      applyMods(setDef.fourPieceBonuses);
    }
  });
  (Object.entries(ornamentSetCounts) as [EquipmentSetId, number][]).forEach(([setId, count]) => {
    const setDef = EQUIPMENT_SETS[setId];
    if (!setDef || count < 2) return;
    flatBonus.critRate += 0.1;
    flatBonus.breakEffect += 0.15;
    activeSetBonuses.push({ setId, nameTh: `${setDef.nameTh} (ประดับดารา)`, pieces: 2 });
  });

  return {
    hp: Math.round(computeStatFormula(base.hp, pctBonus.hp, flatBonus.hp)),
    atk: Math.round(computeStatFormula(base.atk, pctBonus.atk, flatBonus.atk)),
    def: Math.round(computeStatFormula(base.def, pctBonus.def, flatBonus.def)),
    speed: Math.round(computeStatFormula(base.speed, pctBonus.speed, flatBonus.speed)),
    critRate: Math.min(1, Number(computeStatFormula(base.critRate, pctBonus.critRate, flatBonus.critRate).toFixed(3))),
    critDmg: Number(computeStatFormula(base.critDmg, pctBonus.critDmg, flatBonus.critDmg).toFixed(3)),
    breakEffect: Number(computeStatFormula(base.breakEffect, pctBonus.breakEffect, flatBonus.breakEffect).toFixed(3)),
    energyRegen: Number(computeStatFormula(base.energyRegen, pctBonus.energyRegen, flatBonus.energyRegen).toFixed(3)),
    activeSetBonuses,
  };
}

export interface TeamResonanceBadge {
  id: string;
  kind: 'faction' | 'element';
  titleTh: string;
  bonusDescTh: string;
}

export interface TeamResonanceResult {
  atkPct: number;
  hpPct: number;
  energyRegenBonus: number;
  badges: TeamResonanceBadge[];
}

/**
 * Computes Faction & Element Team Resonance bonuses from deployed hero IDs.
 * - Faction: 2 same (+8% ATK/HP), 3 same (+15% ATK/HP, +8% EN), 4 same (+22% ATK/HP, +15% EN),
 *            or 4 distinct factions Rainbow Harmony (+12% ATK/HP, +10% EN).
 * - Element: 2+ matching element (+10% ATK or +12% HP & +10% EN).
 */
export function computeTeamResonance(heroIds: (string | null | undefined)[]): TeamResonanceResult {
  const validDefs = heroIds
    .filter((id): id is string => Boolean(id && CHARACTER_MAP[id]))
    .map((id) => CHARACTER_MAP[id]);

  let atkPct = 0;
  let hpPct = 0;
  let energyRegenBonus = 0;
  const badges: TeamResonanceBadge[] = [];

  if (validDefs.length < 2) {
    return { atkPct, hpPct, energyRegenBonus, badges };
  }

  const factionCounts: Partial<Record<FactionId, number>> = {};
  const elementCounts: Partial<Record<ElementId, number>> = {};
  validDefs.forEach((d) => {
    factionCounts[d.faction] = (factionCounts[d.faction] ?? 0) + 1;
    elementCounts[d.element] = (elementCounts[d.element] ?? 0) + 1;
  });

  const factionEntries = Object.entries(factionCounts) as [FactionId, number][];
  if (validDefs.length === 4 && factionEntries.length === 4) {
    atkPct += 0.12;
    hpPct += 0.12;
    energyRegenBonus += 0.1;
    badges.push({
      id: 'res_faction_rainbow',
      kind: 'faction',
      titleTh: 'ผสานสี่จักรวรรดิ (4 ฝ่ายต่างกัน)',
      bonusDescTh: 'ATK +12% · HP +12% · ฟื้นพลังงาน +10%',
    });
  } else {
    factionEntries.forEach(([fid, count]) => {
      const fName = FACTIONS[fid]?.nameTh ?? fid;
      if (count >= 4) {
        atkPct += 0.22;
        hpPct += 0.22;
        energyRegenBonus += 0.15;
        badges.push({
          id: `res_faction_${fid}_4`,
          kind: 'faction',
          titleTh: `เอกภาพ${fName} (4/4)`,
          bonusDescTh: 'ATK +22% · HP +22% · ฟื้นพลังงาน +15%',
        });
      } else if (count === 3) {
        atkPct += 0.15;
        hpPct += 0.15;
        energyRegenBonus += 0.08;
        badges.push({
          id: `res_faction_${fid}_3`,
          kind: 'faction',
          titleTh: `พันธมิตร${fName} (3/4)`,
          bonusDescTh: 'ATK +15% · HP +15% · ฟื้นพลังงาน +8%',
        });
      } else if (count === 2) {
        atkPct += 0.08;
        hpPct += 0.08;
        badges.push({
          id: `res_faction_${fid}_2`,
          kind: 'faction',
          titleTh: `ร่วมรบ${fName} (2/4)`,
          bonusDescTh: 'ATK +8% · HP +8%',
        });
      }
    });
  }

  (Object.entries(elementCounts) as [ElementId, number][]).forEach(([el, count]) => {
    if (count < 2) return;
    const elName = ELEMENTS[el]?.nameTh ?? el;
    const isOffensive = el === 'fire' || el === 'lightning' || el === 'dark';
    if (isOffensive) {
      atkPct += 0.1;
      badges.push({
        id: `res_el_${el}`,
        kind: 'element',
        titleTh: `พ้องธาตุ${elName} (${count} ตัว)`,
        bonusDescTh: 'ATK ทั้งทีม +10%',
      });
    } else {
      hpPct += 0.1;
      energyRegenBonus += 0.08;
      badges.push({
        id: `res_el_${el}`,
        kind: 'element',
        titleTh: `พ้องธาตุ${elName} (${count} ตัว)`,
        bonusDescTh: 'HP ทั้งทีม +10% · ฟื้นพลังงาน +8%',
      });
    }
  });

  return { atkPct, hpPct, energyRegenBonus, badges };
}
