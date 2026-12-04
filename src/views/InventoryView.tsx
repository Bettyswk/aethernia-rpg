import { memo, useState } from 'react';
import { Backpack, Lock, Package, Shield, Sparkles, Unlock } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { EQUIP_SLOTS, EQUIPMENT_SETS, formatModifierLabel } from '../data/equipment';
import type { EquipmentItem } from '../types/equipment';

const ArtifactBagCard = memo(function ArtifactBagCard({
  eq,
  onToggleLock,
}: {
  eq: EquipmentItem;
  onToggleLock: (uid: string) => void;
}) {
  const slotLabel = EQUIP_SLOTS.find((s) => s.id === eq.slot)?.labelTh ?? eq.slot;
  const setDef = EQUIPMENT_SETS[eq.setId];
  const rarityStyle =
    eq.rarity === 'legendary'
      ? 'rarity-5star bg-amber-950/25'
      : eq.rarity === 'epic'
        ? 'rarity-4star bg-violet-950/25'
        : 'rarity-3star bg-sky-950/25';

  return (
    <div className={`cv-auto rounded-xl p-2.5 ${rarityStyle}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          <span className="text-xs leading-relaxed font-bold text-white">
            {eq.nameTh}
            {eq.refinement && (
              <span className="ml-1 rounded bg-amber-500/25 px-1 font-mono text-[9px] text-amber-300">
                R{eq.refinement}
              </span>
            )}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleLock(eq.uid)}
            className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg border transition-transform active:scale-95 ${
              eq.isLocked
                ? 'border-amber-300/70 bg-amber-500/25 text-amber-200'
                : 'border-slate-700 bg-slate-900/80 text-slate-400 hover:text-amber-200'
            }`}
            title={eq.isLocked ? 'ปลดล็อกอาร์ติแฟกต์' : 'ล็อกป้องกันการย่อย'}
            aria-label="Toggle Artifact Lock"
          >
            {eq.isLocked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
          </button>
          <span className="rounded bg-black/35 px-1.5 py-0.5 text-[9px] font-bold text-slate-200">
            {slotLabel}
          </span>
        </div>
      </div>
      <p className="mt-0.5 text-[10px] leading-relaxed text-cyan-300">{setDef.nameTh}</p>
      <p className="mt-0.5 font-mono text-[10px] text-emerald-300">
        {eq.bonuses.map(formatModifierLabel).join(' · ')}
      </p>
    </div>
  );
});

export function InventoryView() {
  const { state, toggleArtifactLock } = useGame();
  const [subTab, setSubTab] = useState<'equipment' | 'materials'>('equipment');

  return (
    <div className="flex h-full flex-col bg-slate-950 text-slate-100">
      <div className="flex shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900 px-3 py-2.5">
        <div className="flex items-center gap-1.5">
          <Backpack className="h-4 w-4 text-amber-400" />
          <h2 className="text-xs font-bold text-white">กระเป๋าอุปกรณ์และไอเทม</h2>
        </div>
        <span className="font-mono text-[10px] text-slate-400">
          อุปกรณ์ {state.equipmentBag.length} ชิ้น
        </span>
      </div>

      <div className="grid shrink-0 grid-cols-2 gap-1.5 border-b border-slate-800 bg-slate-900/60 p-2">
        <button
          type="button"
          onClick={() => setSubTab('equipment')}
          className={`flex cursor-pointer items-center justify-center gap-1 rounded-xl py-1.5 text-xs font-bold ${
            subTab === 'equipment'
              ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40'
              : 'bg-slate-800 text-slate-400'
          }`}
        >
          <Shield className="h-3.5 w-3.5" />
          อุปกรณ์เซ็ต ({state.equipmentBag.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('materials')}
          className={`flex cursor-pointer items-center justify-center gap-1 rounded-xl py-1.5 text-xs font-bold ${
            subTab === 'materials'
              ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/40'
              : 'bg-slate-800 text-slate-400'
          }`}
        >
          <Package className="h-3.5 w-3.5" />
          วัตถุดิบ ({state.inventory.length})
        </button>
      </div>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
        {subTab === 'equipment'
          ? state.equipmentBag.map((eq) => (
              <ArtifactBagCard key={eq.uid} eq={eq} onToggleLock={toggleArtifactLock} />
            ))
          : state.inventory.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 p-2.5"
              >
                <div>
                  <p className="text-xs font-bold text-white">{item.nameTh}</p>
                  <p className="text-[10px] text-slate-400">{item.statSummary}</p>
                </div>
                <span className="rounded-lg bg-slate-800 px-2 py-1 font-mono text-xs font-bold text-amber-300">
                  x{item.quantity}
                </span>
              </div>
            ))}
      </div>
    </div>
  );
}
