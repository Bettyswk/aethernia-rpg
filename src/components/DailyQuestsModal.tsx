import { Check, ClipboardList, Gift, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { DAILY_MILESTONES } from '../game/progressionCalculator';

interface DailyQuestsModalProps {
  open: boolean;
  onClose: () => void;
}

export function DailyQuestsModal({ open, onClose }: DailyQuestsModalProps) {
  const { state, claimDailyQuest, claimDailyMilestone } = useGame();
  if (!open) return null;

  const dq = state.dailyQuests;
  const questList = Object.values(dq.quests);

  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-slate-950/95 p-3 backdrop-blur-xs">
      <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-1.5">
          <ClipboardList className="h-4 w-4 text-amber-400" />
          <div>
            <h3 className="text-sm font-black text-white">ภารกิจรายวัน (Daily Quests)</h3>
            <p className="font-mono text-[9px] text-slate-400">ประจำวันที่ {dq.dateStr}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-lg bg-slate-800 p-1 text-slate-300 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* 5 Milestone Activity Chests (20, 40, 60, 80, 100 pts) */}
      <div className="mb-2.5 rounded-2xl border border-amber-500/30 bg-slate-900 p-2.5">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="font-bold text-amber-300">แต้มกิจกรรมรายวัน</span>
          <span className="font-mono font-black text-white">{dq.activityPoints} / 100 แต้ม</span>
        </div>

        <div className="mb-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all"
            style={{ width: `${Math.min(100, dq.activityPoints)}%` }}
          />
        </div>

        <div className="grid grid-cols-5 gap-1">
          {DAILY_MILESTONES.map((m) => {
            const reached = dq.activityPoints >= m.points;
            const claimed = dq.claimedMilestones.includes(m.points);
            const claimable = reached && !claimed;

            return (
              <button
                key={m.points}
                type="button"
                disabled={!claimable}
                onClick={() => claimDailyMilestone(m.points)}
                className={`flex flex-col items-center rounded-xl border p-1.5 text-center transition-all ${
                  claimed
                    ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                    : claimable
                      ? 'cursor-pointer animate-pulse border-amber-300 bg-amber-500/25 text-amber-200'
                      : 'border-slate-800 bg-slate-950 text-slate-500'
                }`}
              >
                {claimed ? <Check className="h-3.5 w-3.5" /> : <Gift className="h-3.5 w-3.5" />}
                <span className="mt-0.5 font-mono text-[10px] font-black">{m.points}</span>
                <span className="text-[8px]">
                  {m.summonTickets > 0 ? `+${m.astralGems}G+ตั๋ว` : `+${m.astralGems}G`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 6 Daily Quests List */}
      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto">
        {questList.map((q) => {
          const completed = q.progress >= q.target;
          const claimable = completed && !q.claimed;

          return (
            <div
              key={q.id}
              className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-xs ${
                q.claimed
                  ? 'border-slate-800 bg-slate-900/50 opacity-65'
                  : claimable
                    ? 'border-emerald-400/50 bg-emerald-950/25'
                    : 'border-slate-800 bg-slate-900'
              }`}
            >
              <div className="min-w-0">
                <p className="font-bold text-white">{q.titleTh}</p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                  ความคืบหน้า: {q.progress}/{q.target} · +{q.points} แต้ม · +25 EXP
                </p>
              </div>

              <button
                type="button"
                disabled={!claimable}
                onClick={() => claimDailyQuest(q.id)}
                className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[10px] font-bold ${
                  q.claimed
                    ? 'bg-slate-800 text-emerald-400'
                    : claimable
                      ? 'cursor-pointer bg-emerald-400 text-slate-950 hover:brightness-110'
                      : 'bg-slate-800 text-slate-500'
                }`}
              >
                {q.claimed ? 'รับแล้ว' : claimable ? 'รับ +20' : 'กำลังทำ'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
