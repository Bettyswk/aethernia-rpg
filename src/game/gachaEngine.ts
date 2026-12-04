import {
  CHARACTER_MAP,
  FOUR_STAR_CHARACTERS,
  LIMITED_5STAR_CHARACTERS,
  PLAYABLE_CHARACTERS,
  STANDARD_5STAR_CHARACTERS,
} from '../data/characters';
import {
  ALL_WEAPONS_3STAR,
  ALL_WEAPONS_4STAR,
  SIGNATURE_WEAPONS_5STAR,
  type OwnedWeaponItem,
  type WeaponDefinition,
} from '../data/weapons';
import type { EquipmentItem } from '../types/equipment';
import type { BannerType, GachaRarity, GachaState, SummonPullOutcome } from '../types/gacha';

const MAX_HISTORY = 150;

export function createInitialGachaState(): GachaState {
  return {
    featuredCharacterId: LIMITED_5STAR_CHARACTERS[0].id,
    featuredWeaponTemplateId: SIGNATURE_WEAPONS_5STAR[0].id,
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
  weaponBag: OwnedWeaponItem[];
}

export interface ExecutePullsResult {
  gacha: GachaState;
  ownedHeroIds: string[];
  heroEidolons: Record<string, number>;
  equipmentBag: EquipmentItem[];
  weaponBag: OwnedWeaponItem[];
  outcomes: SummonPullOutcome[];
  starlightDustGained: number;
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
  const nextWeaponBag: OwnedWeaponItem[] = input.weaponBag.map((w) => ({ ...w }));
  const outcomes: SummonPullOutcome[] = [];
  let starlightDustGained = 0;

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
            // Lost 50/50 -> roll 1 of the 4 Standard 5★ heroes (aurelia, orion, gustav, lilith)
            heroId =
              STANDARD_5STAR_CHARACTERS[
                Math.floor(Math.random() * STANDARD_5STAR_CHARACTERS.length)
              ].id;
            bState.isGuaranteed = true;
          }
        } else {
          // Standard Banner 5★ pool contains ONLY the 4 Standard 5★ heroes
          heroId =
            STANDARD_5STAR_CHARACTERS[
              Math.floor(Math.random() * STANDARD_5STAR_CHARACTERS.length)
            ].id;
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
            subText = `✦ ปลดล็อกกลุ่มดาว C${curE + 1}! · +50 เศษแสงดารา`;
            stardustGained = 10;
            starlightDustGained += 50;
          } else {
            badgeText = 'MAX E6 (+40 SD)';
            subText = 'กลุ่มดาวเต็ม C6 · แปลงเป็น +80 เศษแสงดารา & +40 ละอองดาว';
            stardustGained = 40;
            starlightDustGained += 80; // +50 dup 5★ + 30 Max C6 bonus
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

      // 5★ Signature Weapon (from 8 Signature 5★ Weapons pool)
      let wpnDef: WeaponDefinition =
        SIGNATURE_WEAPONS_5STAR.find((w) => w.id === nextGacha.featuredWeaponTemplateId) ??
        SIGNATURE_WEAPONS_5STAR[0];

      if (input.banner === 'weapon') {
        if (bState.isGuaranteed || Math.random() < cfg.rateUpChance) {
          bState.isGuaranteed = false;
        } else {
          const others = SIGNATURE_WEAPONS_5STAR.filter((w) => w.id !== wpnDef.id);
          wpnDef = others[Math.floor(Math.random() * others.length)] ?? wpnDef;
          bState.isGuaranteed = true;
        }
      } else {
        wpnDef = SIGNATURE_WEAPONS_5STAR[Math.floor(Math.random() * SIGNATURE_WEAPONS_5STAR.length)];
      }

      const res = applyOwnedWeaponPull(nextWeaponBag, wpnDef);
      nextGacha.stardust += res.stardustGained;
      outcomes.push({
        id: pullId,
        banner: input.banner,
        itemType: 'weapon',
        itemId: wpnDef.id,
        nameTh: wpnDef.name,
        rarity: 5,
        badgeText: res.badgeText,
        subText: res.subText,
        stardustGained: res.stardustGained,
        pityAtPull,
        timestamp: now,
      });
      continue;
    }

    // 4★ Pool across ALL banners: includes the 4 new 4★ Characters (roland, mia, timmy, vesper) + 4★ Weapons
    if (rarity === 4 && FOUR_STAR_CHARACTERS.length > 0 && Math.random() < 0.55) {
      const heroDef =
        FOUR_STAR_CHARACTERS[Math.floor(Math.random() * FOUR_STAR_CHARACTERS.length)];
      let badgeText: SummonPullOutcome['badgeText'] = 'NEW!';
      let subText = `${heroDef.factionLabelTh} · ${heroDef.elementLabelTh}`;
      let stardustGained = 2;

      if (!ownedSet.has(heroDef.id)) {
        ownedSet.add(heroDef.id);
        nextEidolons[heroDef.id] = nextEidolons[heroDef.id] ?? 0;
      } else {
        const curE = nextEidolons[heroDef.id] ?? 0;
        if (curE < 6) {
          nextEidolons[heroDef.id] = curE + 1;
          badgeText = 'EIDOLON UP!';
          subText = `✦ ปลดล็อกกลุ่มดาว C${curE + 1}! · +4 ละอองดาว`;
          stardustGained = 4;
        } else {
          badgeText = 'MAX E6 (+40 SD)';
          subText = 'กลุ่มดาวเต็ม C6 · แปลงเป็น +25 ละอองดาว & +20 เศษแสงดารา';
          stardustGained = 25;
        }
      }

      nextGacha.stardust += stardustGained;
      starlightDustGained += 20; // 4★ character pull grants +20 Starlight Dust
      outcomes.push({
        id: pullId,
        banner: input.banner,
        itemType: 'character',
        itemId: heroDef.id,
        nameTh: heroDef.name,
        rarity: 4,
        badgeText,
        subText,
        stardustGained,
        pityAtPull,
        timestamp: now,
      });
      continue;
    }

    // 4★ or 3★ Path Weapon (includes all 20 F2P weapons)
    const pool = rarity === 4 ? ALL_WEAPONS_4STAR : ALL_WEAPONS_3STAR;
    const wpnDef = pool[Math.floor(Math.random() * pool.length)];
    const res = applyOwnedWeaponPull(nextWeaponBag, wpnDef);
    const baseDust = rarity === 4 ? 2 : 0;
    const totalDust = res.stardustGained + baseDust;
    nextGacha.stardust += totalDust;
    starlightDustGained += rarity === 4 ? 20 : 5; // 4★ -> +20, 3★ -> +5 Starlight Dust

    outcomes.push({
      id: pullId,
      banner: input.banner,
      itemType: 'weapon',
      itemId: wpnDef.id,
      nameTh: wpnDef.name,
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
    weaponBag: nextWeaponBag,
    outcomes,
    starlightDustGained,
  };
}

function applyOwnedWeaponPull(
  bag: OwnedWeaponItem[],
  def: WeaponDefinition,
): {
  badgeText: SummonPullOutcome['badgeText'];
  subText: string;
  stardustGained: number;
} {
  const existing = bag.find((item) => item.weaponId === def.id);
  if (!existing) {
    bag.unshift({
      uid: `wpn_${def.id}_${Date.now()}_${Math.floor(Math.random() * 100000)}`,
      weaponId: def.id,
      level: 1,
      refinement: 1,
    });
    return {
      badgeText: def.rarity >= 4 ? 'NEW!' : null,
      subText: `อาวุธ ${def.rarity}★ ใหม่ (Lv.1 · R1)`,
      stardustGained: 0,
    };
  }

  if (existing.refinement < 5) {
    const prevR = existing.refinement;
    existing.refinement = prevR + 1;
    return {
      badgeText: 'REFINE UP!',
      subText: `ขัดเกลา R${prevR} → R${existing.refinement}`,
      stardustGained: 0,
    };
  }

  const dust = def.rarity === 5 ? 20 : def.rarity === 4 ? 5 : 1;
  return {
    badgeText: 'MAX R5',
    subText: `ขัดเกลาเต็ม R5 แปลงเป็น +${dust} ละอองดาว`,
    stardustGained: dust,
  };
}
