import { useMemo, useState, useSyncExternalStore } from 'react';
import {
  AlertTriangle,
  ArrowUp,
  Crown,
  FastForward,
  Film,
  Flame,
  Gem,
  Gift,
  LayoutGrid,
  LogOut,
  Pause,
  Play,
  Settings,
  Shield,
  Sparkles,
  Swords,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { ActionOrderBar } from '../components/ActionOrderBar';
import { BattleCanvas } from '../components/BattleCanvas';
import { CommandGridHubModal } from '../components/CommandGridHubModal';
import { DailyQuestsModal } from '../components/DailyQuestsModal';
import { FantasyIcon } from '../components/FantasyIcon';
import { HeroPortrait } from '../components/HeroPortrait';
import { McAvatar } from '../components/McAvatar';
import { SettingsModal } from '../components/SettingsModal';
import { UltimateCutinOverlay } from '../components/UltimateCutinOverlay';
import { useGame } from '../context/GameContext';
import { CHARACTER_MAP, LIMITED_5STAR_CHARACTERS } from '../data/characters';
import { ELEMENTS, type ElementId } from '../data/lore';
import { CAMPAIGN_CHAPTERS, CAMPAIGN_STAGES } from '../data/world';
import { combatEngine } from '../game/combatEngine';
import { DAILY_MILESTONES, getQuickDispatchCostGems } from '../game/progressionCalculator';
import { performanceSettings } from '../utils/performanceSettings';
import { soundEngine } from '../utils/soundEngine';

const ELEMENT_DOT_COLOR: Record<ElementId, string> = {
  fire: 'bg-orange-400',
  water: 'bg-blue-400',
  wind: 'bg-emerald-400',
  earth: 'bg-lime-400',
  lightning: 'bg-violet-400',
  ice: 'bg-cyan-400',
  light: 'bg-amber-300',
  dark: 'bg-rose-400',
};

function formatDuration(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function BattleHubView() {
  const {
    state,
    activeAccount,
    idleChest,
    claimIdleChest,
    runQuickDispatch,
    canClaimCheckInToday,
    challengeStageBoss,
    conquerorClaimableCount,
    setStarterSelectorOpen,
    setActiveTab,
    openEventsHub,
    openEventCenter,
    canClaimDailyFreeSupply,
    unreadOrUnclaimedMailCount,
    openMcProfile,
  } = useGame();

  const snap = useSyncExternalStore(combatEngine.subscribe, combatEngine.getSnapshot);
  const audio = useSyncExternalStore(soundEngine.subscribe, soundEngine.getSnapshot);
  const perf = useSyncExternalStore(performanceSettings.subscribe, performanceSettings.getSnapshot);

  const [showQuests, setShowQuests] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showCommandHub, setShowCommandHub] = useState(false);

  const isLowGfx = perf.graphicsQuality !== 'high';
  const glassClass = isLowGfx
    ? 'bg-slate-950/92 border-amber-300/35'
    : 'bg-slate-950/55 backdrop-blur-md border-amber-300/35';
  const cardGlassClass = isLowGfx
    ? 'bg-slate-950/92 border-amber-300/35'
    : 'bg-slate-950/50 backdrop-blur-md border-amber-300/35';

  const stage = CAMPAIGN_STAGES[state.currentStageIndex] ?? CAMPAIGN_STAGES[0];
  const chapterMeta =
    CAMPAIGN_CHAPTERS.find((c) => c.chapter === snap.chapter) ?? CAMPAIGN_CHAPTERS[0];
  const quickCost = getQuickDispatchCostGems(state.quickDispatchUsedToday);
  const hasIdleRewards = idleChest.gold > 0 || idleChest.soulShards > 0;
  const isIdleChestFull = idleChest.elapsedSeconds >= idleChest.maxCapMinutes * 60;

  // Compute live Team Combat Power (CP) from active heroes
  const teamCombatPower = useMemo(() => {
    if (snap.heroes.length === 0) return 0;
    return Math.round(
      snap.heroes.reduce(
        (sum, h) =>
          sum +
          h.atk * 5.2 +
          h.maxHp * 0.48 +
          h.def * 3.1 +
          h.speed * 4 +
          h.critRate * 900 +
          h.critDmg * 450,
        0,
      ),
    );
  }, [snap.heroes]);

  const mcDisplayName =
    state.mcName || activeAccount?.displayName || 'ผู้จารึกแห่งเอเธอร์เนีย';

  const claimableQuestCount =
    Object.values(state.dailyQuests.quests).filter((q) => q.progress >= q.target && !q.claimed)
      .length +
    DAILY_MILESTONES.filter(
      (m) =>
        state.dailyQuests.activityPoints >= m.points &&
        !state.dailyQuests.claimedMilestones.includes(m.points),
    ).length;

  const unclaimedTrialsCount = LIMITED_5STAR_CHARACTERS.filter(
    (h) => !state.claimedTrials.includes(h.id),
  ).length;

  const eventsHubBadgeCount =
    (state.free5StarSelectors > 0 ? state.free5StarSelectors : 0) +
    (canClaimCheckInToday ? 1 : 0) +
    conquerorClaimableCount +
    unclaimedTrialsCount;

  const defaultEventsTab =
    state.free5StarSelectors > 0
      ? 'gift'
      : canClaimCheckInToday
        ? 'checkin'
        : conquerorClaimableCount > 0
          ? 'conqueror'
          : 'trial';

  // 4 Chapter Radar Dot positions (around 64x64 circular Mini-Radar)
  const radarNodes: { chapter: 1 | 2 | 3 | 4; cx: number; cy: number; color: string }[] = [
    { chapter: 1, cx: 46, cy: 18, color: '#fbbf24' },
    { chapter: 2, cx: 48, cy: 44, color: '#34d399' },
    { chapter: 3, cx: 18, cy: 46, color: '#38bdf8' },
    { chapter: 4, cx: 18, cy: 18, color: '#f472b6' },
  ];

  const activeBoss = snap.enemies.find((e) => e.isBoss && e.alive);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#070b14] text-slate-100 select-none">
      {/* ================================================================ */}
      {/* LAYER 0: EDGE-TO-EDGE FULLSCREEN SCENIC BACKDROP + PHASER ARENA  */}
      {/* ================================================================ */}
      <div
        className={`absolute inset-0 z-0 ${
          snap.chapter === 5
            ? 'bg-gradient-to-b from-[#0b102d] via-[#1b1a4a] to-[#1a1326]'
            : snap.chapter === 6
              ? 'bg-gradient-to-b from-[#1a0d24] via-[#2c1538] to-[#241608]'
              : ''
        }`}
      >
        {/* Full-bleed HD chapter environment sky-to-ground (supports Ch.1-8, Phase 2 Mirror, Chronos Tower & Parallel Rift) */}
        <img
          src={
            snap.battleBgOverride
              ? snap.battleBgOverride
              : snap.chapter >= 5
                ? `./assets/ui/bg_chapter${Math.min(6, snap.chapter)}.png`
                : `./assets/backgrounds/bg_chapter${snap.chapter}.png`
          }
          alt={`Chapter ${snap.chapter}`}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          className="h-full w-full object-cover object-center opacity-90"
        />
        {/* Soft atmospheric top & bottom vignette so floating HUD stays crisp */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060913]/75 via-transparent to-[#060913]/92" />

        {/* Centered HD Antialiased Phaser 3 Battle Stage (Auto-Battle Only) */}
        <div className="absolute inset-x-0 top-[9%] bottom-[25%] flex items-center justify-center">
          <div className="relative h-full w-full">
            <BattleCanvas mode="battle" />
          </div>
        </div>
      </div>

        {/* Left-Edge HSR-Style Action Order Bar (Battle Tab Only) */}
        <ActionOrderBar
          entries={snap.actionOrder}
          activeActorId={snap.activeActorId}
          isLowGfx={isLowGfx}
        />

        {/* ================================================================ */}
      {/* LAYER 1: TOP-LEFT FLOATING MC PROFILE CAPSULE + GEMS & SETTINGS  */}
      {/* ================================================================ */}
      <div
        className="absolute top-0 left-2.5 z-20 flex max-w-[235px] flex-col gap-1.5"
        style={{ paddingTop: 'max(0.65rem, env(safe-area-inset-top))' }}
      >
        {/* Translucent MC Profile Capsule (tap to switch Male/Female MC) */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            openMcProfile();
          }}
          className={`flex cursor-pointer items-center gap-2 rounded-2xl border px-2 py-1.5 text-left shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-all hover:border-amber-300 active:scale-95 ${glassClass}`}
          title="แตะเพื่อเปลี่ยนเพศตัวละครหลัก (MC ชาย/หญิง) และชื่อผู้จารึก"
        >
          <div className="relative shrink-0">
            <McAvatar
              gender={state.mcGender}
              className="h-10 w-10 rounded-xl border border-amber-300/70 shadow-[0_0_12px_rgba(251,191,36,0.35)]"
            />
            <span className="absolute -right-1 -bottom-1 flex items-center rounded-md border border-amber-300/60 bg-slate-950/95 px-1 py-0.2 font-mono text-[8px] font-black text-amber-200">
              Lv.{state.chroniclerLevel}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] leading-snug font-black text-amber-100">
              {mcDisplayName}
            </p>
            <div className="mt-0.5 flex items-center gap-1 text-[10px] font-bold text-amber-300">
              <Crown className="h-3 w-3 shrink-0 text-amber-400" />
              <span className="tabular-nums font-mono">
                พลังรบ {teamCombatPower.toLocaleString()}
              </span>
            </div>
          </div>
        </button>

        {/* Minimal Astral Gems + Audio & Settings Row */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveTab('summon');
            }}
            className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 shadow-md transition-colors hover:border-violet-300/70 ${glassClass}`}
            title="เพชรดารา (Astral Gems)"
          >
            <FantasyIcon
              src="/assets/ui/icon_astral_gem.png"
              alt="Astral Gems"
              className="h-3.5 w-3.5"
              fallback={<Gem className="h-3.5 w-3.5 text-violet-400" />}
            />
            <span className="tabular-nums font-mono text-[11px] font-black text-violet-100">
              {state.resources.astralGems.toLocaleString()}
            </span>
          </button>

          <button
            type="button"
            onClick={() => soundEngine.toggleMute()}
            className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border shadow-md transition-colors ${glassClass} ${
              audio.muted ? 'border-rose-400/60 text-rose-300' : 'text-amber-200 hover:border-amber-300'
            }`}
            title={audio.muted ? 'เปิดเสียง' : 'ปิดเสียง'}
            aria-label="Toggle Mute"
          >
            {audio.muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowSettings(true);
            }}
            className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border text-cyan-200 shadow-md transition-colors hover:border-cyan-300 ${glassClass}`}
            title="ตั้งค่าเสียง กราฟิก 30/60 FPS & บัญชี"
            aria-label="Open Settings"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* ================================================================ */}
      {/* LAYER 2: TOP-RIGHT MINI-RADAR (64x64) + QUEST TRACKER PILL       */}
      {/* ================================================================ */}
      <div
        className="absolute top-0 right-2.5 z-20 flex flex-col items-end gap-1.5"
        style={{ paddingTop: 'max(0.65rem, env(safe-area-inset-top))' }}
      >
        {/* 64x64px Astral Mini-Radar Widget */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setActiveTab('adventure');
          }}
          className={`group relative flex h-16 w-16 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-amber-300/60 shadow-[0_0_20px_rgba(251,191,36,0.28)] transition-transform hover:scale-105 ${
            isLowGfx ? 'bg-slate-950/90' : 'bg-slate-950/65 backdrop-blur-md'
          }`}
          title={`เรดาร์ดาราจักร · ${chapterMeta.titleTh} (แตะเพื่อเปิดแผนที่ผจญภัย)`}
          aria-label="เรดาร์ดาราจักร"
        >
          <svg viewBox="0 0 64 64" className="h-full w-full">
            {/* Concentric Astral Rings */}
            <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(251,191,36,0.22)" strokeWidth="1" />
            <circle cx="32" cy="32" r="18" fill="none" stroke="rgba(56,189,248,0.24)" strokeWidth="0.9" strokeDasharray="3 2" />
            <circle cx="32" cy="32" r="8" fill="none" stroke="rgba(251,191,36,0.35)" strokeWidth="0.8" />
            <line x1="32" y1="4" x2="32" y2="60" stroke="rgba(148,163,184,0.18)" strokeWidth="0.7" />
            <line x1="4" y1="32" x2="60" y2="32" stroke="rgba(148,163,184,0.18)" strokeWidth="0.7" />

            {/* Chapter Nodes */}
            {radarNodes.map((n) => {
              const isCurrent = n.chapter === snap.chapter;
              return (
                <g key={n.chapter}>
                  {isCurrent && (
                    <circle
                      cx={n.cx}
                      cy={n.cy}
                      r="6"
                      fill={n.color}
                      opacity="0.28"
                      className={isLowGfx ? '' : 'animate-ping'}
                    />
                  )}
                  <circle
                    cx={n.cx}
                    cy={n.cy}
                    r={isCurrent ? '3.5' : '2'}
                    fill={isCurrent ? n.color : '#64748b'}
                  />
                </g>
              );
            })}
            {/* Center Star */}
            <circle cx="32" cy="32" r="2.2" fill="#fde68a" />
          </svg>
          <span className="pointer-events-none absolute bottom-1 rounded-full bg-slate-950/85 px-1.5 font-mono text-[8px] font-black text-amber-200">
            CH.{snap.chapter}
          </span>
        </button>

        {/* Quest Tracker Pill (1-tap Boss Challenge!) */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            if (!snap.isBossChallenge) {
              challengeStageBoss(state.currentStageIndex);
            } else {
              setActiveTab('adventure');
            }
          }}
          className={`flex max-w-[190px] cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-left shadow-lg transition-all hover:border-amber-300 ${
            snap.isBossChallenge
              ? 'border-rose-400/70 bg-rose-950/75 text-rose-100'
              : `${glassClass} text-amber-100`
          }`}
          title="แตะเพื่อท้าทายบอสด่านนี้ทันที"
        >
          <Swords
            className={`h-3.5 w-3.5 shrink-0 ${
              snap.isBossChallenge ? 'animate-pulse text-rose-300' : 'text-amber-300'
            }`}
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] leading-snug font-black">
              {snap.combatMode === 'parallel_rift'
                ? `รอยแยกคู่ขนาน ชั้น ${snap.parallelRiftFloor ?? 1}`
                : snap.combatMode === 'tower'
                  ? snap.towerLabel
                  : snap.combatMode === 'raid'
                    ? snap.raidBossName
                    : `${chapterMeta.titleTh} · ${stage.code}`}
            </p>
            <p className="truncate text-[8.5px] leading-tight text-amber-200/85">
              {snap.isBossChallenge ? '⚔️ กำลังสู้บอสประจำด่าน...' : 'แตะเพื่อท้าทายบอสทันที'}
            </p>
          </div>
        </button>
      </div>

      {/* Trial Mode Active Banner (with Exit button) */}
      {snap.combatMode === 'trial' && snap.trialHeroId && (
        <div className="absolute top-[118px] right-12 left-12 z-20 flex justify-center">
          <div className="flex items-center gap-2 rounded-full border border-amber-300/75 bg-[#090e1c]/92 px-3 py-1 text-[10px] font-black text-amber-200 shadow-[0_0_18px_rgba(251,191,36,0.4)]">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>เวทีประลองดารา: {CHARACTER_MAP[snap.trialHeroId]?.name} Lv.80</span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                combatEngine.exitTrialBattle();
                openEventsHub('trial');
              }}
              className="ml-1 flex cursor-pointer items-center gap-0.5 rounded-full bg-rose-500/25 px-2 py-0.5 text-[9px] text-rose-200 hover:bg-rose-500/40"
            >
              <LogOut className="h-2.5 w-2.5" />
              ออก
            </button>
          </div>
        </div>
      )}

      {/* Parallel Rift Active Banner */}
      {snap.combatMode === 'parallel_rift' && snap.parallelRiftFloor && (
        <div className="pointer-events-none absolute top-[118px] right-12 left-12 z-20 flex justify-center">
          <div className="flex items-center gap-1.5 rounded-full border border-violet-300/75 bg-[#120b26]/92 px-3 py-1 text-[10px] leading-relaxed font-black text-violet-100 shadow-[0_0_18px_rgba(167,139,250,0.45)]">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>
              รอยแยกคู่ขนาน ชั้น {snap.parallelRiftFloor} · ห้องมิติที่ {snap.parallelRiftHalf ?? 1}/2
            </span>
          </div>
        </div>
      )}

      {/* Hollow Empress Phase 1 Starlight Prison & Phase 2 Doomsday Clock (12 Ticks) HUD */}
      {snap.doomsdayClock !== null && snap.doomsdayClock !== undefined && (
        <div className="pointer-events-none absolute top-[118px] right-12 left-12 z-20 flex justify-center">
          <div className="flex items-center gap-2 rounded-full border border-fuchsia-300/80 bg-[#140826]/94 px-3 py-1 text-[10px] leading-relaxed font-black text-fuchsia-100 shadow-lg">
            <span>⏳ นาฬิกาสูญสลาย:</span>
            <span className="font-mono text-amber-300 tabular-nums">{snap.doomsdayClock}/12</span>
            <span className="text-[9px] font-bold text-cyan-200">(ปฏิกิริยา/อัลติ -2)</span>
          </div>
        </div>
      )}
      {snap.starlightPrisonHeroId && (
        <div className="pointer-events-none absolute top-[148px] right-12 left-12 z-20 flex justify-center">
          <div className="flex items-center gap-1.5 rounded-full border border-cyan-300/80 bg-cyan-950/92 px-3 py-0.5 text-[9.5px] leading-relaxed font-black text-cyan-100">
            <span>💎 ผนึกเพชรดารา ({CHARACTER_MAP[snap.starlightPrisonHeroId]?.name}): ทำปฏิกิริยาธาตุอีก {snap.starlightPrisonBreaksLeft ?? 1} ครั้ง!</span>
          </div>
        </div>
      )}

      {/* Boss Charging / Alert Banner (Floating Top-Center when active) */}
      {activeBoss && activeBoss.chargingUltimate && (
        <div className="pointer-events-none absolute top-[122px] right-12 left-12 z-20 flex justify-center">
          <div className="flex items-center gap-1.5 rounded-full border border-rose-400/70 bg-rose-950/85 px-3 py-1 text-[10px] font-black text-rose-100 shadow-[0_0_16px_rgba(244,63,94,0.45)]">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            <span className="truncate">
              {activeBoss.nameTh} กำลังชาร์จท่าใหญ่! ทำลายเกราะ (Toughness) ด่วน!
            </span>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* LAYER 3: COMPACT QUICK ACCESS RAIL (Event + Festival + Grid Hub) */}
      {/* ================================================================ */}
      <div className="absolute top-[134px] right-2.5 z-20 flex flex-col items-center gap-2">
        {/* [ศูนย์บัญชาการ] 3-Column Command Grid Hub Button */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setShowCommandHub(true);
          }}
          className="group relative flex cursor-pointer flex-col items-center active:scale-95"
          title="ศูนย์บัญชาการ (รวมทุกโหมดและระบบจัดการในรูปแบบตาราง 3 คอลัมน์)"
          aria-label="ศูนย์บัญชาการ"
        >
          <div
            className={`relative flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-cyan-300/85 bg-gradient-to-br from-indigo-700/90 via-sky-700/85 to-cyan-700/90 text-white transition-transform group-hover:scale-105 ${
              isLowGfx ? '' : 'shadow-[0_0_18px_rgba(56,189,248,0.55)]'
            }`}
          >
            <LayoutGrid className="h-5 w-5" />
            {(claimableQuestCount > 0 || unreadOrUnclaimedMailCount > 0 || canClaimDailyFreeSupply) && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[8.5px] font-black text-white ring-2 ring-slate-950">
                {claimableQuestCount + unreadOrUnclaimedMailCount + (canClaimDailyFreeSupply ? 1 : 0)}
              </span>
            )}
          </div>
          <span className="mt-0.5 rounded-full border border-cyan-300/45 bg-slate-950/90 px-1.5 py-0.2 text-[9px] leading-relaxed font-black text-cyan-200 shadow">
            เมนูรวม
          </span>
        </button>

        {/* Unified [กิจกรรม] Glowing Gift Box Button */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            openEventsHub(defaultEventsTab);
          }}
          className="group relative flex cursor-pointer flex-col items-center active:scale-95"
          title="ศูนย์รวมกิจกรรม (ของขวัญ 5★, ล็อกอิน 7 วัน, เส้นทางผู้พิชิต, ทดลองตัวละคร, กรอกโค้ด)"
          aria-label="ศูนย์รวมกิจกรรม"
        >
          <div
            className={`relative flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-500/85 via-amber-600/80 to-orange-600/85 text-white transition-transform group-hover:scale-105 ${
              isLowGfx ? '' : 'shadow-[0_0_18px_rgba(251,191,36,0.6)]'
            }`}
          >
            <Gift className={`h-4.5 w-4.5 ${eventsHubBadgeCount > 0 && !isLowGfx ? 'animate-chest-wiggle' : ''}`} />
            {eventsHubBadgeCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[8.5px] font-black text-white ring-2 ring-slate-950">
                {eventsHubBadgeCount}
              </span>
            )}
          </div>
          <span className="mt-0.5 rounded-full border border-amber-300/40 bg-slate-950/90 px-1.5 py-0.2 text-[9px] leading-relaxed font-black text-amber-200 shadow">
            กิจกรรม
          </span>
        </button>

        {/* [เทศกาล] Full-Screen Event Hub (Match-3, 7-Day, Shop, Astral Pass) */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            openEventCenter();
          }}
          className="group relative flex cursor-pointer flex-col items-center active:scale-95"
          title="ศูนย์รวมกิจกรรมเทศกาล (อัญมณีดาราจักร Match-3, เช็กอิน 7 วัน, ร้านเทศกาล, Astral Pass)"
          aria-label="ศูนย์รวมกิจกรรมเทศกาล"
        >
          <div
            className={`relative flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-fuchsia-300/80 bg-gradient-to-br from-fuchsia-600/85 via-violet-600/80 to-indigo-700/85 text-white transition-transform group-hover:scale-105 ${
              isLowGfx ? '' : 'shadow-[0_0_16px_rgba(232,121,249,0.55)]'
            }`}
          >
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <span className="mt-0.5 rounded-full border border-fuchsia-300/45 bg-slate-950/90 px-1.5 py-0.2 text-[9px] leading-relaxed font-black text-fuchsia-200 shadow">
            เทศกาล
          </span>
        </button>

        {/* Quick Dispatch 2h */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            runQuickDispatch();
          }}
          className="group relative flex cursor-pointer flex-col items-center active:scale-95"
          title={quickCost === 0 ? 'เร่งฟาร์ม 2 ชม. (ฟรี!)' : `เร่งฟาร์ม 2 ชม. (${quickCost} เพชร)`}
          aria-label="เร่งฟาร์ม 2 ชั่วโมง"
        >
          <div
            className={`relative flex h-9 w-9 items-center justify-center rounded-full border text-cyan-200 shadow-lg transition-transform group-hover:scale-105 group-hover:border-cyan-300 ${glassClass}`}
          >
            <FastForward className="h-3.5 w-3.5 text-cyan-300" />
            {quickCost === 0 && (
              <span className="absolute -bottom-1 rounded-full bg-emerald-400 px-1.5 text-[7px] font-black text-slate-950">
                ฟรี
              </span>
            )}
          </div>
          <span className="mt-0.5 rounded-full bg-slate-950/85 px-1.5 text-[8.5px] leading-relaxed font-bold text-slate-200">
            เร่ง 2 ชม.
          </span>
        </button>
      </div>

      {/* ================================================================ */}
      {/* LAYER 4: FLOATING BOTTOM DOCK (AFK CHEST + 4 HERO BATTLE CARDS)  */}
      {/* ================================================================ */}
      <div
        className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 flex flex-col gap-2 px-2.5"
        style={{ paddingBottom: 'max(68px, calc(62px + env(safe-area-inset-bottom)))' }}
      >
        {/* Row A: Glowing AFK Chest (Bottom-Left) + Compact Combat Controls (Bottom-Right) */}
        <div className="flex items-end justify-between gap-2">
          {/* Bottom-Left: Glowing AFK Treasure Chest Widget */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              claimIdleChest();
            }}
            className={`pointer-events-auto relative flex cursor-pointer items-center gap-2 rounded-2xl border px-2.5 py-1.5 text-left transition-transform hover:scale-[1.02] ${
              hasIdleRewards
                ? `border-amber-300/80 shadow-[0_0_20px_rgba(251,191,36,0.35)] ${
                    isLowGfx ? 'bg-slate-950/90' : 'bg-amber-950/50 backdrop-blur-md'
                  }`
                : glassClass
            }`}
            title="แตะเพื่อรับรางวัลฟาร์มออฟไลน์ AFK"
          >
            {(hasIdleRewards || isIdleChestFull) && (
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 ring-2 ring-slate-950">
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              </span>
            )}
            <FantasyIcon
              src="/assets/ui/icon_idle_chest.png"
              alt="หีบสมบัติ AFK"
              className={`h-8 w-8 shrink-0 ${hasIdleRewards && !isLowGfx ? 'animate-chest-wiggle' : ''}`}
              fallback={<Gift className="h-6 w-6 text-amber-300" />}
            />
            <div>
              <p className="tabular-nums text-[10px] leading-snug font-black text-amber-100">
                หีบ AFK · {formatDuration(idleChest.elapsedSeconds)}
              </p>
              <p className="tabular-nums text-[9px] leading-tight text-amber-200/85">
                +{idleChest.gold.toLocaleString()} ทอง · +{idleChest.soulShards} ศิลา
              </p>
            </div>
          </button>

          {/* Compact Combat Controls (1x/2x/3x Speed / Auto-Ult / Cut-in / Pause) */}
          <div className="pointer-events-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                combatEngine.cycleCombatSpeed();
              }}
              className={`flex h-8 cursor-pointer items-center justify-center rounded-full border px-2.5 font-mono text-[10px] font-black shadow-md ${
                snap.combatSpeed === 3
                  ? 'border-amber-300 bg-amber-500/30 text-amber-100'
                  : snap.combatSpeed === 2
                    ? 'border-cyan-400/70 bg-cyan-950/75 text-cyan-200'
                    : `${glassClass} text-slate-200`
              }`}
              title="สลับความเร็วการต่อสู้ (1x / 2x / 3x)"
            >
              {snap.combatSpeed}x
            </button>
            <button
              type="button"
              onClick={() => combatEngine.toggleAutoUltimate()}
              className={`flex h-8 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[10px] font-black shadow-md ${
                snap.autoUltimate
                  ? 'border-emerald-400/60 bg-emerald-950/75 text-emerald-200'
                  : `${glassClass} text-slate-300`
              }`}
              title="สลับอัลติเมทอัตโนมัติ"
            >
              <Zap className="h-3 w-3" />
              {snap.autoUltimate ? 'AUTO' : 'MAN'}
            </button>
            <button
              type="button"
              onClick={() => combatEngine.toggleCutin()}
              className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border shadow-md ${
                snap.cutinEnabled
                  ? 'border-amber-400/60 bg-amber-950/75 text-amber-200'
                  : `${glassClass} text-slate-400`
              }`}
              title="เปิด/ปิด 2D Cut-in"
              aria-label="Toggle Cut-in"
            >
              <Film className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => combatEngine.togglePause()}
              className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border shadow-md ${
                snap.paused
                  ? 'border-rose-400/70 bg-rose-950/80 text-rose-200'
                  : `${glassClass} text-slate-200`
              }`}
              title={snap.paused ? 'เล่นต่อ' : 'หยุดชั่วคราว'}
              aria-label="Toggle Pause"
            >
              {snap.paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Row B0: Thumb-Reachable Quick Access Bar (Battle Mode Only) */}
        <div className="pointer-events-auto grid grid-cols-5 gap-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              openEventsHub(defaultEventsTab);
            }}
            className={`relative flex min-h-[30px] cursor-pointer items-center justify-center gap-1 rounded-xl border px-1.5 py-1 text-[9.5px] leading-relaxed font-black text-amber-200 transition-transform active:scale-95 ${glassClass}`}
          >
            <Gift className="h-3 w-3 text-amber-300" />
            <span className="truncate">กิจกรรม</span>
            {eventsHubBadgeCount > 0 && (
              <span className="red-dot-pulse absolute -top-1 -right-0.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-1 ring-slate-950" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveTab('summon');
            }}
            className={`relative flex min-h-[30px] cursor-pointer items-center justify-center gap-1 rounded-xl border px-1.5 py-1 text-[9.5px] leading-relaxed font-black text-violet-200 transition-transform active:scale-95 ${glassClass}`}
          >
            <Sparkles className="h-3 w-3 text-violet-300" />
            <span className="truncate">กาชา</span>
            {state.resources.summonTickets >= 10 && (
              <span className="absolute -top-1 -right-0.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-1 ring-slate-950" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveTab('characters');
            }}
            className={`flex min-h-[30px] cursor-pointer items-center justify-center gap-1 rounded-xl border px-1.5 py-1 text-[9.5px] leading-relaxed font-black text-emerald-200 transition-transform active:scale-95 ${glassClass}`}
          >
            <Users className="h-3 w-3 text-emerald-300" />
            <span className="truncate">ตัวละคร</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveTab('formation');
            }}
            className={`flex min-h-[30px] cursor-pointer items-center justify-center gap-1 rounded-xl border px-1.5 py-1 text-[9.5px] leading-relaxed font-black text-sky-200 transition-transform active:scale-95 ${glassClass}`}
          >
            <Swords className="h-3 w-3 text-sky-300" />
            <span className="truncate">จัดทีม</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowCommandHub(true);
            }}
            className={`relative flex min-h-[30px] cursor-pointer items-center justify-center gap-1 rounded-xl border border-cyan-400/55 bg-cyan-950/80 px-1.5 py-1 text-[9.5px] leading-relaxed font-black text-cyan-100 transition-transform active:scale-95`}
          >
            <LayoutGrid className="h-3 w-3 text-cyan-300" />
            <span className="truncate">เมนูรวม</span>
            {(claimableQuestCount > 0 || unreadOrUnclaimedMailCount > 0 || canClaimDailyFreeSupply) && (
              <span className="absolute -top-1 -right-0.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-1 ring-slate-950" />
            )}
          </button>
        </div>

        {/* Row B: Gold-Midnight RPG Skill Action Banner + 5 SP Orbs */}
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div
            className={`flex min-w-0 flex-1 items-center gap-1.5 rounded-full border border-amber-300/50 px-3 py-1 text-[10px] leading-snug font-semibold shadow-[0_4px_14px_rgba(0,0,0,0.45)] ${
              isLowGfx ? 'bg-[#090e1c]/95' : 'bg-[#090e1c]/75 backdrop-blur-md'
            }`}
          >
            <Sparkles className="h-3 w-3 shrink-0 text-amber-300" />
            <span className="truncate text-amber-100">
              {snap.latestActionBanner?.text ??
                `ด่าน ${stage.code} · Wave ${snap.wave} · เทิร์น ${snap.turn}`}
            </span>
          </div>

          <div
            className={`flex shrink-0 items-center gap-1 rounded-full border border-amber-300/45 px-2.5 py-1 ${
              isLowGfx ? 'bg-[#090e1c]/95' : 'bg-[#090e1c]/75 backdrop-blur-md'
            }`}
            title={`Skill Points: ${snap.sp}/${snap.maxSp}`}
          >
            <span className="text-[9px] font-black text-amber-200">SP</span>
            {Array.from({ length: snap.maxSp }).map((_, i) => (
              <span
                key={i}
                className={`h-2 w-2 rounded-full transition-all ${
                  i < snap.sp
                    ? 'bg-amber-300 shadow-[0_0_6px_rgba(251,191,36,0.9)]'
                    : 'bg-slate-700/80'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Row C: 4 Translucent Interactive Glass Hero Cards (auto-switches to bg-slate-950/85 in Low Graphics) */}
        <div className="pointer-events-auto grid grid-cols-4 gap-1.5">
          {snap.heroes.length === 0 ? (
            <button
              type="button"
              onClick={() => setStarterSelectorOpen(true)}
              className={`col-span-4 flex min-h-[64px] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-amber-400/60 px-3 py-2 text-xs font-black text-amber-200 shadow-lg transition-transform duration-150 active:scale-95 ${cardGlassClass}`}
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              แตะเพื่อเลือกตัวละคร 5★ เริ่มต้นเข้าทีม!
            </button>
          ) : (
            snap.heroes.map((h) => {
              const def = CHARACTER_MAP[h.id];
              if (!def) return null;
              const hpPct = Math.max(0, Math.min(100, Math.round((h.hp / Math.max(1, h.maxHp)) * 100)));
              const enPct = Math.max(
                0,
                Math.min(100, Math.round((h.energy / Math.max(1, h.maxEnergy)) * 100)),
              );
              const ultReady = h.alive && h.energy >= h.maxEnergy;

              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => {
                    if (ultReady) {
                      soundEngine.playClick();
                      combatEngine.triggerManualUltimate(h.id);
                    }
                  }}
                  className={`relative flex flex-col rounded-2xl border p-1.5 text-left transition-all duration-150 ${cardGlassClass} ${
                    ultReady
                      ? isLowGfx
                        ? 'cursor-pointer border-amber-300 ring-1 ring-amber-300 active:scale-95'
                        : 'cursor-pointer border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.7)] ring-1 ring-amber-300/80 active:scale-95'
                      : 'cursor-default'
                  } ${!h.alive ? 'opacity-45 grayscale' : ''}`}
                  title={
                    ultReady
                      ? `แตะเพื่อปล่อยอัลติเมท: ${def.ultimate.nameTh}`
                      : `${def.name} (${ELEMENTS[def.element].nameTh})`
                  }
                >
                  {/* Top-Right Corner: Clean Buff / Debuff Micro-Icons (zero overlap with hero name) */}
                  <div className="pointer-events-none absolute top-1 right-1 flex items-center gap-0.5">
                    {h.shieldHp > 0 && (
                      <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-sky-500/30 text-sky-300">
                        <Shield className="h-2.5 w-2.5" />
                      </span>
                    )}
                    {h.atkBuffTurns > 0 && (
                      <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-500/30 text-amber-300">
                        <ArrowUp className="h-2.5 w-2.5" />
                      </span>
                    )}
                    {h.berserkTurns > 0 && (
                      <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-orange-500/30 text-orange-300">
                        <Flame className="h-2.5 w-2.5" />
                      </span>
                    )}
                    {h.stunnedTurns > 0 && (
                      <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500/35 text-rose-300">
                        <AlertTriangle className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </div>

                  {/* Top: Circular Portrait with SVG Energy Ring (stroke-dashoffset) */}
                  <div className="flex items-center gap-1.5 pr-3">
                    <div className="relative flex h-9 w-9 shrink-0 items-center justify-center">
                      <svg
                        viewBox="0 0 40 40"
                        className={`pointer-events-none absolute inset-0 h-full w-full -rotate-90 ${
                          ultReady ? 'drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]' : ''
                        }`}
                      >
                        <circle
                          cx="20"
                          cy="20"
                          r="17"
                          fill="none"
                          stroke="rgba(15,23,42,0.85)"
                          strokeWidth="3"
                        />
                        <circle
                          cx="20"
                          cy="20"
                          r="17"
                          fill="none"
                          stroke={ultReady ? '#fde047' : '#38bdf8'}
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeDasharray="106.81"
                          strokeDashoffset={106.81 * (1 - enPct / 100)}
                          className="transition-[stroke-dashoffset] duration-200"
                        />
                      </svg>
                      <HeroPortrait
                        heroId={h.id}
                        variant="avatar"
                        className="h-7 w-7 rounded-full border border-slate-950"
                      />
                      <span
                        className={`absolute -top-0.5 -left-0.5 h-2.5 w-2.5 rounded-full border border-slate-950 ${ELEMENT_DOT_COLOR[def.element]}`}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[10px] leading-snug font-black text-white">
                        {def.name}
                      </p>
                      <p className="font-mono text-[8.5px] leading-tight text-amber-200/90">
                        Lv.{h.level}
                      </p>
                    </div>
                  </div>

                  {/* Luminous HP Bar */}
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/90">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-300 transition-all ${
                        isLowGfx ? '' : 'shadow-[0_0_6px_rgba(52,211,153,0.6)]'
                      }`}
                      style={{ width: `${hpPct}%` }}
                    />
                  </div>

                  {/* Luminous Energy Gauge */}
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/90">
                    <div
                      className={`h-full rounded-full transition-all ${
                        ultReady
                          ? `bg-gradient-to-r from-amber-300 via-yellow-100 to-amber-400 ${
                              isLowGfx ? '' : 'shadow-[0_0_8px_rgba(251,191,36,0.95)]'
                            }`
                          : `bg-gradient-to-r from-sky-500 to-cyan-300 ${
                              isLowGfx ? '' : 'shadow-[0_0_6px_rgba(56,189,248,0.65)]'
                            }`
                      }`}
                      style={{ width: `${enPct}%` }}
                    />
                  </div>

                  {/* Ult Ready Flashing Tap Prompt or Shield Value */}
                  {ultReady ? (
                    <span
                      className={`mt-1 flex items-center justify-center gap-0.5 rounded-md border border-amber-300/70 bg-gradient-to-r from-amber-400/35 to-yellow-300/30 py-0.5 text-[8px] font-black text-amber-100 ${
                        isLowGfx ? '' : 'animate-pulse'
                      }`}
                    >
                      <Zap className="h-2.5 w-2.5 text-amber-200" />
                      แตะปล่อยอัลติ!
                    </span>
                  ) : h.shieldHp > 0 ? (
                    <span className="mt-1 flex items-center justify-center gap-0.5 font-mono text-[8px] font-bold text-sky-300">
                      <Shield className="h-2.5 w-2.5" />
                      {Math.round(h.shieldHp)}
                    </span>
                  ) : (
                    <span className="mt-1 text-center font-mono text-[8px] text-slate-400">
                      EN {enPct}%
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* ================================================================ */}
      {/* MODALS & OVERLAYS                                                */}
      {/* ================================================================ */}
      <DailyQuestsModal open={showQuests} onClose={() => setShowQuests(false)} />
      <SettingsModal open={showSettings} onClose={() => setShowSettings(false)} />
      <CommandGridHubModal
        open={showCommandHub}
        onClose={() => setShowCommandHub(false)}
        onOpenQuests={() => setShowQuests(true)}
        onOpenSettings={() => setShowSettings(true)}
        claimableQuestCount={claimableQuestCount}
        eventsHubBadgeCount={eventsHubBadgeCount}
      />
      <UltimateCutinOverlay cutin={snap.activeUltimateCutin} />
    </div>
  );
}
