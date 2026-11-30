import { Check, Plus, Shield, X } from 'lucide-react';
import { HeroPortrait } from '../components/HeroPortrait';
import { useGame } from '../context/GameContext';
import { CHARACTER_MAP, PLAYABLE_CHARACTERS } from '../data/characters';
import { computeHeroTotalStats } from '../game/statCalculator';

export function FormationView() {
  const { state, setFormationSlot, toggleHeroInFormation } = useGame();

  const teamPower = state.formation.reduce((sum, id) => {
    if (!id || !CHARACTER_MAP[id]) return sum;
    const stats = computeHeroTotalStats(
      CHARACTER_MAP[id],
      state.heroLevels[id] ?? 1,
      state.heroEquipment[id],
      state.equipmentBag,
    );
    return sum + stats.atk * 5 + stats.hp;
  }, 0);

  return (
    <div className="flex h-full flex-col bg-slate-950 text-slate-100">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900 px-3 py-2.5">
        <div className="flex items-center gap-1.5">
          <Shield className="h-4 w-4 text-amber-400" />
          <h2 className="text-xs font-bold text-white">จัดทีมต่อสู้ (4 ช่อง)</h2>
        </div>
        <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-300">
          พลังทีม {teamPower.toLocaleString()}
        </span>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
        {/* 4 Active Team Slots */}
        <div className="grid grid-cols-2 gap-2">
          {state.formation.map((heroId, slotIdx) => {
            const def = heroId ? CHARACTER_MAP[heroId] : null;
            const lv = heroId ? state.heroLevels[heroId] ?? 1 : 0;

            return (
              <div
                key={slotIdx}
                className={`relative rounded-2xl border p-3 ${
                  def
                    ? 'border-amber-400/40 bg-slate-900'
                    : 'border-dashed border-slate-700 bg-slate-950/60'
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-slate-400">
                    ช่องที่ {slotIdx + 1} {slotIdx === 0 ? '(แนวหน้า)' : slotIdx === 3 ? '(แนวหลัง)' : ''}
                  </span>
                  {def && (
                    <button
                      type="button"
                      onClick={() => setFormationSlot(slotIdx, null)}
                      className="cursor-pointer rounded bg-slate-800 p-0.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                      title="ถอดออกจากทีม"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                {def ? (
                  <div className="flex items-center gap-2">
                    <HeroPortrait
                      heroId={def.id}
                      variant="avatar"
                      className="h-10 w-10 shrink-0 rounded-xl border border-amber-300/60 shadow"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-white">{def.name}</p>
                      <p className="font-mono text-[10px] text-amber-300">Lv.{lv}</p>
                      <p className="truncate text-[9px] text-slate-400">
                        {def.elementLabelTh} · {def.pathLabelTh}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-10 items-center justify-center gap-1 text-[11px] text-slate-500">
                    <Plus className="h-3.5 w-3.5" />
                    ช่องว่าง
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Roster Selection */}
        <div>
          <h3 className="mb-2 text-xs font-bold text-slate-300">รายชื่อตัวละครทั้งหมด (แตะเพื่อเข้า/ออกจากทีม)</h3>
          <div className="space-y-1.5">
            {PLAYABLE_CHARACTERS.map((char) => {
              const owned = state.ownedHeroIds.includes(char.id);
              const slotIdx = state.formation.indexOf(char.id);
              const deployed = slotIdx !== -1;
              const lv = state.heroLevels[char.id] ?? 1;

              return (
                <button
                  key={char.id}
                  type="button"
                  disabled={!owned}
                  onClick={() => owned && toggleHeroInFormation(char.id)}
                  className={`flex w-full items-center justify-between rounded-xl border p-2.5 text-left transition-all ${
                    !owned
                      ? 'cursor-not-allowed border-slate-800/60 bg-slate-950/60 opacity-50'
                      : deployed
                        ? 'cursor-pointer border-emerald-500/40 bg-emerald-950/25'
                        : 'cursor-pointer border-slate-800 bg-slate-900 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <HeroPortrait
                      heroId={char.id}
                      variant="avatar"
                      className="h-9 w-9 shrink-0 rounded-lg border border-slate-700"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white">{char.name}</span>
                        <span className="font-mono text-[10px] text-amber-300">Lv.{lv}</span>
                      </div>
                      <p className="text-[10px] text-slate-400">
                        {char.factionLabelTh} · {char.elementLabelTh} · {char.pathLabelTh}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold ${
                      !owned
                        ? 'bg-slate-900 text-slate-500'
                        : deployed
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {!owned ? (
                      'ยังไม่ครอบครอง'
                    ) : deployed ? (
                      <>
                        <Check className="h-3 w-3" />
                        ช่อง {slotIdx + 1}
                      </>
                    ) : (
                      'ลงทีม'
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
