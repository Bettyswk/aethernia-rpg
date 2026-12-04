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
  Map as MapIcon,
  Navigation,
  Pickaxe,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Swords,
  X,
  Zap,
} from 'lucide-react';
import { AstralTowerView } from '../components/AstralTowerView';
import { BattleCanvas } from '../components/BattleCanvas';
import { FantasyIcon } from '../components/FantasyIcon';
import { McAvatar } from '../components/McAvatar';
import { WeeklyRaidView } from '../components/WeeklyRaidView';
import { useGame } from '../context/GameContext';
import { ELEMENT_TH_NAME } from '../data/codex';
import { ELEMENTS, type ElementId } from '../data/lore';
import { CHAPTER_BOSSES, type ChapterId } from '../data/enemies';
import { UPCOMING_UI_ASSETS } from '../data/upcomingAssets';
import { CAMPAIGN_CHAPTERS, CAMPAIGN_STAGES, RESOURCE_DUNGEONS } from '../data/world';
import {
  computeZoneExplorationProgress,
  explorationBridge,
  getNextZoneObjective,
  ZONE_CONFIGS,
  ZONE_H,
  ZONE_W,
} from '../game/explorationBridge';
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

const CHAPTER_SHORT_NAMES: Record<ChapterId, string> = {
  1: 'สุริยันทองคำ',
  2: 'พงไพรบรรพกาล',
  3: 'นครจักรกล',
  4: 'เงาจันทรา',
  5: 'หอคอยดารา',
  6: 'รังมังกรดารา',
  7: 'วงโคจรที่ศูนย์',
  8: 'กระจกเงากาลเวลา',
};

const CHAPTER_MAP_TINT: Record<ChapterId, string> = {
  5: 'from-indigo-950/80 via-violet-950/45 to-amber-950/55',
  6: 'from-amber-950/75 via-purple-950/55 to-slate-950/90',
  7: 'from-fuchsia-950/80 via-purple-950/60 to-amber-950/70',
  8: 'from-sky-950/80 via-indigo-950/60 to-fuchsia-950/75',
  1: 'from-amber-950/55 via-amber-900/20 to-slate-950/85',
  2: 'from-emerald-950/60 via-teal-900/20 to-slate-950/85',
  3: 'from-sky-950/60 via-indigo-900/25 to-slate-950/85',
  4: 'from-fuchsia-950/60 via-rose-950/25 to-slate-950/85',
};

const CHAPTER_PIN_COORDS: Record<ChapterId, { x: number; y: number }[]> = {
  1: [
    { x: 16, y: 78 }, { x: 30, y: 72 }, { x: 46, y: 76 }, { x: 62, y: 68 }, { x: 76, y: 60 },
    { x: 66, y: 50 }, { x: 48, y: 52 }, { x: 32, y: 44 }, { x: 54, y: 34 }, { x: 80, y: 26 },
  ],
  2: [
    { x: 18, y: 78 }, { x: 34, y: 74 }, { x: 52, y: 70 }, { x: 68, y: 64 }, { x: 78, y: 54 },
    { x: 60, y: 48 }, { x: 42, y: 52 }, { x: 26, y: 42 }, { x: 50, y: 34 }, { x: 78, y: 25 },
  ],
  3: [
    { x: 16, y: 76 }, { x: 32, y: 68 }, { x: 48, y: 72 }, { x: 66, y: 64 }, { x: 78, y: 54 },
    { x: 62, y: 46 }, { x: 44, y: 48 }, { x: 28, y: 38 }, { x: 52, y: 30 }, { x: 80, y: 24 },
  ],
  4: [
    { x: 18, y: 78 }, { x: 36, y: 70 }, { x: 54, y: 74 }, { x: 70, y: 62 }, { x: 78, y: 52 },
    { x: 60, y: 44 }, { x: 40, y: 48 }, { x: 24, y: 38 }, { x: 52, y: 32 }, { x: 80, y: 24 },
  ],
  5: [
    { x: 20, y: 78 }, { x: 36, y: 72 }, { x: 52, y: 66 }, { x: 68, y: 60 }, { x: 78, y: 50 },
    { x: 62, y: 44 }, { x: 44, y: 42 }, { x: 28, y: 34 }, { x: 54, y: 28 }, { x: 80, y: 22 },
  ],
  6: [
    { x: 18, y: 78 }, { x: 34, y: 70 }, { x: 50, y: 74 }, { x: 68, y: 64 }, { x: 78, y: 52 },
    { x: 64, y: 44 }, { x: 46, y: 46 }, { x: 28, y: 36 }, { x: 52, y: 28 }, { x: 80, y: 22 },
  ],
  7: [
    { x: 16, y: 78 }, { x: 32, y: 72 }, { x: 50, y: 68 }, { x: 68, y: 60 }, { x: 80, y: 48 },
    { x: 64, y: 40 }, { x: 46, y: 36 }, { x: 28, y: 30 }, { x: 50, y: 22 }, { x: 50, y: 12 },
  ],
  8: [
    { x: 18, y: 80 }, { x: 36, y: 74 }, { x: 54, y: 68 }, { x: 72, y: 60 }, { x: 82, y: 48 },
    { x: 66, y: 40 }, { x: 48, y: 36 }, { x: 30, y: 28 }, { x: 52, y: 20 }, { x: 50, y: 11 },
  ],
};

const CHAPTER_CHEST_COORDS: Record<ChapterId, { x: number; y: number }> = {
  1: { x: 18, y: 34 },
  2: { x: 76, y: 72 },
  3: { x: 18, y: 32 },
  4: { x: 76, y: 72 },
  5: { x: 18, y: 56 },
  6: { x: 78, y: 72 },
  7: { x: 22, y: 48 },
  8: { x: 20, y: 46 },
};

const CHAPTER_ANCHOR_COORDS: Record<ChapterId, { x: number; y: number }> = {
  1: { x: 46, y: 26 },
  2: { x: 54, y: 24 },
  3: { x: 48, y: 24 },
  4: { x: 52, y: 24 },
  5: { x: 48, y: 22 },
  6: { x: 48, y: 22 },
  7: { x: 50, y: 16 },
  8: { x: 52, y: 16 },
};

export function AdventureView() {
  const {
    state,
    activeAccount,
    selectStage,
    challengeStageBoss,
    runDungeon,
    refillDungeons,
    claimChapterChest,
    enterZoneExploration,
    engageExplorationEnemy,
    openExplorationChest,
    activateExplorationAnchor,
    activateExplorationSwitch,
    warpToAstralAnchor,
    resetZoneMonsters,
    openMcProfile,
    openLabyrinth,
    openArtifactDungeon,
    openDragonRaid,
    openParallelRift,
    setWispElement,
    activateCampfireBuff,
    buyWanderingMerchantItem,
    solveExplorationPuzzle,
    effectiveDateStr,
    showToast,
    isNightmareUnlocked,
    setCampaignDifficulty,
  } = useGame();

  const expSnap = useSyncExternalStore(explorationBridge.subscribe, explorationBridge.getSnapshot);
  const perf = useSyncExternalStore(performanceSettings.subscribe, performanceSettings.getSnapshot);
  const isLowGfx = perf.graphicsQuality === 'low';

  const [showWorldMap, setShowWorldMap] = useState(false);
  const [showWispPicker, setShowWispPicker] = useState(false);
  const [showMerchantShop, setShowMerchantShop] = useState(false);
  const [pillarStep, setPillarStep] = useState<number>(0);
  const [subTab, setSubTab] = useState<'campaign' | 'dungeons' | 'tower' | 'raid'>('campaign');
  const [selectedChapter, setSelectedChapter] = useState<ChapterId>(
    (state.exploration?.chapter ?? 1) as ChapterId,
  );
  const [focusedStageIdx, setFocusedStageIdx] = useState<number>(state.currentStageIndex);

  const glassSurface = isLowGfx
    ? 'bg-slate-950/90 border-amber-300/35'
    : 'bg-slate-950/60 backdrop-blur-md border-amber-300/35';

  // Active Exploration Zone data
  const activeZoneCfg = ZONE_CONFIGS[expSnap.chapter];
  const liveZoneProg = computeZoneExplorationProgress(
    expSnap.chapter,
    state.clearedStageCodes,
    state.exploration,
  );
  const nextZoneObjective = getNextZoneObjective(
    expSnap.chapter,
    expSnap.playerX,
    expSnap.playerY,
    state.exploration,
  );
  const hasDefeatedLiveMobs = (state.exploration?.defeatedIds ?? []).some((id) =>
    id.startsWith(`z${expSnap.chapter}_`),
  );

  // World Map Modal selected chapter data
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
  const mapZoneProg = computeZoneExplorationProgress(
    selectedChapter,
    state.clearedStageCodes,
    state.exploration,
  );
  const chestClaimed = state.claimedChapterChests.includes(selectedChapter);
  const chestReady = clearedInChapter >= 3 && !chestClaimed;
  const chestGemReward = 200 + selectedChapter * 100;
  const hasDefeatedMapMobs = (state.exploration?.defeatedIds ?? []).some((id) =>
    id.startsWith(`z${selectedChapter}_`),
  );

  const focusedStage =
    chapterStages.find((s) => s.index === focusedStageIdx) ??
    chapterStages.find((s) => s.index === state.currentStageIndex) ??
    chapterStages[0];
  const focusedUnlocked = focusedStage.index <= state.highestUnlockedStageIndex;
  const focusedIsCurrent = focusedStage.index === state.currentStageIndex;

  const pinCoords = CHAPTER_PIN_COORDS[selectedChapter];
  const chestCoord = CHAPTER_CHEST_COORDS[selectedChapter];
  const anchorCoord = CHAPTER_ANCHOR_COORDS[selectedChapter];
  const anchorSpec = ZONE_CONFIGS[selectedChapter].anchor;
  const trailPoints = pinCoords.map((pt) => `${pt.x},${pt.y}`).join(' ');

  const mcDisplayName =
    state.mcName || activeAccount?.displayName || 'ผู้จารึกแห่งเอเธอร์เนีย';

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#070b14] text-slate-100 select-none">
      {/* ================================================================ */}
      {/* LAYER 0: FULLSCREEN 2.5D WORLD EXPLORATION CANVAS (MC ONLY)      */}
      {/* ================================================================ */}
      <div className="absolute inset-0 z-0">
        <BattleCanvas mode="explore" />
      </div>

      {/* ================================================================ */}
      {/* LAYER 1: TOP-LEFT MC PROFILE CAPSULE + ZONE BADGE                */}
      {/* ================================================================ */}
      <div
        className="absolute top-0 left-2.5 z-20 flex max-w-[230px] flex-col gap-1.5"
        style={{ paddingTop: 'max(0.65rem, env(safe-area-inset-top))' }}
      >
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            openMcProfile();
          }}
          className={`flex cursor-pointer items-center gap-2 rounded-2xl border px-2 py-1.5 text-left shadow-[0_8px_24px_rgba(0,0,0,0.5)] transition-all hover:border-amber-300 active:scale-95 ${glassSurface}`}
          title="แตะเพื่อเปลี่ยนเพศตัวละครหลัก (MC ชาย/หญิง) และชื่อผู้จารึก"
        >
          <div className="relative shrink-0">
            <McAvatar
              gender={state.mcGender}
              className="h-10 w-10 rounded-xl border border-amber-300/75 shadow-[0_0_12px_rgba(251,191,36,0.35)]"
            />
            <span className="absolute -right-1 -bottom-1 rounded-md border border-amber-300/60 bg-slate-950/95 px-1 font-mono text-[8px] font-black text-amber-200">
              Lv.{state.chroniclerLevel}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] leading-snug font-black text-amber-100">
              {mcDisplayName}
            </p>
            <p className="truncate text-[9.5px] font-bold text-amber-300/90">
              {state.mcGender === 'female' ? '✦ ผู้จารึกหญิง' : '✦ ผู้จารึกชาย'} · สลับเพศ
            </p>
          </div>
        </button>

        {/* Active Zone Info Capsule */}
        <div
          className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-black text-amber-100 shadow-lg ${glassSurface}`}
        >
          <Compass className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
          <span className="truncate">{activeZoneCfg.nameTh}</span>
        </div>
      </div>

      {/* ================================================================ */}
      {/* LAYER 2: TOP-RIGHT MINI-RADAR + [แผนที่โลก] + QUEST AUTO-PATH    */}
      {/* ================================================================ */}
      <div
        className="absolute top-0 right-2.5 z-20 flex flex-col items-end gap-1.5"
        style={{ paddingTop: 'max(0.65rem, env(safe-area-inset-top))' }}
      >
        <div className="flex items-center gap-1.5">
          {/* Open World Map Popup Button */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSelectedChapter(expSnap.chapter);
              setSubTab('campaign');
              setShowWorldMap(true);
            }}
            className={`flex h-9 cursor-pointer items-center gap-1 rounded-full border border-amber-300/65 bg-amber-950/75 px-3 text-[10.5px] font-black text-amber-100 shadow-lg transition-transform hover:border-amber-200 active:scale-95 ${
              isLowGfx ? '' : 'backdrop-blur-md'
            }`}
            title="เปิดแผนที่โลกเพื่อวาร์ปข้ามโซน, ลงดันเจี้ยน, หอคอย หรือบอสเรด"
          >
            <MapIcon className="h-3.5 w-3.5 text-amber-300" />
            แผนที่โลก
          </button>

          {/* 64x64px Live Zone Mini-Radar (tap opens World Map Popup) */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSelectedChapter(expSnap.chapter);
              setSubTab('campaign');
              setShowWorldMap(true);
            }}
            className={`group relative flex h-16 w-16 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-amber-300/65 shadow-[0_0_20px_rgba(251,191,36,0.3)] transition-transform hover:scale-105 ${
              isLowGfx ? 'bg-slate-950/90' : 'bg-slate-950/65 backdrop-blur-md'
            }`}
            title="เรดาร์โซนแบบเรียลไทม์ (แตะเพื่อเปิดแผนที่โลก)"
            aria-label="เรดาร์โซน"
          >
            <svg viewBox="0 0 64 64" className="h-full w-full">
              <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(251,191,36,0.22)" strokeWidth="1" />
              <rect
                x="10"
                y="8"
                width="44"
                height="48"
                rx="4"
                fill="rgba(15,23,42,0.58)"
                stroke="rgba(251,191,36,0.45)"
                strokeWidth="1"
              />
              {/* Unclaimed Treasure Chests */}
              {activeZoneCfg.chests
                .filter((c) => !expSnap.claimedChests.includes(c.id))
                .map((c) => (
                  <rect
                    key={c.id}
                    x={10 + (c.x / ZONE_W) * 44 - 1.6}
                    y={8 + (c.y / ZONE_H) * 48 - 1.6}
                    width="3.2"
                    height="3.2"
                    rx="0.6"
                    fill={c.tier === 'precious' ? '#fde047' : '#f59e0b'}
                  />
                ))}
              {/* Astral Anchor Diamond */}
              {(() => {
                const ax = 10 + (activeZoneCfg.anchor.x / ZONE_W) * 44;
                const ay = 8 + (activeZoneCfg.anchor.y / ZONE_H) * 48;
                const unlocked = expSnap.unlockedAnchors.includes(activeZoneCfg.anchor.id);
                return (
                  <polygon
                    points={`${ax},${ay - 3} ${ax + 2.8},${ay} ${ax},${ay + 3} ${ax - 2.8},${ay}`}
                    fill={unlocked ? '#38bdf8' : '#94a3b8'}
                    stroke="#ffffff"
                    strokeWidth="0.5"
                  />
                );
              })()}
              {/* Rune Switch */}
              {!expSnap.activatedSwitches.includes(activeZoneCfg.runeSwitch.id) && (
                <circle
                  cx={10 + (activeZoneCfg.runeSwitch.x / ZONE_W) * 44}
                  cy={8 + (activeZoneCfg.runeSwitch.y / ZONE_H) * 48}
                  r="2.2"
                  fill="#c084fc"
                />
              )}
              {/* Roaming Enemies & Boss */}
              {activeZoneCfg.enemies
                .filter((e) => !expSnap.defeatedIds.includes(e.id))
                .map((e) => (
                  <circle
                    key={e.id}
                    cx={10 + (e.x / ZONE_W) * 44}
                    cy={8 + (e.y / ZONE_H) * 48}
                    r={e.isBoss ? 3.2 : 2.1}
                    fill={e.isBoss ? '#fbbf24' : '#fb7185'}
                  />
                ))}
              {/* Live MC Position Dot */}
              <circle
                cx={10 + (expSnap.playerX / ZONE_W) * 44}
                cy={8 + (expSnap.playerY / ZONE_H) * 48}
                r="3.2"
                fill="#38bdf8"
                stroke="#ffffff"
                strokeWidth="1"
              />
            </svg>
            <span className="pointer-events-none absolute bottom-1 rounded-full bg-slate-950/85 px-1.5 font-mono text-[8px] font-black text-amber-200">
              Z.{expSnap.chapter}
            </span>
          </button>
        </div>

        {/* Quest Tracker Pill (1-Tap A* Auto-Pathing) */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            if (expSnap.autoPathingActive) {
              explorationBridge.cancelAutoPath();
            } else {
              explorationBridge.requestAutoPath(
                nextZoneObjective.x,
                nextZoneObjective.y,
                nextZoneObjective.titleTh,
              );
            }
          }}
          className={`flex max-w-[205px] cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-left shadow-lg transition-all active:scale-95 ${
            expSnap.autoPathingActive
              ? 'border-cyan-300 bg-cyan-950/85 text-cyan-100 shadow-[0_0_16px_rgba(56,189,248,0.5)]'
              : `${glassSurface} text-amber-100 hover:border-amber-300`
          }`}
          title="แตะเพื่อเปิด/ปิดระบบเดินนำทางอัตโนมัติไปยังเป้าหมายถัดไป"
        >
          <Navigation
            className={`h-3.5 w-3.5 shrink-0 ${
              expSnap.autoPathingActive ? 'animate-pulse text-cyan-300' : 'text-amber-300'
            }`}
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] leading-snug font-black">
              {nextZoneObjective.titleTh}
            </p>
            <p className="truncate text-[8.5px] leading-tight text-amber-200/85">
              {expSnap.autoPathingActive
                ? '✦ กำลังเดินนำทางออโต้... (แตะยกเลิก)'
                : nextZoneObjective.subtitleTh}
            </p>
          </div>
        </button>
      </div>

      {/* ================================================================ */}
      {/* LAYER 3: CLEAN BOTTOM DOCK (INTERACT BUTTONS + ZONE PROGRESS)    */}
      {/* ================================================================ */}
      <div
        className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 flex flex-col items-center gap-2 px-3"
        style={{ paddingBottom: 'max(72px, calc(66px + env(safe-area-inset-bottom)))' }}
      >
        <div className="flex flex-wrap items-center justify-center gap-2">
          {expSnap.nearbyChest && (
            <button
              type="button"
              onClick={() => openExplorationChest(expSnap.nearbyChest!)}
              className="rpg-btn-gold pointer-events-auto flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-2xl px-5 text-xs font-black shadow-[0_0_24px_rgba(251,191,36,0.75)] active:scale-95"
            >
              <Gift className="h-4 w-4" />
              เปิดหีบ: {expSnap.nearbyChest.nameTh}
            </button>
          )}

          {expSnap.nearbySwitch && (
            <button
              type="button"
              onClick={() => activateExplorationSwitch(expSnap.nearbySwitch!)}
              className="pointer-events-auto flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-fuchsia-300 bg-gradient-to-r from-violet-700 to-fuchsia-600 px-5 text-xs font-black text-white shadow-[0_0_22px_rgba(192,132,252,0.75)] active:scale-95"
            >
              <Zap className="h-4 w-4 text-amber-200" />
              เปิดกลไกรูน: ปลดผนึกประตูบอส
            </button>
          )}

          {expSnap.nearbyAnchor && (
            <button
              type="button"
              onClick={() => activateExplorationAnchor(expSnap.nearbyAnchor!)}
              className="pointer-events-auto flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-cyan-300 bg-gradient-to-r from-sky-700 to-cyan-600 px-5 text-xs font-black text-white shadow-[0_0_22px_rgba(56,189,248,0.75)] active:scale-95"
            >
              <Sparkles className="h-4 w-4 text-amber-200" />
              {expSnap.unlockedAnchors.includes(expSnap.nearbyAnchor.id)
                ? 'ฟื้นฟูทีมที่เสาวาร์ป'
                : 'ปลดล็อกเสาวาร์ปดาราจักร'}
            </button>
          )}

          {expSnap.nearbyCampfire && (
            <button
              type="button"
              onClick={activateCampfireBuff}
              className="pointer-events-auto flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-orange-300 bg-gradient-to-r from-orange-700 to-amber-600 px-4 text-xs leading-relaxed font-black text-white shadow-[0_0_22px_rgba(251,146,60,0.7)] active:scale-95"
            >
              <Flame className="h-4 w-4 text-amber-200" />
              พักแรมแคมป์ไฟ (+15% ATK/DEF)
            </button>
          )}

          {expSnap.nearbyMerchant && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowMerchantShop(true);
              }}
              className="pointer-events-auto flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-indigo-700 to-amber-600 px-4 text-xs leading-relaxed font-black text-white shadow-[0_0_22px_rgba(251,191,36,0.65)] active:scale-95"
            >
              <Sparkles className="h-4 w-4 text-amber-200" />
              คุยกับพ่อค้าพเนจร
            </button>
          )}

          {expSnap.nearbyPillar && (
            <button
              type="button"
              onClick={() => {
                const p = expSnap.nearbyPillar!;
                if (p.index === pillarStep) {
                  if (pillarStep === 2) {
                    setPillarStep(0);
                    solveExplorationPuzzle(p.puzzleId, expSnap.chapter);
                  } else {
                    setPillarStep(pillarStep + 1);
                    soundEngine.playReward();
                    showToast(`✨ แตะ ${p.nameTh} ถูกต้อง! (${pillarStep + 1}/3 · ลำดับ: ไฟ → น้ำแข็ง → สายฟ้า)`);
                  }
                } else {
                  setPillarStep(0);
                  soundEngine.playClick();
                  showToast('รูนดับลง! คำใบ้: แตะเสาเรียงตามลำดับ ไฟ (1) → น้ำแข็ง (2) → สายฟ้า (3)');
                }
              }}
              className="pointer-events-auto flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-violet-300 bg-gradient-to-r from-violet-700 to-cyan-600 px-4 text-xs leading-relaxed font-black text-white shadow-[0_0_22px_rgba(167,139,250,0.7)] active:scale-95"
            >
              <Zap className="h-4 w-4 text-amber-200" />
              แตะ {expSnap.nearbyPillar.nameTh} ({pillarStep}/3)
            </button>
          )}

          {expSnap.nearbyEnemy && (
            <button
              type="button"
              onClick={() => engageExplorationEnemy(expSnap.nearbyEnemy!)}
              className="rpg-btn-gold pointer-events-auto flex min-h-[44px] cursor-pointer items-center gap-2 rounded-2xl px-5 text-xs font-black shadow-[0_0_24px_rgba(251,191,36,0.65)] active:scale-95"
            >
              <Swords className="h-4 w-4" />
              ท้าสู้: {expSnap.nearbyEnemy.nameTh}
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <div
            className={`rounded-full border border-amber-300/40 px-3 py-1 text-[10px] leading-relaxed font-bold text-amber-100 shadow-lg ${glassSurface}`}
          >
            ✦ สำรวจ {liveZoneProg.percent}% · หีบ {liveZoneProg.claimedChests}/{liveZoneProg.totalChests} · เสาวาร์ป{' '}
            {liveZoneProg.anchorUnlocked ? '1/1' : '0/1'}
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowWispPicker((v) => !v);
            }}
            className={`pointer-events-auto flex cursor-pointer items-center gap-1 rounded-full border border-cyan-300/55 px-2.5 py-1 text-[10px] leading-relaxed font-black text-cyan-200 shadow-lg active:scale-95 ${glassSurface}`}
            title="เปลี่ยนสี/ธาตุภูตแสงดาวติดตามตัว (+10% Gold ผจญภัย)"
          >
            <Sparkles className="h-3 w-3 text-amber-300" />
            ภูต: {ELEMENTS[state.wispElement ?? 'light'].nameTh}
          </button>
          {(state.campfireBuffBattles ?? 0) > 0 && (
            <span className="rounded-full border border-orange-400/60 bg-orange-950/85 px-2 py-0.5 font-mono text-[9.5px] font-black text-orange-200">
              🔥 บัฟ +15% ({state.campfireBuffBattles} รอบ)
            </span>
          )}
          {hasDefeatedLiveMobs && (
            <button
              type="button"
              onClick={() => resetZoneMonsters(expSnap.chapter)}
              className="pointer-events-auto flex cursor-pointer items-center gap-1 rounded-full border border-emerald-400/55 bg-emerald-950/85 px-2.5 py-1 text-[10px] font-black text-emerald-200 shadow-lg transition-transform hover:border-emerald-300 active:scale-95"
              title="รีเซ็ตมอนสเตอร์และบอสประจำโซนนี้เพื่อกลับมาฟาร์มใหม่"
            >
              <RefreshCw className="h-3 w-3" />
              รีเซ็ตมอน
            </button>
          )}
        </div>
      </div>

      {/* Starlight Wisp Element Picker Overlay */}
      {showWispPicker && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/85 p-4">
          <div className="rpg-bg-astral w-full max-w-[330px] rounded-3xl border border-cyan-300/60 p-4 shadow-2xl">
            <div className="mb-2.5 flex items-center justify-between border-b border-cyan-400/25 pb-2">
              <h3 className="font-display text-xs leading-relaxed font-black text-cyan-200">
                ✦ ภูตแสงดาวติดตามตัว (Starlight Wisp)
              </h3>
              <button
                type="button"
                onClick={() => setShowWispPicker(false)}
                className="cursor-pointer rounded-lg bg-slate-800 p-1 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-2.5 text-[10px] leading-relaxed text-slate-300">
              ภูตแสงดาวช่วยชี้ลูกศรนำทางสู่หีบที่ยังไม่เก็บ และมอบบัฟ +10% ทอง / +5% อัตราดรอปในโหมดผจญภัย
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {(Object.keys(ELEMENTS) as ElementId[]).map((el) => {
                const active = (state.wispElement ?? 'light') === el;
                return (
                  <button
                    key={el}
                    type="button"
                    onClick={() => {
                      setWispElement(el);
                      setShowWispPicker(false);
                    }}
                    className={`cursor-pointer rounded-xl border py-2 text-[10px] leading-relaxed font-black transition-all active:scale-95 ${
                      active
                        ? 'border-amber-300 bg-amber-400 text-slate-950'
                        : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-300'
                    }`}
                  >
                    {ELEMENTS[el].nameTh}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Wandering Merchant Gold Shop Overlay */}
      {showMerchantShop && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/85 p-4">
          <div className="rpg-bg-astral w-full max-w-[340px] rounded-3xl border border-amber-300/65 p-4 shadow-2xl">
            <div className="mb-2.5 flex items-center justify-between border-b border-amber-400/25 pb-2">
              <h3 className="font-display text-xs leading-relaxed font-black text-amber-200">
                🛒 พ่อค้าพเนจรประจำวัน (Gold Shop)
              </h3>
              <button
                type="button"
                onClick={() => setShowMerchantShop(false)}
                className="cursor-pointer rounded-lg bg-slate-800 p-1 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-2.5 text-[10px] leading-relaxed text-slate-300">
              สินค้าราคาพิเศษซื้อได้วันละ 1 ครั้งด้วยทอง · ทองคงเหลือ:{' '}
              <span className="font-mono font-black text-amber-300">
                {state.resources.gold.toLocaleString()}
              </span>
            </p>
            <div className="space-y-2">
              {[
                { id: 'wm_tomes', label: 'ตำราสกิล x6 (ลดพิเศษ)', cost: 600 },
                { id: 'wm_essence', label: 'ผงผลึกอาร์ติแฟกต์ x60', cost: 750 },
                { id: 'wm_gift', label: 'ของขวัญสายสัมพันธ์ x2', cost: 500 },
              ].map((offer) => {
                const bought =
                  state.wanderingMerchantDate === effectiveDateStr &&
                  (state.wanderingMerchantBoughtIds ?? []).includes(offer.id);
                return (
                  <div
                    key={offer.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/85 px-3 py-2"
                  >
                    <span className="text-[11px] leading-relaxed font-bold text-white">
                      {offer.label}
                    </span>
                    <button
                      type="button"
                      disabled={bought || state.resources.gold < offer.cost}
                      onClick={() => buyWanderingMerchantItem(offer.id)}
                      className={`shrink-0 rounded-lg px-2.5 py-1 font-mono text-[10px] font-black ${
                        bought
                          ? 'bg-slate-800 text-slate-500'
                          : state.resources.gold >= offer.cost
                            ? 'rpg-btn-gold cursor-pointer'
                            : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {bought ? 'ซื้อแล้ว' : `${offer.cost} G`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* WORLD MAP POPUP MODAL (world_map.png + Warp + Dungeons/Tower)    */}
      {/* ================================================================ */}
      {showWorldMap && (
        <div className="absolute inset-0 z-40 flex flex-col bg-[#070b14]">
          {subTab !== 'campaign' ? (
            <div className="rpg-bg-stone flex h-full flex-col text-slate-100">
              <div
                className="flex shrink-0 items-center justify-between gap-2 border-b border-amber-400/20 bg-[#090d16]/96 px-3 py-2"
                style={{ paddingTop: 'max(0.55rem, env(safe-area-inset-top))' }}
              >
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSubTab('campaign');
                  }}
                  className="flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 text-xs font-black text-amber-200 hover:bg-amber-500/25"
                >
                  <ArrowLeft className="h-4 w-4" />
                  แผนที่โลก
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
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setShowWorldMap(false);
                    }}
                    className="ml-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-300"
                    aria-label="ปิดแผนที่โลก"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div
                className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3"
                style={{ paddingBottom: 'max(80px, calc(74px + env(safe-area-inset-bottom)))' }}
              >
                {subTab === 'dungeons' ? (
                  <>
                    {/* Artifact Dungeon Entry Banner (2 Dungeons · 5 Tiers · Astral Stamina) */}
                    <div className="relative overflow-hidden rounded-2xl border border-amber-400/60 bg-gradient-to-br from-amber-950/75 via-slate-950 to-cyan-950/75 p-3.5 shadow-xl">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/60 bg-amber-400/20 px-2 py-0.5 text-[9px] leading-relaxed font-black text-amber-200">
                            ✦ ดันเจี้ยนอาร์ติแฟกต์ใหม่ · ระดับ I–V
                          </span>
                          <h3 className="mt-1 font-display text-sm leading-relaxed font-black text-white">
                            วิหารสุริยันฯ & หุบเหวเหมันต์
                          </h3>
                          <p className="text-[10px] leading-relaxed text-slate-300">
                            ฟาร์มเซ็ต Solar / Astral / Glacial / Void · การันตี 5★ ระดับ IV–V + กวาดล้างทันที
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full border border-cyan-400/50 bg-cyan-950/80 px-2 py-0.5 font-mono text-[10px] font-black text-cyan-200">
                          ⚡ {state.astralStamina ?? 120}/120
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setShowWorldMap(false);
                          openArtifactDungeon();
                        }}
                        className="rpg-btn-gold mt-2.5 min-h-[40px] w-full cursor-pointer rounded-xl py-2 text-xs leading-relaxed font-black"
                      >
                        เปิดดันเจี้ยนอาร์ติแฟกต์
                      </button>
                    </div>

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
          ) : (
            <div className="relative flex h-full flex-col overflow-hidden bg-[#070b14]">
              <div className="relative min-h-0 flex-1 overflow-hidden">
                <img
                  src={`.${UPCOMING_UI_ASSETS.worldMap}`}
                  alt="Aethernia World Map"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="h-full w-full object-cover object-center"
                />
                <img
                  src={`.${chapterMeta.backgroundImage}`}
                  alt={chapterMeta.titleTh}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-35 mix-blend-soft-light transition-all duration-500"
                />
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${CHAPTER_MAP_TINT[selectedChapter]}`}
                />
                <div className="pointer-events-none absolute inset-2 rounded-2xl border border-amber-300/35 shadow-[inset_0_0_40px_rgba(0,0,0,0.65)]" />

                {/* Top Header + Close Button + Mode Shortcuts */}
                <div
                  className="absolute top-0 right-3 left-3 z-20 flex flex-col gap-2"
                  style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className={`min-w-0 flex-1 rounded-2xl border px-3 py-2 shadow-xl ${glassSurface}`}>
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate font-display text-xs font-black text-amber-100">
                          {chapterMeta.titleTh}
                        </p>
                        <span className="shrink-0 rounded-full border border-amber-400/45 bg-amber-500/20 px-2 py-0.5 font-mono text-[9.5px] font-black text-amber-200">
                          สำรวจ {mapZoneProg.percent}%
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-900/90">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 transition-all duration-300"
                            style={{ width: `${mapZoneProg.percent}%` }}
                          />
                        </div>
                        <span className="shrink-0 font-mono text-[8.5px] font-bold text-slate-300">
                          ด่าน {mapZoneProg.clearedStages}/10 · หีบ {mapZoneProg.claimedChests}/{mapZoneProg.totalChests} · วาร์ป{' '}
                          {mapZoneProg.anchorUnlocked ? '1/1' : '0/1'}
                        </span>
                      </div>
                      {/* Normal / Nightmare Difficulty Toggle */}
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setCampaignDifficulty('normal')}
                          className={`flex-1 cursor-pointer rounded-lg border py-0.5 text-[9.5px] leading-relaxed font-black transition-all ${
                            (state.campaignDifficulty ?? 'normal') === 'normal'
                              ? 'border-amber-300 bg-amber-400 text-slate-950'
                              : 'border-slate-700 bg-slate-900/80 text-slate-300'
                          }`}
                        >
                          โหมดปกติ (60 ด่าน)
                        </button>
                        <button
                          type="button"
                          onClick={() => setCampaignDifficulty('nightmare')}
                          className={`flex-1 cursor-pointer rounded-lg border py-0.5 text-[9.5px] leading-relaxed font-black transition-all ${
                            (state.campaignDifficulty ?? 'normal') === 'nightmare'
                              ? 'border-rose-300 bg-gradient-to-r from-rose-500 to-fuchsia-600 text-white shadow'
                              : isNightmareUnlocked
                                ? 'border-rose-500/45 bg-rose-950/60 text-rose-200 hover:border-rose-300'
                                : 'border-slate-800 bg-slate-950/75 text-slate-500'
                          }`}
                        >
                          {isNightmareUnlocked ? '🔥 โหมดฝันร้าย (Nightmare)' : '🔒 ฝันร้าย (เคลียร์ 6-10)'}
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setShowWorldMap(false);
                      }}
                      className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border text-slate-200 shadow-lg hover:border-amber-300 hover:text-white ${glassSurface}`}
                      aria-label="ปิดแผนที่โลก"
                    >
                      <X className="h-4.5 w-4.5" />
                    </button>
                  </div>

                  {/* 6 Mode Shortcuts (Dungeons, Tower, Weekly Raid, Dragon World Boss, Astral Labyrinth, Parallel Rift) */}
                  <div className="grid grid-cols-3 gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setSubTab('dungeons');
                      }}
                      className="flex min-h-[34px] cursor-pointer items-center justify-center gap-1 rounded-xl border border-cyan-400/55 bg-gradient-to-r from-cyan-950/90 to-sky-900/85 px-1.5 py-1 text-[9.5px] leading-relaxed font-black text-cyan-100 shadow-lg"
                    >
                      <Pickaxe className="h-3 w-3 shrink-0 text-cyan-300" />
                      <span className="truncate">ดันเจี้ยน</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setSubTab('tower');
                      }}
                      className="flex min-h-[34px] cursor-pointer items-center justify-center gap-1 rounded-xl border border-violet-400/55 bg-gradient-to-r from-violet-950/90 to-indigo-900/85 px-1.5 py-1 text-[9.5px] leading-relaxed font-black text-violet-100 shadow-lg"
                    >
                      <Landmark className="h-3 w-3 shrink-0 text-violet-300" />
                      <span className="truncate">หอคอย</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setSubTab('raid');
                      }}
                      className="flex min-h-[34px] cursor-pointer items-center justify-center gap-1 rounded-xl border border-rose-400/55 bg-gradient-to-r from-rose-950/90 to-orange-950/85 px-1.5 py-1 text-[9.5px] leading-relaxed font-black text-rose-100 shadow-lg"
                    >
                      <Flame className="h-3 w-3 shrink-0 text-rose-300" />
                      <span className="truncate">เรดบอส</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setShowWorldMap(false);
                        openDragonRaid();
                      }}
                      className="flex min-h-[34px] cursor-pointer items-center justify-center gap-1 rounded-xl border border-amber-300/70 bg-gradient-to-r from-amber-950/90 to-rose-950/85 px-1.5 py-1 text-[9.5px] leading-relaxed font-black text-amber-100 shadow-lg"
                    >
                      <Crown className="h-3 w-3 shrink-0 text-amber-300" />
                      <span className="truncate">มังกรดารา</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setShowWorldMap(false);
                        openLabyrinth();
                      }}
                      className="flex min-h-[34px] cursor-pointer items-center justify-center gap-1 rounded-xl border border-amber-300/65 bg-gradient-to-r from-fuchsia-950/90 to-violet-900/85 px-1.5 py-1 text-[9.5px] leading-relaxed font-black text-amber-100 shadow-lg"
                    >
                      <Compass className="h-3 w-3 shrink-0 text-amber-300" />
                      <span className="truncate">เขาวงกต</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setShowWorldMap(false);
                        openParallelRift();
                      }}
                      className="flex min-h-[34px] cursor-pointer items-center justify-center gap-1 rounded-xl border border-violet-300/75 bg-gradient-to-r from-indigo-950/95 via-violet-900/90 to-purple-950/95 px-1.5 py-1 text-[9.5px] leading-relaxed font-black text-amber-200 shadow-lg"
                    >
                      <Swords className="h-3 w-3 shrink-0 text-amber-300" />
                      <span className="truncate">รอยแยก 2 ทีม</span>
                    </button>
                  </div>
                </div>

                {/* Center Map Canvas: Trail + Astral Anchor + Chest + 5 Stage Pins */}
                <div className="absolute inset-x-0 top-[112px] bottom-[108px] z-10">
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

                  {/* Astral Anchor Warp Pin */}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setShowWorldMap(false);
                      if (mapZoneProg.anchorUnlocked) {
                        warpToAstralAnchor(selectedChapter);
                      } else {
                        enterZoneExploration(selectedChapter);
                      }
                    }}
                    style={{ left: `${anchorCoord.x}%`, top: `${anchorCoord.y}%` }}
                    className="absolute z-20 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center transition-transform hover:scale-110 active:scale-95"
                    title={
                      mapZoneProg.anchorUnlocked
                        ? `วาร์ปทันทีไปยัง ${anchorSpec.nameTh}`
                        : `ยังไม่ปลดล็อก ${anchorSpec.nameTh} (แตะเพื่อเดินสำรวจโซนนี้)`
                    }
                  >
                    <div
                      className={`relative flex h-10 w-10 items-center justify-center rounded-full border-2 shadow-xl ${
                        mapZoneProg.anchorUnlocked
                          ? 'border-cyan-300 bg-gradient-to-br from-sky-500/85 to-cyan-600/85 text-white shadow-[0_0_20px_rgba(56,189,248,0.85)]'
                          : 'border-slate-500 bg-slate-950/85 text-slate-400'
                      }`}
                    >
                      <Sparkles
                        className={`h-4.5 w-4.5 ${mapZoneProg.anchorUnlocked && !isLowGfx ? 'animate-pulse' : ''}`}
                      />
                      {!mapZoneProg.anchorUnlocked && (
                        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-slate-800 text-slate-300 ring-1 ring-slate-600">
                          <Lock className="h-2.5 w-2.5" />
                        </span>
                      )}
                    </div>
                    <span
                      className={`mt-1 rounded-full border px-1.5 py-0.5 text-[8.5px] font-black shadow ${
                        mapZoneProg.anchorUnlocked
                          ? 'border-cyan-300/60 bg-cyan-950/95 text-cyan-200'
                          : 'border-slate-700 bg-slate-950/90 text-slate-400'
                      }`}
                    >
                      {mapZoneProg.anchorUnlocked ? '✦ วาร์ปดาราจักร' : 'เสาวาร์ป (ล็อก)'}
                    </span>
                  </button>

                  {/* Chapter Bonus Treasure Chest Pin */}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      claimChapterChest(selectedChapter);
                    }}
                    style={{ left: `${chestCoord.x}%`, top: `${chestCoord.y}%` }}
                    className="absolute z-20 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center transition-transform hover:scale-110"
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

                  {/* 5 Stage Pins */}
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
                        {isBossNode ? (
                          <div
                            className={`relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 shadow-2xl ${
                              isFocused
                                ? 'scale-110 border-amber-300 ring-2 ring-amber-300/60'
                                : isCleared
                                  ? 'border-amber-400 bg-amber-950/80'
                                  : isUnlocked
                                    ? 'border-rose-400 bg-rose-950/85'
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
                                className={`h-9 w-9 object-contain ${!isUnlocked ? 'grayscale opacity-50' : ''}`}
                              />
                            ) : (
                              <Crown className="h-5 w-5 text-rose-300" />
                            )}
                          </div>
                        ) : (
                          <div
                            className={`relative flex h-9 w-9 items-center justify-center rounded-full border-2 shadow-xl ${
                              isFocused ? 'scale-110 ring-2 ring-cyan-300/80' : ''
                            } ${
                              isCurrent
                                ? 'border-amber-200 bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950'
                                : isCleared
                                  ? 'border-amber-300 bg-amber-500/85 text-slate-950'
                                  : isUnlocked
                                    ? 'border-sky-300 bg-slate-900/90 text-sky-200'
                                    : 'border-slate-600 bg-slate-950/90 text-slate-500'
                            }`}
                          >
                            {!isUnlocked ? (
                              <Lock className="h-3.5 w-3.5" />
                            ) : isCleared ? (
                              <CheckCircle2 className="h-4.5 w-4.5" />
                            ) : (
                              <Swords className="h-3.5 w-3.5" />
                            )}
                          </div>
                        )}
                        <span className="mt-1 rounded-full border border-slate-700/80 bg-slate-950/90 px-2 py-0.5 font-mono text-[9px] font-black text-slate-200 shadow">
                          {stage.code}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Floating Focused Stage Action Card */}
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
                            onClick={() => {
                              setShowWorldMap(false);
                              enterZoneExploration(selectedChapter);
                            }}
                            className="flex min-h-[38px] cursor-pointer items-center gap-1 rounded-xl border border-emerald-400/50 bg-emerald-950/75 px-2.5 text-[10px] font-black text-emerald-200 hover:border-emerald-300 active:scale-95"
                          >
                            <Compass className="h-3.5 w-3.5" />
                            วาร์ปโซน
                          </button>
                          {hasDefeatedMapMobs && (
                            <button
                              type="button"
                              onClick={() => resetZoneMonsters(selectedChapter)}
                              className="flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-cyan-400/45 bg-cyan-950/75 px-2 text-cyan-200 hover:border-cyan-300 active:scale-95"
                              title={`รีเซ็ตมอนสเตอร์โซนบทที่ ${selectedChapter}`}
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={focusedIsCurrent}
                            onClick={() => {
                              selectStage(focusedStage.index);
                              setShowWorldMap(false);
                            }}
                            className={`min-h-[38px] rounded-xl px-2.5 text-[10px] font-bold ${
                              focusedIsCurrent
                                ? 'border border-amber-400/40 bg-amber-500/15 text-amber-200'
                                : 'cursor-pointer border border-slate-700 bg-slate-900/90 text-slate-200 hover:border-amber-300'
                            }`}
                          >
                            {focusedIsCurrent ? 'ฟาร์มอยู่' : 'ฟาร์ม'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowWorldMap(false);
                              challengeStageBoss(focusedStage.index);
                            }}
                            className="rpg-btn-gold flex min-h-[38px] cursor-pointer items-center gap-1 rounded-xl px-3 text-[10px] font-black"
                          >
                            <Swords className="h-3.5 w-3.5" />
                            บอส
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

              {/* 4 Bottom Region Cards (above floating BottomNavBar) */}
              <div
                className="shrink-0 border-t border-amber-400/25 bg-[#090d16]/96 px-2 pt-2"
                style={{ paddingBottom: 'max(70px, calc(66px + env(safe-area-inset-bottom)))' }}
              >
                <div className="grid grid-cols-4 gap-1.5">
                  {CAMPAIGN_CHAPTERS.map((ch) => {
                    const active = selectedChapter === ch.chapter;
                    const chStages = CAMPAIGN_STAGES.filter((s) => s.chapter === ch.chapter);
                    const chPct = computeZoneExplorationProgress(
                      ch.chapter,
                      state.clearedStageCodes,
                      state.exploration,
                    ).percent;
                    const chUnlocked = state.highestUnlockedStageIndex >= (ch.chapter - 1) * 5;

                    return (
                      <button
                        key={ch.chapter}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setSelectedChapter(ch.chapter);
                          setFocusedStageIdx(chStages[0]?.index ?? 0);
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
                          className="h-full w-full object-cover"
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
          )}
        </div>
      )}
    </div>
  );
}
