import { useState, useSyncExternalStore } from 'react';
import {
  AlertTriangle,
  CalendarCheck,
  ClipboardList,
  FastForward,
  Film,
  Gift,
  Pause,
  Play,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import { ActionOrderBar } from '../components/ActionOrderBar';
import { BattleCanvas } from '../components/BattleCanvas';
import { CharacterSelectorModal } from '../components/CharacterSelectorModal';
import { CheckInModal } from '../components/CheckInModal';
import { ConquerorPathModal } from '../components/ConquerorPathModal';
import { DailyQuestsModal } from '../components/DailyQuestsModal';
import { FantasyIcon } from '../components/FantasyIcon';
import { HeroPortrait } from '../components/HeroPortrait';
import { UltimateCutinOverlay } from '../components/UltimateCutinOverlay';
import { useGame } from '../context/GameContext';
import { CHARACTER_MAP } from '../data/characters';
import { ELEMENTS, type ElementId } from '../data/lore';
import { CAMPAIGN_STAGES } from '../data/world';
import { combatEngine } from '../game/combatEngine';
import { DAILY_MILESTONES, getQuickDispatchCostGems } from '../game/progressionCalculator';
import type { CombatLogKind } from '../types/character';

const LOG_COLOR_MAP: Record<CombatLogKind, string> = {
  basic: 'text-slate-200',
  skill: 'text-sky-300',
  ultimate: 'text-amber-300 font-semibold',
  talent: 'text-cyan-300 font-semibold',
  dot: 'text-orange-300',
  break: 'text-yellow-300 font-bold',
  reaction: 'text-fuchsia-300 font-bold',
  heal: 'text-emerald-300',
  enemy: 'text-rose-300',
  system: 'text-slate-400',
};

const ELEMENT_BADGE_STYLE: Record<ElementId, string> = {
  fire: 'bg-orange-500/25 text-orange-300 border-orange-500/40',
  water: 'bg-blue-500/25 text-blue-300 border-blue-500/40',
  wind: 'bg-emerald-500/25 text-emerald-300 border-emerald-500/40',
  earth: 'bg-lime-500/25 text-lime-300 border-lime-500/40',
  lightning: 'bg-violet-500/25 text-violet-300 border-violet-500/40',
  ice: 'bg-cyan-500/25 text-cyan-300 border-cyan-500/40',
  light: 'bg-amber-400/25 text-amber-200 border-amber-400/40',
  dark: 'bg-rose-500/25 text-rose-300 border-rose-500/40',
};

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function BattleHubView() {
  const {
    state,
    idleChest,
    claimIdleChest,
    runQuickDispatch,
    canClaimCheckInToday,
    challengeStageBoss,
    openCodex,
    conquerorClaimableCount,
  } = useGame();
  const [showQuests, setShowQuests] = useState(false);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showSelector5Star, setShowSelector5Star] = useState(false);
  const [showConquerorPath, setShowConquerorPath] = useState(false);

  const snap = useSyncExternalStore(combatEngine.subscribe, combatEngine.getSnapshot);
  const stage = CAMPAIGN_STAGES[state.currentStageIndex] ?? CAMPAIGN_STAGES[0];
  const hasIdleRewards = idleChest.gold > 0 || idleChest.soulShards > 0 || idleChest.skillTomes > 0;
  const activeBoss = snap.enemies.find((e) => e.alive && e.isBoss);

  const dispatchCost = getQuickDispatchCostGems(state.quickDispatchUsedToday);
  const hasFreeDispatch = dispatchCost === 0;
  const hasClaimableQuest =
    Object.values(state.dailyQuests.quests).some((q) => q.progress >= q.target && !q.claimed) ||
    DAILY_MILESTONES.some(
      (m) => state.dailyQuests.activityPoints >= m.points && !state.dailyQuests.claimedMilestones.includes(m.points),
    );

  return (
    <div className="rpg-bg-stone relative flex h-full flex-col">
      {/* Top Phaser 3 Pixel Art Canvas + Action Order Bar + Active Turn Banner */}
      <div className="relative h-[33%] min-h-[168px] w-full shrink-0 border-b border-amber-400/25 bg-[#090d1f]">
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-slate-950/90 to-transparent px-2.5 py-1 text-[10px]">
          <span className="flex items-center gap-1 font-bold text-amber-300">
            <Swords className="h-3 w-3 text-rose-400" />
            {snap.combatMode === 'tower'
              ? `🗼 ${snap.towerLabel ?? 'หอคอยดาราจักร'}`
              : snap.combatMode === 'raid'
                ? `☄️ RAID: ${snap.raidBossName ?? 'บอสเรด'}`
                : snap.isBossChallenge
                  ? `⚔️ BOSS ${stage.code}`
                  : `บท ${stage.chapter} · ${stage.code} (W${snap.wave})`}
          </span>

          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-black shadow ${
              snap.activeActorIsUltimate
                ? 'border-amber-300 bg-amber-400 text-slate-950'
                : snap.activeActorIsHero
                  ? 'border-amber-400/50 bg-slate-950/90 text-amber-200'
                  : 'border-rose-500/60 bg-rose-950/90 text-rose-200'
            }`}
          >
            {snap.activeActorIsUltimate
              ? `★ ULTIMATE: ${snap.activeActorName}`
              : `▶ เทิร์นของ: ${snap.activeActorName}`}
          </span>

          <span className="tabular-nums font-mono text-[9px] text-slate-300">T#{snap.turn}</span>
        </div>

        <ActionOrderBar entries={snap.actionOrder} />
        <BattleCanvas />
      </div>

      {/* Astral Tower Mode Banner */}
      {snap.combatMode === 'tower' && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-violet-500/40 bg-gradient-to-r from-violet-950/75 via-[#130e26] to-slate-950 px-3 py-1.5 text-[10px]">
          <div className="min-w-0 flex-1">
            <span className="font-black text-amber-300">{snap.towerLabel}</span>
            {snap.towerAnomalyTitle && (
              <span className="ml-1.5 rounded bg-cyan-500/20 px-1.5 py-0.5 text-[9px] font-bold text-cyan-200">
                กฎพิเศษ: {snap.towerAnomalyTitle}
              </span>
            )}
          </div>
          <span className="tabular-nums shrink-0 font-mono text-[10px] font-bold text-violet-200">
            เทิร์น: {snap.towerTurnsUsed}/12
          </span>
        </div>
      )}

      {/* Weekly Void Rift Raid Mode Banner */}
      {snap.combatMode === 'raid' && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-rose-500/50 bg-gradient-to-r from-rose-950/80 via-[#1d0b24] to-amber-950/60 px-3 py-1.5 text-[10px]">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="font-black text-amber-300">
                คะแนน: {snap.raidTotalDamage.toLocaleString()} DMG
              </span>
              <span className="rounded bg-rose-500/30 px-1.5 py-0.5 font-mono text-[9px] font-black text-rose-200">
                เหลือ {snap.raidBossTurnsRemaining}/15 เทิร์นบอส
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => combatEngine.finishRaidEarly()}
            className="shrink-0 cursor-pointer rounded-lg bg-amber-400 px-2 py-1 text-[10px] font-black text-slate-950 hover:brightness-110"
          >
            สรุปคะแนนทันที
          </button>
        </div>
      )}

      {/* Boss Status, Large White Toughness Bar & Pulsing Charge Warning */}
      {activeBoss && (
        <div className="shrink-0 space-y-1.5 border-b border-rose-500/45 bg-gradient-to-r from-rose-950/60 via-[#1a0b1e] to-rose-950/60 px-3 py-2">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="font-black text-amber-300">{activeBoss.nameTh}</span>
              <div className="flex items-center gap-1">
                {activeBoss.weaknesses.map((w) => (
                  <span
                    key={w}
                    className={`rounded border px-1 py-0.2 text-[9px] font-bold ${ELEMENT_BADGE_STYLE[w]}`}
                  >
                    {ELEMENTS[w].nameTh}
                  </span>
                ))}
              </div>
            </div>
            <span className="tabular-nums font-mono text-[10px] text-slate-200">
              {snap.combatMode === 'raid' ? 'HP ∞ (อนันต์)' : `HP ${activeBoss.hp}/${activeBoss.maxHp}`}
              {activeBoss.shieldHp > 0 && <span className="text-cyan-300"> (+โล่ {activeBoss.shieldHp})</span>}
            </span>
          </div>

          <div className="space-y-0.5">
            <div className="flex justify-between font-mono text-[9px]">
              <span className="text-slate-200">
                เกราะขาว (Toughness) {activeBoss.isBroken ? '— WEAKNESS BREAK!' : ''}
              </span>
              <span className="tabular-nums text-white">
                {activeBoss.toughness}/{activeBoss.maxToughness}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full border border-slate-700 bg-slate-950">
              <div
                className={`h-full transition-all ${activeBoss.isBroken ? 'bg-amber-400' : 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.75)]'}`}
                style={{ width: `${Math.round((activeBoss.toughness / activeBoss.maxToughness) * 100)}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 text-[9px]">
            {activeBoss.damageReductionPct > 0 && (
              <span className="flex items-center gap-0.5 rounded bg-amber-500/20 px-1.5 py-0.5 font-bold text-amber-200">
                <Shield className="h-2.5 w-2.5" /> โล่ลดดาเมจ 50%
              </span>
            )}
            {activeBoss.reflectMode && (
              <span className="rounded bg-sky-500/20 px-1.5 py-0.5 font-bold text-sky-200">
                🪞 โหมดสะท้อนดาเมจ 20%
              </span>
            )}
            {activeBoss.bossMechanicId === 'malakor' && (
              <span className="rounded bg-fuchsia-500/20 px-1.5 py-0.5 font-bold text-fuchsia-200">
                🌙 ตราบาป {activeBoss.sinStacks}/3
              </span>
            )}
            {snap.energySuppressTurns > 0 && (
              <span className="rounded bg-purple-500/25 px-1.5 py-0.5 font-bold text-purple-200">
                🌑 อาณาเขตลดฟื้นพลังงาน -50% ({snap.energySuppressTurns}T)
              </span>
            )}
          </div>

          {activeBoss.chargingUltimate && activeBoss.chargeWarningTh && (
            <div className="flex animate-pulse items-center gap-1.5 rounded-lg border border-rose-400/70 bg-rose-500/30 px-2 py-1 text-[10px] font-bold text-rose-100">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>⚠️ {activeBoss.chargeWarningTh}</span>
            </div>
          )}
        </div>
      )}

      {/* Idle Treasure Chest & Boss Challenge Row */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-amber-400/15 bg-[#0c1324]/90 px-2.5 py-1.5">
        <button
          type="button"
          onClick={claimIdleChest}
          className={`arcane-glass relative flex flex-1 cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-left transition-all hover:border-amber-300/60 active:scale-[0.98] ${
            hasIdleRewards ? 'border-amber-400/55 shadow-[0_0_16px_rgba(251,191,36,0.18)]' : ''
          }`}
        >
          {hasIdleRewards && (
            <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.95)]" />
          )}
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/15 ring-1 ring-amber-400/40">
              <FantasyIcon
                src="/assets/ui/icon_idle_chest.png"
                alt="Idle Chest"
                className={`h-6 w-6 ${hasIdleRewards ? 'animate-chest-wiggle' : ''}`}
                fallback={<Gift className={`h-4 w-4 text-amber-300 ${hasIdleRewards ? 'animate-bounce' : ''}`} />}
              />
            </div>
            <div>
              <p className="tabular-nums text-[11px] font-bold text-amber-100">
                หีบฟาร์มสะสม ({formatDuration(idleChest.elapsedSeconds)})
              </p>
              <p className="tabular-nums text-[9px] text-slate-300">
                +{idleChest.gold} ทอง · +{idleChest.soulShards} ศิลา · +{idleChest.skillTomes} ตำรา
              </p>
            </div>
          </div>
          <span className="rpg-btn-gold rounded-lg px-2.5 py-1 text-[10px] font-black">
            รับ
          </span>
        </button>

        {!snap.isBossChallenge && (
          <button
            type="button"
            onClick={() => challengeStageBoss(state.currentStageIndex)}
            className="rpg-btn-gold shrink-0 cursor-pointer rounded-xl px-2.5 py-2.5 text-[10px] font-black"
          >
            ท้าทายบอส
          </button>
        )}
      </div>

      {/* Quick Dispatch (Orb Emblem) + Daily Quests + 7-Day Check-In Buttons */}
      <div className="grid shrink-0 grid-cols-3 gap-1.5 border-b border-amber-400/15 bg-[#0a101e] px-2.5 py-1.5">
        <button
          type="button"
          onClick={runQuickDispatch}
          className="arcane-capsule relative flex cursor-pointer items-center justify-center gap-1 rounded-xl border-cyan-400/40 py-1.5 text-[10px] font-bold text-cyan-200 transition-all hover:border-cyan-300/70"
        >
          {hasFreeDispatch && (
            <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.95)]" />
          )}
          <span className="rpg-orb-btn flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full">
            <FastForward className="h-2.5 w-2.5 text-slate-950" />
          </span>
          เร่ง 2 ชม. ({hasFreeDispatch ? 'ฟรี!' : `${dispatchCost}G`})
        </button>

        <button
          type="button"
          onClick={() => setShowQuests(true)}
          className="arcane-capsule relative flex cursor-pointer items-center justify-center gap-1 rounded-xl border-emerald-400/40 py-1.5 text-[10px] font-bold text-emerald-200 transition-all hover:border-emerald-300/70"
        >
          <ClipboardList className="h-3 w-3 text-emerald-300" />
          ภารกิจ ({state.dailyQuests.activityPoints})
          {hasClaimableQuest && (
            <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.95)]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setShowCheckIn(true)}
          className="arcane-capsule relative flex cursor-pointer items-center justify-center gap-1 rounded-xl border-amber-400/40 py-1.5 text-[10px] font-bold text-amber-200 transition-all hover:border-amber-300/70"
        >
          <CalendarCheck className="h-3 w-3 text-amber-300" />
          ล็อกอิน 7 วัน
          {canClaimCheckInToday && (
            <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.95)]" />
          )}
        </button>
      </div>

      {/* New Account Free 5★ Selector & Conqueror Path Event Row */}
      <div className="flex shrink-0 items-center gap-1.5 border-b border-amber-400/15 bg-[#090e1c] px-2.5 py-1.5">
        {state.free5StarSelectors > 0 && (
          <button
            type="button"
            onClick={() => setShowSelector5Star(true)}
            className="rpg-btn-gold shimmer-5star relative flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-black"
          >
            <Gift className="h-3.5 w-3.5" />
            ของขวัญไอดีใหม่: เลือก 5★ ฟรี! ({state.free5StarSelectors})
            <span className="absolute -top-1 -right-1 h-2.5 w-2.5 animate-ping rounded-full bg-rose-500" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowConquerorPath(true)}
          className="rpg-btn-arcane relative flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border border-amber-400/50 py-1.5 text-[10px] font-black text-amber-200"
        >
          <Trophy className="h-3.5 w-3.5 text-amber-300" />
          พิชิตด่านแจก 5★
          {conquerorClaimableCount > 0 && (
            <span className="ml-0.5 rounded-full bg-rose-500 px-1.5 py-0.2 font-mono text-[8px] font-black text-white">
              {conquerorClaimableCount}
            </span>
          )}
        </button>
      </div>

      {/* Team SP Crystal Orbs (5 Luminous Orbs) + Cut-in / Auto Ult Controls */}
      <div className="flex shrink-0 items-center justify-between border-b border-amber-400/15 bg-[#0c1324]/80 px-2.5 py-1.5">
        <div className="flex items-center gap-2">
          <span className="tabular-nums font-mono text-[10px] font-black text-amber-300">
            SP {snap.sp}/{snap.maxSp}
          </span>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: snap.maxSp }, (_, idx) => {
              const lit = idx < snap.sp;
              return (
                <span
                  key={idx}
                  className={`h-3 w-3 rounded-full border transition-all duration-200 ${
                    lit
                      ? 'scale-105 border-yellow-100 bg-gradient-to-br from-yellow-200 via-amber-400 to-orange-500 shadow-[0_0_10px_rgba(251,191,36,0.9)]'
                      : 'border-slate-700 bg-slate-900/90 shadow-inner'
                  }`}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => openCodex('combat')}
            className="cursor-pointer rounded-md border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-black text-amber-300 hover:border-amber-400/50"
            title="คู่มือระบบต่อสู้และพลังงาน"
          >
            ?
          </button>
          <button
            type="button"
            onClick={() => combatEngine.toggleCutin()}
            className={`flex cursor-pointer items-center gap-0.5 rounded-md border px-1.5 py-0.5 text-[9px] font-bold ${
              snap.cutinEnabled
                ? 'border-fuchsia-400/50 bg-fuchsia-500/20 text-fuchsia-200'
                : 'border-slate-700 bg-slate-900 text-slate-400'
            }`}
          >
            <Film className="h-2.5 w-2.5" />
            Cut-in: {snap.cutinEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={() => combatEngine.toggleAutoUltimate()}
            className={`cursor-pointer rounded-md border px-1.5 py-0.5 text-[9px] font-bold ${
              snap.autoUltimate
                ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                : 'border-sky-400/50 bg-sky-500/20 text-sky-200'
            }`}
          >
            Ult: {snap.autoUltimate ? 'AUTO' : 'MANUAL'}
          </button>
          <button
            type="button"
            onClick={() => combatEngine.togglePause()}
            className="flex cursor-pointer items-center rounded-md border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-200"
          >
            {snap.paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
          </button>
        </div>
      </div>

      {/* 4-Hero Party Cards with Circular SVG Energy Ring & Talent Stack Pips */}
      <div className="grid shrink-0 grid-cols-2 gap-1.5 border-b border-amber-400/15 bg-[#090d16] p-2">
        {snap.heroes.map((hero) => {
          const def = CHARACTER_MAP[hero.id];
          const hpPct = Math.round((hero.hp / hero.maxHp) * 100);
          const enRatio = Math.min(1, hero.energy / hero.maxEnergy);
          const ultReady = hero.alive && hero.energy >= hero.maxEnergy;
          const circumference = 2 * Math.PI * 13;
          const strokeDashoffset = circumference * (1 - enRatio);

          return (
            <div
              key={hero.id}
              className={`arcane-glass flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 ${
                ultReady ? 'border-amber-300/75 shadow-[0_0_14px_rgba(251,191,36,0.25)]' : ''
              }`}
            >
              {/* Left: Portrait + Name + HP Bar + Stack Pips */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <HeroPortrait
                    heroId={hero.id}
                    variant="avatar"
                    className="h-7 w-7 shrink-0 rounded-lg border border-amber-300/70 shadow"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="truncate text-[10px] font-bold text-white">{def.name}</span>
                      <span className="tabular-nums text-[8px] font-semibold text-amber-300">Lv.{hero.level}</span>
                    </div>
                  </div>
                </div>

                {/* HP Bar + Shield Highlight */}
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-900 ring-1 ring-slate-700/80">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-all"
                    style={{ width: `${hpPct}%` }}
                  />
                </div>

                {/* Stack Pips */}
                <div className="mt-1 flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: hero.maxTalentStacks }, (_, i) => (
                      <span
                        key={i}
                        className={`h-1.5 w-1.5 rounded-full ${
                          i < hero.talentStacks
                            ? 'bg-cyan-300 shadow-[0_0_5px_rgba(34,211,238,0.9)]'
                            : 'bg-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="tabular-nums font-mono text-[8px] text-cyan-300">
                    S:{hero.talentStacks}/{hero.maxTalentStacks}
                  </span>
                </div>
              </div>

              {/* Right: Circular Energy Ring + Clickable ULT Core */}
              <button
                type="button"
                disabled={!ultReady}
                onClick={() => combatEngine.triggerManualUltimate(hero.id)}
                className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform ${
                  ultReady ? 'cursor-pointer animate-pulse hover:scale-105' : 'cursor-default'
                }`}
                title={`Energy ${hero.energy}/${hero.maxEnergy}`}
              >
                <svg className="h-9 w-9 -rotate-90" viewBox="0 0 32 32">
                  <circle cx="16" cy="16" r="13" fill="none" stroke="rgba(30,41,59,0.9)" strokeWidth="2.8" />
                  <circle
                    cx="16"
                    cy="16"
                    r="13"
                    fill="none"
                    stroke={ultReady ? '#facc15' : '#38bdf8'}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <span
                  className={`rpg-orb-btn absolute flex h-6.5 w-6.5 items-center justify-center rounded-full text-[8px] font-black ${
                    ultReady
                      ? 'text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.95)]'
                      : 'opacity-75 text-white'
                  }`}
                >
                  {ultReady ? <Zap className="h-3.5 w-3.5 fill-slate-950" /> : `${Math.round(enRatio * 100)}`}
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Real-time Combat Log */}
      <div className="flex min-h-0 flex-1 flex-col bg-[#060910]/90">
        <div className="flex items-center justify-between border-b border-slate-800/80 px-2.5 py-1 text-[10px] font-bold text-slate-300">
          <span className="flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-amber-400" />
            COMBAT LOG
          </span>
          <span className="font-mono text-[9px] text-emerald-400">● ทำงานต่อเนื่องเบื้องหลัง</span>
        </div>
        <div className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-1.5 font-mono text-[10px] leading-snug">
          {snap.logs.map((entry) => (
            <div key={entry.id} className={LOG_COLOR_MAP[entry.kind]}>
              <span className="mr-1 text-slate-500">[T{entry.turn}]</span>
              {entry.message}
            </div>
          ))}
        </div>
      </div>

      <DailyQuestsModal open={showQuests} onClose={() => setShowQuests(false)} />
      <CheckInModal open={showCheckIn} onClose={() => setShowCheckIn(false)} />
      <CharacterSelectorModal open={showSelector5Star} onClose={() => setShowSelector5Star(false)} />
      <ConquerorPathModal open={showConquerorPath} onClose={() => setShowConquerorPath(false)} />
      <UltimateCutinOverlay cutin={snap.activeUltimateCutin} />
    </div>
  );
}
