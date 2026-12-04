import { BookOpen, Clock, Coins, Flame, Gift, Package, Sparkles, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { performanceSettings } from '../utils/performanceSettings';
import { FantasyIcon } from './FantasyIcon';

export function OfflineRewardsModal() {
  const { pendingOfflinePopup, claimOfflineRewards, dismissOfflinePopup } = useGame();
  if (!pendingOfflinePopup) return null;

  const hours = Math.floor(pendingOfflinePopup.cappedMinutes / 60);
  const mins = pendingOfflinePopup.cappedMinutes % 60;
  const relicEssenceBonus = Math.max(10, Math.floor(pendingOfflinePopup.cappedMinutes * 1.5));
  const has4hBonus = pendingOfflinePopup.cappedMinutes >= 240;
  const isLowGfx = performanceSettings.getSnapshot().graphicsQuality === 'low';

  return (
    <div
      className={`absolute inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 ${
        isLowGfx ? '' : 'backdrop-blur-xs'
      }`}
    >
      <div className="w-full max-w-[360px] rounded-2xl border border-amber-300/60 bg-gradient-to-b from-[#0c1326] to-[#070b15] p-5 shadow-[0_0_32px_rgba(251,191,36,0.22)]">
        <div className="flex items-center justify-between border-b border-amber-400/25 pb-2.5">
          <div className="flex items-center gap-2">
            <FantasyIcon
              src="/assets/ui/icon_idle_chest.png"
              alt="Idle Chest"
              className="h-6 w-6"
              fallback={<Clock className="h-5 w-5 text-amber-400" />}
            />
            <div>
              <h3 className="font-display text-sm font-black leading-relaxed text-amber-300">
                {pendingOfflinePopup.sourceLabel}
              </h3>
              <p className="font-mono text-[10px] leading-relaxed text-slate-300">
                สะสม {hours} ชม. {mins} นาที (สูงสุด {Math.floor(pendingOfflinePopup.maxCapMinutes / 60)} ชม.)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissOfflinePopup}
            className="cursor-pointer rounded-lg bg-slate-800/90 p-1.5 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="my-3 grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-slate-950/80 p-2.5">
            <FantasyIcon
              src="/assets/ui/icon_gold_coin.png"
              alt="Gold"
              className="h-5 w-5"
              fallback={<Coins className="h-4 w-4 text-amber-400" />}
            />
            <div>
              <p className="text-[10px] text-slate-400">Gold</p>
              <p className="font-mono font-bold text-amber-200">+{pendingOfflinePopup.gold.toLocaleString()}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-slate-950/80 p-2.5">
            <FantasyIcon
              src="/assets/ui/icon_soul_shard.png"
              alt="Soul Shards"
              className="h-5 w-5"
              fallback={<Sparkles className="h-4 w-4 text-cyan-400" />}
            />
            <div>
              <p className="text-[10px] text-slate-400">Soul Shards</p>
              <p className="font-mono font-bold text-cyan-200">+{pendingOfflinePopup.soulShards.toLocaleString()}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-slate-950/80 p-2.5">
            <FantasyIcon
              src="/assets/ui/icon_skill_tome.png"
              alt="Skill Tomes"
              className="h-5 w-5"
              fallback={<BookOpen className="h-4 w-4 text-emerald-400" />}
            />
            <div>
              <p className="text-[10px] text-slate-400">Skill Tomes</p>
              <p className="font-mono font-bold text-emerald-200">+{pendingOfflinePopup.skillTomes}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-orange-500/30 bg-slate-950/80 p-2.5">
            <Flame className="h-4 w-4 text-orange-400" />
            <div>
              <p className="text-[10px] text-slate-400">ผงอาร์ติแฟกต์</p>
              <p className="font-mono font-bold text-orange-200">+{relicEssenceBonus.toLocaleString()}</p>
            </div>
          </div>

          <div className="col-span-2 flex items-center justify-between rounded-xl border border-violet-500/30 bg-slate-950/80 px-3 py-2">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-violet-400" />
              <span className="text-[11px] leading-relaxed text-slate-300">กล่องอุปกรณ์</span>
            </div>
            <span className="font-mono font-bold text-violet-200">+{pendingOfflinePopup.equipmentBoxes} ชิ้น</span>
          </div>
        </div>

        {has4hBonus && (
          <div className="mb-2.5 flex items-center gap-2 rounded-xl border border-amber-400/45 bg-amber-950/35 px-3 py-2 text-[11px] leading-relaxed text-amber-200">
            <Gift className="h-4 w-4 shrink-0 text-amber-300" />
            <span>โบนัสสะสม 4 ชม.+ : สุ่มรับของขวัญสายสัมพันธ์ หรือ อาวุธ 3★ ฟรี 1 ชิ้น!</span>
          </div>
        )}

        <p className="mb-3 rounded-lg bg-slate-950/80 py-1.5 text-center font-mono text-[11px] font-bold text-emerald-300">
          + {pendingOfflinePopup.chroniclerExp} Chronicler EXP
        </p>

        <button
          type="button"
          onClick={claimOfflineRewards}
          className="rpg-btn-gold min-h-[44px] w-full cursor-pointer rounded-xl py-3 text-xs font-black transition-transform duration-150 active:scale-95"
        >
          กดรับรางวัลทั้งหมด
        </button>
      </div>
    </div>
  );
}
