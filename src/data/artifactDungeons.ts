import type { EquipmentItem, EquipmentSetId } from '../types/equipment';
import { EQUIPMENT_TEMPLATES } from './equipment';

type EquipmentRarity = EquipmentItem['rarity'];

export type ArtifactDungeonId = 'solar_astral_sanctum' | 'glacial_void_abyss';
export type ArtifactDungeonTier = 1 | 2 | 3 | 4 | 5;

export const MAX_ASTRAL_STAMINA = 120;
export const STAMINA_REGEN_MS = 6 * 60 * 1000; // 1 stamina every 6 minutes
export const ARTIFACT_DUNGEON_STAMINA_COST = 20;
export const STAMINA_REFILL_AMOUNT = 60;
export const STAMINA_REFILL_GEM_COST = 50;
export const MAX_STAMINA_REFILLS_PER_DAY = 5;

export interface ArtifactDungeonDefinition {
  id: ArtifactDungeonId;
  nameTh: string;
  subtitleTh: string;
  dropSetIds: [EquipmentSetId, EquipmentSetId];
  setDisplayNames: [string, string];
  enemyThemeDescTh: string;
  accentBorder: string;
  themeGradient: string;
}

export interface ArtifactDungeonTierConfig {
  tier: ArtifactDungeonTier;
  roman: 'I' | 'II' | 'III' | 'IV' | 'V';
  recommendedLevel: number;
  enemyScale: number;
  staminaCost: number;
  dustReward: number;
  goldReward: number;
  dropSummaryTh: string;
  guaranteed5StarMin: number;
  bonus5StarChance: number;
  epicChance: number;
}

export const ARTIFACT_DUNGEONS: ArtifactDungeonDefinition[] = [
  {
    id: 'solar_astral_sanctum',
    nameTh: 'วิหารสุริยันและดาราจักร',
    subtitleTh: 'คลื่นศัตรูผู้พิทักษ์สุริยะและหุ่นจักรกลหอคอยดารา',
    dropSetIds: ['solarion_flame', 'astral_storm'],
    setDisplayNames: ['Solar Knight (เพลิงสุริยะ)', 'Astral Sage (ดาราอัสนี)'],
    enemyThemeDescTh: 'ศัตรูธีมสุริยัน & หอคอยดารา (แพ้ทาง น้ำ / สายฟ้า / มืด)',
    accentBorder: 'border-amber-400/55',
    themeGradient: 'from-amber-950/75 via-slate-950 to-indigo-950/75',
  },
  {
    id: 'glacial_void_abyss',
    nameTh: 'หุบเหวเหมันต์และสุญญากาศ',
    subtitleTh: 'คลื่นศัตรูอสูรเหมันต์และเงาจากรอยแยกสุญญากาศ',
    dropSetIds: ['glacial_bastion', 'void_stalker'],
    setDisplayNames: ['Glacial Bastion (เกราะเหมันต์)', 'Void Stalker (นักล่าเงา)'],
    enemyThemeDescTh: 'ศัตรูธีมเหมันต์ & สุญญากาศ (แพ้ทาง ไฟ / แสง / ลม)',
    accentBorder: 'border-cyan-400/55',
    themeGradient: 'from-cyan-950/75 via-slate-950 to-fuchsia-950/75',
  },
];

export const ARTIFACT_DUNGEON_MAP: Record<ArtifactDungeonId, ArtifactDungeonDefinition> = {
  solar_astral_sanctum: ARTIFACT_DUNGEONS[0],
  glacial_void_abyss: ARTIFACT_DUNGEONS[1],
};

export const ARTIFACT_DUNGEON_TIERS: ArtifactDungeonTierConfig[] = [
  {
    tier: 1,
    roman: 'I',
    recommendedLevel: 20,
    enemyScale: 0.9,
    staminaCost: ARTIFACT_DUNGEON_STAMINA_COST,
    dustReward: 35,
    goldReward: 2200,
    dropSummaryTh: 'อาร์ติแฟกต์ 3★–4★ (1–2 ชิ้น) + ผงผลึก 35',
    guaranteed5StarMin: 0,
    bonus5StarChance: 0,
    epicChance: 0.4,
  },
  {
    tier: 2,
    roman: 'II',
    recommendedLevel: 35,
    enemyScale: 1.35,
    staminaCost: ARTIFACT_DUNGEON_STAMINA_COST,
    dustReward: 55,
    goldReward: 3800,
    dropSummaryTh: 'อาร์ติแฟกต์ 4★ สูงขึ้น (2 ชิ้น) + ผงผลึก 55',
    guaranteed5StarMin: 0,
    bonus5StarChance: 0.12,
    epicChance: 0.68,
  },
  {
    tier: 3,
    roman: 'III',
    recommendedLevel: 50,
    enemyScale: 1.85,
    staminaCost: ARTIFACT_DUNGEON_STAMINA_COST,
    dustReward: 80,
    goldReward: 5600,
    dropSummaryTh: 'การันตี 4★ + ลุ้น 5★ (2 ชิ้น) + ผงผลึก 80',
    guaranteed5StarMin: 0,
    bonus5StarChance: 0.4,
    epicChance: 1.0,
  },
  {
    tier: 4,
    roman: 'IV',
    recommendedLevel: 65,
    enemyScale: 2.45,
    staminaCost: ARTIFACT_DUNGEON_STAMINA_COST,
    dustReward: 110,
    goldReward: 8000,
    dropSummaryTh: 'การันตี 5★ 1 ชิ้น + 4★/5★ 1 ชิ้น + ผงผลึก 110',
    guaranteed5StarMin: 1,
    bonus5StarChance: 0.25,
    epicChance: 1.0,
  },
  {
    tier: 5,
    roman: 'V',
    recommendedLevel: 80,
    enemyScale: 3.2,
    staminaCost: ARTIFACT_DUNGEON_STAMINA_COST,
    dustReward: 150,
    goldReward: 11500,
    dropSummaryTh: 'การันตี 5★ 1–2 ชิ้น + ผงผลึก 150',
    guaranteed5StarMin: 1,
    bonus5StarChance: 0.65,
    epicChance: 1.0,
  },
];

export function getArtifactTierKey(dungeonId: ArtifactDungeonId, tier: ArtifactDungeonTier): string {
  return `${dungeonId}:${tier}`;
}

export function computeRegeneratedStamina(
  stamina: number,
  lastRegenAt: number,
  now = Date.now(),
): { stamina: number; lastRegenAt: number; nextRegenInMs: number } {
  const safeStamina = Number.isFinite(stamina) ? Math.max(0, Math.floor(stamina)) : MAX_ASTRAL_STAMINA;
  if (safeStamina >= MAX_ASTRAL_STAMINA) {
    return { stamina: safeStamina, lastRegenAt: now, nextRegenInMs: 0 };
  }
  const safeLast = Number.isFinite(lastRegenAt) && lastRegenAt > 0 ? lastRegenAt : now;
  const elapsed = Math.max(0, now - safeLast);
  const gained = Math.floor(elapsed / STAMINA_REGEN_MS);
  if (gained <= 0) {
    return {
      stamina: safeStamina,
      lastRegenAt: safeLast,
      nextRegenInMs: STAMINA_REGEN_MS - elapsed,
    };
  }
  const nextStamina = Math.min(MAX_ASTRAL_STAMINA, safeStamina + gained);
  const newLast = nextStamina >= MAX_ASTRAL_STAMINA ? now : safeLast + gained * STAMINA_REGEN_MS;
  return {
    stamina: nextStamina,
    lastRegenAt: newLast,
    nextRegenInMs: nextStamina >= MAX_ASTRAL_STAMINA ? 0 : STAMINA_REGEN_MS - (now - newLast),
  };
}

export interface ArtifactDungeonDropResult {
  dungeonId: ArtifactDungeonId;
  tier: ArtifactDungeonTier;
  items: EquipmentItem[];
  enhancementDust: number;
  gold: number;
}

export function rollArtifactDungeonRewards(
  dungeonId: ArtifactDungeonId,
  tier: ArtifactDungeonTier,
): ArtifactDungeonDropResult {
  const dungeon = ARTIFACT_DUNGEON_MAP[dungeonId];
  const cfg = ARTIFACT_DUNGEON_TIERS[tier - 1] ?? ARTIFACT_DUNGEON_TIERS[0];
  const pool = EQUIPMENT_TEMPLATES.filter((t) => dungeon.dropSetIds.includes(t.setId));

  const rarities: EquipmentRarity[] = [];
  if (cfg.guaranteed5StarMin >= 1) {
    rarities.push('legendary');
    rarities.push(Math.random() < cfg.bonus5StarChance ? 'legendary' : 'epic');
  } else {
    const count = tier === 1 ? (Math.random() < 0.65 ? 2 : 1) : 2;
    for (let i = 0; i < count; i++) {
      if (Math.random() < cfg.bonus5StarChance) {
        rarities.push('legendary');
      } else if (Math.random() < cfg.epicChance) {
        rarities.push('epic');
      } else {
        rarities.push('rare');
      }
    }
  }

  const rarityScale: Record<EquipmentRarity, number> = {
    rare: 0.85,
    epic: 1.0,
    legendary: 1.25,
  };

  const items: EquipmentItem[] = rarities.map((rarity, idx) => {
    const tpl = pool[Math.floor(Math.random() * pool.length)] ?? EQUIPMENT_TEMPLATES[0];
    const baseScale = rarityScale[tpl.rarity] || 1;
    const targetScale = rarityScale[rarity] || 1;
    const ratio = targetScale / baseScale;
    const scaledBonuses = tpl.bonuses.map((b) => ({
      ...b,
      value: b.mode === 'flat' ? Math.max(1, Math.round(b.value * ratio)) : Number((b.value * ratio).toFixed(3)),
    }));
    return {
      ...tpl,
      uid: `art_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 7)}`,
      rarity,
      enhanceLevel: 0,
      bonuses: scaledBonuses,
    };
  });

  return {
    dungeonId,
    tier,
    items,
    enhancementDust: cfg.dustReward,
    gold: cfg.goldReward,
  };
}
