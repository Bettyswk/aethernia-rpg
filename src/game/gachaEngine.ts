import { CHARACTER_MAP, PLAYABLE_CHARACTERS } from '../data/characters';
import {
  GACHA_WEAPONS_3STAR,
  GACHA_WEAPONS_4STAR,
  GACHA_WEAPONS_5STAR,
} from '../data/gacha';
import type { EquipmentItem } from '../types/equipment';
import type { BannerType, GachaRarity, GachaState, SummonPullOutcome } from '../types/gacha';

const MAX_HISTORY = 150;

export function createInitialGachaState(): GachaState {
  return {
    featuredCharacterId: PLAYABLE_CHARACTERS[0].id,
    featuredWeaponTemplateId: GACHA_WEAPONS_5STAR[0].templateId,
    banners: {
      character: { pity5: 0, pity4: 0, isGuaranteed: false, totalPulls: 0 },
      weapon: { pity5: 0, pity4: 0, isGuaranteed: false, totalPulls: 0 },
      standard: { pity5: 0, pity4: 0, isGuaranteed: false, totalPulls: 0 },
    },
    standardSelectorClaimedCount: 0,
    stardust: 0,
    history: [],
  };
}

export function getBannerPityConfig(banner: BannerType) {
  if (banner === 'weapon') {
    return { base5: 0.008, softPityStart: 66, hardPity: 80, rateUpChance: 0.75 };
  }
  return { base5: 0.006, softPityStart: 74, hardPity: 90, rateUpChance: 0.5 };
}

function rollRarity(banner: BannerType, nextPity5: number, nextPity4: number): GachaRarity {
  const cfg = getBannerPityConfig(banner);
  if (nextPity5 >= cfg.hardPity) return 5;

  let prob5 = cfg.base5;
  if (nextPity5 >= cfg.softPityStart) {
    const stepsIntoSoft = nextPity5 - cfg.softPityStart + 1;
    const ramp = banner === 'weapon' ? 0.07 : 0.06;
    prob5 = Math.min(1, cfg.base5 + stepsIntoSoft * ramp);
  }

  const r = Math.random();
  if (r < prob5) return 5;
  if (nextPity4 >= 10 || r < prob5 + 0.051) return 4;
  return 3;
}

export interface ExecutePullsInput {
  banner: BannerType;
  count: 1 | 10;
  gacha: GachaState;
  ownedHeroIds: string[];
  heroEidolons: Record<string, number>;
  equipmentBag: EquipmentItem[];
}

export interface ExecutePullsResult {
  gacha: GachaState;
  ownedHeroIds: string[];
  heroEidolons: Record<string, number>;
  equipmentBag: EquipmentItem[];
  outcomes: SummonPullOutcome[];
}

export function executeGachaPulls(input: ExecutePullsInput): ExecutePullsResult {
  const nextGacha: GachaState = {
    ...input.gacha,
    banners: {
      character: { ...input.gacha.banners.character },
      weapon: { ...input.gacha.banners.weapon },
      standard: { ...input.gacha.banners.standard },
    },
    history: [...input.gacha.history],
  };

  const ownedSet = new Set(input.ownedHeroIds);
  const nextEidolons: Record<string, number> = { ...input.heroEidolons };
  const nextBag: EquipmentItem[] = input.equipmentBag.map((item) => ({ ...item }));
  const outcomes: SummonPullOutcome[] = [];

  const bState = nextGacha.banners[input.banner];
  const cfg = getBannerPityConfig(input.banner);

  for (let i = 0; i < input.count; i++) {
    bState.pity5 += 1;
    bState.pity4 += 1;
    bState.totalPulls += 1;

    const pityAtPull = bState.pity5;
    const rarity = rollRarity(input.banner, bState.pity5, bState.pity4);

    if (rarity === 5) {
      bState.pity5 = 0;
      bState.pity4 = 0;
    } else if (rarity === 4) {
      bState.pity4 = 0;
    }

    const now = Date.now() + i;
    const pullId = `pull_${now}_${Math.floor(Math.random() * 10000)}`;

    // Resolve item by banner & rarity
    if (rarity === 5) {
      const pullsCharacter =
        input.banner === 'character' ||
        (input.banner === 'standard' && Math.random() < 0.55);

      if (pullsCharacter) {
        let heroId = nextGacha.featuredCharacterId;
        if (input.banner === 'character') {
          if (bState.isGuaranteed || Math.random() < cfg.rateUpChance) {
            heroId = nextGacha.featuredCharacterId;
            bState.isGuaranteed = false;
          } else {
            const others = PLAYABLE_CHARACTERS.filter((c) => c.id !== nextGacha.featuredCharacterId);
            heroId = others[Math.floor(Math.random() * others.length)].id;
            bState.isGuaranteed = true;
          }
        } else {
          heroId = PLAYABLE_CHARACTERS[Math.floor(Math.random() * PLAYABLE_CHARACTERS.length)].id;
        }

        const heroDef = CHARACTER_MAP[heroId] ?? PLAYABLE_CHARACTERS[0];
        let badgeText: SummonPullOutcome['badgeText'] = 'NEW!';
        let subText = `${heroDef.factionLabelTh} · ${heroDef.elementLabelTh}`;
        let stardustGained = 0;

        if (!ownedSet.has(heroId)) {
          ownedSet.add(heroId);
          nextEidolons[heroId] = nextEidolons[heroId] ?? 0;
        } else {
          const curE = nextEidolons[heroId] ?? 0;
          if (curE < 6) {
            nextEidolons[heroId] = curE + 1;
            badgeText = 'EIDOLON UP!';
            subText = `ปลดล็อก Eidolon E${curE + 1} · +10 ละอองดาว`;
            stardustGained = 10;
          } else {
            badgeText = 'MAX E6 (+40 SD)';
            subText = 'ซ้ำเกิน E6 แปลงเป็น +40 ละอองดาว';
            stardustGained = 40;
          }
        }

        nextGacha.stardust += stardustGained;
        outcomes.push({
          id: pullId,
          banner: input.banner,
          itemType: 'character',
          itemId: heroDef.id,
          nameTh: heroDef.name,
          rarity: 5,
          badgeText,
          subText,
          stardustGained,
          pityAtPull,
          timestamp: now,
        });
        continue;
      }

      // 5★ Weapon
      let wpnTpl =
        GACHA_WEAPONS_5STAR.find((w) => w.templateId === nextGacha.featuredWeaponTemplateId) ??
        GACHA_WEAPONS_5STAR[0];

      if (input.banner === 'weapon') {
        if (bState.isGuaranteed || Math.random() < cfg.rateUpChance) {
          bState.isGuaranteed = false;
        } else {
          const others = GACHA_WEAPONS_5STAR.filter((w) => w.templateId !== wpnTpl.templateId);
          wpnTpl = others[Math.floor(Math.random() * others.length)] ?? wpnTpl;
          bState.isGuaranteed = true;
        }
      } else {
        wpnTpl = GACHA_WEAPONS_5STAR[Math.floor(Math.random() * GACHA_WEAPONS_5STAR.length)];
      }

      const res = applyWeaponPull(nextBag, wpnTpl, 5);
      nextGacha.stardust += res.stardustGained;
      outcomes.push({
        id: pullId,
        banner: input.banner,
        itemType: 'weapon',
        itemId: wpnTpl.templateId,
        nameTh: wpnTpl.nameTh,
        rarity: 5,
        badgeText: res.badgeText,
        subText: res.subText,
        stardustGained: res.stardustGained,
        pityAtPull,
        timestamp: now,
      });
      continue;
    }

    // 4★ or 3★ Weapon
    const pool = rarity === 4 ? GACHA_WEAPONS_4STAR : GACHA_WEAPONS_3STAR;
    const wpnTpl = pool[Math.floor(Math.random() * pool.length)];
    const res = applyWeaponPull(nextBag, wpnTpl, rarity);
    const baseDust = rarity === 4 ? 2 : 0;
    const totalDust = res.stardustGained + baseDust;
    nextGacha.stardust += totalDust;

    outcomes.push({
      id: pullId,
      banner: input.banner,
      itemType: 'weapon',
      itemId: wpnTpl.templateId,
      nameTh: wpnTpl.nameTh,
      rarity,
      badgeText: res.badgeText,
      subText: baseDust > 0 ? `${res.subText} · +${baseDust} ละอองดาว` : res.subText,
      stardustGained: totalDust,
      pityAtPull,
      timestamp: now,
    });
  }

  nextGacha.history = [...outcomes.slice().reverse(), ...nextGacha.history].slice(0, MAX_HISTORY);

  return {
    gacha: nextGacha,
    ownedHeroIds: Array.from(ownedSet),
    heroEidolons: nextEidolons,
    equipmentBag: nextBag,
    outcomes,
  };
}

function applyWeaponPull(
  bag: EquipmentItem[],
  tpl: Omit<EquipmentItem, 'uid'>,
  rarity: GachaRarity,
): {
  badgeText: SummonPullOutcome['badgeText'];
  subText: string;
  stardustGained: number;
} {
  const existing = bag.find((item) => item.templateId === tpl.templateId);
  if (!existing) {
    bag.unshift({
      ...tpl,
      uid: `eq_gacha_${Date.now()}_${Math.floor(Math.random() * 100000)}`,
      refinement: 1,
    });
    return {
      badgeText: rarity >= 4 ? 'NEW!' : null,
      subText: 'อาวุธใหม่ (ขัดเกลา R1)',
      stardustGained: 0,
    };
  }

  const curR = existing.refinement ?? 1;
  if (curR < 5) {
    existing.refinement = curR + 1;
    return {
      badgeText: 'REFINE UP!',
      subText: `ขัดเกลา R${curR} → R${curR + 1} (พลัง +${curR * 25}%)`,
      stardustGained: 0,
    };
  }

  const dust = rarity === 5 ? 20 : rarity === 4 ? 5 : 1;
  return {
    badgeText: 'MAX R5',
    subText: `ขัดเกลาเต็ม R5 แปลงเป็น +${dust} ละอองดาว`,
    stardustGained: dust,
  };
}
