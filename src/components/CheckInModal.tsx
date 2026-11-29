import { useState } from 'react';
import { CalendarCheck, CheckCircle2, Crown, Gift, Sparkles, Star, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { PLAYABLE_CHARACTERS } from '../data/characters';
import { CHECK_IN_7_DAYS } from '../game/progressionCalculator';

interface CheckInModalProps {
  open: boolean;
  onClose: () => void;
}

export function CheckInModal({ open, onClose }: CheckInModalProps) {
  const { state, effectiveDateStr, canClaimCheckInToday, nextCheckInDay, claimCheckInDay } = useGame();
  const [selectingDay7Hero, setSelectingDay7Hero] = useState(false);

  if (!open) return null;

  const days1to6 = CHECK_IN_7_DAYS.slice(0, 6);
  const day7 = CHECK_IN_7_DAYS[6];
  const day7Claimed = state.checkIn.claimedDays.includes(7);
  const day7Claimable = canClaimCheckInToday && nextCheckInDay === 7;

  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-[#070a12]/95 p-3 backdrop-blur-md">
      <div className="mb-2.5 flex items-center justify-between border-b border-amber-400/30 pb-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-400/50 bg-amber-500/20 text-amber-300">
            <CalendarCheck className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-sm font-black text-amber-300">กิจกรรมล็อกอินต้อนรับ 7 วัน</h3>
            <p className="tabular-nums font-mono text-[9px] text-slate-400">
              วันที่ระบบ: {effectiveDateStr} · รับแล้ว {state.checkIn.claimedDays.length}/7 วัน
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectingDay7Hero(false);
            onClose();
          }}
          className="cursor-pointer rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {selectingDay7Hero ? (
        <div className="flex min-h-0 flex-1 flex-col">
          <p className="arcane-glass mb-2 rounded-xl border-amber-300/60 p-2.5 text-center text-xs font-bold text-amber-200">
            ✦ รางวัลวันที่ 7: เลือกตัวละครหลัก 5★ ฟรี 1 ตัว! (หากมีแล้วรับ Eidolon +1) ✦
          </p>
          <div className="grid min-h-0 flex-1 grid-cols-2 gap-2 overflow-y-auto">
            {PLAYABLE_CHARACTERS.map((char) => (
              <button
                key={char.id}
                type="button"
                onClick={() => {
                  claimCheckInDay(7, char.id);
                  setSelectingDay7Hero(false);
                }}
                className="arcane-glass flex cursor-pointer items-center gap-2 rounded-xl p-2.5 text-left transition-all hover:border-amber-300"
              >
                <span
                  className="shimmer-5star flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[10px] font-black text-slate-950"
                  style={{ backgroundColor: char.cssColor }}
                >
                  5★
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">{char.name}</p>
                  <p className="text-[9px] text-amber-300">
                    E{state.heroEidolons[char.id] ?? 0} · {char.elementLabelTh}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col justify-between gap-2.5 overflow-y-auto">
          {/* Days 1-6 in a clean 2x3 Grid */}
          <div className="grid grid-cols-2 gap-2">
            {days1to6.map((item) => {
              const claimed = state.checkIn.claimedDays.includes(item.day);
              const isTodayTarget = canClaimCheckInToday && nextCheckInDay === item.day;

              return (
                <div
                  key={item.day}
                  className={`flex flex-col justify-between rounded-2xl border p-2.5 transition-all ${
                    claimed
                      ? 'border-emerald-500/40 bg-emerald-950/25 opacity-75'
                      : isTodayTarget
                        ? 'arcane-glass border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.25)]'
                        : 'border-slate-800 bg-slate-900/80'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-black text-amber-300">{item.titleTh}</span>
                      {claimed && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                    </div>
                    <p className="mt-1 text-[10px] leading-snug text-slate-200">{item.descTh}</p>
                  </div>

                  <button
                    type="button"
                    disabled={!isTodayTarget}
                    onClick={() => claimCheckInDay(item.day)}
                    className={`mt-2 flex w-full items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-bold ${
                      claimed
                        ? 'bg-slate-800/80 text-emerald-400'
                        : isTodayTarget
                          ? 'cursor-pointer bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 shadow'
                          : 'bg-slate-800/70 text-slate-500'
                    }`}
                  >
                    {claimed ? 'รับแล้ว' : isTodayTarget ? <><Gift className="h-3 w-3" /> รับรางวัล</> : 'รอวันถัดไป'}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Day 7: Heroic Full-Width Golden Shimmer Card (Free 5★ Selector) */}
          <div
            className={`shimmer-5star relative overflow-hidden rounded-2xl border-2 p-3.5 shadow-2xl ${
              day7Claimed
                ? 'border-emerald-400/60 bg-emerald-950/35'
                : 'border-amber-300 bg-gradient-to-r from-amber-900/75 via-yellow-900/55 to-orange-950/75 shadow-[0_0_28px_rgba(251,191,36,0.35)]'
            }`}
          >
            <Crown className="pointer-events-none absolute -right-3 -bottom-3 h-20 w-20 text-amber-300/15" />

            <div className="relative z-10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-amber-200 bg-gradient-to-b from-amber-300 to-orange-500 text-slate-950 shadow-lg">
                  <Star className="h-5 w-5 fill-slate-950" />
                  <span className="font-mono text-[9px] font-black">5★</span>
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/25 px-2 py-0.5 text-[9px] font-black text-amber-200">
                    <Sparkles className="h-2.5 w-2.5" />
                    รางวัลใหญ่ · วันที่ 7
                  </span>
                  <h4 className="font-display mt-0.5 text-sm font-black text-white">
                    กล่องเลือกตัวละครหลัก 5★ ฟรี!
                  </h4>
                  <p className="text-[10px] text-amber-100/90">{day7.descTh}</p>
                </div>
              </div>

              <button
                type="button"
                disabled={!day7Claimable}
                onClick={() => setSelectingDay7Hero(true)}
                className={`shrink-0 rounded-xl px-3 py-2 text-[11px] font-black ${
                  day7Claimed
                    ? 'bg-emerald-500/25 text-emerald-300'
                    : day7Claimable
                      ? 'animate-arcane-pulse cursor-pointer bg-amber-300 text-slate-950 shadow-lg'
                      : 'border border-amber-300/30 bg-slate-950/60 text-amber-200/70'
                }`}
              >
                {day7Claimed ? 'รับแล้ว' : day7Claimable ? 'เลือก 5★!' : 'วันที่ 7'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
