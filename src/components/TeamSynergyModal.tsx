import { useMemo, useSyncExternalStore } from 'react';
import { AlertTriangle, CheckCircle2, Shield, Sparkles, Wand2, X } from 'lucide-react';
import { analyzeTeamSynergy } from '../utils/teamSynergyAnalyzer';
import { performanceSettings } from '../utils/performanceSettings';
import { soundEngine } from '../utils/soundEngine';

interface TeamSynergyModalProps {
  open: boolean;
  onClose: () => void;
  titleTh?: string;
  heroIds: (string | null | undefined)[];
}

export function TeamSynergyModal({
  open,
  onClose,
  titleTh = 'วิเคราะห์ความเข้ากันได้ของทีม (Smart Synergy)',
  heroIds,
}: TeamSynergyModalProps) {
  const perf = useSyncExternalStore(performanceSettings.subscribe, performanceSettings.getSnapshot);
  const blurCls = perf.graphicsQuality === 'low' ? '' : 'backdrop-blur-md';

  const report = useMemo(() => analyzeTeamSynergy(heroIds), [heroIds]);

  if (!open) return null;

  const gradeColor =
    report.grade === 'S+' || report.grade === 'S'
      ? 'border-amber-300 bg-amber-500/20 text-amber-200'
      : report.grade === 'A'
        ? 'border-cyan-300 bg-cyan-500/20 text-cyan-200'
        : 'border-slate-500 bg-slate-800 text-slate-200';

  return (
    <div
      className={`absolute inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-3 text-slate-100 ${blurCls}`}
    >
      <div className="rpg-bg-astral rpg-panel-ornate flex max-h-[88dvh] w-full max-w-[390px] flex-col overflow-hidden rounded-3xl border border-cyan-300/55 shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-cyan-400/25 bg-[#090d16]/95 px-4 py-3">
          <div className="flex items-center gap-2">
            <Wand2 className="h-4.5 w-4.5 text-cyan-300" />
            <h3 className="font-display text-xs leading-relaxed font-black text-cyan-100">
              {titleTh}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-300 hover:text-white"
            aria-label="ปิดหน้าต่างวิเคราะห์ทีม"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3.5">
          {/* Score Card */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-400/35 bg-slate-950/85 p-3">
            <div>
              <p className="text-[10px] leading-relaxed font-bold text-slate-400">
                โครงสร้างทีม ({report.heroCount}/4 ตัว)
              </p>
              <p className="text-xs leading-relaxed font-black text-amber-200">
                {report.roleSummaryTh}
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-cyan-300">
                คะแนนสมดุลทีม: {report.score} / 100
              </p>
            </div>
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 font-display text-lg font-black ${gradeColor}`}
            >
              {report.grade}
            </div>
          </div>

          {/* Active Elemental Reactions */}
          <div className="rounded-2xl border border-violet-400/35 bg-slate-950/80 p-3">
            <p className="mb-2 flex items-center gap-1.5 text-[11px] leading-relaxed font-black text-violet-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              ปฏิกิริยาธาตุที่ทีมนี้จุดชนวนได้ ({report.triggers.length} คู่)
            </p>
            {report.triggers.length === 0 ? (
              <p className="text-[10.5px] leading-relaxed text-slate-400">
                ยังไม่มีคู่ธาตุที่เกิดปฏิกิริยาธาตุ (ลองใส่ตัวละครต่างธาตุในทีม)
              </p>
            ) : (
              <div className="space-y-1.5">
                {report.triggers.map((t, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-800 bg-slate-900/80 px-2.5 py-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10.5px] leading-relaxed font-black text-amber-200">
                        ✦ {t.nameTh}
                      </span>
                      <span
                        className={`rounded-full px-1.5 py-0.2 font-mono text-[8.5px] font-black ${
                          t.tier === 'S'
                            ? 'bg-amber-400/25 text-amber-200'
                            : t.tier === 'A'
                              ? 'bg-cyan-400/25 text-cyan-200'
                              : 'bg-slate-700 text-slate-200'
                        }`}
                      >
                        Tier {t.tier}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[9.5px] leading-relaxed text-slate-300">{t.descTh}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recommendations */}
          <div className="space-y-2">
            <p className="text-[11px] leading-relaxed font-black text-amber-200">
              คำแนะนำปรับแต่งทีม & อาร์ติแฟกต์
            </p>
            {report.recommendations.map((rec, i) => (
              <div
                key={i}
                className={`flex items-start gap-2 rounded-xl border p-2.5 ${
                  rec.kind === 'warning'
                    ? 'border-rose-400/45 bg-rose-950/30'
                    : rec.kind === 'artifact'
                      ? 'border-amber-400/40 bg-amber-950/25'
                      : 'border-cyan-400/35 bg-cyan-950/25'
                }`}
              >
                {rec.kind === 'warning' ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                ) : rec.kind === 'artifact' ? (
                  <Shield className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                )}
                <div>
                  <p className="text-[10.5px] leading-relaxed font-black text-white">
                    {rec.titleTh}
                  </p>
                  <p className="mt-0.5 text-[9.5px] leading-relaxed text-slate-300">
                    {rec.descTh}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-slate-800 bg-[#090d16]/95 p-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="rpg-btn-gold min-h-[42px] w-full cursor-pointer rounded-xl py-2 text-xs font-black"
          >
            เข้าใจแล้ว
          </button>
        </div>
      </div>
    </div>
  );
}
