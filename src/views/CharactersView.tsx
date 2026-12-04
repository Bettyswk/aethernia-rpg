import { useEffect, useState } from 'react';
import {
  BookOpen,
  Crown,
  Flame,
  Gem,
  Gift,
  Heart,
  Info,
  Lock,
  MessageSquareQuote,
  RotateCcw,
  ScrollText,
  Shield,
  Sparkles,
  Star,
  Sword,
  Unlock,
  X,
  Zap,
} from 'lucide-react';
import { ArtifactIcon } from '../components/ArtifactIcon';
import { HeroPortrait } from '../components/HeroPortrait';
import { useGame } from '../context/GameContext';
import { CHARACTER_MAP, PLAYABLE_CHARACTERS } from '../data/characters';
import {
  BOND_GIFTS,
  BOND_STORY_GEM_REWARD,
  getBondExpNeeded,
  getBondStatBonus,
  getHeroBondStories,
  MAX_BOND_LEVEL,
} from '../data/affinity';
import { UPCOMING_WEAPON_ICONS } from '../data/upcomingAssets';
import {
  createDefaultSkillLevels,
  createEmptyLoadout,
  EQUIP_SLOTS,
  EQUIPMENT_SETS,
  formatModifierLabel,
} from '../data/equipment';
import { EIDOLON_TRACK } from '../data/gacha';
import { FACTIONS, PATHS, WEAPON_TYPES, type ElementId } from '../data/lore';
import { computeWeaponBaseStats, WEAPON_MAP } from '../data/weapons';
import { getHeroConstellations } from '../data/constellations';
import { WeaponArtwork } from '../components/WeaponArtwork';
import { isPassiveUnlocked } from '../game/combatEngine';
import {
  computeHeroTotalStats,
  getEffectiveSkillLevelsWithEidolon,
  getEffectiveSkillMultipliers,
} from '../game/statCalculator';
import type { EquipSlot, HeroSkillLevels } from '../types/equipment';

const ELEMENT_AURA_BG: Record<ElementId, string> = {
  fire: 'from-orange-900/60 via-amber-950/50 to-[#090d16]',
  water: 'from-blue-900/60 via-cyan-950/50 to-[#090d16]',
  wind: 'from-emerald-900/60 via-teal-950/50 to-[#090d16]',
  earth: 'from-lime-900/50 via-amber-950/50 to-[#090d16]',
  lightning: 'from-violet-900/60 via-indigo-950/50 to-[#090d16]',
  ice: 'from-cyan-900/60 via-sky-950/50 to-[#090d16]',
  light: 'from-amber-700/55 via-yellow-950/45 to-[#090d16]',
  dark: 'from-fuchsia-950/70 via-rose-950/50 to-[#090d16]',
};

const RARITY_BORDER = {
  rare: 'border-sky-400/60 bg-sky-950/45 text-sky-200',
  epic: 'border-violet-400/70 bg-violet-950/50 text-violet-200',
  legendary: 'border-amber-300 bg-amber-950/55 text-amber-200 shimmer-5star shadow-[0_0_12px_rgba(251,191,36,0.3)]',
};

export function CharactersView() {
  const {
    state,
    upgradeHeroLevel,
    upgradeHeroSkill,
    equipItem,
    unequipItem,
    enhanceArtifact,
    equipWeapon,
    unequipWeapon,
    upgradeWeaponLevel,
    refineWeapon,
    openCodex,
    setStarterSelectorOpen,
    setActiveTab,
    openResonance,
    resonanceLevel,
    effectiveHeroLevels,
    getHeroResetRefund,
    getWeeklyFreeResetsLeft,
    resetHeroLevel,
    quickEquipHero,
    unequipAllHero,
    giveHeroBondGift,
    claimHeroBondStory,
    buyBondGift,
  } = useGame();

  // Strictly filter to ONLY characters currently owned by this account
  const ownedCharacters = PLAYABLE_CHARACTERS.filter((c) => state.ownedHeroIds.includes(c.id));

  const [selectedId, setSelectedId] = useState<string>(() => ownedCharacters[0]?.id ?? '');
  const [detailTab, setDetailTab] = useState<
    'overview' | 'skills' | 'weapon' | 'equipment' | 'constellation' | 'bond' | 'chronicle'
  >('overview');
  const [selectedConstellationLv, setSelectedConstellationLv] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [selectedSkillKey, setSelectedSkillKey] = useState<keyof HeroSkillLevels>('skill');
  const [activeSlot, setActiveSlot] = useState<EquipSlot | null>(null);
  const [imgError, setImgError] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Auto-select the first owned character whenever ownedHeroIds changes (e.g., new account or after claiming starter)
  useEffect(() => {
    if (ownedCharacters.length === 0) {
      if (selectedId !== '') setSelectedId('');
      return;
    }
    if (!ownedCharacters.some((c) => c.id === selectedId)) {
      setSelectedId(ownedCharacters[0].id);
      setActiveSlot(null);
    }
  }, [state.ownedHeroIds, selectedId]);

  const activeHeroDef = ownedCharacters.find((c) => c.id === selectedId) ?? ownedCharacters[0] ?? null;

  useEffect(() => {
    setImgError(false);
  }, [activeHeroDef?.id]);

  // Empty State: New account hasn't picked their Free 5★ Starter Hero yet
  if (!activeHeroDef) {
    return (
      <div className="rpg-bg-stone flex h-full flex-col items-center justify-center p-6 text-center text-slate-100">
        <div className="rpg-panel-ornate max-w-[340px] rounded-2xl p-6 shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/50 bg-amber-500/15 shadow-[0_0_24px_rgba(251,191,36,0.25)]">
            <Sparkles className="h-7 w-7 text-amber-300" />
          </div>
          <h2 className="font-display mt-3 text-base font-black text-amber-200">
            ยังไม่มีตัวละครในครอบครอง
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            ไอดีนี้ยังไม่ได้เลือกตัวละครเริ่มต้น หรือยังไม่ได้อัญเชิญฮีโร่เข้าสู่ทีม
            กรุณาเปิดกล่องเลือกตัวละคร 5★ ฟรีเพื่อเริ่มต้นการผจญภัย!
          </p>

          <div className="mt-4 space-y-2">
            {state.free5StarSelectors > 0 ? (
              <button
                type="button"
                onClick={() => setStarterSelectorOpen(true)}
                className="rpg-btn-gold flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-xs font-black"
              >
                <Sparkles className="h-4 w-4" />
                เปิดหน้าต่างเลือกตัวละคร 5★ ฟรี ({state.free5StarSelectors})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('summon')}
                className="rpg-btn-gold flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-xs font-black"
              >
                <Sparkles className="h-4 w-4" />
                ไปยังหน้าอัญเชิญตัวละคร
              </button>
            )}

            <button
              type="button"
              onClick={() => openCodex('paths')}
              className="rpg-btn-arcane flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold"
            >
              <BookOpen className="h-4 w-4" />
              ดูรายชื่อตัวละครทั้งหมดในคัมภีร์ไร้หน้า
            </button>
          </div>
        </div>
      </div>
    );
  }

  const def = CHARACTER_MAP[activeHeroDef.id] ?? activeHeroDef;

  const rawLevel = state.heroLevels[def.id] ?? 1;
  const isResonated = (state.resonanceSlots ?? []).includes(def.id);
  const level = effectiveHeroLevels[def.id] ?? rawLevel;
  const resetRefund = getHeroResetRefund(def.id);
  const canResetHero =
    !isResonated &&
    (rawLevel >= 2 ||
      resetRefund.gold > 0 ||
      resetRefund.soulShards > 0 ||
      resetRefund.skillTomes > 0);
  const eidolonLevel = state.heroEidolons[def.id] ?? 0;
  const skillLevels = state.heroSkillLevels[def.id] ?? createDefaultSkillLevels();
  const effectiveSkillLevels = getEffectiveSkillLevelsWithEidolon(skillLevels, eidolonLevel);
  const loadout = state.heroEquipment[def.id] ?? createEmptyLoadout();
  const equippedWeaponUid = state.heroEquippedWeapons[def.id] ?? null;
  const equippedWeapon = equippedWeaponUid
    ? state.weaponBag.find((w) => w.uid === equippedWeaponUid) ?? null
    : null;
  const equippedWeaponDef = equippedWeapon ? WEAPON_MAP[equippedWeapon.weaponId] ?? null : null;
  const bondProg = state.heroBonds?.[def.id] ?? { level: 1, exp: 0 };
  const bondBonus = getBondStatBonus(bondProg.level);
  const stats = computeHeroTotalStats(
    def,
    level,
    loadout,
    state.equipmentBag,
    eidolonLevel,
    equippedWeapon,
    bondProg.level,
  );
  const mults = getEffectiveSkillMultipliers(def, skillLevels, eidolonLevel);

  const lvGoldCost = 20 + level * 12;
  const lvShardCost = 10 + level * 5;
  const canAffordLv = state.resources.gold >= lvGoldCost && state.resources.soulShards >= lvShardCost;

  const bagMap = new Map(state.equipmentBag.map((item) => [item.uid, item]));
  const equippedByMap = new Map<string, string>();
  Object.entries(state.heroEquipment).forEach(([hid, hLoadout]) => {
    Object.values(hLoadout).forEach((uid) => {
      if (uid) equippedByMap.set(uid, hid);
    });
  });

  const skillNodes: {
    key: keyof HeroSkillLevels;
    tag: string;
    nameTh: string;
    maxLv: number;
    metaPill: string;
    currentMultText: string;
    description: string;
    extraNote?: string;
    icon: typeof Sword;
  }[] = [
    {
      key: 'basic',
      tag: 'โจมตีปกติ',
      nameTh: def.basicAtk.nameTh,
      maxLv: 6,
      metaPill: `+${def.basicAtk.spGain} SP · +${def.basicAtk.energyGain} EN`,
      currentMultText: `${Math.round(mults.basic * 100)}% ATK`,
      description: def.basicAtk.description,
      icon: Sword,
    },
    {
      key: 'skill',
      tag: 'สกิลต่อสู้',
      nameTh: def.skill.nameTh,
      maxLv: 10,
      metaPill: `-${def.skill.spCost} SP · +${def.skill.energyGain} EN`,
      currentMultText:
        def.skill.kind === 'heal_buff'
          ? `ผลลัพธ์ ${Math.round(mults.skill * 100)}%`
          : `${Math.round(mults.skill * 100)}% ATK`,
      description: def.skill.description,
      icon: Flame,
    },
    {
      key: 'ultimate',
      tag: 'อัลติเมท',
      nameTh: def.ultimate.nameTh,
      maxLv: 10,
      metaPill: `Energy ${def.ultimate.maxEnergy}`,
      currentMultText:
        def.ultimate.kind === 'heal_buff'
          ? `ผลลัพธ์ ${Math.round(mults.ultimate * 100)}%`
          : `${Math.round(mults.ultimate * 100)}% ATK`,
      description: def.ultimate.description,
      extraNote: def.ultimate.bonusConditionDesc,
      icon: Zap,
    },
    {
      key: 'talent',
      tag: 'พรสวรรค์',
      nameTh: def.talent.nameTh,
      maxLv: 10,
      metaPill: `Stack ${def.talent.maxStacks} · +${def.talent.followUpEnergyGain} EN`,
      currentMultText: `FUA ${Math.round(mults.talent * 100)}%`,
      description: def.talent.description,
      extraNote: def.talent.triggerCondition,
      icon: Sparkles,
    },
  ];

  const activeSkillNode = skillNodes.find((s) => s.key === selectedSkillKey) ?? skillNodes[1];
  const activeSkillLv = skillLevels[activeSkillNode.key];
  const activeSkillEffLv = effectiveSkillLevels[activeSkillNode.key];
  const activeSkillIsMax = activeSkillLv >= activeSkillNode.maxLv;
  const skillGoldCost = 40 * activeSkillLv;
  const skillTomeCost = 2 * activeSkillLv;
  const canAffordSkill =
    !activeSkillIsMax && state.resources.gold >= skillGoldCost && state.resources.skillTomes >= skillTomeCost;

  const matchingItemsForSlot = activeSlot
    ? state.equipmentBag.filter((item) => item.slot === activeSlot)
    : [];

  return (
    <div className="rpg-bg-stone flex h-full flex-col text-slate-100">
      {/* Horizontal Owned-Only Hero Roster Bar */}
      <div className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-amber-400/20 bg-[#090d16]/95 p-2">
        {ownedCharacters.map((char) => {
          const active = char.id === def.id;
          const cLv = state.heroLevels[char.id] ?? 1;
          const inTeam = state.formation.includes(char.id);
          return (
            <button
              key={char.id}
              type="button"
              onClick={() => {
                setSelectedId(char.id);
                setActiveSlot(null);
              }}
              className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-left transition-all ${
                active
                  ? 'border-amber-400 bg-amber-500/20 text-white shadow-[0_0_10px_rgba(251,191,36,0.25)]'
                  : 'border-slate-800 bg-slate-950/80 text-slate-300 hover:border-slate-700'
              }`}
            >
              <HeroPortrait
                heroId={char.id}
                variant="avatar"
                className="h-6 w-6 shrink-0 rounded-md border border-white/35"
              />
              <div>
                <p className="text-[11px] font-bold leading-tight">{char.name}</p>
                <p className="tabular-nums font-mono text-[9px] text-amber-300">
                  Lv.{cLv} {inTeam ? '· ทีม' : ''}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Scrollable Body */}
      <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3">
        {/* Centered 2D Hero Showcase Stage */}
        <div
          className={`rpg-panel-ornate relative overflow-hidden rounded-2xl bg-gradient-to-br p-4 shadow-xl ${ELEMENT_AURA_BG[def.element]}`}
        >
          <Crown className="pointer-events-none absolute -right-4 -bottom-4 h-28 w-28 text-amber-300/10" />

          <button
            type="button"
            onClick={() => openCodex(detailTab === 'equipment' ? 'stats' : 'paths')}
            className="absolute top-3 right-3 z-20 cursor-pointer rounded-lg border border-amber-400/35 bg-slate-950/75 px-2.5 py-1 font-mono text-[10px] font-black text-amber-300 hover:border-amber-300"
            title="คู่มือตัวละครและอุปกรณ์"
          >
            ?
          </button>

          <div className="relative z-10 flex flex-col items-center text-center">
            {/* Prominent Centered 2D Character Portrait */}
            <div
              className={`relative flex h-40 w-30 shrink-0 flex-col items-center justify-between overflow-hidden rounded-2xl ${
                def.rarity === 5
                  ? 'rpg-card-frame-5star shimmer-5star shadow-[0_0_26px_rgba(251,191,36,0.45)]'
                  : 'rpg-card-frame-4star border border-violet-400/70 shadow-[0_0_20px_rgba(167,139,250,0.4)]'
              }`}
              style={{
                background:
                  def.rarity === 5
                    ? `radial-gradient(circle at 50% 40%, ${def.cssColor}99 0%, #090d16f2 82%)`
                    : `linear-gradient(155deg, rgba(139,92,246,0.55) 0%, ${def.cssColor}88 45%, #090d16f2 90%)`,
              }}
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-45 blur-md"
                style={{ background: `radial-gradient(circle at 50% 35%, ${def.cssColor} 0%, transparent 70%)` }}
              />
              {!imgError ? (
                <img
                  src={def.cutinImage}
                  alt={def.name}
                  onError={() => setImgError(true)}
                  className="relative z-10 h-full w-full object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.85)]"
                />
              ) : (
                <div className="relative z-10 flex h-full w-full flex-col items-center justify-between p-2">
                  <div className="flex w-full justify-center gap-0.5">
                    {Array.from({ length: def.rarity }, (_, i) => (
                      <Star key={i} className="h-3 w-3 fill-amber-300 text-amber-300" />
                    ))}
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/70 bg-slate-950/60">
                    <Sparkles className="h-6 w-6 text-amber-200" />
                  </div>
                  <span className="rounded bg-black/60 px-2 py-0.5 text-[9px] font-bold text-amber-200">
                    {def.elementLabelTh}
                  </span>
                </div>
              )}
            </div>

            {/* Name, Badges & Pills */}
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
              <h2 className="font-display text-lg leading-relaxed font-black text-white">{def.name}</h2>
              <span
                className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-black tabular-nums ${
                  def.isMythic
                    ? 'rarity-mythic text-amber-100'
                    : def.rarity === 5
                      ? 'bg-amber-400/20 text-amber-300'
                      : 'bg-violet-500/25 text-violet-200'
                }`}
              >
                {def.isMythic ? '✦ MYTHIC 5★' : `${def.rarity}★${def.rarity === 5 && !def.isLimited ? ' ถาวร' : ''}`}
              </span>
              <span className="tabular-nums rounded-md bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                Lv.{level}
              </span>
              <span className="tabular-nums rounded-md bg-fuchsia-500/25 px-1.5 py-0.5 font-mono text-[10px] font-bold text-fuchsia-200">
                C{eidolonLevel}
              </span>
            </div>

            <p className="mt-0.5 text-xs font-medium text-amber-100/90">{def.titleTh}</p>
            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5 text-[10px]">
              <span className="rounded-full border border-slate-700 bg-slate-950/80 px-2.5 py-0.5 font-bold text-amber-200">
                {def.elementLabelTh}
              </span>
              {def.isMythic && (
                <span className="rounded-full border border-amber-200 bg-gradient-to-r from-amber-400/35 via-fuchsia-400/35 to-cyan-300/35 px-2.5 py-0.5 leading-relaxed font-black text-amber-100 shadow-[0_0_10px_rgba(251,191,36,0.45)]">
                  ✦ MYTHIC
                </span>
              )}
              <span className="rounded-full border border-slate-700 bg-slate-950/80 px-2.5 py-0.5 leading-relaxed font-bold text-sky-200">
                {def.pathLabelTh}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 leading-relaxed font-bold ${WEAPON_TYPES[def.weaponType].badgeClass}`}
              >
                {WEAPON_TYPES[def.weaponType].shortTh}
              </span>
              <span className={`rounded-full border border-slate-700 bg-slate-950/80 px-2.5 py-0.5 font-bold ${FACTIONS[def.faction].color}`}>
                {def.factionLabelTh}
              </span>
            </div>

            {/* Touch-Friendly Level-Up, Resonance & Reset Row */}
            <div className="mt-3 flex w-full max-w-[340px] flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={isResonated || rawLevel >= 80 || !canAffordLv}
                onClick={() => upgradeHeroLevel(def.id, 1, false)}
                className={`min-h-[42px] flex-1 rounded-xl px-2 text-xs font-black ${
                  !isResonated && rawLevel < 80 && canAffordLv
                    ? 'rpg-btn-gold cursor-pointer'
                    : 'cursor-not-allowed border border-slate-700 bg-slate-800/80 text-slate-500'
                }`}
              >
                {isResonated
                  ? `เชื่อมพลัง Lv.${level}`
                  : `อัปเลเวล +1 (${lvGoldCost}G · ${lvShardCost}S)`}
              </button>
              {!isResonated && (
                <button
                  type="button"
                  onClick={() => upgradeHeroLevel(def.id, 10, true)}
                  className="rpg-btn-arcane min-h-[42px] cursor-pointer rounded-xl px-3 text-xs font-bold text-cyan-200"
                >
                  +10 Lv
                </button>
              )}
              <button
                type="button"
                onClick={() => openResonance()}
                className="flex min-h-[42px] cursor-pointer items-center gap-1 rounded-xl border border-cyan-400/55 bg-cyan-950/65 px-2.5 text-[10.5px] font-black text-cyan-200 hover:border-cyan-300 active:scale-95"
                title="เปิดแท่นเชื่อมพลังดาราจักร (Resonance Crystal)"
              >
                <Sparkles className="h-3.5 w-3.5" />
                แท่นเชื่อม Lv.{resonanceLevel}
              </button>
              {canResetHero && (
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(true)}
                  className="flex min-h-[42px] cursor-pointer items-center gap-1 rounded-xl border border-rose-400/55 bg-rose-950/55 px-2.5 text-[10.5px] font-black text-rose-200 hover:border-rose-300 active:scale-95"
                  title="รีเซ็ตเลเวลและสกิล คืนทรัพยากร 100%"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  รีเซ็ต
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 7 Clean Sub-Tabs (Stats, Skills, Weapon, Artifacts, Constellations C1-C6, Bond, Chronicles) */}
        <div className="flex gap-1 overflow-x-auto pb-0.5">
          {(
            [
              ['overview', 'สถานะ', Info],
              ['skills', 'สกิล', BookOpen],
              ['weapon', 'อาวุธ', Sword],
              ['equipment', 'อาร์ติฯ', Shield],
              ['constellation', 'กลุ่มดาว', Sparkles],
              ['bond', 'สัมพันธ์', Heart],
              ['chronicle', 'ประวัติ', ScrollText],
            ] as const
          ).map(([key, label, Icon]) => {
            const active = detailTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setDetailTab(key)}
                className={`flex min-w-[54px] flex-1 shrink-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border py-1.5 text-[9px] leading-relaxed font-bold transition-all ${
                  active
                    ? 'border-amber-400/65 bg-amber-500/20 text-amber-200 shadow-[0_0_10px_rgba(251,191,36,0.2)]'
                    : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            );
          })}
        </div>

        {/* Quick Equip & Unequip All Bar for Weapon & Artifact Tabs */}
        {(detailTab === 'weapon' || detailTab === 'equipment') && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => quickEquipHero(def.id)}
              className="rpg-btn-gold flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 text-[11px] leading-relaxed font-black active:scale-95"
            >
              <Sparkles className="h-3.5 w-3.5" />
              สวมใส่อัตโนมัติ (Quick Equip)
            </button>
            <button
              type="button"
              onClick={() => unequipAllHero(def.id)}
              className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rose-400/50 bg-rose-950/45 px-3 text-[11px] leading-relaxed font-black text-rose-200 hover:border-rose-300 active:scale-95"
            >
              <X className="h-3.5 w-3.5" />
              ถอดทั้งหมด
            </button>
          </div>
        )}

        {/* TAB: Astral Constellations C1-C6 (6-Star Orbital SVG Ring) */}
        {detailTab === 'constellation' && (() => {
          const cNodes = getHeroConstellations(def);
          const currentC = Math.max(
            state.constellations?.[def.id] ?? 0,
            state.heroEidolons[def.id] ?? 0,
          );
          const activeNode =
            cNodes.find((n) => n.level === selectedConstellationLv) ?? cNodes[0];
          const ringPoints = [
            { x: 110, y: 26 },
            { x: 180, y: 66 },
            { x: 180, y: 146 },
            { x: 110, y: 186 },
            { x: 40, y: 146 },
            { x: 40, y: 66 },
          ];
          return (
            <div className="space-y-2.5">
              <div className="arcane-glass rounded-2xl border-amber-400/40 bg-gradient-to-b from-[#0b1228] to-[#070b16] p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs leading-relaxed font-black text-amber-200">
                      กลุ่มดาวดาราจักร (Astral Constellations)
                    </p>
                    <p className="text-[9.5px] leading-relaxed text-slate-400">
                      ปลดล็อกอัตโนมัติเมื่อสุ่มได้ตัวละครซ้ำ (สูงสุด C6)
                    </p>
                  </div>
                  <span className="rounded-full border border-amber-300/60 bg-amber-500/20 px-2.5 py-0.5 font-mono text-xs font-black text-amber-200">
                    C{currentC} / 6
                  </span>
                </div>

                {/* 6-Star SVG Constellation Ring */}
                <div className="relative mx-auto my-2 flex h-[212px] w-[220px] items-center justify-center">
                  <svg viewBox="0 0 220 212" className="h-full w-full">
                    <circle
                      cx="110"
                      cy="106"
                      r="80"
                      fill="none"
                      stroke="rgba(251,191,36,0.22)"
                      strokeWidth="1.5"
                      strokeDasharray="5 5"
                    />
                    <circle
                      cx="110"
                      cy="106"
                      r="46"
                      fill="rgba(251,191,36,0.06)"
                      stroke="rgba(56,189,248,0.28)"
                      strokeWidth="1"
                    />
                    {ringPoints.map((pt, idx) => {
                      const nextPt = ringPoints[(idx + 1) % ringPoints.length];
                      const lit = currentC > idx;
                      return (
                        <line
                          key={idx}
                          x1={pt.x}
                          y1={pt.y}
                          x2={nextPt.x}
                          y2={nextPt.y}
                          stroke={lit ? 'rgba(251,191,36,0.85)' : 'rgba(148,163,184,0.25)'}
                          strokeWidth={lit ? 2.2 : 1.2}
                        />
                      );
                    })}
                    {cNodes.map((node, idx) => {
                      const pt = ringPoints[idx];
                      const unlocked = currentC >= node.level;
                      const selected = selectedConstellationLv === node.level;
                      return (
                        <g
                          key={node.code}
                          onClick={() => setSelectedConstellationLv(node.level)}
                          className="cursor-pointer"
                        >
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={selected ? 21 : 17}
                            fill={
                              unlocked
                                ? 'rgba(251,191,36,0.26)'
                                : selected
                                  ? 'rgba(56,189,248,0.2)'
                                  : 'rgba(15,23,42,0.92)'
                            }
                            stroke={
                              selected
                                ? '#fde047'
                                : unlocked
                                  ? '#fbbf24'
                                  : 'rgba(148,163,184,0.45)'
                            }
                            strokeWidth={selected ? 2.6 : 1.6}
                          />
                          <text
                            x={pt.x}
                            y={pt.y + 4}
                            textAnchor="middle"
                            fill={unlocked ? '#fef08a' : '#94a3b8'}
                            fontSize="11"
                            fontWeight="900"
                          >
                            {node.code}
                          </text>
                        </g>
                      );
                    })}
                    <text
                      x="110"
                      y="104"
                      textAnchor="middle"
                      fill="#fde68a"
                      fontSize="12"
                      fontWeight="900"
                    >
                      {def.name}
                    </text>
                    <text
                      x="110"
                      y="120"
                      textAnchor="middle"
                      fill="#94a3b8"
                      fontSize="9"
                      fontWeight="700"
                    >
                      แตะดาวเพื่อดูผล
                    </text>
                  </svg>
                </div>

                {/* Active Constellation Node Detail Card */}
                <div className="rounded-xl border border-amber-400/35 bg-slate-950/85 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] leading-relaxed font-black text-amber-200">
                      {activeNode.code} · {activeNode.titleTh}
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[8.5px] leading-relaxed font-black ${
                        currentC >= activeNode.level
                          ? 'bg-emerald-500/25 text-emerald-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {currentC >= activeNode.level ? 'ปลดล็อกแล้ว ✓' : 'ยังไม่ปลดล็อก'}
                    </span>
                  </div>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-slate-200">
                    {activeNode.descTh}
                  </p>
                </div>
              </div>
            </div>
          );
        })()}

        {/* TAB: Character Affinity / Bond Lv.1-10 */}
        {detailTab === 'bond' && (
          <div className="space-y-3">
            {/* Heart Level & Permanent Stat Bonus */}
            <div className="arcane-glass rounded-2xl border-rose-400/35 p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-300/60 bg-rose-500/20 text-rose-300">
                    <Heart className="h-5 w-5 fill-rose-400 text-rose-300" />
                  </div>
                  <div>
                    <p className="text-xs leading-relaxed font-black text-rose-200">
                      สายสัมพันธ์ Lv.{bondProg.level} / {MAX_BOND_LEVEL}
                    </p>
                    <p className="text-[10px] leading-relaxed text-emerald-300">
                      โบนัสถาวร: ATK +{Math.round(bondBonus.atkPct * 100)}% · HP +{(bondBonus.hpPct * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
                <span className="rounded-lg border border-rose-400/40 bg-rose-950/60 px-2 py-0.5 font-mono text-[9.5px] font-black text-rose-200">
                  {bondProg.level >= MAX_BOND_LEVEL
                    ? 'MAX'
                    : `${bondProg.exp}/${getBondExpNeeded(bondProg.level)} EXP`}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-900">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 via-pink-400 to-amber-300 transition-all duration-300"
                  style={{
                    width: `${
                      bondProg.level >= MAX_BOND_LEVEL
                        ? 100
                        : Math.min(100, Math.round((bondProg.exp / getBondExpNeeded(bondProg.level)) * 100))
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* Gift Giving Panel */}
            <div className="arcane-glass rounded-2xl p-3">
              <p className="mb-2 flex items-center gap-1.5 text-[11px] leading-relaxed font-black text-amber-300">
                <Gift className="h-3.5 w-3.5" />
                มอบของขวัญเพิ่มระดับสายสัมพันธ์
              </p>
              <div className="space-y-1.5">
                {BOND_GIFTS.map((gift) => {
                  const ownedQty = state.bondGifts?.[gift.id] ?? 0;
                  return (
                    <div
                      key={gift.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border p-2 ${gift.accentClass}`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] leading-relaxed font-black text-white">
                          {gift.nameTh}{' '}
                          <span className="font-mono text-[10px] text-amber-200">×{ownedQty}</span>
                        </p>
                        <p className="text-[9.5px] leading-relaxed opacity-85">{gift.descTh}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => buyBondGift(gift.id)}
                          className="cursor-pointer rounded-lg border border-amber-400/45 bg-slate-950/80 px-2 py-1 font-mono text-[9.5px] font-bold text-amber-200 hover:border-amber-300"
                        >
                          ซื้อ {gift.goldPrice.toLocaleString()}G
                        </button>
                        <button
                          type="button"
                          disabled={ownedQty <= 0 || bondProg.level >= MAX_BOND_LEVEL}
                          onClick={() => giveHeroBondGift(def.id, gift.id)}
                          className={`rounded-lg px-2.5 py-1 text-[10px] leading-relaxed font-black transition-all ${
                            ownedQty > 0 && bondProg.level < MAX_BOND_LEVEL
                              ? 'rpg-btn-gold cursor-pointer'
                              : 'cursor-not-allowed bg-slate-800 text-slate-500'
                          }`}
                        >
                          มอบให้
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3 Personal Stories (Unlock at Bond Lv.3 / Lv.6 / Lv.10 -> +50 Astral Gems each) */}
            <div className="arcane-glass space-y-2 rounded-2xl p-3">
              <p className="text-[11px] leading-relaxed font-black text-amber-300">
                บันทึกเรื่องราวส่วนตัว (รับ +{BOND_STORY_GEM_REWARD} เพชรดาราต่อตอน)
              </p>
              {getHeroBondStories(def).map((story) => {
                const unlocked = bondProg.level >= story.unlockBondLevel;
                const claimed = (state.claimedBondStories ?? []).includes(`${def.id}:${story.episode}`);
                return (
                  <div
                    key={story.episode}
                    className={`rounded-xl border p-2.5 ${
                      unlocked
                        ? 'border-amber-400/40 bg-slate-950/80'
                        : 'border-slate-800 bg-slate-950/55 opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] leading-relaxed font-black text-amber-200">
                        {story.titleTh}
                      </p>
                      {unlocked ? (
                        claimed ? (
                          <span className="shrink-0 rounded-md border border-emerald-500/40 bg-emerald-950/60 px-2 py-0.5 text-[9px] font-bold text-emerald-300">
                            รับเพชรแล้ว
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => claimHeroBondStory(def.id, story.episode)}
                            className="rpg-btn-gold flex shrink-0 cursor-pointer items-center gap-0.5 rounded-lg px-2 py-0.5 text-[9.5px] font-black"
                          >
                            <Gem className="h-3 w-3" />+{BOND_STORY_GEM_REWARD}
                          </button>
                        )
                      ) : (
                        <span className="shrink-0 rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[9px] text-slate-400">
                          ปลดล็อก Lv.{story.unlockBondLevel}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-slate-300">
                      {unlocked
                        ? story.bodyTh
                        : `เพิ่มสายสัมพันธ์กับ${def.name}ถึง Lv.${story.unlockBondLevel} เพื่อเปิดอ่านเรื่องราวตอนนี้`}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 1: Overview & Full 8-Stat Panel */}
        {detailTab === 'overview' && (
          <div className="space-y-2.5">
            <div className="arcane-glass rounded-2xl p-3">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-black text-amber-300">ค่าสถานะรวม (Total Stats)</h3>
                <span className="font-mono text-[9px] text-slate-400">Base × (1+%Bonus) + Flat</span>
              </div>
              <div className="tabular-nums grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                <div className="flex justify-between rounded-lg bg-slate-950/75 px-2.5 py-1.5">
                  <span className="text-slate-400">HP</span>
                  <span className="font-bold text-emerald-300">{stats.hp.toLocaleString()}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-950/75 px-2.5 py-1.5">
                  <span className="text-slate-400">ATK</span>
                  <span className="font-bold text-amber-300">{stats.atk.toLocaleString()}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-950/75 px-2.5 py-1.5">
                  <span className="text-slate-400">DEF</span>
                  <span className="font-bold text-sky-300">{stats.def.toLocaleString()}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-950/75 px-2.5 py-1.5">
                  <span className="text-slate-400">SPD</span>
                  <span className="font-bold text-white">{stats.speed}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-950/75 px-2.5 py-1.5">
                  <span className="text-slate-400">Crit Rate</span>
                  <span className="font-bold text-rose-300">{Math.round(stats.critRate * 100)}%</span>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-950/75 px-2.5 py-1.5">
                  <span className="text-slate-400">Crit DMG</span>
                  <span className="font-bold text-violet-300">{Math.round(stats.critDmg * 100)}%</span>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-950/75 px-2.5 py-1.5">
                  <span className="text-slate-400">Break Effect</span>
                  <span className="font-bold text-orange-300">{Math.round(stats.breakEffect * 100)}%</span>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-950/75 px-2.5 py-1.5">
                  <span className="text-slate-400">Energy Regen</span>
                  <span className="font-bold text-cyan-300">{Math.round(stats.energyRegen * 100)}%</span>
                </div>
              </div>
            </div>

            <div className="arcane-glass rounded-2xl p-3 text-xs">
              <p className="text-[10px] font-bold text-amber-300">ประโยคไม้ตาย (Ultimate Quote)</p>
              <p className="mt-1 italic text-amber-100/90">"{def.ultimateQuote}"</p>
            </div>
          </div>
        )}

        {/* TAB 2: Trace Tree (แผนผังร่องรอยพลัง) */}
        {detailTab === 'skills' && (
          <div className="space-y-2.5">
            <div className="arcane-glass relative rounded-2xl p-3">
              <p className="mb-2 text-center font-display text-[11px] font-bold tracking-widest text-amber-300">
                ✦ แผนผังร่องรอยพลัง (TRACE TREE) ✦
              </p>

              {/* Top Row: 4 Core Skill Nodes Connected by Golden Light Bar */}
              <div className="relative flex items-center justify-between px-1">
                <div className="pointer-events-none absolute right-6 left-6 top-6 h-[2px] bg-gradient-to-r from-amber-500/30 via-amber-300/90 to-amber-500/30 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />

                {skillNodes.map((node) => {
                  const Icon = node.icon;
                  const active = selectedSkillKey === node.key;
                  const lv = skillLevels[node.key];
                  const effLv = effectiveSkillLevels[node.key];

                  return (
                    <button
                      key={node.key}
                      type="button"
                      onClick={() => setSelectedSkillKey(node.key)}
                      className="relative z-10 flex cursor-pointer flex-col items-center gap-1"
                    >
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all ${
                          active
                            ? 'scale-110 border-amber-200 bg-gradient-to-b from-amber-400 to-orange-500 text-slate-950 shadow-[0_0_16px_rgba(251,191,36,0.85)]'
                            : 'border-amber-400/50 bg-slate-900 text-amber-200 hover:border-amber-300'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-[9px] font-bold text-white">{node.tag}</span>
                      <span className="tabular-nums rounded bg-slate-950 px-1.5 py-0.2 font-mono text-[8px] font-bold text-amber-300">
                        Lv.{lv}
                        {effLv > lv ? `+${effLv - lv}` : ''}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Golden Vertical Stem into 3 Passive Branches */}
              <div className="my-2 flex justify-center">
                <div className="h-4 w-[2px] bg-gradient-to-b from-amber-300 to-amber-500/40 shadow-[0_0_6px_rgba(251,191,36,0.7)]" />
              </div>

              {/* Bottom Row: 3 Level-Gated Passives (Lv.20 / 40 / 60) */}
              <div className="relative grid grid-cols-3 gap-1.5">
                <div className="pointer-events-none absolute top-4 right-8 left-8 h-[2px] bg-amber-400/30" />
                {def.passives.map((p) => {
                  const unlocked = isPassiveUnlocked(level, p.unlockLevel);
                  return (
                    <div
                      key={p.effectId}
                      className={`relative z-10 rounded-xl border p-2 text-center text-[9px] ${
                        unlocked
                          ? 'border-amber-300/70 bg-amber-500/15 text-amber-100 shadow-[0_0_10px_rgba(251,191,36,0.2)]'
                          : 'border-slate-800 bg-slate-950/80 text-slate-500'
                      }`}
                    >
                      <div className="mx-auto mb-1 flex h-6 w-6 items-center justify-center rounded-full border border-current bg-slate-950">
                        {unlocked ? <Unlock className="h-3 w-3 text-amber-300" /> : <Lock className="h-3 w-3" />}
                      </div>
                      <p className="font-mono text-[8px] font-black">Lv.{p.unlockLevel}</p>
                      <p className="mt-0.5 font-bold leading-tight text-white">{p.nameTh}</p>
                      <p className="mt-0.5 leading-snug opacity-90">{p.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected Skill Detail & Upgrade Card */}
            <div className="arcane-glass rounded-2xl p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-amber-500/25 px-1.5 py-0.5 text-[9px] font-bold text-amber-200">
                      {activeSkillNode.tag}
                    </span>
                    <h4 className="text-xs font-black text-white">{activeSkillNode.nameTh}</h4>
                    <span className="tabular-nums font-mono text-[10px] font-bold text-emerald-300">
                      Lv.{activeSkillLv}/{activeSkillNode.maxLv}
                      {activeSkillEffLv > activeSkillLv && (
                        <span className="text-fuchsia-300"> (+{activeSkillEffLv - activeSkillLv})</span>
                      )}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[10px] text-amber-300">
                    ตัวคูณ: {activeSkillNode.currentMultText} · {activeSkillNode.metaPill}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={activeSkillIsMax}
                  onClick={() => upgradeHeroSkill(def.id, activeSkillNode.key)}
                  className={`shrink-0 rounded-xl px-3 py-1.5 text-[10px] font-black transition-all ${
                    activeSkillIsMax
                      ? 'bg-slate-800 text-slate-500'
                      : canAffordSkill
                        ? 'rpg-btn-arcane cursor-pointer border border-emerald-300/60 text-emerald-100'
                        : 'cursor-pointer border border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  {activeSkillIsMax ? 'MAX' : `อัปเกรด (${skillGoldCost}G·${skillTomeCost}T)`}
                </button>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-200">{activeSkillNode.description}</p>
              {activeSkillNode.extraNote && (
                <p className="mt-1.5 rounded-lg bg-slate-950/75 px-2 py-1 text-[10px] text-amber-200">
                  เงื่อนไข/กลไก: {activeSkillNode.extraNote}
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 3A: Signature Weapon & Path-Filtered Armory */}
        {detailTab === 'weapon' && (
          <div className="space-y-2.5">
            {/* Equipped Weapon Large Showcase Card */}
            {equippedWeapon && equippedWeaponDef ? (
              (() => {
                const wStats = computeWeaponBaseStats(
                  equippedWeaponDef,
                  equippedWeapon.level,
                  equippedWeapon.refinement,
                );
                const isSignatureMatch = equippedWeaponDef.signatureCharacterId === def.id;
                return (
                  <div
                    className={`arcane-glass rounded-2xl p-3.5 ${
                      equippedWeaponDef.rarity === 5
                        ? 'rpg-card-frame-5star border-amber-300/70'
                        : equippedWeaponDef.rarity === 4
                          ? 'rpg-card-frame-4star border-violet-400/70'
                          : 'border-sky-400/45'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-black ${
                              equippedWeaponDef.rarity === 5
                                ? 'bg-amber-400/25 text-amber-300'
                                : equippedWeaponDef.rarity === 4
                                  ? 'bg-violet-500/25 text-violet-200'
                                  : 'bg-sky-500/20 text-sky-200'
                            }`}
                          >
                            {equippedWeaponDef.rarity}★
                          </span>
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-bold text-slate-200">
                            {PATHS[equippedWeaponDef.path].nameTh}
                          </span>
                          <span className="font-mono text-[10px] font-bold text-emerald-300">
                            Lv.{equippedWeapon.level}/80
                          </span>
                          <span className="rounded bg-fuchsia-500/25 px-1.5 py-0.5 font-mono text-[9px] font-black text-fuchsia-200">
                            R{equippedWeapon.refinement}/5
                          </span>
                        </div>

                        <div className="mt-1.5 flex items-center gap-2.5">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-amber-300/55 bg-slate-950/80 p-1">
                            <WeaponArtwork
                              iconImage={equippedWeaponDef.iconImage ?? UPCOMING_WEAPON_ICONS[equippedWeaponDef.id]}
                              weaponType={equippedWeaponDef.weaponType}
                              rarity={equippedWeaponDef.rarity}
                              alt={equippedWeaponDef.name}
                              className="h-full w-full"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1">
                              <h3 className="font-display text-sm leading-relaxed font-black text-amber-100">
                                {equippedWeaponDef.name}
                              </h3>
                              <span
                                className={`rounded-full border px-1.5 py-0.2 text-[8.5px] leading-relaxed font-bold ${WEAPON_TYPES[equippedWeaponDef.weaponType].badgeClass}`}
                              >
                                {WEAPON_TYPES[equippedWeaponDef.weaponType].shortTh}
                              </span>
                            </div>
                            {isSignatureMatch && (
                              <div className="mt-1 inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-400/25 px-2 py-0.5 text-[9px] leading-relaxed font-black text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.4)]">
                                ★ ปลดล็อกพลังประจำตัว ({def.name})
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => unequipWeapon(def.id)}
                        className="cursor-pointer rounded-lg bg-rose-500/20 px-2 py-1 text-[10px] font-bold text-rose-300 hover:bg-rose-500/30"
                      >
                        ถอดออก
                      </button>
                    </div>

                    {/* Base ATK & Base HP Stats */}
                    <div className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-950/75 p-2 text-[10px]">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-slate-400">Base ATK</span>
                        <span className="font-mono font-black text-amber-300">+{wStats.atk}</span>
                      </div>
                      <div className="flex items-center justify-between px-1">
                        <span className="text-slate-400">Base HP</span>
                        <span className="font-mono font-black text-emerald-300">+{wStats.hp}</span>
                      </div>
                    </div>

                    {/* Passive & Signature Bonus Description */}
                    <div className="mt-2 space-y-1 rounded-xl border border-slate-800 bg-slate-950/65 p-2 text-[10px]">
                      <p className="font-bold text-amber-200">
                        พาสซีฟ [{equippedWeaponDef.passiveName}]:{' '}
                        <span className="font-normal text-slate-200">{equippedWeaponDef.passiveDesc}</span>
                      </p>
                      {equippedWeaponDef.signatureBonusDesc && (
                        <p
                          className={`text-[9px] ${
                            isSignatureMatch ? 'font-bold text-amber-300' : 'text-slate-500'
                          }`}
                        >
                          ★ โบนัสประจำตัว: {equippedWeaponDef.signatureBonusDesc}
                        </p>
                      )}
                    </div>

                    {/* Upgrade Level & Refine Buttons */}
                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={equippedWeapon.level >= 80}
                        onClick={() => upgradeWeaponLevel(equippedWeapon.uid, 5)}
                        className="rpg-btn-arcane cursor-pointer rounded-xl py-1.5 text-[10px] font-black"
                      >
                        {equippedWeapon.level >= 80 ? 'MAX Lv.80' : 'อัปเลเวล +5 (Lv.1-80)'}
                      </button>
                      <button
                        type="button"
                        disabled={equippedWeapon.refinement >= 5}
                        onClick={() => refineWeapon(equippedWeapon.uid)}
                        className="rpg-btn-gold cursor-pointer rounded-xl py-1.5 text-[10px] font-black"
                      >
                        {equippedWeapon.refinement >= 5 ? 'MAX R5' : `ขัดเกลา R${equippedWeapon.refinement}→R${equippedWeapon.refinement + 1}`}
                      </button>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="arcane-glass rounded-2xl border-dashed border-amber-400/35 p-4 text-center">
                <Sword className="mx-auto h-7 w-7 text-amber-300/60" />
                <p className="mt-1 text-xs leading-relaxed font-bold text-amber-100">ยังไม่ได้สวมใส่อาวุธ</p>
                <p className="mt-0.5 text-[10px] leading-relaxed text-slate-400">
                  เลือกอาวุธประเภท [{WEAPON_TYPES[def.weaponType].nameTh}] จากคลังด้านล่าง หรือรับฟรีจากร้านค้า/ด่านเนื้อเรื่อง
                </p>
              </div>
            )}

            {/* Weapon-Type Restricted Armory */}
            {(() => {
              const compatibleWeapons = state.weaponBag
                .filter((w) => WEAPON_MAP[w.weaponId]?.weaponType === def.weaponType)
                .sort((a, b) => {
                  const da = WEAPON_MAP[a.weaponId];
                  const db = WEAPON_MAP[b.weaponId];
                  const sigA = da?.signatureCharacterId === def.id ? 1 : 0;
                  const sigB = db?.signatureCharacterId === def.id ? 1 : 0;
                  if (sigB !== sigA) return sigB - sigA;
                  if ((db?.rarity ?? 0) !== (da?.rarity ?? 0)) return (db?.rarity ?? 0) - (da?.rarity ?? 0);
                  return b.level - a.level;
                });
              const incompatibleWeapons = state.weaponBag
                .filter((w) => {
                  const wd = WEAPON_MAP[w.weaponId];
                  return wd && wd.weaponType !== def.weaponType;
                })
                .slice(0, 8);

              return (
                <div className="arcane-glass rounded-2xl p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h4 className="text-[11px] leading-relaxed font-black text-amber-200">
                      คลังอาวุธที่ใช้ได้ [{WEAPON_TYPES[def.weaponType].nameTh}]
                    </h4>
                    <span className="shrink-0 font-mono text-[9px] text-slate-400">
                      ใช้ได้ {compatibleWeapons.length} ชิ้น
                    </span>
                  </div>

                  {compatibleWeapons.length === 0 ? (
                    <p className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-center text-[10px] leading-relaxed text-slate-400">
                      ยังไม่มีอาวุธประเภท [{WEAPON_TYPES[def.weaponType].nameTh}] ในคลัง — หาได้จากร้านค้า หีบสำรวจแมพ หรือสุ่มกาชา
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {compatibleWeapons.map((w) => {
                        const wDef = WEAPON_MAP[w.weaponId];
                        if (!wDef) return null;
                        const wStats = computeWeaponBaseStats(wDef, w.level, w.refinement);
                        const isEquippedHere = equippedWeaponUid === w.uid;
                        const isSig = wDef.signatureCharacterId === def.id;
                        return (
                          <div
                            key={w.uid}
                            className={`flex items-center justify-between gap-2 rounded-xl border p-2 ${
                              isEquippedHere
                                ? 'border-amber-400/70 bg-amber-950/35'
                                : 'border-slate-800 bg-slate-950/80'
                            }`}
                          >
                            <WeaponArtwork
                              iconImage={wDef.iconImage ?? UPCOMING_WEAPON_ICONS[wDef.id]}
                              weaponType={wDef.weaponType}
                              rarity={wDef.rarity}
                              alt={wDef.name}
                              className="h-9 w-9 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1">
                                <span
                                  className={`rounded px-1 py-0.2 font-mono text-[8px] font-black ${
                                    wDef.rarity === 5
                                      ? 'bg-amber-400/25 text-amber-300'
                                      : wDef.rarity === 4
                                        ? 'bg-violet-500/25 text-violet-200'
                                        : 'bg-sky-500/20 text-sky-200'
                                  }`}
                                >
                                  {wDef.rarity}★
                                </span>
                                <span className="truncate text-[11px] leading-relaxed font-bold text-white">
                                  {wDef.name}
                                </span>
                                <span className="font-mono text-[9px] text-emerald-300">
                                  Lv.{w.level} · R{w.refinement}
                                </span>
                                {isSig && (
                                  <span className="rounded bg-amber-400 px-1 text-[8px] leading-relaxed font-black text-slate-950">
                                    ★ ประจำตัว
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 font-mono text-[9px] text-slate-400">
                                ATK +{wStats.atk} · HP +{wStats.hp}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                isEquippedHere ? unequipWeapon(def.id) : equipWeapon(def.id, w.uid)
                              }
                              className={`shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-[10px] leading-relaxed font-black ${
                                isEquippedHere
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'rpg-btn-arcane'
                              }`}
                            >
                              {isEquippedHere ? 'ถอดออก' : 'สวมใส่'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {incompatibleWeapons.length > 0 && (
                    <div className="mt-3 border-t border-slate-800/80 pt-2">
                      <p className="mb-1.5 text-[9.5px] leading-relaxed font-bold text-slate-500">
                        อาวุธประเภทอื่นในคลัง (ไม่สามารถสวมใส่ให้ {def.name})
                      </p>
                      <div className="space-y-1">
                        {incompatibleWeapons.map((w) => {
                          const wDef = WEAPON_MAP[w.weaponId];
                          if (!wDef) return null;
                          return (
                            <div
                              key={w.uid}
                              className="flex items-center justify-between gap-2 rounded-xl border border-slate-800/70 bg-slate-950/50 p-1.5 opacity-50 grayscale"
                            >
                              <WeaponArtwork
                                iconImage={wDef.iconImage ?? UPCOMING_WEAPON_ICONS[wDef.id]}
                                weaponType={wDef.weaponType}
                                rarity={wDef.rarity}
                                alt={wDef.name}
                                className="h-7 w-7 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[10px] leading-relaxed font-bold text-slate-300">
                                  {wDef.rarity}★ {wDef.name}
                                </p>
                              </div>
                              <span
                                className={`shrink-0 rounded-full border px-2 py-0.5 text-[8.5px] leading-relaxed font-bold ${WEAPON_TYPES[wDef.weaponType].badgeClass}`}
                              >
                                ล็อก · {WEAPON_TYPES[wDef.weaponType].shortTh}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {/* TAB 3B: 6-Slot Artifacts (4 Armor 2/4-pc + 2 Planar Ornaments 2-pc, +0..+15) */}
        {detailTab === 'equipment' && (
          <div className="space-y-3">
            {/* Section 1: 4 Armor Slots (2x2 clean grid) */}
            <div className="arcane-glass rounded-2xl p-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[11px] font-black text-amber-300">
                  ชุดเกราะหลัก (4 ช่อง)
                </p>
                <span className="text-[10px] text-slate-400">เซ็ต 2 / 4 ชิ้น</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {EQUIP_SLOTS.filter((s) => s.group === 'armor').map((slot) => {
                  const equippedUid = loadout[slot.id];
                  const item = equippedUid ? bagMap.get(equippedUid) : null;
                  const isSelected = activeSlot === slot.id;

                  return (
                    <div
                      key={slot.id}
                      onClick={() => setActiveSlot(isSelected ? null : slot.id)}
                      className={`min-h-[68px] cursor-pointer rounded-xl border p-2.5 transition-all ${
                        isSelected
                          ? 'border-cyan-300 bg-cyan-950/60 shadow-[0_0_12px_rgba(34,211,238,0.4)]'
                          : item
                            ? RARITY_BORDER[item.rarity]
                            : 'border-dashed border-slate-700 bg-slate-950/75 text-slate-500 hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold opacity-85">{slot.labelTh}</span>
                        {item && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              unequipItem(def.id, slot.id);
                            }}
                            aria-label="ถอดอุปกรณ์"
                            className="cursor-pointer rounded bg-black/45 p-0.5 text-slate-300 hover:text-rose-300"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>

                      {item ? (
                        <div className="mt-1 flex items-center gap-2">
                          <ArtifactIcon
                            setId={item.setId}
                            slot={item.slot}
                            rarity={item.rarity}
                            className="h-8 w-8 rounded-lg"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] font-black text-white">
                              {item.nameTh}
                              <span className="ml-1 font-mono text-[10px] text-amber-300">
                                +{item.enhanceLevel ?? 0}
                              </span>
                            </p>
                            <p className="mt-0.5 truncate font-mono text-[9px] opacity-90">
                              {item.bonuses.map(formatModifierLabel).join(' · ')}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-2 text-center text-[10px] font-semibold text-slate-500">
                          + แตะเพื่อสวมใส่
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section 2: 2 Planar Ornament Slots (2x1 clean grid) */}
            <div className="arcane-glass rounded-2xl border-cyan-500/25 p-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[11px] font-black text-cyan-300">
                  เครื่องประดับดารา (2 ช่อง)
                </p>
                <span className="text-[10px] text-slate-400">เซ็ต 2 ชิ้น</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {EQUIP_SLOTS.filter((s) => s.group === 'ornament').map((slot) => {
                  const equippedUid = loadout[slot.id];
                  const item = equippedUid ? bagMap.get(equippedUid) : null;
                  const isSelected = activeSlot === slot.id;

                  return (
                    <div
                      key={slot.id}
                      onClick={() => setActiveSlot(isSelected ? null : slot.id)}
                      className={`min-h-[68px] cursor-pointer rounded-xl border p-2.5 transition-all ${
                        isSelected
                          ? 'border-cyan-300 bg-cyan-950/60 shadow-[0_0_12px_rgba(34,211,238,0.4)]'
                          : item
                            ? RARITY_BORDER[item.rarity]
                            : 'border-dashed border-cyan-900/70 bg-slate-950/75 text-slate-500 hover:border-cyan-500/60'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold opacity-85">{slot.labelTh}</span>
                        {item && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              unequipItem(def.id, slot.id);
                            }}
                            aria-label="ถอดอุปกรณ์"
                            className="cursor-pointer rounded bg-black/45 p-0.5 text-slate-300 hover:text-rose-300"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>

                      {item ? (
                        <div className="mt-1 flex items-center gap-2">
                          <ArtifactIcon
                            setId={item.setId}
                            slot={item.slot}
                            rarity={item.rarity}
                            className="h-8 w-8 rounded-lg"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] font-black text-white">
                              {item.nameTh}
                              <span className="ml-1 font-mono text-[10px] text-amber-300">
                                +{item.enhanceLevel ?? 0}
                              </span>
                            </p>
                            <p className="mt-0.5 truncate font-mono text-[9px] opacity-90">
                              {item.bonuses.map(formatModifierLabel).join(' · ')}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-2 text-center text-[10px] font-semibold text-slate-500">
                          + แตะเพื่อสวมใส่
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2-Piece / 4-Piece Active Set Bonus Summary Bar (Gold Highlighted) */}
            <div
              className={`rounded-2xl border p-3 text-[10px] transition-all ${
                stats.activeSetBonuses.length > 0
                  ? 'border-amber-400/50 bg-gradient-to-br from-amber-950/35 via-slate-950/85 to-indigo-950/45 shadow-[0_0_18px_rgba(251,191,36,0.16)]'
                  : 'arcane-glass border-slate-800/80'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 font-black text-amber-300">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  โบนัสเซ็ตอาร์ติแฟกต์ที่ทำงานอยู่ (2 ชิ้น / 4 ชิ้น)
                </p>
                {stats.activeSetBonuses.length > 0 && (
                  <span className="rounded-full border border-amber-300/60 bg-amber-400/20 px-2 py-0.5 font-mono text-[9px] font-black text-amber-200">
                    ACTIVE {stats.activeSetBonuses.length}
                  </span>
                )}
              </div>
              {stats.activeSetBonuses.length === 0 ? (
                <p className="mt-1 text-slate-400">
                  สวมใส่อาร์ติแฟกต์เซ็ตเดียวกัน 2 หรือ 4 ชิ้นเพื่อเปิดใช้งานโบนัสเซ็ตในการต่อสู้จริง
                </p>
              ) : (
                <div className="mt-2 space-y-2">
                  {stats.activeSetBonuses.map((sb) => {
                    const setDef = EQUIPMENT_SETS[sb.setId];
                    const has4pc = sb.pieces >= 4;
                    return (
                      <div
                        key={sb.setId}
                        className="rounded-xl border border-amber-400/35 bg-slate-950/75 p-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-black text-amber-200">✦ {sb.nameTh}</span>
                          <div className="flex items-center gap-1">
                            <span className="rounded border border-amber-300/60 bg-amber-400/20 px-1.5 py-0.5 font-mono text-[9px] font-black text-amber-200">
                              2/2 เปิดใช้งาน
                            </span>
                            {has4pc && (
                              <span className="rounded border border-yellow-300/80 bg-gradient-to-r from-amber-400 to-yellow-300 px-1.5 py-0.5 font-mono text-[9px] font-black text-slate-950 shadow-[0_0_8px_rgba(250,204,21,0.5)]">
                                4/4 เปิดใช้งาน
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="mt-1 leading-relaxed text-amber-100/95">
                          <span className="font-mono font-bold text-amber-300">[2 ชิ้น]</span>{' '}
                          {setDef.twoPieceDesc}
                        </p>
                        {has4pc && (
                          <p className="mt-0.5 leading-relaxed text-yellow-100">
                            <span className="font-mono font-bold text-yellow-300">[4 ชิ้น]</span>{' '}
                            {setDef.fourPieceDesc}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Inline Equipment Picker */}
            {activeSlot && (
              <div className="arcane-glass rounded-xl border-cyan-400/50 p-2.5">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-bold text-cyan-300">
                    เลือกอุปกรณ์ช่อง: {EQUIP_SLOTS.find((s) => s.id === activeSlot)?.labelTh}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveSlot(null)}
                    className="cursor-pointer text-[10px] text-slate-400 hover:text-white"
                  >
                    ปิด
                  </button>
                </div>

                {matchingItemsForSlot.length === 0 ? (
                  <p className="text-[11px] text-slate-400">ยังไม่มีอุปกรณ์ช่องนี้ในกระเป๋า</p>
                ) : (
                  <div className="space-y-1.5">
                    {matchingItemsForSlot.map((eq) => {
                      const wornBy = equippedByMap.get(eq.uid);
                      const wornByThis = wornBy === def.id;
                      return (
                        <div
                          key={eq.uid}
                          className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/80 p-2 text-[10px]"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-white">
                              {eq.nameTh}
                              {eq.refinement ? ` (R${eq.refinement})` : ''}{' '}
                              <span className="text-cyan-300">· {EQUIPMENT_SETS[eq.setId].nameTh}</span>
                            </p>
                            <p className="font-mono text-[9px] text-emerald-300">
                              {eq.bonuses.map(formatModifierLabel).join(' · ')}
                            </p>
                            {wornBy && !wornByThis && (
                              <p className="text-[9px] text-amber-400">สวมใส่อยู่ที่: {CHARACTER_MAP[wornBy]?.name}</p>
                            )}
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              disabled={(eq.enhanceLevel ?? 0) >= 15}
                              onClick={() => enhanceArtifact(eq.uid)}
                              className="cursor-pointer rounded-lg bg-amber-400/20 px-2 py-1 font-mono text-[9px] font-black text-amber-300 hover:bg-amber-400/30 disabled:opacity-40"
                            >
                              {(eq.enhanceLevel ?? 0) >= 15 ? '+15' : `ตีบวก +${(eq.enhanceLevel ?? 0) + 1}`}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                wornByThis
                                  ? unequipItem(def.id, activeSlot)
                                  : equipItem(def.id, activeSlot, eq.uid)
                              }
                              className={`shrink-0 cursor-pointer rounded-lg px-2.5 py-1 font-bold ${
                                wornByThis
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'rpg-btn-arcane border border-cyan-300/50 text-cyan-100'
                              }`}
                            >
                              {wornByThis ? 'ถอดออก' : 'สวมใส่'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: Combined Eidolon E1-E6 & Character Chronicles (Grimoire Parchment) */}
        {detailTab === 'chronicle' && (
          <div className="space-y-3">
            {/* Eidolon E1-E6 Track */}
            <div className="arcane-glass space-y-1.5 rounded-2xl p-3.5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xs font-black text-fuchsia-300">
                  รอยประทับ EIDOLON (E{eidolonLevel} / E6)
                </h3>
                <span className="text-[10px] text-slate-400">สุ่มซ้ำใน [อัญเชิญ] เพื่อปลดล็อก</span>
              </div>
              {EIDOLON_TRACK.map((e) => {
                const unlocked = eidolonLevel >= e.rank;
                return (
                  <div
                    key={e.rank}
                    className={`flex items-start justify-between gap-2 rounded-xl border p-2.5 text-[10px] ${
                      unlocked
                        ? 'shimmer-5star border-amber-300/60 bg-fuchsia-950/45 text-amber-100'
                        : 'border-slate-800 bg-slate-950/60 text-slate-500'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-white">{e.nameTh}</p>
                      <p className="mt-0.5 leading-relaxed opacity-90">{e.description}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] font-black ${
                        unlocked ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {unlocked ? 'ACTIVE' : 'LOCKED'}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="rpg-bg-grimoire rpg-panel-ornate relative space-y-3 overflow-hidden rounded-2xl p-3.5 text-amber-50">
              <img
                src="./assets/backgrounds/bg_observatory_lounge.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-18"
              />
            {/* Header */}
            <div className="border-b border-amber-400/30 pb-2">
              <div className="flex items-center justify-between gap-2">
                <h3
                  className="flex items-center gap-1.5 text-sm font-black text-amber-200"
                  style={{ fontFamily: "'Noto Serif Thai', Georgia, serif" }}
                >
                  <ScrollText className="h-4 w-4 text-amber-300" />
                  ประวัติ & เรื่องราว — {def.name}
                </h3>
                <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[9px] font-bold text-amber-200">
                  Lv.{level}
                </span>
              </div>
              <p
                className="mt-0.5 text-[11px] italic text-amber-200/85"
                style={{ fontFamily: "'Noto Serif Thai', Georgia, serif" }}
              >
                “{def.chronicle.epithet}”
              </p>
            </div>

            {/* Personal Dossier Table */}
            <div className="rounded-xl border border-amber-400/25 bg-slate-950/65 p-2.5 text-[10px]">
              <div className="grid grid-cols-[78px_1fr] gap-y-1.5">
                <span className="font-bold text-amber-300/90">กลุ่มดาว</span>
                <span className="text-amber-50">{def.chronicle.constellation}</span>

                <span className="font-bold text-amber-300/90">วันเกิด</span>
                <span className="text-amber-50">{def.chronicle.birthday}</span>

                <span className="font-bold text-amber-300/90">เผ่าพันธุ์</span>
                <span className="text-amber-50">{def.chronicle.race}</span>

                <span className="font-bold text-amber-300/90">สิ่งที่ชอบ</span>
                <span className="text-amber-50">{def.chronicle.favorite}</span>
              </div>
            </div>

            {/* Voice Lines Box (3 Quotes) */}
            <div className="space-y-1.5 rounded-xl border border-amber-400/25 bg-slate-950/65 p-2.5">
              <h4 className="flex items-center gap-1.5 text-[11px] font-black text-amber-300">
                <MessageSquareQuote className="h-3.5 w-3.5" />
                เสียงพากย์ตัวละคร (Voice Lines)
              </h4>
              {(
                [
                  ['ทักทาย', def.chronicle.voiceLines.greeting],
                  ['มุมมองต่อโลก', def.chronicle.voiceLines.worldview],
                  ['ท่าไม้ตาย', def.chronicle.voiceLines.ultimate],
                ] as const
              ).map(([label, quote]) => (
                <div
                  key={label}
                  className="rounded-lg border border-amber-400/15 bg-amber-950/20 px-2.5 py-1.5"
                >
                  <span className="rounded bg-amber-400/20 px-1.5 py-0.2 text-[8px] font-black text-amber-200">
                    {label}
                  </span>
                  <p
                    className="mt-1 text-[11px] leading-relaxed italic text-amber-50/95"
                    style={{ fontFamily: "'Noto Serif Thai', Georgia, serif" }}
                  >
                    “{quote}”
                  </p>
                </div>
              ))}
            </div>

            {/* 4 Story Chapters (Unlock at Lv.1, Lv.20, Lv.40, Lv.60) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-[11px] font-black text-amber-300">
                  บันทึกเรื่องราวทั้ง 4 บท (ปลดล็อกตามเลเวลตัวละคร)
                </h4>
                <span className="font-mono text-[9px] text-amber-200/80">
                  ปลดล็อก {def.chronicle.stories.filter((s) => level >= s.unlockLevel).length}/4 บท
                </span>
              </div>

              {def.chronicle.stories.map((story) => {
                const unlocked = level >= story.unlockLevel;
                return (
                  <div
                    key={story.unlockLevel}
                    className={`rounded-xl border p-2.5 transition-all ${
                      unlocked
                        ? 'border-amber-400/35 bg-slate-950/70'
                        : 'border-slate-700/60 bg-slate-950/45 opacity-80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p
                          className={`text-xs font-bold ${unlocked ? 'text-amber-200' : 'text-slate-400'}`}
                          style={{ fontFamily: "'Noto Serif Thai', Georgia, serif" }}
                        >
                          {story.title}
                        </p>
                        <p className="text-[9px] text-amber-100/65">{story.subtitle}</p>
                      </div>
                      <span
                        className={`flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[9px] font-bold ${
                          unlocked
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {unlocked ? (
                          <>
                            <Unlock className="h-2.5 w-2.5" />
                            Lv.{story.unlockLevel}
                          </>
                        ) : (
                          <>
                            <Lock className="h-2.5 w-2.5" />
                            Lv.{story.unlockLevel}
                          </>
                        )}
                      </span>
                    </div>

                    {unlocked ? (
                      <p
                        className="mt-2 border-t border-amber-400/15 pt-2 text-[11px] leading-relaxed text-amber-50/90"
                        style={{ fontFamily: "'Noto Serif Thai', Georgia, serif" }}
                      >
                        {story.body}
                      </p>
                    ) : (
                      <p className="mt-1.5 text-[10px] text-slate-400">
                        อัปเกรด {def.name} ถึงเลเวล {story.unlockLevel} เพื่อปลดล็อกบันทึกหน้านี้ (ปัจจุบัน Lv.{level})
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          </div>
        )}
      </div>
      {/* 100% Character Level & Skill Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#060910]/88 p-4 backdrop-blur-md">
          <div className="arcane-glass rpg-bg-astral w-full max-w-[340px] rounded-3xl border-2 border-amber-300/60 p-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-amber-400/25 pb-2.5">
              <h3 className="font-display flex items-center gap-1.5 text-sm leading-relaxed font-black text-amber-200">
                <RotateCcw className="h-4 w-4 text-rose-300" />
                รีเซ็ตเลเวลคืนทรัพยากร 100%
              </h3>
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="cursor-pointer rounded-lg bg-slate-800 p-1 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-slate-200">
              ยืนยันรีเซ็ต <strong className="text-amber-200">{def.name}</strong> (Lv.{rawLevel} → Lv.1) และรีเซ็ตสกิลทั้งหมดหรือไม่?
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-cyan-300">
              ✦ กลุ่มดาว C1–C6, อาวุธที่สวมใส่, อาร์ติแฟกต์ และสายสัมพันธ์จะยังคงอยู่ครบถ้วน
            </p>
            <p className="mt-1 font-mono text-[10px] leading-relaxed text-amber-300">
              {getWeeklyFreeResetsLeft() > 0
                ? `สิทธิ์รีเซ็ตฟรีสัปดาห์นี้เหลือ: ${getWeeklyFreeResetsLeft()}/3 ครั้ง`
                : 'ใช้สิทธิ์ฟรีครบ 3/3 ครั้งแล้ว · ค่าธรรมเนียมรีเซ็ต 500 Gold'}
            </p>

            <div className="mt-3 space-y-1.5 rounded-2xl border border-amber-400/35 bg-slate-950/85 p-3 text-xs">
              <p className="text-[10.5px] leading-relaxed font-black text-emerald-300">
                ทรัพยากรที่จะได้รับคืนครบ 100%:
              </p>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">ทอง (Gold)</span>
                <span className="font-mono font-black text-amber-300">
                  +{resetRefund.gold.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">ศิลาวิญญาณ (Soul Shards)</span>
                <span className="font-mono font-black text-cyan-300">
                  +{resetRefund.soulShards.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">ตำราสกิล (Skill Tomes)</span>
                <span className="font-mono font-black text-emerald-300">
                  +{resetRefund.skillTomes.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="rpg-btn-arcane min-h-[40px] cursor-pointer rounded-xl text-xs font-bold"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => {
                  resetHeroLevel(def.id);
                  setShowResetConfirm(false);
                }}
                className="rpg-btn-gold min-h-[40px] cursor-pointer rounded-xl text-xs font-black"
              >
                {getWeeklyFreeResetsLeft() > 0 ? 'ยืนยันรีเซ็ต (ฟรี)' : 'ยืนยัน (500 Gold)'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
