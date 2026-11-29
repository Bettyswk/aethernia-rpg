import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  Crown,
  Flame,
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
import { WeeklyRaidView } from '../components/WeeklyRaidView';
import { useGame } from '../context/GameContext';
import { soundEngine } from '../utils/soundEngine';
import { ELEMENT_TH_NAME } from '../data/codex';
import { CHAPTER_BOSSES } from '../data/enemies';
import { CAMPAIGN_CHAPTERS, CAMPAIGN_STAGES, RESOURCE_DUNGEONS } from '../data/world';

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

export function AdventureView() {
  const {
    state,
    selectStage,
    challengeStageBoss,
    unlockAllChaptersForTest,
    runDungeon,
    refillDungeons,
  } = useGame();
  const [subTab, setSubTab] = useState<'campaign' | 'dungeons' | 'tower' | 'raid'>('campaign');
  const [selectedChapter, setSelectedChapter] = useState<1 | 2 | 3 | 4>(
    (CAMPAIGN_STAGES[state.currentStageIndex]?.chapter ?? 1) as 1 | 2 | 3 | 4,
  );

  const chapterMeta = CAMPAIGN_CHAPTERS.find((c) => c.chapter === selectedChapter) ?? CAMPAIGN_CHAPTERS[0];
  const chapterBoss = CHAPTER_BOSSES[selectedChapter];
  const chapterStages = CAMPAIGN_STAGES.filter((s) => s.chapter === selectedChapter);

  return (
    <div className="rpg-bg-stone flex h-full flex-col text-slate-100">
      {/* Sub-tab switcher (4 modes: Story, Dungeons, Astral Tower, Weekly Raid) */}
      <div className="grid shrink-0 grid-cols-4 gap-1 border-b border-amber-400/20 bg-[#090d16]/95 p-1.5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setSubTab('campaign');
          }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold transition-all ${
            subTab === 'campaign'
              ? 'border border-amber-400/50 bg-amber-500/20 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.2)]'
              : 'border border-slate-800 bg-slate-900/80 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Compass className="h-3.5 w-3.5" />
          เนื้อเรื่อง
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setSubTab('dungeons');
          }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold transition-all ${
            subTab === 'dungeons'
              ? 'border border-cyan-400/50 bg-cyan-500/20 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.2)]'
              : 'border border-slate-800 bg-slate-900/80 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Pickaxe className="h-3.5 w-3.5" />
          ดันเจี้ยน
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setSubTab('tower');
          }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold transition-all ${
            subTab === 'tower'
              ? 'border border-violet-400/60 bg-violet-500/20 text-violet-200 shadow-[0_0_12px_rgba(167,139,250,0.25)]'
              : 'border border-slate-800 bg-slate-900/80 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Landmark className="h-3.5 w-3.5" />
          หอคอยดารา
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setSubTab('raid');
          }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold transition-all ${
            subTab === 'raid'
              ? 'border border-rose-400/60 bg-rose-500/20 text-rose-200 shadow-[0_0_12px_rgba(244,63,94,0.25)]'
              : 'border border-slate-800 bg-slate-900/80 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Flame className="h-3.5 w-3.5" />
          บอสเรด
        </button>
      </div>

      {/* Sub-tab Content */}
      <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3">
        {subTab === 'campaign' ? (
          <>
            {/* 4 Chapter Selector Pills */}
            <div className="grid grid-cols-4 gap-1.5">
              {CAMPAIGN_CHAPTERS.map((ch) => {
                const active = selectedChapter === ch.chapter;
                const firstStageIdx = (ch.chapter - 1) * 5;
                const unlocked = state.highestUnlockedStageIndex >= firstStageIdx;
                return (
                  <button
                    key={ch.chapter}
                    type="button"
                    onClick={() => setSelectedChapter(ch.chapter)}
                    className={`cursor-pointer rounded-xl border py-1.5 text-center text-[10px] font-bold transition-all ${
                      active
                        ? 'border-amber-400 bg-amber-500/25 text-amber-200 shadow-[0_0_10px_rgba(251,191,36,0.25)]'
                        : unlocked
                          ? 'border-slate-800 bg-slate-900/80 text-slate-300'
                          : 'border-slate-800/60 bg-slate-950/70 text-slate-500'
                    }`}
                  >
                    บทที่ {ch.chapter}
                  </button>
                );
              })}
            </div>

            {/* Chapter Header Banner with Recommended Advantage Elements */}
            <div className="arcane-glass rounded-2xl p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className={`font-display text-xs font-black ${chapterMeta.accentClass}`}>
                    {chapterMeta.titleTh}
                  </h2>
                  <p className="text-[10px] text-slate-400">{chapterMeta.factionTh}</p>
                </div>
                {state.highestUnlockedStageIndex < CAMPAIGN_STAGES.length - 1 && (
                  <button
                    type="button"
                    onClick={unlockAllChaptersForTest}
                    className="flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2 py-1 text-[9px] font-bold text-cyan-300 hover:bg-cyan-500/25"
                  >
                    <Unlock className="h-3 w-3" />
                    ปลดล็อก 4 บท (Test)
                  </button>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1 text-[10px]">
                <span className="font-semibold text-slate-300">ธาตุได้เปรียบประจำบท:</span>
                {chapterBoss.weaknesses.map((w) => (
                  <span
                    key={w}
                    className="rounded-md border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-200"
                  >
                    ✦ {ELEMENT_TH_NAME[w]}
                  </span>
                ))}
              </div>
              <p className="mt-1 text-[10px] text-emerald-300">
                ของดรอปประจำบท: {chapterMeta.dropSummaryTh}
              </p>
            </div>

            {/* Connected RPG Campaign Node Map (5 Stages) */}
            <div className="relative pl-7">
              {/* Vertical Glowing Path Connector Line */}
              <div className="pointer-events-none absolute top-5 bottom-5 left-[13px] w-[2px] bg-gradient-to-b from-amber-400/80 via-amber-500/40 to-rose-500/70" />

              <div className="space-y-2.5">
                {chapterStages.map((stage) => {
                  const unlocked = stage.index <= state.highestUnlockedStageIndex;
                  const cleared = state.clearedStageCodes.includes(stage.code);
                  const isCurrent = state.currentStageIndex === stage.index;

                  return (
                    <div key={stage.id} className="relative">
                      {/* Stage Map Node Circle on the Left Path */}
                      <div
                        className={`absolute top-3.5 -left-7 flex h-7 w-7 items-center justify-center rounded-full border-2 shadow-md ${
                          stage.isChapterBoss
                            ? unlocked
                              ? 'border-amber-300 bg-gradient-to-b from-rose-500 to-amber-600 text-white shadow-[0_0_12px_rgba(244,63,94,0.7)]'
                              : 'border-slate-700 bg-slate-900 text-slate-500'
                            : cleared
                              ? 'border-emerald-300 bg-emerald-500/30 text-emerald-200'
                              : isCurrent
                                ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-[0_0_10px_rgba(251,191,36,0.75)]'
                                : unlocked
                                  ? 'border-amber-400/50 bg-slate-900 text-amber-200'
                                  : 'border-slate-800 bg-slate-950 text-slate-600'
                        }`}
                      >
                        {stage.isChapterBoss ? (
                          <Crown className="h-3.5 w-3.5" />
                        ) : cleared ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : unlocked ? (
                          <span className="font-mono text-[9px] font-black">{stage.stageInChapter}</span>
                        ) : (
                          <Lock className="h-3 w-3" />
                        )}
                      </div>

                      {/* Stage Node Card */}
                      <div
                        className={`rounded-2xl border p-3 transition-all ${
                          stage.isChapterBoss
                            ? unlocked
                              ? 'arcane-glass border-rose-400/55 shadow-[0_0_18px_rgba(244,63,94,0.16)]'
                              : 'border-slate-800/70 bg-slate-950/60 opacity-60'
                            : isCurrent
                              ? 'arcane-glass border-amber-400/65'
                              : unlocked
                                ? 'border-slate-800 bg-slate-900/80'
                                : 'border-slate-800/60 bg-slate-950/60 opacity-60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-black ${
                                stage.isChapterBoss
                                  ? 'bg-rose-500/30 text-rose-200'
                                  : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {stage.code}
                            </span>
                            <h3 className="text-xs font-bold text-white">{stage.nameTh}</h3>
                          </div>
                          <span className="tabular-nums font-mono text-[9px] text-slate-400">
                            Lv.{stage.recommendedLevel}+
                          </span>
                        </div>

                        <div className="mt-1 flex flex-wrap items-center justify-between gap-1 text-[10px]">
                          <span className="tabular-nums font-mono text-emerald-300/95">
                            +{stage.goldPerMin}G/น. · +{stage.shardsPerMin}S/น.
                          </span>
                          <span className="text-[9px] text-amber-200/80">
                            แนะนำ: {chapterBoss.weaknesses.slice(0, 2).map((w) => ELEMENT_TH_NAME[w]).join(' / ')}
                          </span>
                        </div>

                        {stage.isChapterBoss && (
                          <p className="mt-1 rounded-lg bg-rose-950/50 px-2 py-1 text-[9px] text-rose-200">
                            👑 บอส {chapterBoss.nameTh}: {chapterBoss.bossSummaryTh}
                          </p>
                        )}

                        {unlocked && (
                          <div className="mt-2 flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isCurrent}
                              onClick={() => selectStage(stage.index)}
                              className={`flex-1 rounded-xl py-1.5 text-[10px] font-bold ${
                                isCurrent
                                  ? 'border border-amber-400/40 bg-amber-500/15 text-amber-200'
                                  : 'cursor-pointer bg-slate-800 text-slate-200 hover:bg-slate-700'
                              }`}
                            >
                              {isCurrent ? 'กำลังฟาร์มด่านนี้' : 'เลือกฟาร์ม'}
                            </button>
                            <button
                              type="button"
                              onClick={() => challengeStageBoss(stage.index)}
                              className="rpg-btn-gold flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-black"
                            >
                              <Swords className="h-3 w-3" />
                              {stage.isChapterBoss ? `ท้าทาย ${stage.bossNameTh}` : 'ท้าทายบอส'}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        ) : subTab === 'dungeons' ? (
          /* 3 Resource Dungeon Cover Cards with Distinct Visual Art Themes */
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
                  {/* Decorative Cover Art Glow & Watermark */}
                  <div className={`pointer-events-none absolute -top-8 -right-8 h-28 w-28 rounded-full blur-2xl ${theme.glow}`} />
                  <Icon className={`pointer-events-none absolute right-3 bottom-12 h-16 w-16 opacity-15 ${theme.iconColor}`} />

                  <div className="relative z-10 flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl border bg-slate-950/65 backdrop-blur-xs ${theme.border} ${theme.iconColor}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-sm font-black text-white">{dungeon.nameTh}</h3>
                        <p className="text-[10px] text-slate-300/80">{dungeon.subtitleTh}</p>
                      </div>
                    </div>
                    <span className={`tabular-nums rounded-full border px-2 py-0.5 font-mono text-[10px] font-black ${theme.badge}`}>
                      {entries}/{dungeon.maxEntries} รอบ
                    </span>
                  </div>

                  <p className="relative z-10 mt-2.5 flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-950/65 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-200 backdrop-blur-xs">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                    {dungeon.rewardSummaryTh}
                  </p>

                  <button
                    type="button"
                    disabled={entries <= 0}
                    onClick={() => runDungeon(dungeon.id)}
                    className={`relative z-10 mt-2.5 w-full rounded-xl py-2.5 text-xs font-black transition-all ${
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
