import type { ActionOrderEntry } from '../game/combatEngine';
import { HeroPortrait } from './HeroPortrait';

interface ActionOrderBarProps {
  entries: ActionOrderEntry[];
}

export function ActionOrderBar({ entries }: ActionOrderBarProps) {
  if (entries.length === 0) return null;

  return (
    <div className="pointer-events-none absolute top-7 bottom-1.5 left-1.5 z-20 flex w-[76px] flex-col gap-1 overflow-hidden">
      {entries.slice(0, 5).map((entry, idx) => {
        const isTop = idx === 0;
        const isUlt = Boolean(entry.isUltimateInterrupt);

        if (isTop) {
          return (
            <div
              key={`${entry.id}_${idx}`}
              className={`rounded-lg border-2 px-1.5 py-1 shadow-lg backdrop-blur-xs transition-all ${
                isUlt
                  ? 'border-amber-300 bg-amber-950/90 shadow-amber-400/50'
                  : entry.isHero
                    ? 'border-amber-400 bg-slate-950/90 shadow-amber-400/35'
                    : 'border-rose-500 bg-rose-950/90 shadow-rose-500/35'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`rounded px-1 py-0.2 font-mono text-[7px] font-black ${
                    isUlt
                      ? 'bg-amber-300 text-slate-950'
                      : entry.isHero
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-rose-500 text-white'
                  }`}
                >
                  {isUlt ? 'ULTIMATE' : 'TURN'}
                </span>
                <span className="font-mono text-[8px] font-bold text-slate-300">{entry.av}</span>
              </div>
              <div className="mt-0.5 flex items-center gap-1">
                {entry.isHero ? (
                  <HeroPortrait
                    heroId={entry.id}
                    variant="avatar"
                    className="h-5 w-5 shrink-0 rounded-md border border-amber-300/80"
                  />
                ) : (
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-[3px] border border-white/60"
                    style={{ backgroundColor: entry.cssColor }}
                  />
                )}
                <span className="truncate text-[9px] font-black text-white">{entry.nameTh}</span>
              </div>
            </div>
          );
        }

        return (
          <div
            key={`${entry.id}_${idx}`}
            className={`flex items-center justify-between gap-1 rounded-md border px-1 py-0.5 backdrop-blur-xs ${
              entry.isHero
                ? 'border-slate-700/80 bg-slate-950/75 text-slate-200'
                : 'border-rose-900/70 bg-rose-950/60 text-rose-200'
            }`}
          >
            <div className="flex min-w-0 items-center gap-1">
              {entry.isHero ? (
                <HeroPortrait
                  heroId={entry.id}
                  variant="avatar"
                  className="h-4 w-4 shrink-0 rounded-[4px] border border-slate-500/70"
                />
              ) : (
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                  style={{ backgroundColor: entry.cssColor }}
                />
              )}
              <span className="truncate text-[8px] font-semibold">{entry.nameTh}</span>
            </div>
            <span className="shrink-0 font-mono text-[8px] text-slate-400">{entry.av}</span>
          </div>
        );
      })}
    </div>
  );
}
