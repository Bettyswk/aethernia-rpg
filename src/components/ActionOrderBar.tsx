import { Crown, Skull, Zap } from 'lucide-react';
import type { ActionOrderEntry } from '../game/combatEngine';
import { HeroPortrait } from './HeroPortrait';

interface ActionOrderBarProps {
  entries: ActionOrderEntry[];
  activeActorId: string | null;
  isLowGfx?: boolean;
}

/**
 * Compact HSR-style vertical Action Order Bar docked along the left edge of BattleHubView.
 * Displays the next 5 queued units (allies + enemies) with Action Value (AV) & Speed,
 * highlighting the currently acting unit in a luminous golden frame.
 */
export function ActionOrderBar({ entries, activeActorId, isLowGfx = false }: ActionOrderBarProps) {
  const queue = entries.slice(0, 5);
  if (queue.length === 0) return null;

  return (
    <div
      className="pointer-events-none absolute top-[132px] left-2 z-20 flex flex-col gap-1.5"
      aria-label="ลำดับเทิร์นการต่อสู้"
    >
      <div className="flex items-center gap-1 rounded-full border border-amber-300/35 bg-slate-950/80 px-2 py-0.5 text-[8.5px] leading-relaxed font-black tracking-wide text-amber-200 shadow">
        <Zap className="h-2.5 w-2.5 text-amber-300" />
        <span>ลำดับเทิร์น</span>
      </div>

      <div className="flex flex-col gap-1">
        {queue.map((entry, idx) => {
          const isCurrent = idx === 0 || (activeActorId !== null && entry.id === activeActorId);
          const isUlt = Boolean(entry.isUltimateInterrupt);

          return (
            <div
              key={`${entry.id}_${idx}`}
              className={`relative flex items-center gap-1.5 rounded-xl border px-1.5 py-1 transition-[transform,opacity] duration-200 ${
                isCurrent
                  ? `scale-[1.05] border-amber-300 bg-gradient-to-r from-amber-500/35 via-slate-950/94 to-slate-950/90 ${
                      isLowGfx ? '' : 'shadow-[0_0_12px_rgba(251,191,36,0.55)]'
                    }`
                  : entry.isHero
                    ? 'border-sky-400/35 bg-slate-950/88'
                    : 'border-rose-500/35 bg-rose-950/82'
              } ${isLowGfx ? '' : 'backdrop-blur-sm'}`}
            >
              {/* Active Turn Golden Pointer */}
              {isCurrent && (
                <span className="absolute -left-1 h-4 w-1 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(253,224,71,0.95)]" />
              )}

              {/* Unit Portrait */}
              {entry.isHero ? (
                <HeroPortrait
                  heroId={entry.id}
                  variant="avatar"
                  className={`h-7 w-7 shrink-0 rounded-lg border ${
                    isCurrent ? 'border-amber-300' : 'border-sky-300/50'
                  }`}
                />
              ) : (
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                    entry.nameTh.includes('บอส') || entry.nameTh.includes('BOSS') || entry.nameTh.includes('RAID')
                      ? 'border-amber-400/70 bg-rose-950/90 text-amber-300'
                      : 'border-rose-400/55 bg-rose-950/85 text-rose-300'
                  }`}
                >
                  {entry.nameTh.includes('บอส') || entry.nameTh.includes('BOSS') || entry.nameTh.includes('RAID') ? (
                    <Crown className="h-3.5 w-3.5" />
                  ) : (
                    <Skull className="h-3.5 w-3.5" />
                  )}
                </div>
              )}

              {/* AV & Speed Readout */}
              <div className="min-w-[38px] leading-tight">
                {isUlt ? (
                  <span className="inline-block rounded bg-amber-400 px-1 font-mono text-[8px] font-black text-slate-950">
                    ULT!
                  </span>
                ) : (
                  <p
                    className={`tabular-nums font-mono text-[9.5px] font-black ${
                      isCurrent
                        ? 'text-amber-200'
                        : entry.isHero
                          ? 'text-sky-200'
                          : 'text-rose-200'
                    }`}
                  >
                    AV {entry.av}
                  </p>
                )}
                <p className="tabular-nums font-mono text-[7.5px] text-slate-400">
                  SPD {entry.speed}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
