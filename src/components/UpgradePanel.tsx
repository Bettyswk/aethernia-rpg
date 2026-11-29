import { Coins, Shield, Sparkles, Sword, Zap } from 'lucide-react';
import { ELEMENTS, FACTIONS, PATHS, STARTER_HEROES } from '../data/lore';
import { gameState, type GameSnapshot } from '../game/gameState';

interface UpgradePanelProps {
  snapshot: GameSnapshot;
}

export function UpgradePanel({ snapshot }: UpgradePanelProps) {
  const canAfford = snapshot.gold >= snapshot.atkUpgradeCost;
  const partyDps = Math.round(
    STARTER_HEROES.reduce(
      (sum, hero) => sum + (snapshot.baseAtk * hero.atkMultiplier) / (hero.attackIntervalMs / 1000),
      0,
    ),
  );

  return (
    <section className="flex h-full flex-col justify-between bg-slate-900/95 px-4 py-3 text-slate-100">
      {/* Party overview strip */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5 font-semibold tracking-wide text-slate-200 uppercase">
            <Shield className="h-3.5 w-3.5 text-amber-400" />
            ทีมนักผจญภัย (3 ตัวละคร)
          </span>
          <span className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-amber-300">
            DPS ~{partyDps}/s
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {STARTER_HEROES.map((hero) => (
            <div
              key={hero.id}
              className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 shadow-inner"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-4 w-4 shrink-0 rounded-[2px] border border-slate-950 shadow-sm"
                  style={{ backgroundColor: hero.cssColor }}
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-100">{hero.name}</p>
                  <p className="truncate text-[10px] text-slate-400">{hero.titleTh}</p>
                </div>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1 text-[9px]">
                <span className={`rounded bg-slate-800/90 px-1 py-0.5 ${FACTIONS[hero.faction].color}`}>
                  {ELEMENTS[hero.element].nameTh}
                </span>
                <span className="rounded bg-slate-800/90 px-1 py-0.5 text-slate-300">
                  {PATHS[hero.path].nameTh}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Primary ATK Upgrade Card */}
      <div className="my-2 rounded-2xl border border-amber-500/25 bg-gradient-to-b from-slate-800/90 to-slate-900 p-3.5 shadow-lg">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 ring-1 ring-amber-400/30">
              <Sword className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-bold text-white">อัปเกรดพลังโจมตี</h2>
                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                  Lv.{snapshot.atkLevel}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                ATK ปัจจุบัน:{' '}
                <span className="font-mono font-semibold text-amber-300">{snapshot.baseAtk}</span>
                <span className="ml-1.5 text-emerald-400">(+{snapshot.nextAtkGain})</span>
              </p>
            </div>
          </div>
          <Sparkles className="h-4 w-4 text-amber-400/70" />
        </div>

        <button
          type="button"
          onClick={() => gameState.upgradeAtk()}
          disabled={!canAfford}
          className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition-all active:scale-[0.98] ${
            canAfford
              ? 'cursor-pointer bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-md shadow-amber-500/25 hover:brightness-110'
              : 'cursor-not-allowed border border-slate-700 bg-slate-800/80 text-slate-400'
          }`}
        >
          <span className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            อัปเกรดพลังโจมตีทั้งทีม
          </span>
          <span className="flex items-center gap-1 rounded-lg bg-black/20 px-2.5 py-1 font-mono text-xs">
            <Coins className="h-3.5 w-3.5" />
            {snapshot.atkUpgradeCost.toLocaleString()}
          </span>
        </button>
      </div>

      {/* World Lore Footer */}
      <footer className="flex items-center justify-between border-t border-slate-800/90 pt-2 text-[10px] text-slate-400">
        <span>โลกแฟนตาซี Aethernia</span>
        <span className="font-medium text-slate-300">4 ฝ่าย · 8 ธาตุ · 7 วิถี</span>
      </footer>
    </section>
  );
}
