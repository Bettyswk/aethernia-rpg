import { useEffect, useState } from 'react';
import {
  BookOpen,
  Crown,
  Flame,
  Info,
  Lock,
  MessageSquareQuote,
  ScrollText,
  Shield,
  Sparkles,
  Star,
  Sword,
  Unlock,
  X,
  Zap,
} from 'lucide-react';
import { HeroPortrait } from '../components/HeroPortrait';
import { useGame } from '../context/GameContext';
import { CHARACTER_MAP, PLAYABLE_CHARACTERS } from '../data/characters';
import {
  createDefaultSkillLevels,
  createEmptyLoadout,
  EQUIP_SLOTS,
  EQUIPMENT_SETS,
  formatModifierLabel,
} from '../data/equipment';
import { EIDOLON_TRACK } from '../data/gacha';
import { FACTIONS, type ElementId } from '../data/lore';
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
  const { state, upgradeHeroLevel, upgradeHeroSkill, equipItem, unequipItem, openCodex } = useGame();
  const [selectedId, setSelectedId] = useState<string>(PLAYABLE_CHARACTERS[0].id);
  const [detailTab, setDetailTab] = useState<'overview' | 'skills' | 'equipment' | 'eidolon' | 'chronicle'>('overview');
  const [selectedSkillKey, setSelectedSkillKey] = useState<keyof HeroSkillLevels>('skill');
  const [activeSlot, setActiveSlot] = useState<EquipSlot | null>(null);
  const [imgError, setImgError] = useState(false);

  const def = CHARACTER_MAP[selectedId] ?? PLAYABLE_CHARACTERS[0];
  useEffect(() => {
    setImgError(false);
  }, [def.id]);

  const level = state.heroLevels[def.id] ?? 1;
  const eidolonLevel = state.heroEidolons[def.id] ?? 0;
  const skillLevels = state.heroSkillLevels[def.id] ?? createDefaultSkillLevels();
  const effectiveSkillLevels = getEffectiveSkillLevelsWithEidolon(skillLevels, eidolonLevel);
  const loadout = state.heroEquipment[def.id] ?? createEmptyLoadout();
  const stats = computeHeroTotalStats(def, level, loadout, state.equipmentBag, eidolonLevel);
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
      {/* Horizontal 8-Hero Selector Strip */}
      <div className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-amber-400/20 bg-[#090d16]/95 p-2">
        {PLAYABLE_CHARACTERS.map((char) => {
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
        {/* 2D Gacha Hero Showcase Stage with Ornate Frame */}
        <div
          className={`rpg-panel-ornate relative overflow-hidden rounded-2xl bg-gradient-to-br p-3.5 shadow-xl ${ELEMENT_AURA_BG[def.element]}`}
        >
          {/* Faction Crest Watermark */}
          <Crown className="pointer-events-none absolute -right-4 -bottom-4 h-28 w-28 text-amber-300/10" />

          <div className="relative z-10 flex items-center gap-3">
            {/* Large 2D Character Portrait (Full 3:4 object-contain + Aura Glow & 5★/4★ Card Frame) */}
            <div
              className={`shimmer-5star relative flex h-32 w-24 shrink-0 flex-col items-center justify-between overflow-hidden rounded-2xl shadow-[0_0_22px_rgba(251,191,36,0.4)] ${
                def.rarity === 5 ? 'rpg-card-frame-5star' : 'rpg-card-frame-4star'
              }`}
              style={{ background: `radial-gradient(circle at 50% 40%, ${def.cssColor}99 0%, #090d16f2 82%)` }}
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
                <div className="relative z-10 flex h-full w-full flex-col items-center justify-between p-1.5">
                  <div className="flex w-full justify-center gap-0.5">
                    {Array.from({ length: def.rarity }, (_, i) => (
                      <Star key={i} className="h-2.5 w-2.5 fill-amber-300 text-amber-300" />
                    ))}
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white/70 bg-slate-950/60">
                    <Sparkles className="h-5 w-5 text-amber-200" />
                  </div>
                  <span className="rounded bg-black/60 px-1.5 py-0.2 text-[8px] font-bold text-amber-200">
                    {def.elementLabelTh}
                  </span>
                </div>
              )}
            </div>

            {/* Hero Title, Faction, Path & Quick Level Buttons */}
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-1">
                <div>
                  <div className="flex flex-wrap items-center gap-1">
                    <h2 className="font-display text-base font-black text-white">{def.name}</h2>
                    <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-mono text-[9px] font-black text-amber-300">
                      {def.rarity}★
                    </span>
                    <span className="tabular-nums rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-300">
                      Lv.{level}
                    </span>
                    <span className="rounded bg-fuchsia-500/25 px-1.5 py-0.5 font-mono text-[9px] font-bold text-fuchsia-200">
                      E{eidolonLevel}
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-amber-100/90">{def.titleTh}</p>
                  <p className="mt-0.5 text-[10px] text-slate-300">
                    <span className={FACTIONS[def.faction].color}>{def.factionLabelTh}</span> · {def.pathLabelTh}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openCodex(detailTab === 'equipment' ? 'stats' : 'paths')}
                  className="cursor-pointer rounded-lg border border-amber-400/35 bg-slate-950/70 px-2 py-1 font-mono text-[10px] font-black text-amber-300 hover:border-amber-300"
                  title="คู่มือตัวละครและอุปกรณ์"
                >
                  ?
                </button>
              </div>

              <div className="mt-2 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => upgradeHeroLevel(def.id, 1, false)}
                  className={`cursor-pointer rounded-xl px-2.5 py-1 text-[10px] font-black transition-all ${
                    canAffordLv
                      ? 'rpg-btn-arcane border border-amber-300/60 text-amber-100'
                      : 'border border-slate-700 bg-slate-900/80 text-slate-400'
                  }`}
                >
                  +1 Lv ({lvGoldCost}G · {lvShardCost}S)
                </button>
                <button
                  type="button"
                  onClick={() => upgradeHeroLevel(def.id, 10, true)}
                  className="rpg-btn-arcane cursor-pointer rounded-xl px-2.5 py-1 text-[10px] font-bold text-cyan-200"
                >
                  +10 Lv
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 5 Clean Sub-Tabs (Overview, Skills, Equipment, Eidolon, Chronicles) */}
        <div className="grid grid-cols-5 gap-1">
          {(
            [
              ['overview', 'ข้อมูล', Info],
              ['skills', 'สกิล', BookOpen],
              ['equipment', 'อุปกรณ์', Shield],
              ['eidolon', `E${eidolonLevel}`, Sparkles],
              ['chronicle', 'ประวัติ', ScrollText],
            ] as const
          ).map(([key, label, Icon]) => {
            const active = detailTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setDetailTab(key)}
                className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border py-1.5 text-[9px] font-bold transition-all ${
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

        {/* TAB 3: 6-Slot Magic Circle Equipment Ring */}
        {detailTab === 'equipment' && (
          <div className="space-y-2.5">
            <div className="arcane-glass relative overflow-hidden rounded-2xl p-3">
              {/* Background Magic Circle SVG */}
              <svg
                viewBox="0 0 220 220"
                className="animate-spin-slow pointer-events-none absolute top-1/2 left-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 opacity-25"
              >
                <circle cx="110" cy="110" r="95" fill="none" stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="5 5" />
                <circle cx="110" cy="110" r="68" fill="none" stroke="#fbbf24" strokeWidth="1" />
                <polygon points="110,16 192,158 28,158" fill="none" stroke="#fbbf24" strokeWidth="1" />
              </svg>

              {/* Center Hero Emblem */}
              <div className="pointer-events-none absolute top-1/2 left-1/2 z-0 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-amber-300/70 bg-slate-950/90 shadow-[0_0_20px_rgba(251,191,36,0.35)]">
                <span className="h-8 w-8 rounded-lg" style={{ backgroundColor: def.cssColor }} />
              </div>

              {/* 6 Equipment Slots Surrounding the Ring (3 Left, 3 Right) */}
              <div className="relative z-10 grid grid-cols-2 gap-x-14 gap-y-2">
                {EQUIP_SLOTS.map((slot) => {
                  const equippedUid = loadout[slot.id];
                  const item = equippedUid ? bagMap.get(equippedUid) : null;
                  const isSelected = activeSlot === slot.id;

                  return (
                    <div
                      key={slot.id}
                      onClick={() => setActiveSlot(isSelected ? null : slot.id)}
                      className={`cursor-pointer rounded-xl border p-2 transition-all ${
                        isSelected
                          ? 'border-cyan-300 bg-cyan-950/60 shadow-[0_0_12px_rgba(34,211,238,0.4)]'
                          : item
                            ? RARITY_BORDER[item.rarity]
                            : 'border-dashed border-slate-700 bg-slate-950/80 text-slate-500'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[9px]">
                        <span className="font-bold opacity-85">{slot.labelTh}</span>
                        {item && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              unequipItem(def.id, slot.id);
                            }}
                            className="cursor-pointer rounded bg-black/40 p-0.5 text-slate-300 hover:text-rose-300"
                          >
                            <X className="h-2.5 w-2.5" />
                          </button>
                        )}
                      </div>

                      {item ? (
                        <div className="mt-0.5">
                          <p className="truncate text-[10px] font-black text-white">
                            {item.nameTh}
                            {item.refinement ? ` R${item.refinement}` : ''}
                          </p>
                          <p className="truncate font-mono text-[8px] opacity-90">
                            {item.bonuses.map(formatModifierLabel).join(' · ')}
                          </p>
                        </div>
                      ) : (
                        <p className="mt-1 text-center text-[9px]">+ สวมใส่</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2-Piece / 4-Piece Set Bonus Summary Bar */}
            <div className="arcane-glass rounded-xl p-2.5 text-[10px]">
              <p className="font-bold text-amber-300">โบนัสเซ็ตอุปกรณ์ที่ทำงานอยู่ (2 ชิ้น / 4 ชิ้น):</p>
              {stats.activeSetBonuses.length === 0 ? (
                <p className="mt-0.5 text-slate-400">สวมใส่อุปกรณ์เซ็ตเดียวกัน 2 หรือ 4 ชิ้นเพื่อเปิดโบนัสเซ็ต</p>
              ) : (
                <div className="mt-1 space-y-1">
                  {stats.activeSetBonuses.map((sb) => (
                    <p key={sb.setId} className="font-semibold text-emerald-300">
                      ✦ {sb.nameTh} ({sb.pieces} ชิ้น):{' '}
                      {sb.pieces >= 4
                        ? `${EQUIPMENT_SETS[sb.setId].twoPieceDesc} + ${EQUIPMENT_SETS[sb.setId].fourPieceDesc}`
                        : EQUIPMENT_SETS[sb.setId].twoPieceDesc}
                    </p>
                  ))}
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
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Eidolon E1-E6 */}
        {detailTab === 'eidolon' && (
          <div className="arcane-glass space-y-1.5 rounded-2xl p-3">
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
                    <p className="mt-0.5 leading-snug opacity-90">{e.description}</p>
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
        )}

        {/* TAB 5: Character Chronicles (Grimoire Parchment Lore, Profile, Voice Lines & 4 Level-Gated Stories) */}
        {detailTab === 'chronicle' && (
          <div className="rpg-bg-grimoire rpg-panel-ornate space-y-3 rounded-2xl p-3.5 text-amber-50">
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
        )}
      </div>
    </div>
  );
}
