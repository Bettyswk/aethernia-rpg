import { useState, useSyncExternalStore } from 'react';
import {
  AlertTriangle,
  BookMarked,
  CalendarCheck,
  ChevronDown,
  ChevronUp,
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
import { soundEngine } from '../utils/soundEngine';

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
    unclaimedCodexCount,
    conquerorClaimableCount,
    starterSelectorOpen,
    setStarterSelectorOpen,
  } = useGame();

  const [eventRailOpen, setEventRailOpen] = useState(false);
  const [showQuests, setShowQuests] = useState(false);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showConquerorPath, setShowConquerorPath] = useState(false);
  const [showCombatLog, setShowCombatLog] = useState(false);

  const snap = useSyncExternalStore(combatEngine.subscribe, combatEngine.getSnapshot);
  const stage = CAMPAIGN_STAGES[state.currentStageIndex] ?? CAMPAIGN_STAGES[0];
  const hasIdleRewards = idleChest.gold > 0 || idleChest.soulShards > 0 || idleChest.skillTomes > 0;
  const activeBoss = snap.enemies.find((e) => e.alive && e.isBoss);

  const dispatchCost = getQuickDispatchCostGems(state.quickDispatchUsedToday);
  const hasFreeDispatch = dispatchCost === 0;
  const hasClaimableQuest =
    Object.values(state.dailyQuests.quests).some((q) => q.progress >= q.target && !q.claimed) ||
    DAILY_MILESTONES.some(
      (m) =>
        state.dailyQuests.activityPoints >= m.points &&
        !state.dailyQuests.claimedMilestones.includes(m.points),
    );

  const totalEventAlerts =
    (state.free5StarSelectors > 0 ? 1 : 0) +
    (conquerorClaimableCount > 0 ? 1 : 0) +
    (canClaimCheckInToday ? 1 : 0) +
    (hasClaimableQuest ? 1 : 0) +
    (hasFreeDispatch ? 1 : 0) +
    (unclaimedCodexCount > 0 ? 1 : 0);

  return (
    <div className="rpg-bg-stone relative flex h-full flex-col overflow-hidden">
      {/* 1. Spacious Phaser 3 Pixel Art Arena + Action Order Bar + Collapsible Top-Right Event Menu */}
      <div className="relative min-h-[210px] w-full flex-1 border-b border-amber-400/25 bg-[#090d1f]">
        {/* Top Arena Info Strip */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-slate-950/90 via-slate-950/55 to-transparent px-3 py-1.5 text-[10px]">
          <span className="flex items-center gap-1 font-bold text-amber-300">
            <Swords className="h-3.5 w-3.5 text-rose-400" />
            {snap.combatMode === 'tower'
              ? `🗼 ${snap.towerLabel ?? 'หอคอยดาราจักร'}`
              : snap.combatMode === 'raid'
                ? `☄️ RAID: ${snap.raidBossName ?? 'บอสเรด'}`
                : snap.isBossChallenge
                  ? `⚔️ BOSS ${stage.code}`
                  : `บท ${stage.chapter} · ${stage.code} (W${snap.wave})`}
          </span>

          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-black shadow ${
              snap.activeActorIsUltimate
                ? 'border-amber-300 bg-amber-400 text-slate-950'
                : snap.activeActorIsHero
                  ? 'border-amber-400/50 bg-slate-950/90 text-amber-200'
                  : 'border-rose-500/60 bg-rose-950/90 text-rose-200'
            }`}
          >
            {snap.activeActorIsUltimate
              ? `★ ULTIMATE: ${snap.activeActorName}`
              : `▶ ${snap.activeActorName}`}
          </span>

          <span className="w-14" />
        </div>

        {/* Collapsible Top-Right Event & Utility Icon Rail */}
        <div className="absolute top-1.5 right-2 z-30 flex flex-col items-end gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setEventRailOpen((v) => !v);
            }}
            className="arcane-glass relative flex cursor-pointer items-center gap-1 rounded-full border-amber-400/55 px-2.5 py-1 text-[10px] font-black text-amber-200 shadow-lg hover:border-amber-300"
          >
            <Sparkles className="h-3 w-3 text-amber-300" />
            กิจกรรม
            {eventRailOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            {totalEventAlerts > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[9px] font-black text-white shadow">
                {totalEventAlerts}
              </span>
            )}
          </button>

          {eventRailOpen && (
            <div className="arcane-glass flex flex-col gap-1.5 rounded-2xl border-amber-400/40 p-1.5 shadow-2xl">
              {state.free5StarSelectors > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setEventRailOpen(false);
                    setStarterSelectorOpen(true);
                  }}
                  className="rpg-btn-gold relative flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[10px] font-black"
                >
                  <Gift className="h-3.5 w-3.5" />
                  เลือก 5★ ฟรี ({state.free5StarSelectors})
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setEventRailOpen(false);
                  setShowConquerorPath(true);
                }}
                className="relative flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-400/35 bg-slate-950/85 px-2.5 py-1.5 text-[10px] font-bold text-amber-200 hover:border-amber-300"
              >
                <Trophy className="h-3.5 w-3.5 text-amber-300" />
                พิชิตด่านแจก 5★
                {conquerorClaimableCount > 0 && (
                  <span className="ml-auto h-2 w-2 rounded-full bg-rose-500" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setEventRailOpen(false);
                  setShowCheckIn(true);
                }}
                className="relative flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-400/35 bg-slate-950/85 px-2.5 py-1.5 text-[10px] font-bold text-amber-100 hover:border-amber-300"
              >
                <CalendarCheck className="h-3.5 w-3.5 text-amber-300" />
                ล็อกอิน 7 วัน
                {canClaimCheckInToday && <span className="ml-auto h-2 w-2 rounded-full bg-rose-500" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setEventRailOpen(false);
                  setShowQuests(true);
                }}
                className="relative flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-slate-950/85 px-2.5 py-1.5 text-[10px] font-bold text-emerald-200 hover:border-emerald-300"
              >
                <ClipboardList className="h-3.5 w-3.5 text-emerald-300" />
                ภารกิจ ({state.dailyQuests.activityPoints})
                {hasClaimableQuest && <span className="ml-auto h-2 w-2 rounded-full bg-rose-500" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setEventRailOpen(false);
                  runQuickDispatch();
                }}
                className="relative flex cursor-pointer items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-slate-950/85 px-2.5 py-1.5 text-[10px] font-bold text-cyan-200 hover:border-cyan-300"
              >
                <FastForward className="h-3.5 w-3.5 text-cyan-300" />
                เร่ง 2 ชม. ({hasFreeDispatch ? 'ฟรี!' : `${dispatchCost}G`})
                {hasFreeDispatch && <span className="ml-auto h-2 w-2 rounded-full bg-rose-500" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setEventRailOpen(false);
                  openCodex();
                }}
                className="relative flex cursor-pointer items-center gap-1.5 rounded-xl border border-violet-400/35 bg-slate-950/85 px-2.5 py-1.5 text-[10px] font-bold text-violet-200 hover:border-violet-300"
              >
                <FantasyIcon
                  src="/assets/ui/icon_grimoire_codex.png"
                  alt="Codex"
                  className="h-3.5 w-3.5"
                  fallback={<BookMarked className="h-3.5 w-3.5 text-amber-300" />}
                />
                คัมภีร์ไร้หน้า
                {unclaimedCodexCount > 0 && <span className="ml-auto h-2 w-2 rounded-full bg-rose-500" />}
              </button>
            </div>
          )}
        </div>

        <ActionOrderBar entries={snap.actionOrder} />
        <BattleCanvas />
      </div>

      {/* Mode Banners (Tower / Weekly Raid / Boss Status) */}
      {snap.combatMode === 'tower' && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-violet-500/40 bg-violet-950/70 px-3 py-1.5 text-[10px]">
          <div className="min-w-0 flex-1">
            <span className="font-black text-amber-300">{snap.towerLabel}</span>
            {snap.towerAnomalyTitle && (
              <span className="ml-1.5 rounded bg-cyan-500/20 px-1.5 py-0.5 text-[9px] font-bold text-cyan-200">
                กฎพิเศษ: {snap.towerAnomalyTitle}
              </span>
            )}
          </div>
          <span className="tabular-nums shrink-0 font-mono text-[10px] font-bold text-violet-200">
            เทิร์น {snap.towerTurnsUsed}/12
          </span>
        </div>
      )}

      {snap.combatMode === 'raid' && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-rose-500/50 bg-rose-950/75 px-3 py-1.5 text-[10px]">
          <div className="flex items-center gap-2">
            <span className="font-black text-amber-300">
              คะแนน: {snap.raidTotalDamage.toLocaleString()} DMG
            </span>
            <span className="rounded bg-rose-500/30 px-1.5 py-0.5 font-mono text-[9px] font-black text-rose-200">
              เหลือ {snap.raidBossTurnsRemaining}/15 เทิร์น
            </span>
          </div>
          <button
            type="button"
            onClick={() => combatEngine.finishRaidEarly()}
            className="rpg-btn-gold shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-[10px] font-black"
          >
            สรุปคะแนน
          </button>
        </div>
      )}

      {activeBoss && (
        <div className="shrink-0 space-y-1.5 border-b border-rose-500/45 bg-gradient-to-r from-rose-950/65 via-[#1a0b1e] to-rose-950/65 px-3 py-2">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-black text-amber-300">{activeBoss.nameTh}</span>
              {activeBoss.weaknesses.map((w) => (
                <span
                  key={w}
                  className={`rounded border px-1.5 py-0.2 text-[9px] font-bold ${ELEMENT_BADGE_STYLE[w]}`}
                >
                  {ELEMENTS[w].nameTh}
                </span>
              ))}
            </div>
            <span className="tabular-nums font-mono text-[10px] text-slate-200">
              {snap.combatMode === 'raid' ? 'HP ∞' : `${activeBoss.hp}/${activeBoss.maxHp}`}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full border border-slate-700 bg-slate-950">
            <div
              className={`h-full transition-all ${activeBoss.isBroken ? 'bg-amber-400' : 'bg-white'}`}
              style={{ width: `${Math.round((activeBoss.toughness / activeBoss.maxToughness) * 100)}%` }}
            />
          </div>
          {activeBoss.chargingUltimate && activeBoss.chargeWarningTh && (
            <div className="flex animate-pulse items-center gap-1.5 rounded-lg border border-rose-400/70 bg-rose-500/30 px-2 py-1 text-[10px] font-bold text-rose-100">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>⚠️ {activeBoss.chargeWarningTh}</span>
            </div>
          )}
        </div>
      )}

      {/* 2. Clean Bottom Battle Control Deck */}
      <div className="shrink-0 space-y-2.5 bg-[#080c17]/96 px-3 py-2.5">
        {/* RPG Skill Action Banner + Combat Log Toggle */}
        <div className="arcane-capsule flex items-center justify-between gap-2 rounded-xl px-3 py-1.5">
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            <p
              className={`truncate text-xs font-bold ${
                snap.latestActionBanner?.kind === 'ultimate'
                  ? 'text-amber-300'
                  : snap.latestActionBanner?.kind === 'reaction'
                    ? 'text-fuchsia-300'
                    : 'text-sky-200'
              }`}
              style={{ fontFamily: "'Noto Serif Thai', Georgia, serif" }}
            >
              {snap.heroes.length === 0
                ? 'เลือกตัวละคร 5★ เริ่มต้นเพื่อเข้าสู่สนามรบ!'
                : snap.latestActionBanner?.text ?? `กำลังต่อสู้อัตโนมัติ · ด่าน ${stage.code}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCombatLog((v) => !v)}
            className={`shrink-0 cursor-pointer rounded-lg border px-2 py-0.5 text-[9px] font-bold ${
              showCombatLog
                ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            {showCombatLog ? 'ซ่อนบันทึก' : 'บันทึก'}
          </button>
        </div>

        {/* Optional Expandable Combat Log */}
        {showCombatLog && (
          <div className="max-h-24 space-y-0.5 overflow-y-auto rounded-xl border border-slate-800 bg-[#050811] px-2.5 py-2 font-mono text-[10px]">
            {snap.logs.map((entry) => (
              <div key={entry.id} className={LOG_COLOR_MAP[entry.kind]}>
                <span className="mr-1 text-slate-500">[T{entry.turn}]</span>
                {entry.message}
              </div>
            ))}
          </div>
        )}

        {/* 5 SP Orbs + Compact Battle Controls */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-black text-amber-300">SP</span>
            <div className="flex items-center gap-1">
              {Array.from({ length: snap.maxSp }, (_, idx) => {
                const filled = idx < snap.sp;
                return (
                  <span
                    key={idx}
                    className={`h-3 w-3 rounded-full border transition-all ${
                      filled
                        ? 'border-amber-200 bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]'
                        : 'border-slate-700 bg-slate-900'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => combatEngine.toggleCutin()}
              className={`flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-[9px] font-bold ${
                snap.cutinEnabled
                  ? 'border-fuchsia-400/50 bg-fuchsia-500/20 text-fuchsia-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400'
              }`}
            >
              <Film className="h-3 w-3" />
              Cut-in
            </button>
            <button
              type="button"
              onClick={() => combatEngine.toggleAutoUltimate()}
              className={`cursor-pointer rounded-lg border px-2 py-1 text-[9px] font-bold ${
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
              className="flex cursor-pointer items-center rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-200"
              aria-label="Toggle Pause"
            >
              {snap.paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            </button>
          </div>
        </div>

        {/* 4-Hero Party Cards (Spacious 2x2 Grid with HP & Energy Ring) */}
        <div className="grid grid-cols-2 gap-2">
          {snap.heroes.map((hero) => {
            const def = CHARACTER_MAP[hero.id];
            if (!def) return null;
            const hpPct = Math.round((hero.hp / hero.maxHp) * 100);
            const enRatio = Math.min(1, hero.energy / hero.maxEnergy);
            const ultReady = hero.alive && hero.energy >= hero.maxEnergy;
            const circumference = 2 * Math.PI * 13;
            const strokeDashoffset = circumference * (1 - enRatio);

            return (
              <div
                key={hero.id}
                className={`arcane-glass flex items-center justify-between gap-2 rounded-2xl px-2.5 py-2 ${
                  ultReady ? 'border-amber-300/80 shadow-[0_0_14px_rgba(251,191,36,0.28)]' : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <HeroPortrait
                      heroId={hero.id}
                      variant="avatar"
                      className="h-8 w-8 shrink-0 rounded-xl border border-amber-300/70"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-bold text-white">{def.name}</p>
                      <p className="tabular-nums font-mono text-[9px] text-amber-300">
                        Lv.{hero.level}
                        {hero.shieldHp > 0 && (
                          <span className="ml-1 text-cyan-300">
                            <Shield className="inline h-2.5 w-2.5" />
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-all"
                      style={{ width: `${hpPct}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!ultReady}
                  onClick={() => combatEngine.triggerManualUltimate(hero.id)}
                  className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    ultReady ? 'cursor-pointer animate-pulse' : 'cursor-default'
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
                      ultReady ? 'text-slate-950' : 'text-white opacity-75'
                    }`}
                  >
                    {ultReady ? <Zap className="h-3.5 w-3.5 fill-slate-950" /> : `${Math.round(enRatio * 100)}`}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Balanced Bottom Action Bar: Idle Farm Chest + Challenge Stage Boss (min-h-44px) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={claimIdleChest}
            className={`arcane-glass relative flex min-h-[46px] flex-1 cursor-pointer items-center justify-between rounded-2xl px-3 py-2 text-left transition-all hover:border-amber-300/65 active:scale-[0.98] ${
              hasIdleRewards ? 'border-amber-400/65 shadow-[0_0_16px_rgba(251,191,36,0.2)]' : ''
            }`}
          >
            {hasIdleRewards && (
              <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-rose-500 shadow" />
            )}
            <div className="flex items-center gap-2.5">
              <FantasyIcon
                src="/assets/ui/icon_idle_chest.png"
                alt="Idle Chest"
                className={`h-7 w-7 ${hasIdleRewards ? 'animate-chest-wiggle' : ''}`}
                fallback={<Gift className="h-5 w-5 text-amber-300" />}
              />
              <div>
                <p className="tabular-nums text-[11px] font-black text-amber-100">
                  หีบฟาร์ม Idle ({formatDuration(idleChest.elapsedSeconds)})
                </p>
                <p className="tabular-nums text-[10px] text-slate-300">
                  +{idleChest.gold} ทอง · +{idleChest.soulShards} ศิลา
                </p>
              </div>
            </div>
            <span className="rpg-btn-gold rounded-xl px-2.5 py-1 text-[10px] font-black">รับ</span>
          </button>

          {!snap.isBossChallenge && (
            <button
              type="button"
              onClick={() => challengeStageBoss(state.currentStageIndex)}
              className="rpg-btn-gold flex min-h-[46px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-2xl px-4 text-xs font-black"
            >
              <Swords className="h-4 w-4" />
              ท้าทายบอส
            </button>
          )}
        </div>
      </div>

      {/* Modals & Overlays */}
      <DailyQuestsModal open={showQuests} onClose={() => setShowQuests(false)} />
      <CheckInModal open={showCheckIn} onClose={() => setShowCheckIn(false)} />
      <CharacterSelectorModal open={starterSelectorOpen} onClose={() => setStarterSelectorOpen(false)} />
      <ConquerorPathModal open={showConquerorPath} onClose={() => setShowConquerorPath(false)} />
      <UltimateCutinOverlay cutin={snap.activeUltimateCutin} />
    </div>
  );
}
