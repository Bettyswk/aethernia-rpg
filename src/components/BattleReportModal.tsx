import { useState } from 'react';
import {
  BarChart3,
  ChevronDown,
  ChevronUp,
  Crown,
  Heart,
  Shield,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import { CHARACTER_MAP } from '../data/characters';
import type { BattleReportPayload } from '../game/combatEngine';
import { performanceSettings } from '../utils/performanceSettings';
import { soundEngine } from '../utils/soundEngine';
import { HeroPortrait } from './HeroPortrait';

interface BattleReportModalProps {
  report: BattleReportPayload | null;
  onClose: () => void;
}

export function BattleReportModal({ report, onClose }: BattleReportModalProps) {
  const [showStats, setShowStats] = useState(false);
  const [mvpImgError, setMvpImgError] = useState(false);

  if (!report) return null;

  const isVictory = report.outcome === 'victory';
  const mvpDef = CHARACTER_MAP[report.mvpHeroId];

  const maxDmg = Math.max(1, ...report.heroStats.map((s) => s.damageDealt));
  const maxTank = Math.max(1, ...report.heroStats.map((s) => s.damageTaken));
  const maxHeal = Math.max(1, ...report.heroStats.map((s) => s.healingAndShield));

  const isLowGfx = performanceSettings.getSnapshot().graphicsQuality === 'low';

  return (
    <div
      className={`absolute inset-0 z-50 flex items-center justify-center bg-[#060910]/90 p-3.5 ${
        isLowGfx ? '' : 'backdrop-blur-md'
      }`}
    >
      <div
        className={`arcane-glass rpg-bg-astral flex max-h-[90%] w-full max-w-[380px] flex-col overflow-hidden rounded-3xl border-2 shadow-2xl ${
          isVictory
            ? 'border-amber-300/80 shadow-[0_0_40px_rgba(251,191,36,0.3)]'
            : 'border-rose-400/70 shadow-[0_0_36px_rgba(244,63,94,0.28)]'
        }`}
      >
        {/* Banner Header: VICTORY / DEFEAT */}
        <div
          className={`relative shrink-0 px-4 py-3.5 text-center ${
            isVictory
              ? 'bg-gradient-to-b from-amber-500/30 via-amber-950/40 to-transparent'
              : 'bg-gradient-to-b from-rose-600/30 via-rose-950/40 to-transparent'
          }`}
        >
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/45 bg-slate-950/80 px-3 py-0.5 text-[10px] leading-relaxed font-black text-amber-200">
            <Trophy className={`h-3.5 w-3.5 ${isVictory ? 'text-amber-300' : 'text-rose-300'}`} />
            <span>{report.titleTh}</span>
          </div>
          <h2
            className={`mt-1 font-display text-2xl font-black tracking-widest drop-shadow ${
              isVictory
                ? 'bg-gradient-to-r from-amber-100 via-yellow-300 to-amber-400 bg-clip-text text-transparent'
                : 'text-rose-300'
            }`}
          >
            {isVictory ? 'VICTORY' : 'DEFEAT'}
          </h2>
          <p className="text-[11px] leading-relaxed font-semibold text-slate-300">
            {isVictory
              ? `ชนะการต่อสู้ใน ${report.turnsUsed} เทิร์น!`
              : `พ่ายแพ้หลังผ่านไป ${report.turnsUsed} เทิร์น — อัปเกรดทีมแล้วกลับมาท้าทายใหม่`}
          </p>
        </div>

        {/* Scrollable Body */}
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 pb-4">
          {/* MVP 2D Cut-in Showcase */}
          {mvpDef && (
            <div className="relative overflow-hidden rounded-2xl border border-amber-300/60 bg-slate-950/85 shadow-lg">
              <div className="relative h-28 w-full overflow-hidden">
                {!mvpImgError ? (
                  <img
                    src={mvpDef.cutinImage}
                    alt={mvpDef.name}
                    onError={() => setMvpImgError(true)}
                    className="h-full w-full scale-105 object-cover object-top"
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center"
                    style={{
                      background: `linear-gradient(135deg, ${mvpDef.cssColor}cc 0%, #090d16 80%)`,
                    }}
                  >
                    <Sparkles className="h-10 w-10 text-amber-200" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
                <span className="absolute top-2 left-2 flex items-center gap-1 rounded-full border border-amber-200 bg-gradient-to-r from-amber-400 to-orange-500 px-2.5 py-0.5 text-[10px] font-black text-slate-950 shadow">
                  <Crown className="h-3 w-3" />
                  MVP ประจำศึก
                </span>
                <div className="absolute right-3 bottom-2 left-3 flex items-end justify-between">
                  <div>
                    <p className="text-sm leading-relaxed font-black text-white">{mvpDef.name}</p>
                    <p className="text-[10px] leading-relaxed text-amber-200/90">{mvpDef.titleTh}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Rewards Dropped */}
          {report.rewards.length > 0 && (
            <div className="rounded-2xl border border-amber-400/35 bg-slate-950/75 p-3">
              <p className="mb-2 flex items-center gap-1.5 text-[11px] leading-relaxed font-black text-amber-200">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                ของรางวัลที่ได้รับจริง
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {report.rewards.map((r, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/80 px-2.5 py-1.5"
                  >
                    <span className="text-[10px] leading-relaxed font-bold text-slate-300">
                      {r.labelTh}
                    </span>
                    <span
                      className={`tabular-nums font-mono text-[10.5px] font-black ${
                        r.colorClass ?? 'text-amber-300'
                      }`}
                    >
                      {r.amountText}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Toggle Battle Report Statistics Button */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowStats((v) => !v);
            }}
            className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-2xl border border-cyan-400/45 bg-cyan-950/35 px-3.5 py-2 text-xs leading-relaxed font-black text-cyan-100 transition-colors hover:border-cyan-300"
          >
            <span className="flex items-center gap-1.5">
              <BarChart3 className="h-4 w-4 text-cyan-300" />
              สถิติการต่อสู้ (กราฟ DMG / Tank / Heal)
            </span>
            {showStats ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {/* 3-Bar Horizontal Comparison Chart for all 4 Heroes */}
          {showStats && (
            <div className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-950/85 p-3">
              <div className="flex items-center justify-between text-[9.5px] leading-relaxed font-bold text-slate-400">
                <span className="flex items-center gap-1 text-amber-300">
                  <Swords className="h-3 w-3" /> ดาเมจ (DMG)
                </span>
                <span className="flex items-center gap-1 text-sky-300">
                  <Shield className="h-3 w-3" /> รับดาเมจ (Tank)
                </span>
                <span className="flex items-center gap-1 text-emerald-300">
                  <Heart className="h-3 w-3" /> ฮีล/โล่ (Heal)
                </span>
              </div>

              {report.heroStats.map((st) => {
                const def = CHARACTER_MAP[st.heroId];
                if (!def) return null;
                const dmgPct = Math.round((st.damageDealt / maxDmg) * 100);
                const tankPct = Math.round((st.damageTaken / maxTank) * 100);
                const healPct = Math.round((st.healingAndShield / maxHeal) * 100);
                const isMvp = st.heroId === report.mvpHeroId;

                return (
                  <div
                    key={st.heroId}
                    className={`rounded-xl border p-2 ${
                      isMvp
                        ? 'border-amber-300/60 bg-amber-950/20'
                        : 'border-slate-800 bg-slate-900/60'
                    }`}
                  >
                    <div className="mb-1.5 flex items-center gap-2">
                      <HeroPortrait
                        heroId={st.heroId}
                        variant="avatar"
                        className="h-8 w-8 shrink-0 rounded-lg border border-amber-300/45"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <p className="truncate text-[11px] leading-relaxed font-black text-white">
                            {def.name}
                          </p>
                          {isMvp && (
                            <span className="rounded bg-amber-400 px-1 font-mono text-[8px] font-black text-slate-950">
                              MVP
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      {/* Stacked DMG Bar (Direct Skill DMG vs Elemental Reaction DMG) */}
                      {(() => {
                        const directDmg = st.directSkillDamage ?? st.damageDealt;
                        const reactDmg = st.reactionDamage ?? 0;
                        const total = Math.max(1, directDmg + reactDmg);
                        const directShare = Math.round((directDmg / total) * 100);
                        const reactShare = reactDmg > 0 ? Math.max(1, 100 - directShare) : 0;
                        const barWidth = Math.max(st.damageDealt > 0 ? 4 : 0, dmgPct);
                        return (
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="w-9 text-[8.5px] font-bold text-amber-300">DMG</span>
                              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-900">
                                <div className="flex h-full overflow-hidden rounded-full" style={{ width: `${barWidth}%` }}>
                                  <div
                                    className="h-full bg-gradient-to-r from-orange-500 to-amber-300"
                                    style={{ width: `${100 - reactShare}%` }}
                                  />
                                  {reactShare > 0 && (
                                    <div
                                      className="h-full bg-gradient-to-r from-fuchsia-500 to-violet-400"
                                      style={{ width: `${reactShare}%` }}
                                    />
                                  )}
                                </div>
                              </div>
                              <span className="w-12 text-right font-mono text-[9px] font-bold text-amber-100">
                                {st.damageDealt.toLocaleString()}
                              </span>
                            </div>
                            {st.damageDealt > 0 && (
                              <div className="flex items-center justify-end gap-2 pr-1 font-mono text-[8px] leading-relaxed">
                                <span className="text-amber-300">สกิล {100 - reactShare}%</span>
                                <span className="text-fuchsia-300">ปฏิกิริยาธาตุ {reactShare}%</span>
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {/* Tank Bar */}
                      <div className="flex items-center gap-2">
                        <span className="w-9 text-[8.5px] font-bold text-sky-300">TANK</span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-900">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-sky-300"
                            style={{ width: `${Math.max(st.damageTaken > 0 ? 4 : 0, tankPct)}%` }}
                          />
                        </div>
                        <span className="w-12 text-right font-mono text-[9px] font-bold text-sky-100">
                          {st.damageTaken.toLocaleString()}
                        </span>
                      </div>

                      {/* Heal/Shield Bar */}
                      <div className="flex items-center gap-2">
                        <span className="w-9 text-[8.5px] font-bold text-emerald-300">HEAL</span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-900">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-300"
                            style={{ width: `${Math.max(st.healingAndShield > 0 ? 4 : 0, healPct)}%` }}
                          />
                        </div>
                        <span className="w-12 text-right font-mono text-[9px] font-bold text-emerald-100">
                          {st.healingAndShield.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Continue Button */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowStats(false);
              onClose();
            }}
            className="rpg-btn-gold flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-2xl text-xs leading-relaxed font-black active:scale-95"
          >
            {report.returnToExplore ? 'กลับสู่แผนที่สำรวจโลก' : 'ดำเนินการต่อ'}
          </button>
        </div>
      </div>
    </div>
  );
}
