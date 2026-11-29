import { Flame, Lock, Play, Pause, Sparkles, Unlock, Zap } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { CHARACTER_MAP } from '../data/characters';
import { ELEMENTS, PATHS } from '../data/lore';
import { combatEngine, isPassiveUnlocked, type CombatSnapshot } from '../game/combatEngine';
import type { CombatLogKind } from '../types/character';

interface CombatDebugPanelProps {
  snapshot: CombatSnapshot;
}

const LOG_COLOR_MAP: Record<CombatLogKind, string> = {
  basic: 'text-slate-200',
  skill: 'text-sky-300',
  ultimate: 'text-amber-300 font-semibold',
  talent: 'text-cyan-300 font-semibold',
  dot: 'text-orange-300',
  break: 'text-yellow-300 font-bold',
  reaction: 'text-fuchsia-300 font-bold',
  heal: 'text-emerald-300',
  enemy: 'text-rose-300',
  system: 'text-slate-400',
};

export function CombatDebugPanel({ snapshot }: CombatDebugPanelProps) {
  const { upgradeHeroLevel } = useGame();
  return (
    <div className="flex h-full flex-col bg-slate-950 text-slate-100">
      {/* Team SP + Auto/Manual Ultimate Control Bar */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-3 py-2">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[11px] font-bold text-amber-300">
            SP {snapshot.sp}/{snapshot.maxSp}
          </span>
          <div className="flex items-center gap-1">
            {Array.from({ length: snapshot.maxSp }, (_, idx) => (
              <span
                key={idx}
                className={`h-2.5 w-2.5 rotate-45 rounded-[2px] border transition-colors ${
                  idx < snapshot.sp
                    ? 'border-amber-200 bg-amber-400 shadow-xs shadow-amber-400/50'
                    : 'border-slate-700 bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => combatEngine.toggleAutoUltimate()}
            className={`cursor-pointer rounded-md border px-2 py-1 text-[10px] font-bold transition-colors ${
              snapshot.autoUltimate
                ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
                : 'border-sky-400/60 bg-sky-500/20 text-sky-300'
            }`}
          >
            Ult: {snapshot.autoUltimate ? 'AUTO' : 'MANUAL'}
          </button>

          <button
            type="button"
            onClick={() => combatEngine.togglePause()}
            className="flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-[10px] font-semibold text-slate-200 hover:bg-slate-700"
            title={snapshot.paused ? 'Resume' : 'Pause'}
          >
            {snapshot.paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            {snapshot.paused ? 'เล่นต่อ' : 'พัก'}
          </button>
        </div>
      </div>

      {/* Scrollable Hero Debug Cards */}
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-2.5 py-2">
        {snapshot.heroes.map((hero) => {
          const def = CHARACTER_MAP[hero.id];
          const hpPct = Math.round((hero.hp / hero.maxHp) * 100);
          const enPct = Math.round((hero.energy / hero.maxEnergy) * 100);
          const ultReady = hero.alive && hero.energy >= hero.maxEnergy;

          return (
            <div
              key={hero.id}
              className="rounded-xl border border-slate-800 bg-slate-900/90 p-2.5 text-xs"
            >
              {/* Header: Identity + Level Controls */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-4 w-4 shrink-0 rounded-[2px] border border-slate-950"
                    style={{ backgroundColor: def.cssColor }}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-white">{def.name}</span>
                      <span className="rounded bg-slate-800 px-1 py-0.5 font-mono text-[10px] text-amber-300">
                        Lv.{hero.level}
                      </span>
                      <span className="rounded bg-slate-800 px-1 py-0.5 text-[9px] text-slate-300">
                        {ELEMENTS[def.element].nameTh} · {PATHS[def.path].nameTh}
                      </span>
                    </div>
                    <p className="font-mono text-[10px] text-slate-400">
                      ATK {hero.atk}
                      {hero.atkBuffPct > 0 && (
                        <span className="text-emerald-400"> (+{Math.round(hero.atkBuffPct * 100)}%)</span>
                      )}{' '}
                      · CR {Math.round((hero.critRate + hero.critBuffPct) * 100)}%
                    </p>
                  </div>
                </div>

                {/* +1 Lv / +10 Lv buttons */}
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => upgradeHeroLevel(hero.id, 1, true)}
                    className="cursor-pointer rounded bg-slate-800 px-1.5 py-1 font-mono text-[10px] font-bold text-emerald-300 ring-1 ring-slate-700 hover:bg-slate-700"
                  >
                    +1 Lv
                  </button>
                  <button
                    type="button"
                    onClick={() => upgradeHeroLevel(hero.id, 10, true)}
                    className="cursor-pointer rounded bg-emerald-500/20 px-1.5 py-1 font-mono text-[10px] font-bold text-emerald-300 ring-1 ring-emerald-500/40 hover:bg-emerald-500/30"
                  >
                    +10 Lv
                  </button>
                </div>
              </div>

              {/* Bars: HP + Energy + Manual Ult trigger */}
              <div className="mt-2 grid grid-cols-12 items-center gap-2">
                <div className="col-span-5">
                  <div className="mb-0.5 flex justify-between font-mono text-[9px] text-slate-300">
                    <span>HP</span>
                    <span>
                      {hero.hp}/{hero.maxHp}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-emerald-500 transition-all"
                      style={{ width: `${hpPct}%` }}
                    />
                  </div>
                </div>

                <div className="col-span-5">
                  <div className="mb-0.5 flex justify-between font-mono text-[9px] text-sky-300">
                    <span>EN</span>
                    <span>
                      {hero.energy}/{hero.maxEnergy}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full transition-all ${ultReady ? 'bg-amber-400' : 'bg-sky-400'}`}
                      style={{ width: `${enPct}%` }}
                    />
                  </div>
                </div>

                <div className="col-span-2 flex justify-end">
                  <button
                    type="button"
                    disabled={!ultReady}
                    onClick={() => combatEngine.triggerManualUltimate(hero.id)}
                    className={`flex w-full items-center justify-center gap-0.5 rounded py-1 font-mono text-[10px] font-extrabold transition-all ${
                      ultReady
                        ? 'cursor-pointer animate-pulse bg-amber-400 text-slate-950 shadow shadow-amber-400/50'
                        : 'cursor-not-allowed bg-slate-800 text-slate-500'
                    }`}
                    title={`ปล่อย Ultimate: ${def.ultimate.nameTh}`}
                  >
                    <Zap className="h-3 w-3" />
                    ULT
                  </button>
                </div>
              </div>

              {/* Talent Stack Row */}
              <div className="mt-1.5 flex items-center justify-between rounded bg-slate-950/70 px-2 py-1 text-[10px]">
                <span className="flex items-center gap-1 text-cyan-300">
                  <Flame className="h-3 w-3" />
                  พรสวรรค์: {def.talent.nameTh}
                </span>
                <div className="flex items-center gap-1 font-mono text-[10px] text-amber-300">
                  <span>
                    Stack {hero.talentStacks}/{hero.maxTalentStacks}
                  </span>
                  <div className="flex gap-0.5">
                    {Array.from({ length: hero.maxTalentStacks }, (_, i) => (
                      <span
                        key={i}
                        className={`h-2 w-2 rounded-full ${
                          i < hero.talentStacks ? 'bg-cyan-400' : 'bg-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Passives 1, 2, 3 (Lv.20 / 40 / 60) */}
              <div className="mt-1.5 space-y-1">
                {def.passives.map((p) => {
                  const unlocked = isPassiveUnlocked(hero.level, p.unlockLevel);
                  return (
                    <div
                      key={p.effectId}
                      className={`flex items-start justify-between gap-1.5 rounded px-1.5 py-0.5 text-[10px] ${
                        unlocked
                          ? 'bg-emerald-950/50 text-emerald-200 ring-1 ring-emerald-500/30'
                          : 'bg-slate-950/50 text-slate-500'
                      }`}
                    >
                      <span className="flex items-center gap-1">
                        {unlocked ? (
                          <Unlock className="h-2.5 w-2.5 shrink-0 text-emerald-400" />
                        ) : (
                          <Lock className="h-2.5 w-2.5 shrink-0 text-slate-600" />
                        )}
                        <span className="font-semibold">
                          P{p.slot} (Lv.{p.unlockLevel}):
                        </span>{' '}
                        <span>{p.description}</span>
                      </span>
                      <span
                        className={`shrink-0 rounded px-1 font-mono text-[9px] font-bold ${
                          unlocked
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        {unlocked ? 'UNLOCKED' : 'LOCKED'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Real-time Combat Log */}
      <div className="flex h-36 shrink-0 flex-col border-t border-slate-800 bg-black/80">
        <div className="flex items-center justify-between border-b border-slate-800/80 px-2.5 py-1 text-[10px] font-bold text-slate-300">
          <span className="flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-amber-400" />
            COMBAT LOG (เรียลไทม์)
          </span>
          <span className="font-mono text-[9px] text-slate-500">Turn #{snapshot.turn}</span>
        </div>
        <div className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-1.5 font-mono text-[10px] leading-snug">
          {snapshot.logs.map((entry) => (
            <div key={entry.id} className={LOG_COLOR_MAP[entry.kind]}>
              <span className="mr-1 text-slate-500">[T{entry.turn}]</span>
              {entry.message}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
