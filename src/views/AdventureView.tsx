import { useMemo, useState, useSyncExternalStore } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Crown,
  Flame,
  Gem,
  Gift,
  Landmark,
  Lock,
  Pickaxe,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Swords,
  Unlock,
} from 'lucide-react';
import { AstralTowerView } from '../components/AstralTowerView';
import { FantasyIcon } from '../components/FantasyIcon';
import { WeeklyRaidView } from '../components/WeeklyRaidView';
import { useGame } from '../context/GameContext';
import { ELEMENT_TH_NAME } from '../data/codex';
import { CHAPTER_BOSSES } from '../data/enemies';
import { UPCOMING_UI_ASSETS } from '../data/upcomingAssets';
import { CAMPAIGN_CHAPTERS, CAMPAIGN_STAGES, RESOURCE_DUNGEONS } from '../data/world';
import { performanceSettings } from '../utils/performanceSettings';
import { soundEngine } from '../utils/soundEngine';

const DUNGEON_COVER_THEMES = {
  shard_mine: {
    bg: 'from-cyan-950 via-sky-900/90 to-[#090d16]',
    border: 'border-cyan-400/45',
    glow: 'bg-cyan-400/20',
    iconColor: 'text-cyan-300',
    badge: 'bg-cyan-400/20 text-cyan-200 border-cyan-400/40',
    btn: 'from-cyan-400 to-sky-500 text-slate-950',
  },
  tome_tower: {
    bg: 'from-emerald-950 via-teal-900/90 to-[#090d16]',
    border: 'border-emerald-400/45',
    glow: 'bg-emerald-400/20',
    iconColor: 'text-emerald-300',
    badge: 'bg-emerald-400/20 text-emerald-200 border-emerald-400/40',
    btn: 'from-emerald-400 to-teal-500 text-slate-950',
  },
  relic_ruins: {
    bg: 'from-amber-950 via-violet-950/90 to-[#090d16]',
    border: 'border-amber-400/45',
    glow: 'bg-amber-400/20',
    iconColor: 'text-amber-300',
    badge: 'bg-amber-400/20 text-amber-200 border-amber-400/40',
    btn: 'from-amber-400 to-orange-500 text-slate-950',
  },
};

const CHAPTER_SHORT_NAMES: Record<1 | 2 | 3 | 4, string> = {
  1: 'สุริยันทองคำ',
  2: 'พงไพรบรรพกาล',
  3: 'นครจักรกล',
  4: 'เงาจันทรา',
};

const CHAPTER_MAP_TINT: Record<1 | 2 | 3 | 4, string> = {
  1: 'from-amber-950/55 via-amber-900/20 to-slate-950/85',
  2: 'from-emerald-950/60 via-teal-900/20 to-slate-950/85',
  3: 'from-sky-950/60 via-indigo-900/25 to-slate-950/85',
  4: 'from-fuchsia-950/60 via-rose-950/25 to-slate-950/85',
};

// Curated organic trail coordinates (% x, % y) for 5 stages per chapter on the World Map
const CHAPTER_PIN_COORDS: Record<1 | 2 | 3 | 4, { x: number; y: number }[]> = {
  1: [
    { x: 18, y: 74 },
    { x: 35, y: 58 },
    { x: 54, y: 66 },
    { x: 70, y: 46 },
    { x: 82, y: 26 },
  ],
  2: [
    { x: 20, y: 76 },
    { x: 42, y: 68 },
    { x: 30, y: 48 },
    { x: 60, y: 40 },
    { x: 80, y: 24 },
  ],
  3: [
    { x: 18, y: 70 },
    { x: 38, y: 50 },
    { x: 58, y: 62 },
    { x: 75, y: 44 },
    { x: 80, y: 22 },
  ],
  4: [
    { x: 22, y: 74 },
    { x: 44, y: 58 },
    { x: 28, y: 40 },
    { x: 62, y: 34 },
    { x: 82, y: 24 },
  ],
};

const CHAPTER_CHEST_COORDS: Record<1 | 2 | 3 | 4, { x: number; y: number }> = {
  1: { x: 22, y: 36 },
  2: { x: 74, y: 66 },
  3: { x: 24, y: 34 },
  4: { x: 72, y: 66 },
};

export function AdventureView() {
  const {
    state,
    selectStage,
    challengeStageBoss,
    unlockAllChaptersForTest,
    runDungeon,
    refillDungeons,
    claimChapterChest,
  } = useGame();
  const perf = useSyncExternalStore(performanceSettings.subscribe, performanceSettings.getSnapshot);
  const isLowGfx = perf.graphicsQuality === 'low';

  const [subTab, setSubTab] = useState<'campaign' | 'dungeons' | 'tower' | 'raid'>('campaign');
  const [selectedChapter, setSelectedChapter] = useState<1 | 2 | 3 | 4>(
    (CAMPAIGN_STAGES[state.currentStageIndex]?.chapter ?? 1) as 1 | 2 | 3 | 4,
  );
  const [focusedStageIdx, setFocusedStageIdx] = useState<number>(state.currentStageIndex);

  const chapterMeta =
    CAMPAIGN_CHAPTERS.find((c) => c.chapter === selectedChapter) ?? CAMPAIGN_CHAPTERS[0];
  const chapterBoss = CHAPTER_BOSSES[selectedChapter];
  const chapterStages = useMemo(
    () => CAMPAIGN_STAGES.filter((s) => s.chapter === selectedChapter),
    [selectedChapter],
  );

  const clearedInChapter = chapterStages.filter((s) =>
    state.clearedStageCodes.includes(s.code),
  ).length;
  const explorePct = Math.round((clearedInChapter / Math.max(1, chapterStages.length)) * 100);
  const chestClaimed = state.claimedChapterChests.includes(selectedChapter);
  const chestReady = clearedInChapter >= 3 && !chestClaimed;
  const chestGemReward = 200 + selectedChapter * 100;

  const focusedStage =
    chapterStages.find((s) => s.index === focusedStageIdx) ??
    chapterStages.find((s) => s.index === state.currentStageIndex) ??
    chapterStages[0];

  const pinCoords = CHAPTER_PIN_COORDS[selectedChapter];
  const chestCoord = CHAPTER_CHEST_COORDS[selectedChapter];

  const glassSurface = isLowGfx
    ? 'bg-slate-950/90 border-amber-300/35'
    : 'bg-slate-950/60 backdrop-blur-md border-amber-300/35';

  // Build SVG polyline string connecting the 5 stage pins in 0..100 viewBox
  const trailPoints = pinCoords.map((pt) => `${pt.x},${pt.y}`).join(' ');

  if (subTab !== 'campaign') {
    return (
      <div className="rpg-bg-stone flex h-full flex-col text-slate-100">
        {/* Back to World Map Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-amber-400/20 bg-[#090d16]/96 px-3 py-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSubTab('campaign');
            }}
            className="flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 text-xs font-black text-amber-200 hover:bg-amber-500/25"
          >
            <ArrowLeft className="h-4 w-4" />
            กลับสู่แผนที่โลก
          </button>

          <div className="flex items-center gap-1">
            {(
              [
                { id: 'dungeons', label: 'ดันเจี้ยน', activeCls: 'bg-cyan-500/25 text-cyan-200 border-cyan-400/50' },
                { id: 'tower', label: 'หอคอย', activeCls: 'bg-violet-500/25 text-violet-200 border-violet-400/50' },
                { id: 'raid', label: 'บอสเรด', activeCls: 'bg-rose-500/25 text-rose-200 border-rose-400/50' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSubTab(m.id);
                }}
                className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[10px] font-bold transition-all ${
                  subTab === m.id
                    ? m.activeCls
                    : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-mode Body */}
        <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3">
          {subTab === 'dungeons' ? (
            <>
              <div className="arcane-glass flex items-center justify-between rounded-xl px-3 py-2 text-[11px]">
                <span className="text-slate-200">รางวัลดันเจี้ยนสเกลตามด่านสูงสุดที่ปลดล็อก</span>
                <button
                  type="button"
                  onClick={refillDungeons}
                  className="flex cursor-pointer items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-[10px] font-bold text-cyan-300 hover:bg-slate-700"
                >
                  <RefreshCw className="h-3 w-3" />
                  รีเซ็ตรอบ
                </button>
              </div>

              {RESOURCE_DUNGEONS.map((dungeon) => {
                const entries = state.dungeonEntries[dungeon.id] ?? 0;
                const theme = DUNGEON_COVER_THEMES[dungeon.id];
                const Icon =
                  dungeon.id === 'shard_mine'
                    ? Pickaxe
                    : dungeon.id === 'tome_tower'
                      ? BookOpen
                      : ShieldAlert;

                return (
                  <div
                    key={dungeon.id}
                    className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br p-3.5 shadow-xl ${theme.bg} ${theme.border}`}
                  >
                    <div
                      className={`pointer-events-none absolute -top-8 -right-8 h-28 w-28 rounded-full blur-2xl ${theme.glow}`}
                    />
                    <Icon
                      className={`pointer-events-none absolute right-3 bottom-12 h-16 w-16 opacity-15 ${theme.iconColor}`}
                    />

                    <div className="relative z-10 flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-xl border bg-slate-950/65 ${theme.border} ${theme.iconColor}`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="font-display text-sm font-black text-white">
                            {dungeon.nameTh}
                          </h3>
                          <p className="text-[10px] text-slate-300/80">{dungeon.subtitleTh}</p>
                        </div>
                      </div>
                      <span
                        className={`tabular-nums rounded-full border px-2 py-0.5 font-mono text-[10px] font-black ${theme.badge}`}
                      >
                        {entries}/{dungeon.maxEntries} รอบ
                      </span>
                    </div>

                    <p className="relative z-10 mt-2.5 flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-950/65 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-200">
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                      {dungeon.rewardSummaryTh}
                    </p>

                    <button
                      type="button"
                      disabled={entries <= 0}
                      onClick={() => runDungeon(dungeon.id)}
                      className={`relative z-10 mt-2.5 min-h-[42px] w-full rounded-xl py-2.5 text-xs font-black transition-all ${
                        entries > 0
                          ? `cursor-pointer bg-gradient-to-r shadow-lg hover:brightness-110 active:scale-[0.98] ${theme.btn}`
                          : 'cursor-not-allowed bg-slate-800/80 text-slate-500'
                      }`}
                    >
                      {entries > 0 ? 'ลงดันเจี้ยนฟาร์มทันที' : 'จำนวนรอบหมดแล้ว'}
                    </button>
                  </div>
                );
              })}
            </>
          ) : subTab === 'tower' ? (
            <AstralTowerView />
          ) : (
            <WeeklyRaidView />
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // INTERACTIVE WORLD MAP (AFK Journey Style)
  // =========================================================================
  const focusedUnlocked = focusedStage.index <= state.highestUnlockedStageIndex;
  const focusedIsCurrent = focusedStage.index === state.currentStageIndex;

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#070b14] text-slate-100 select-none">
      {/* FULL-BLEED INTERACTIVE MAP VIEWPORT */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        {/* Full-Area World Map Base (object-cover) blended with Chapter Accent */}
        <img
          src={`.${UPCOMING_UI_ASSETS.worldMap}`}
          alt="Aethernia World Map"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          className="h-full w-full object-cover object-center"
        />
        <img
          src={`./assets/backgrounds/bg_chapter${selectedChapter}.png`}
          alt={chapterMeta.titleTh}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-35 mix-blend-soft-light transition-all duration-500"
        />
        <div
          className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${CHAPTER_MAP_TINT[selectedChapter]}`}
        />

        {/* Antique Parchment Inner Map Frame & Compass Lines */}
        <div className="pointer-events-none absolute inset-2 rounded-2xl border border-amber-300/35 shadow-[inset_0_0_40px_rgba(0,0,0,0.65)]" />
        <Compass className="pointer-events-none absolute right-5 bottom-24 h-24 w-24 text-amber-200/10" />

        {/* ============================================================ */}
        {/* 1. TOP-LEFT: CHAPTER TITLE + EXPLORATION % + 3 MODE SHORTCUTS */}
        {/* ============================================================ */}
        <div className="absolute top-3 right-3 left-3 z-20 flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            {/* Chapter Exploration Header Card */}
            <div className={`min-w-0 flex-1 rounded-2xl border px-3 py-2 shadow-xl ${glassSurface}`}>
              <div className="flex items-center justify-between gap-2">
                <p className="truncate font-display text-xs font-black text-amber-100">
                  {chapterMeta.titleTh}
                </p>
                <span className="shrink-0 rounded-full border border-amber-400/45 bg-amber-500/20 px-2 py-0.5 font-mono text-[9.5px] font-black text-amber-200">
                  ความคืบหน้า {explorePct}%
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-900/90">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 transition-all duration-300"
                    style={{ width: `${explorePct}%` }}
                  />
                </div>
                <span className="font-mono text-[9px] font-bold text-slate-300">
                  {clearedInChapter}/5 ด่าน
                </span>
              </div>
            </div>

            {/* Dev Test Unlock Button (kept compact) */}
            {state.highestUnlockedStageIndex < CAMPAIGN_STAGES.length - 1 && (
              <button
                type="button"
                onClick={unlockAllChaptersForTest}
                className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border text-amber-300 shadow-lg hover:border-amber-300 ${glassSurface}`}
                title="ปลดล็อกทุกบทสำหรับทดสอบ"
              >
                <Unlock className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* 3 Colorful Mode Shortcut Buttons: Dungeons, Astral Tower, Weekly Raid */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSubTab('dungeons');
              }}
              className="flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-cyan-400/55 bg-gradient-to-r from-cyan-950/90 to-sky-900/85 px-2 py-1.5 text-[10px] font-black text-cyan-100 shadow-lg transition-transform hover:scale-[1.02]"
            >
              <Pickaxe className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
              <span className="truncate">ดันเจี้ยนฟาร์ม</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSubTab('tower');
              }}
              className="flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-violet-400/55 bg-gradient-to-r from-violet-950/90 to-indigo-900/85 px-2 py-1.5 text-[10px] font-black text-violet-100 shadow-lg transition-transform hover:scale-[1.02]"
            >
              <Landmark className="h-3.5 w-3.5 shrink-0 text-violet-300" />
              <span className="truncate">หอคอยดาราจักร</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSubTab('raid');
              }}
              className="flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rose-400/55 bg-gradient-to-r from-rose-950/90 to-orange-950/85 px-2 py-1.5 text-[10px] font-black text-rose-100 shadow-lg transition-transform hover:scale-[1.02]"
            >
              <Flame className="h-3.5 w-3.5 shrink-0 text-rose-300" />
              <span className="truncate">บอสเรดรายสัปดาห์</span>
            </button>
          </div>
        </div>

        {/* ============================================================ */}
        {/* 2. CENTER MAP: DOTTED TRAIL + 5 STAGE PINS + BONUS CHEST     */}
        {/* ============================================================ */}
        <div className="absolute inset-x-0 top-[106px] bottom-[118px] z-10">
          {/* Dotted Trail SVG connecting all 5 stages */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <polyline
              points={trailPoints}
              fill="none"
              stroke="rgba(15, 23, 42, 0.75)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points={trailPoints}
              fill="none"
              stroke="#fde68a"
              strokeWidth="1.2"
              strokeDasharray="2.2 2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.92"
            />
          </svg>

          {/* Chapter Bonus Treasure Chest Pin */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              claimChapterChest(selectedChapter);
            }}
            style={{ left: `${chestCoord.x}%`, top: `${chestCoord.y}%` }}
            className={`absolute z-20 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center transition-transform hover:scale-110`}
            title={`หีบสมบัติโบนัสบทที่ ${selectedChapter}: ผ่าน 3/5 ด่านรับ +${chestGemReward} เพชรดารา`}
          >
            <div
              className={`relative flex h-11 w-11 items-center justify-center rounded-2xl border-2 shadow-xl ${
                chestClaimed
                  ? 'border-emerald-400/60 bg-slate-950/80 opacity-80'
                  : chestReady
                    ? 'border-amber-300 bg-gradient-to-br from-amber-500/80 to-orange-600/80 shadow-[0_0_22px_rgba(251,191,36,0.8)]'
                    : 'border-amber-400/45 bg-slate-950/80'
              }`}
            >
              <FantasyIcon
                src="/assets/ui/icon_idle_chest.png"
                alt="หีบโบนัสประจำบท"
                className={`h-7 w-7 ${chestReady && !isLowGfx ? 'animate-chest-wiggle' : ''}`}
                fallback={<Gift className="h-5 w-5 text-amber-300" />}
              />
              {chestReady && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-black text-white shadow">
                  !
                </span>
              )}
              {chestClaimed && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-slate-950">
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </span>
              )}
            </div>
            <span className="mt-1 rounded-full border border-amber-300/40 bg-slate-950/90 px-1.5 py-0.5 text-[8.5px] font-black text-amber-200 shadow">
              {chestClaimed ? 'รับแล้ว' : `+${chestGemReward} 💎`}
            </span>
          </button>

          {/* 5 Interactive Stage Pins */}
          {chapterStages.map((stage, idx) => {
            const coord = pinCoords[idx] ?? { x: 50, y: 50 };
            const isCleared = state.clearedStageCodes.includes(stage.code);
            const isUnlocked = stage.index <= state.highestUnlockedStageIndex;
            const isCurrent = stage.index === state.currentStageIndex;
            const isFocused = stage.index === focusedStage.index;
            const isBossNode = stage.isChapterBoss;

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setFocusedStageIdx(stage.index);
                }}
                style={{ left: `${coord.x}%`, top: `${coord.y}%` }}
                className="absolute z-20 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center transition-transform hover:scale-110"
              >
                {/* Pulsing Halo on Current Active Stage */}
                {isCurrent && !isLowGfx && (
                  <span className="pointer-events-none absolute -inset-2 animate-ping rounded-full bg-amber-400/35" />
                )}

                {isBossNode ? (
                  /* Stage 5: Boss Portrait Node */
                  <div
                    className={`relative flex h-13 w-13 items-center justify-center overflow-hidden rounded-full border-2 shadow-2xl ${
                      isFocused
                        ? 'scale-110 border-amber-300 ring-2 ring-amber-300/60'
                        : isCleared
                          ? 'border-amber-400 bg-amber-950/80'
                          : isUnlocked
                            ? 'border-rose-400 bg-rose-950/85 shadow-[0_0_20px_rgba(244,63,94,0.65)]'
                            : 'border-slate-600 bg-slate-950/90 opacity-75'
                    }`}
                  >
                    {chapterBoss.pixelSprite ? (
                      <img
                        src={
                          chapterBoss.pixelSprite.startsWith('/')
                            ? `.${chapterBoss.pixelSprite}`
                            : chapterBoss.pixelSprite
                        }
                        alt={chapterBoss.nameTh}
                        className={`pixel-canvas h-10 w-10 object-contain ${!isUnlocked ? 'grayscale opacity-50' : ''}`}
                      />
                    ) : (
                      <Crown className="h-6 w-6 text-rose-300" />
                    )}
                    <span className="absolute -top-0.5 right-0.5 rounded-full bg-rose-600 p-0.5 text-white shadow">
                      <Crown className="h-2.5 w-2.5" />
                    </span>
                    {!isUnlocked && (
                      <span className="absolute inset-0 flex items-center justify-center bg-slate-950/55">
                        <Lock className="h-4 w-4 text-slate-300" />
                      </span>
                    )}
                  </div>
                ) : (
                  /* Stage 1-4 Pin */
                  <div
                    className={`relative flex h-10 w-10 items-center justify-center rounded-full border-2 shadow-xl transition-all ${
                      isFocused ? 'scale-110 ring-2 ring-cyan-300/80' : ''
                    } ${
                      isCurrent
                        ? 'border-amber-200 bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-[0_0_18px_rgba(251,191,36,0.85)]'
                        : isCleared
                          ? 'border-amber-300 bg-amber-500/85 text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.5)]'
                          : isUnlocked
                            ? 'border-sky-300 bg-slate-900/90 text-sky-200'
                            : 'border-slate-600 bg-slate-950/90 text-slate-500'
                    }`}
                  >
                    {!isUnlocked ? (
                      <Lock className="h-4 w-4" />
                    ) : isCleared ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <Swords className="h-4 w-4" />
                    )}
                  </div>
                )}

                {/* Stage Code Label */}
                <span
                  className={`mt-1 rounded-full border px-2 py-0.5 font-mono text-[9.5px] font-black shadow ${
                    isFocused
                      ? 'border-cyan-300 bg-cyan-950/95 text-cyan-100'
                      : isCurrent
                        ? 'border-amber-300 bg-amber-950/95 text-amber-200'
                        : 'border-slate-700/80 bg-slate-950/90 text-slate-200'
                  }`}
                >
                  {stage.code}
                </span>
              </button>
            );
          })}
        </div>

        {/* ============================================================ */}
        {/* FLOATING FOCUSED STAGE ACTION CARD (Bottom of Map Canvas)    */}
        {/* ============================================================ */}
        <div className="absolute right-3 bottom-2 left-3 z-20">
          <div className={`rounded-2xl border p-2.5 shadow-2xl ${glassSurface}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="rounded-md bg-amber-400/20 px-1.5 py-0.5 font-mono text-[10px] font-black text-amber-200">
                    ด่าน {focusedStage.code}
                  </span>
                  <p className="truncate text-xs font-black text-white">{focusedStage.nameTh}</p>
                </div>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[9.5px] text-slate-300">
                  <span>แนะนำ Lv.{focusedStage.recommendedLevel}</span>
                  <span className="text-amber-300">
                    · แพ้ทาง: {chapterBoss.weaknesses.slice(0, 2).map((w) => ELEMENT_TH_NAME[w]).join(' / ')}
                  </span>
                  <span className="flex items-center gap-0.5 text-violet-300">
                    <Gem className="h-2.5 w-2.5" />+{focusedStage.firstClearReward.astralGems}
                  </span>
                </p>
              </div>

              {focusedUnlocked ? (
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    disabled={focusedIsCurrent}
                    onClick={() => selectStage(focusedStage.index)}
                    className={`min-h-[38px] rounded-xl px-2.5 text-[10px] font-bold ${
                      focusedIsCurrent
                        ? 'border border-amber-400/40 bg-amber-500/15 text-amber-200'
                        : 'cursor-pointer border border-slate-700 bg-slate-900/90 text-slate-200 hover:border-amber-300'
                    }`}
                  >
                    {focusedIsCurrent ? 'กำลังฟาร์ม' : 'ฟาร์ม'}
                  </button>
                  <button
                    type="button"
                    onClick={() => challengeStageBoss(focusedStage.index)}
                    className="rpg-btn-gold flex min-h-[38px] cursor-pointer items-center gap-1 rounded-xl px-3 text-[10px] font-black"
                  >
                    <Swords className="h-3.5 w-3.5" />
                    ท้าทายบอส
                  </button>
                </div>
              ) : (
                <span className="flex shrink-0 items-center gap-1 rounded-xl border border-slate-700 bg-slate-900/80 px-2.5 py-2 text-[10px] font-bold text-slate-400">
                  <Lock className="h-3.5 w-3.5" />
                  ยังไม่ปลดล็อก
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 3. BOTTOM REGION SELECTOR BAR (4 Horizontal Region Cards)    */}
      {/* ============================================================ */}
      <div className="shrink-0 border-t border-amber-400/25 bg-[#090d16]/96 px-2 py-2">
        <div className="grid grid-cols-4 gap-1.5">
          {CAMPAIGN_CHAPTERS.map((ch) => {
            const active = selectedChapter === ch.chapter;
            const chStages = CAMPAIGN_STAGES.filter((s) => s.chapter === ch.chapter);
            const chCleared = chStages.filter((s) =>
              state.clearedStageCodes.includes(s.code),
            ).length;
            const chPct = Math.round((chCleared / Math.max(1, chStages.length)) * 100);
            const chUnlocked = state.highestUnlockedStageIndex >= (ch.chapter - 1) * 5;

            return (
              <button
                key={ch.chapter}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedChapter(ch.chapter);
                  const firstInCh = chStages[0]?.index ?? 0;
                  setFocusedStageIdx(firstInCh);
                }}
                className={`group relative h-[54px] cursor-pointer overflow-hidden rounded-xl border text-left transition-all ${
                  active
                    ? 'border-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.4)] ring-1 ring-amber-300/60'
                    : chUnlocked
                      ? 'border-slate-700/80 opacity-85 hover:opacity-100'
                      : 'border-slate-800/80 opacity-55'
                }`}
              >
                <img
                  src={`./assets/backgrounds/bg_chapter${ch.chapter}.png`}
                  alt={ch.titleTh}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/45 to-slate-950/20" />
                <div className="absolute inset-x-1.5 bottom-1 flex flex-col">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[8.5px] font-black text-amber-300">
                      บท {ch.chapter}
                    </span>
                    <span className="font-mono text-[8.5px] font-bold text-emerald-300">
                      {chPct}%
                    </span>
                  </div>
                  <span className="truncate text-[9px] leading-tight font-bold text-white">
                    {CHAPTER_SHORT_NAMES[ch.chapter]}
                  </span>
                </div>
                {!chUnlocked && (
                  <Lock className="absolute top-1 right-1 h-3 w-3 text-slate-300 drop-shadow" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
