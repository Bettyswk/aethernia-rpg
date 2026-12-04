import { useSyncExternalStore } from 'react';
import { Award, Flame, Gem, Sparkles, Swords, Trophy, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  DRAGON_RAID_MAX_TURNS,
  DRAGON_RANK_TIERS,
  evaluateDragonRank,
  MAX_DRAGON_RAID_DAILY_ENTRIES,
} from '../data/dragonRaid';
import { audioEngine } from '../utils/audioEngine';
import { performanceSettings } from '../utils/performanceSettings';

export function AstralDragonRaidModal() {
  const {
    state,
    effectiveDateStr,
    dragonRaidOpen,
    closeDragonRaid,
    startDragonRaid,
  } = useGame();

  const perf = useSyncExternalStore(performanceSettings.subscribe, performanceSettings.getSnapshot);
  const blurCls = perf.graphicsQuality === 'low' ? '' : 'backdrop-blur-md';

  if (!dragonRaidOpen) return null;

  const usedToday =
    state.dragonRaidDate === effectiveDateStr ? (state.dragonRaidEntriesToday ?? 0) : 0;
  const remainingEntries = Math.max(0, MAX_DRAGON_RAID_DAILY_ENTRIES - usedToday);
  const bestDmg = state.highestDragonDamage ?? 0;
  const bestRank = evaluateDragonRank(bestDmg);

  return (
    <div className={`absolute inset-0 z-50 flex flex-col bg-[#060910]/94 p-2.5 text-slate-100 ${blurCls}`}>
      <div className="rpg-bg-astral rpg-panel-ornate flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border-amber-300/55 p-3.5 shadow-[0_0_32px_rgba(251,191,36,0.22)]">
        {/* Header */}
        <div className="mb-2.5 flex shrink-0 items-center justify-between border-b border-amber-400/30 pb-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300/70 bg-gradient-to-br from-amber-500/30 to-rose-600/30 text-amber-200">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-sm leading-relaxed font-black text-amber-200">
                บอสโลก: มังกรดาราจักรนิรันดร์
              </h2>
              <p className="text-[10px] leading-relaxed text-slate-300">
                Astral Dragon Raid · HP ไม่จำกัดภายใน {DRAGON_RAID_MAX_TURNS} เทิร์น
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playUiTap();
              closeDragonRaid();
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-300 hover:text-white"
            aria-label="ปิดหน้าบอสโลก"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-0.5">
          {/* Boss Hero Banner */}
          <div className="relative overflow-hidden rounded-2xl border border-amber-400/50 bg-gradient-to-br from-[#1d0f2e] via-[#121629] to-[#241608] p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-amber-300/60 bg-slate-950/80 p-1">
                <img
                  src="./assets/enemies/boss_astral_dragon.png"
                  alt="มังกรดาราจักรนิรันดร์"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/60 bg-amber-500/20 px-2 py-0.5 text-[9px] leading-relaxed font-black text-amber-200">
                  ✦ แพ้ทาง: แสง / น้ำแข็ง / ไฟ
                </span>
                <p className="mt-1 text-xs leading-relaxed font-black text-white">
                  สถิติดาเมจสูงสุดของคุณ
                </p>
                <div className="mt-0.5 flex items-center gap-2">
                  <span className="font-mono text-base font-black text-amber-300">
                    {bestDmg.toLocaleString()}
                  </span>
                  <span
                    className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-black ${bestRank.badgeClass}`}
                  >
                    Rank {bestRank.rank}
                  </span>
                </div>
                <p className="mt-1 flex items-center gap-2 text-[9.5px] leading-relaxed text-slate-300">
                  <span className="flex items-center gap-1 text-emerald-300">
                    <Award className="h-3 w-3" /> แต้มเกียรติยศ: {(state.honorPoints ?? 0).toLocaleString()}
                  </span>
                  <span className="font-mono text-cyan-300">
                    สิทธิ์วันนี้: {remainingEntries}/{MAX_DRAGON_RAID_DAILY_ENTRIES}
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={remainingEntries <= 0}
              onClick={() => {
                audioEngine.playUiTap();
                startDragonRaid();
              }}
              className={`mt-3 flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs leading-relaxed font-black transition-all active:scale-95 ${
                remainingEntries > 0
                  ? 'rpg-btn-gold cursor-pointer'
                  : 'cursor-not-allowed border border-slate-800 bg-slate-900 text-slate-500'
              }`}
            >
              <Swords className="h-4 w-4" />
              {remainingEntries > 0
                ? `เข้าท้าทายบอสโลก (${DRAGON_RAID_MAX_TURNS} เทิร์น · เหลือ ${remainingEntries}/${MAX_DRAGON_RAID_DAILY_ENTRIES})`
                : 'ใช้สิทธิ์ครบ 2 ครั้งของวันนี้แล้ว (รีเซ็ตวันพรุ่งนี้)'}
            </button>
          </div>

          {/* Rank D -> SSS Rewards Table */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/85 p-3">
            <p className="mb-2 flex items-center gap-1.5 text-[11px] leading-relaxed font-black text-amber-300">
              <Trophy className="h-3.5 w-3.5" />
              ระดับรางวัลตามดาเมจรวม (Rank D – SSS)
            </p>
            <div className="space-y-1.5">
              {[...DRAGON_RANK_TIERS].reverse().map((tier) => {
                const reached = bestDmg >= tier.minDamage && bestDmg > 0;
                return (
                  <div
                    key={tier.rank}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-[10px] ${
                      reached
                        ? 'border-amber-300/45 bg-amber-950/25'
                        : 'border-slate-800/90 bg-slate-900/65'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-6 min-w-[34px] items-center justify-center rounded-md border px-1 font-mono text-[10px] font-black ${tier.badgeClass}`}
                      >
                        {tier.rank}
                      </span>
                      <span className="font-mono text-[10px] font-bold text-slate-200">
                        {tier.minDamage > 0 ? `${tier.minDamage.toLocaleString()}+` : 'เริ่มต้น'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[9.5px] font-bold">
                      <span className="flex items-center gap-0.5 text-violet-300">
                        <Gem className="h-2.5 w-2.5" />+{tier.astralGems}
                      </span>
                      <span className="flex items-center gap-0.5 text-cyan-300">
                        <Sparkles className="h-2.5 w-2.5" />+{tier.relicEssence}
                      </span>
                      <span className="flex items-center gap-0.5 text-emerald-300">
                        <Award className="h-2.5 w-2.5" />+{tier.honorPoints}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
