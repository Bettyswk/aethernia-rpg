import { useState } from 'react';
import { CheckCircle2, Crown, Gift, Lock, Sparkles, Trophy, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { CHARACTER_MAP } from '../data/characters';
import { CONQUEROR_PATH_MILESTONES } from '../data/conquerorPath';
import { soundEngine } from '../utils/soundEngine';
import { HeroPortrait } from './HeroPortrait';

interface ConquerorPathModalProps {
  open: boolean;
  onClose: () => void;
}

export function ConquerorPathModal({ open, onClose }: ConquerorPathModalProps) {
  const { state, claimConquerorMilestone } = useGame();
  const [rewardBanner, setRewardBanner] = useState<{ title: string; summary: string } | null>(null);

  if (!open) return null;

  const clearedCount = CONQUEROR_PATH_MILESTONES.filter((m) =>
    state.clearedStageCodes.includes(m.stageCode),
  ).length;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#050811]/92 p-3 backdrop-blur-md">
      <div className="rpg-panel-ornate rpg-bg-stone flex max-h-[90%] w-full max-w-[390px] flex-col overflow-hidden rounded-2xl p-4 shadow-2xl">
        {/* Header */}
        <div className="mb-2.5 flex items-center justify-between border-b border-amber-400/30 pb-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-300/60 bg-amber-500/20 text-amber-300">
              <Trophy className="h-4 w-4" />
            </div>
            <div>
              <h3
                className="text-sm font-black text-amber-200"
                style={{ fontFamily: "'Noto Serif Thai', Georgia, serif" }}
              >
                เส้นทางผู้พิชิตเอเธอร์เนีย
              </h3>
              <p className="text-[10px] text-amber-100/80">
                พิชิตด่านเนื้อเรื่องรับตัวละคร 5★ ฟรี + 8,000 เพชรดารา ({clearedCount}/6 ขั้น)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setRewardBanner(null);
              onClose();
            }}
            className="cursor-pointer rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Celebratory Reward Claim Banner */}
        {rewardBanner && (
          <div className="mb-2.5 flex items-start gap-2 rounded-xl border border-amber-300/75 bg-gradient-to-r from-amber-950/85 via-emerald-950/75 to-slate-950 p-2.5 text-xs shadow-lg">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
            <div className="min-w-0 flex-1">
              <p className="font-black text-amber-200">รับรางวัลสำเร็จ!</p>
              <p className="text-[10px] text-emerald-200">{rewardBanner.summary}</p>
            </div>
            <button
              type="button"
              onClick={() => setRewardBanner(null)}
              className="cursor-pointer text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* 6 Stage Milestones */}
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-0.5">
          {CONQUEROR_PATH_MILESTONES.map((m) => {
            const cleared = state.clearedStageCodes.includes(m.stageCode);
            const claimed = state.claimedConquerorSteps.includes(m.stageCode);
            const canClaim = cleared && !claimed;
            const heroDef = m.heroId ? CHARACTER_MAP[m.heroId] : null;

            return (
              <div
                key={m.stageCode}
                className={`rounded-2xl border p-2.5 transition-all ${
                  claimed
                    ? 'border-emerald-500/35 bg-emerald-950/20'
                    : canClaim
                      ? 'border-amber-300/80 bg-amber-950/35 shadow-[0_0_16px_rgba(251,191,36,0.22)]'
                      : 'border-slate-800 bg-slate-950/75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    {heroDef ? (
                      <HeroPortrait
                        heroId={heroDef.id}
                        variant="avatar"
                        className="rpg-card-frame-5star h-11 w-11 shrink-0 rounded-xl"
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
                        {m.free5StarSelectors ? (
                          <Crown className="h-5 w-5" />
                        ) : (
                          <Gift className="h-5 w-5" />
                        )}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-mono text-[9px] font-black text-amber-300">
                          ด่าน {m.stageCode}
                        </span>
                        <span className="truncate text-[11px] font-black text-white">
                          {m.titleTh.replace(`ผ่านด่าน ${m.stageCode}: `, '')}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] font-semibold text-amber-200">
                        🎁 {m.rewardSummaryTh}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!canClaim}
                    onClick={() => {
                      const res = claimConquerorMilestone(m.stageCode);
                      if (res) setRewardBanner(res);
                    }}
                    className={`shrink-0 rounded-xl px-2.5 py-1.5 text-[10px] font-black ${
                      claimed
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : canClaim
                          ? 'rpg-btn-gold cursor-pointer animate-pulse'
                          : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {claimed ? (
                      <span className="flex items-center gap-0.5">
                        <CheckCircle2 className="h-3 w-3" />
                        รับแล้ว
                      </span>
                    ) : canClaim ? (
                      'กดรับ'
                    ) : (
                      <span className="flex items-center gap-0.5">
                        <Lock className="h-2.5 w-2.5" />
                        ยังไม่ผ่าน
                      </span>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
