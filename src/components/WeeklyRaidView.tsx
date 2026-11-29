import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Gift,
  ShoppingBag,
  Sparkles,
  Swords,
  Ticket,
  Trophy,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  getRaidRankInfo,
  RAID_DIFFICULTIES,
  RAID_SCORE_MILESTONES,
  UNIVERSAL_REFINEMENT_CORE_COST,
  WEEKLY_RAID_BOSSES,
} from '../data/endgame';
import { ELEMENTS } from '../data/lore';
import { soundEngine } from '../utils/soundEngine';

export function WeeklyRaidView() {
  const {
    state,
    startWeeklyRaid,
    claimRaidScoreMilestone,
    buyUniversalRefinementCore,
    useUniversalRefinementCore,
  } = useGame();
  const [subTab, setSubTab] = useState<'raid' | 'shop'>('raid');
  const [selectedDiff, setSelectedDiff] = useState<30 | 50 | 70 | 80>(30);

  const boss = WEEKLY_RAID_BOSSES[state.endgame.raidBossIndex] ?? WEEKLY_RAID_BOSSES[0];
  const rankInfo = getRaidRankInfo(state.endgame.raidBestScore);
  const diffMeta = RAID_DIFFICULTIES.find((d) => d.level === selectedDiff) ?? RAID_DIFFICULTIES[0];

  const refinable5StarWeapons = useMemo(
    () =>
      state.equipmentBag.filter(
        (item) =>
          item.slot === 'weapon' &&
          (item.rarityStar === 5 || item.rarity === 'legendary'),
      ),
    [state.equipmentBag],
  );

  return (
    <div className="space-y-2.5">
      {/* Sub-mode switcher: Weekly Raid vs Astral Seal Shop */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setSubTab('raid');
          }}
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-black transition-all ${
            subTab === 'raid'
              ? 'border-rose-400/60 bg-rose-500/20 text-rose-200 shadow-[0_0_12px_rgba(244,63,94,0.2)]'
              : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Flame className="h-3.5 w-3.5" />
          บอสเรดรายสัปดาห์
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setSubTab('shop');
          }}
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-black transition-all ${
            subTab === 'shop'
              ? 'border-violet-400/60 bg-violet-500/20 text-violet-200 shadow-[0_0_12px_rgba(167,139,250,0.2)]'
              : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          Astral Seal Shop
        </button>
      </div>

      {subTab === 'raid' ? (
        <>
          {/* Weekly Boss Showcase Card */}
          <div className="arcane-glass relative overflow-hidden rounded-2xl border-rose-500/45 bg-gradient-to-br from-rose-950/55 via-[#130d24] to-slate-950 p-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-md bg-rose-500/25 px-1.5 py-0.5 text-[9px] font-black text-rose-200">
                    VOID RIFT RAID
                  </span>
                  <span className="rounded-md border border-slate-700 bg-slate-900/90 px-1.5 py-0.5 text-[9px] font-bold text-slate-300">
                    ธาตุ{ELEMENTS[boss.element].nameTh}
                  </span>
                </div>
                <h3 className="font-display mt-1 text-base font-black text-amber-200">
                  {boss.nameTh}
                </h3>
                <p className="text-[10px] font-semibold text-rose-200/90">{boss.titleTh}</p>
              </div>

              {/* Ticket Counter */}
              <div className="flex flex-col items-end gap-1">
                <div className="flex items-center gap-1 rounded-xl border border-amber-400/40 bg-slate-950/85 px-2.5 py-1 text-[10px] font-black text-amber-200">
                  <Ticket className="h-3.5 w-3.5 text-amber-300" />
                  ตั๋วสัปดาห์นี้: {state.endgame.raidTickets}/3
                </div>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[9px] font-black ${rankInfo.colorClass}`}
                >
                  <Trophy className="mr-0.5 inline h-2.5 w-2.5" />
                  {rankInfo.rank}
                </span>
              </div>
            </div>

            {/* Weaknesses & Mechanic */}
            <div className="mt-2 flex flex-wrap items-center gap-1 text-[9px]">
              <span className="font-bold text-slate-400">จุดอ่อน:</span>
              {boss.weaknesses.map((w) => (
                <span
                  key={w}
                  className="rounded border border-amber-400/35 bg-amber-500/15 px-1.5 py-0.5 font-bold text-amber-200"
                >
                  {ELEMENTS[w].nameTh}
                </span>
              ))}
            </div>
            <p className="mt-1.5 rounded-xl border border-slate-800/80 bg-slate-950/65 px-2.5 py-1.5 text-[10px] text-slate-300">
              {boss.mechanicSummaryTh}
            </p>

            {/* Highest Score Banner */}
            <div className="mt-2 flex items-center justify-between rounded-xl border border-amber-400/30 bg-slate-950/75 px-3 py-1.5 text-[11px]">
              <span className="font-bold text-slate-300">คะแนนสูงสุดสัปดาห์นี้</span>
              <span className="tabular-nums font-mono text-sm font-black text-amber-300">
                {state.endgame.raidBestScore.toLocaleString()} DMG
              </span>
            </div>

            {/* 4 Difficulty Levels */}
            <div className="mt-2.5">
              <p className="mb-1.5 text-[10px] font-bold text-slate-300">
                เลือกระดับความยาก (ยิ่งสูง ตัวคูณคะแนนยิ่งมาก):
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {RAID_DIFFICULTIES.map((d) => {
                  const active = selectedDiff === d.level;
                  return (
                    <button
                      key={d.level}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedDiff(d.level);
                      }}
                      className={`cursor-pointer rounded-xl border px-2.5 py-1.5 text-left transition-all ${
                        active
                          ? 'border-amber-400 bg-amber-500/20 text-amber-100 shadow-[0_0_10px_rgba(251,191,36,0.2)]'
                          : 'border-slate-800 bg-slate-950/75 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-[11px] font-black">{d.labelTh}</div>
                      <div className="text-[9px] text-amber-300/90">
                        ตัวคูณคะแนน ×{d.scoreMultiplier.toFixed(2)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Start Raid CTA */}
            <button
              type="button"
              disabled={state.endgame.raidTickets <= 0}
              onClick={() => startWeeklyRaid(selectedDiff)}
              className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-black transition-all ${
                state.endgame.raidTickets > 0
                  ? 'cursor-pointer bg-gradient-to-r from-rose-500 via-amber-400 to-orange-500 text-slate-950 shadow-[0_0_18px_rgba(251,191,36,0.3)] hover:brightness-110'
                  : 'cursor-not-allowed bg-slate-800 text-slate-500'
              }`}
            >
              <Swords className="h-4 w-4" />
              {state.endgame.raidTickets > 0
                ? `เริ่มท้าทาย ${boss.nameTh} (${diffMeta.labelTh} · HP อนันต์ · 15 เทิร์นบอส)`
                : 'ตั๋วบอสเรดสัปดาห์นี้หมดแล้ว (รีเซ็ตได้ในหน้าตั้งค่า)'}
            </button>
          </div>

          {/* Damage Score Reward Milestones */}
          <div className="arcane-glass rounded-2xl border-amber-400/25 p-3">
            <h4 className="mb-2 flex items-center gap-1.5 text-xs font-black text-amber-200">
              <Gift className="h-3.5 w-3.5 text-amber-300" />
              รางวัลขั้นบันไดคะแนนความเสียหาย (รายสัปดาห์)
            </h4>
            <div className="space-y-1.5">
              {RAID_SCORE_MILESTONES.map((m) => {
                const claimed = state.endgame.raidClaimedScoreMilestones.includes(m.score);
                const reached = state.endgame.raidBestScore >= m.score;
                const pct = Math.min(100, Math.round((state.endgame.raidBestScore / m.score) * 100));

                return (
                  <div
                    key={m.score}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 ${
                      claimed
                        ? 'border-emerald-500/30 bg-emerald-950/20'
                        : reached
                          ? 'border-amber-400/60 bg-amber-500/15'
                          : 'border-slate-800 bg-slate-950/70'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="tabular-nums font-bold text-slate-200">
                          {m.score.toLocaleString()} คะแนน
                        </span>
                        <span className="text-[9px] text-amber-300">
                          💎 {m.gems} · 🔱 {m.seals} Seals
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                        <div
                          className={`h-full transition-all ${
                            reached ? 'bg-amber-400' : 'bg-rose-500/70'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={claimed || !reached}
                      onClick={() => claimRaidScoreMilestone(m.score)}
                      className={`shrink-0 rounded-lg px-2.5 py-1 text-[10px] font-black ${
                        claimed
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : reached
                            ? 'cursor-pointer bg-amber-400 text-slate-950 hover:brightness-110'
                            : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {claimed ? (
                        <span className="flex items-center gap-0.5">
                          <CheckCircle2 className="h-3 w-3" />
                          รับแล้ว
                        </span>
                      ) : reached ? (
                        'กดรับ'
                      ) : (
                        `${pct}%`
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Astral Seal Shop */}
          <div className="arcane-glass rounded-2xl border-violet-400/40 p-3">
            <div className="flex items-center justify-between border-b border-violet-400/20 pb-2">
              <div>
                <h3 className="font-display text-sm font-black text-violet-200">
                  ร้านค้าตราประทับดารา (Astral Seal Shop)
                </h3>
                <p className="text-[10px] text-slate-400">
                  นำ Astral Seals จากหอคอยและบอสเรดมาแลกไอเทมขัดเกลาอาวุธ 5★
                </p>
              </div>
              <div className="text-right">
                <div className="tabular-nums font-mono text-xs font-black text-violet-300">
                  🔱 {state.resources.astralSeals} Seals
                </div>
                <div className="tabular-nums font-mono text-[10px] font-bold text-amber-300">
                  ✨ ผลึกที่มี: {state.resources.universalRefinementCores}
                </div>
              </div>
            </div>

            {/* Universal Refinement Core Item Card */}
            <div className="mt-2.5 rounded-2xl border border-amber-400/45 bg-gradient-to-r from-violet-950/60 via-slate-900/90 to-amber-950/40 p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-amber-300" />
                    <span className="text-xs font-black text-amber-200">
                      ผลึกขัดเกลาสากล (Universal Refinement Core)
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] text-slate-300">
                    ใช้ขัดเกลาอาวุธระดับ 5★ ชิ้นใดก็ได้ที่ครอบครองอยู่ +1 ขั้น (สูงสุด R5) แทนการเปิดกาชาซ้ำ
                  </p>
                </div>
              </div>
              <div className="mt-2.5 flex items-center justify-between">
                <span className="font-mono text-xs font-black text-violet-300">
                  ราคา: 🔱 {UNIVERSAL_REFINEMENT_CORE_COST} Astral Seals
                </span>
                <button
                  type="button"
                  disabled={state.resources.astralSeals < UNIVERSAL_REFINEMENT_CORE_COST}
                  onClick={buyUniversalRefinementCore}
                  className={`rounded-xl px-3.5 py-1.5 text-[11px] font-black transition-all ${
                    state.resources.astralSeals >= UNIVERSAL_REFINEMENT_CORE_COST
                      ? 'cursor-pointer bg-gradient-to-r from-amber-400 to-violet-400 text-slate-950 shadow hover:brightness-110'
                      : 'cursor-not-allowed bg-slate-800 text-slate-500'
                  }`}
                >
                  แลกซื้อ 1 ชิ้น
                </button>
              </div>
            </div>
          </div>

          {/* Use Refinement Core on Owned 5★ Weapons */}
          <div className="arcane-glass rounded-2xl border-slate-800 p-3">
            <h4 className="mb-2 text-xs font-black text-amber-200">
              ขัดเกลาอาวุธ 5★ ของคุณ (ผลึกคงเหลือ: {state.resources.universalRefinementCores} ชิ้น)
            </h4>
            {refinable5StarWeapons.length === 0 ? (
              <p className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-center text-[10px] text-slate-400">
                ยังไม่มีอาวุธระดับ 5★ ในคลัง — สามารถสุ่มได้จากตู้ [คลังอาวุธประจำตัว] ในแถบอัญเชิญ
              </p>
            ) : (
              <div className="space-y-1.5">
                {refinable5StarWeapons.map((w) => {
                  const refLevel = w.refinement ?? 1;
                  const isMax = refLevel >= 5;
                  const canRefine = !isMax && state.resources.universalRefinementCores > 0;
                  return (
                    <div
                      key={w.uid}
                      className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/25 bg-slate-950/80 px-2.5 py-2"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-[11px] font-bold text-amber-200">
                            {w.nameTh}
                          </span>
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[9px] font-black text-amber-300">
                            R{refLevel}/5
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-400">
                          {w.bonuses
                            .map((b) => `${b.stat.toUpperCase()} +${b.value}${b.mode === 'pct' ? '%' : ''}`)
                            .join(' · ')}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={!canRefine}
                        onClick={() => useUniversalRefinementCore(w.uid)}
                        className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[10px] font-black ${
                          isMax
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : canRefine
                              ? 'cursor-pointer bg-amber-400 text-slate-950 hover:brightness-110'
                              : 'cursor-not-allowed bg-slate-800 text-slate-500'
                        }`}
                      >
                        {isMax ? 'MAX R5' : 'ขัดเกลา +1'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
