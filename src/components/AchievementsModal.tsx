import { useMemo, useState, useSyncExternalStore } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Gem,
  Gift,
  Sparkles,
  Star,
  Ticket,
  Trophy,
  X,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_MILESTONE_CHESTS,
  ACHIEVEMENTS_LIST,
  evaluateAchievementProgress,
  formatAchievementRewardLabel,
  type AchievementCategory,
} from '../data/achievements';
import { performanceSettings } from '../utils/performanceSettings';
import { soundEngine } from '../utils/soundEngine';

export function AchievementsModal() {
  const {
    state,
    achievementsOpen,
    closeAchievements,
    achievementProgressInput,
    totalAchievementPoints,
    unclaimedAchievementsCount,
    claimAchievement,
    claimAchievementMilestone,
    claimAllAchievements,
  } = useGame();

  const perf = useSyncExternalStore(performanceSettings.subscribe, performanceSettings.getSnapshot);
  const isLowGfx = perf.graphicsQuality === 'low';
  const [activeCategory, setActiveCategory] = useState<'all' | AchievementCategory>('all');

  const evaluatedList = useMemo(() => {
    return ACHIEVEMENTS_LIST.map((ach) => {
      const current = evaluateAchievementProgress(ach, achievementProgressInput);
      const claimed = state.claimedAchievements.includes(ach.id);
      const claimable = !claimed && current >= ach.targetCount;
      return { ach, current, claimed, claimable };
    });
  }, [achievementProgressInput, state.claimedAchievements]);

  const categoryBadgeMap = useMemo(() => {
    const counts: Record<'all' | AchievementCategory, number> = {
      all: 0,
      journey: 0,
      combat: 0,
      collection: 0,
      gacha: 0,
    };
    evaluatedList.forEach((item) => {
      if (item.claimable) {
        counts.all += 1;
        counts[item.ach.category] += 1;
      }
    });
    return counts;
  }, [evaluatedList]);

  const sortedVisible = useMemo(() => {
    const filtered =
      activeCategory === 'all'
        ? evaluatedList
        : evaluatedList.filter((item) => item.ach.category === activeCategory);

    // Sort: Claimable first (0) -> In-Progress second (1) -> Claimed last (2)
    return [...filtered].sort((a, b) => {
      const rankA = a.claimable ? 0 : a.claimed ? 2 : 1;
      const rankB = b.claimable ? 0 : b.claimed ? 2 : 1;
      if (rankA !== rankB) return rankA - rankB;
      const pctA = Math.min(1, a.current / Math.max(1, a.ach.targetCount));
      const pctB = Math.min(1, b.current / Math.max(1, b.ach.targetCount));
      return pctB - pctA;
    });
  }, [evaluatedList, activeCategory]);

  if (!achievementsOpen) return null;

  const maxMilestonePts =
    ACHIEVEMENT_MILESTONE_CHESTS[ACHIEVEMENT_MILESTONE_CHESTS.length - 1]?.points ?? 350;
  const ptsProgressPct = Math.min(100, Math.round((totalAchievementPoints / maxMilestonePts) * 100));

  const overlayClass = isLowGfx ? 'bg-slate-950/92' : 'bg-slate-950/80 backdrop-blur-sm';
  const modalShellClass = isLowGfx
    ? 'border border-amber-300/60 bg-[#090e1c]'
    : 'border border-amber-300/60 bg-gradient-to-b from-[#0d152b]/98 to-[#070b15]/98 shadow-[0_0_40px_rgba(251,191,36,0.22)] backdrop-blur-xl';

  return (
    <div
      className={`absolute inset-0 z-50 flex items-center justify-center p-2.5 text-slate-100 ${overlayClass}`}
    >
      <div
        className={`flex max-h-[88dvh] w-full max-w-[440px] flex-col overflow-hidden rounded-3xl ${modalShellClass}`}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-amber-300/25 bg-slate-950/65 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-300/60 bg-gradient-to-br from-amber-500/30 to-yellow-600/15 text-amber-300">
              <Trophy className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-display text-sm leading-relaxed font-black text-amber-200">
                หอบันทึกความสำเร็จ
              </h2>
              <p className="text-[10px] leading-snug text-slate-300">
                สะสมแต้มเกียรติยศปลดล็อกเพชรดาราและตั๋วอัญเชิญ
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              closeAchievements();
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/90 text-slate-300 hover:border-amber-300/60 hover:text-white"
            aria-label="ปิดหอบันทึกความสำเร็จ"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Top Milestone Points Bar + 4 Bonus Chests (50 / 100 / 200 / 350 pts) */}
        <div className="shrink-0 border-b border-amber-400/20 bg-slate-950/80 px-3.5 py-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-bold text-amber-200">
              <Award className="h-4 w-4 text-amber-300" />
              แต้มความสำเร็จรวม
            </span>
            <span className="font-mono text-xs font-black text-amber-300">
              {totalAchievementPoints} / {maxMilestonePts} แต้ม
            </span>
          </div>

          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-900 ring-1 ring-amber-400/25">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-300 to-emerald-400 transition-all duration-300"
              style={{ width: `${ptsProgressPct}%` }}
            />
          </div>

          <div className="mt-2.5 grid grid-cols-4 gap-1.5">
            {ACHIEVEMENT_MILESTONE_CHESTS.map((chest) => {
              const claimed = state.claimedAchievementMilestones.includes(chest.points);
              const ready = totalAchievementPoints >= chest.points && !claimed;

              return (
                <button
                  key={chest.points}
                  type="button"
                  onClick={() => claimAchievementMilestone(chest.points)}
                  className={`relative flex cursor-pointer flex-col items-center rounded-xl border px-1.5 py-1.5 text-center transition-all ${
                    claimed
                      ? 'border-emerald-500/45 bg-emerald-950/35 opacity-75'
                      : ready
                        ? 'border-amber-300 bg-amber-950/55 shadow-[0_0_14px_rgba(251,191,36,0.45)]'
                        : 'border-slate-800 bg-slate-900/75'
                  }`}
                  title={`${chest.titleTh}: ${formatAchievementRewardLabel(chest.rewards)}`}
                >
                  {ready && (
                    <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-slate-950" />
                  )}
                  {claimed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  ) : (
                    <Gift
                      className={`h-4 w-4 ${
                        ready
                          ? `text-amber-300 ${isLowGfx ? '' : 'animate-chest-wiggle'}`
                          : 'text-slate-400'
                      }`}
                    />
                  )}
                  <span className="mt-0.5 font-mono text-[9.5px] font-black text-amber-200">
                    {chest.points} แต้ม
                  </span>
                  <span className="truncate text-[8.5px] text-slate-300">
                    +{chest.rewards.starGems}💎
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-amber-400/15 bg-slate-950/75 px-3 py-2">
          {ACHIEVEMENT_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            const badge = categoryBadgeMap[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveCategory(cat.id);
                }}
                className={`relative flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] leading-relaxed font-bold transition-all ${
                  active
                    ? 'border-amber-300 bg-gradient-to-r from-amber-500/30 to-amber-400/20 text-amber-100 shadow-[0_0_12px_rgba(251,191,36,0.28)]'
                    : 'border-slate-700/80 bg-slate-900/80 text-slate-300 hover:border-amber-400/40'
                }`}
              >
                <span>{cat.labelTh}</span>
                {badge > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[9px] font-black text-white">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Achievement Cards List (Claimable -> In-Progress -> Claimed) */}
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3 leading-relaxed">
          {sortedVisible.map(({ ach, current, claimed, claimable }) => {
            const clampedCur = Math.min(ach.targetCount, current);
            const pct = Math.min(100, Math.round((clampedCur / Math.max(1, ach.targetCount)) * 100));

            return (
              <div
                key={ach.id}
                className={`rounded-2xl border p-3 transition-all ${
                  claimable
                    ? 'border-amber-300 bg-gradient-to-r from-amber-950/55 to-slate-950/90 shadow-[0_0_16px_rgba(251,191,36,0.25)]'
                    : claimed
                      ? 'border-slate-800/70 bg-slate-950/50 opacity-55'
                      : 'border-slate-800 bg-slate-950/80'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-md bg-amber-500/20 px-1.5 py-0.5 font-mono text-[9px] font-black text-amber-300">
                        +{ach.points} แต้ม
                      </span>
                      <h4 className="truncate text-xs leading-relaxed font-black text-white">
                        {ach.titleTh}
                      </h4>
                    </div>
                    <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-300">
                      {ach.descTh}
                    </p>

                    {/* Progress Bar */}
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-900">
                        <div
                          className={`h-full rounded-full transition-all ${
                            claimed
                              ? 'bg-emerald-500'
                              : claimable
                                ? 'bg-gradient-to-r from-amber-400 to-yellow-200'
                                : 'bg-gradient-to-r from-sky-500 to-cyan-300'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="shrink-0 font-mono text-[10px] font-bold text-slate-300">
                        {clampedCur.toLocaleString()}/{ach.targetCount.toLocaleString()}
                      </span>
                    </div>

                    {/* Reward Pills */}
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[9.5px] font-bold">
                      {ach.rewards.starGems && (
                        <span className="flex items-center gap-0.5 rounded-md border border-violet-400/30 bg-violet-950/40 px-1.5 py-0.5 text-violet-200">
                          <Gem className="h-2.5 w-2.5" />+{ach.rewards.starGems}
                        </span>
                      )}
                      {ach.rewards.limitedTickets && (
                        <span className="flex items-center gap-0.5 rounded-md border border-amber-400/35 bg-amber-950/40 px-1.5 py-0.5 text-amber-200">
                          <Ticket className="h-2.5 w-2.5" />+{ach.rewards.limitedTickets} สุริยคราส
                        </span>
                      )}
                      {ach.rewards.standardTickets && (
                        <span className="flex items-center gap-0.5 rounded-md border border-cyan-400/35 bg-cyan-950/40 px-1.5 py-0.5 text-cyan-200">
                          <Ticket className="h-2.5 w-2.5" />+{ach.rewards.standardTickets} ดาราจักร
                        </span>
                      )}
                      {ach.rewards.starlightDust && (
                        <span className="flex items-center gap-0.5 rounded-md border border-sky-400/35 bg-sky-950/40 px-1.5 py-0.5 text-sky-200">
                          <Star className="h-2.5 w-2.5" />+{ach.rewards.starlightDust} เศษแสงดารา
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right Action Button */}
                  {claimed ? (
                    <span className="flex shrink-0 items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-950/50 px-2.5 py-2 text-[10px] font-bold text-emerald-300">
                      <Check className="h-3.5 w-3.5" /> รับแล้ว
                    </span>
                  ) : claimable ? (
                    <button
                      type="button"
                      onClick={() => claimAchievement(ach.id)}
                      className="rpg-btn-gold min-h-[40px] shrink-0 cursor-pointer rounded-xl px-3 text-[11px] font-black"
                    >
                      รับรางวัล
                    </button>
                  ) : (
                    <span className="shrink-0 rounded-xl border border-slate-800 bg-slate-900/80 px-2.5 py-2 font-mono text-[10px] font-bold text-slate-400">
                      {pct}%
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Sticky Bottom Claim All Bar */}
        <div className="shrink-0 border-t border-amber-400/20 bg-slate-950/90 px-3.5 py-2.5">
          <button
            type="button"
            disabled={unclaimedAchievementsCount === 0}
            onClick={claimAllAchievements}
            className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl text-xs font-black ${
              unclaimedAchievementsCount > 0
                ? 'rpg-btn-gold cursor-pointer'
                : 'cursor-not-allowed border border-slate-800 bg-slate-900/80 text-slate-500'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            {unclaimedAchievementsCount > 0
              ? `รับทั้งหมด (Claim All · ${unclaimedAchievementsCount} รายการ)`
              : 'ไม่มีรางวัลรอรับในขณะนี้'}
          </button>
        </div>
      </div>
    </div>
  );
}
