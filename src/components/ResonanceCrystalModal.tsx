import { useState } from 'react';
import { Crown, Gem, Lock, Plus, Sparkles, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { CHARACTER_MAP } from '../data/characters';
import { audioEngine } from '../utils/audioEngine';
import { HeroPortrait } from './HeroPortrait';

export function ResonanceCrystalModal() {
  const {
    state,
    resonanceOpen,
    closeResonance,
    resonanceLevel,
    resonanceAnchorHeroIds,
    addHeroToResonance,
    removeHeroFromResonance,
    unlockResonanceSlot,
  } = useGame();

  const [pickerOpen, setPickerOpen] = useState(false);

  if (!resonanceOpen) return null;

  const slots = state.resonanceSlots ?? [];
  const unlockedCap = state.resonanceUnlockedSlots ?? 4;
  const maxSlots = 8;

  const eligibleHeroes = state.ownedHeroIds.filter(
    (id) => !resonanceAnchorHeroIds.includes(id) && !slots.includes(id),
  );

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#060910]/90 p-3.5 backdrop-blur-md">
      <div className="arcane-glass rpg-bg-astral flex max-h-[90%] w-full max-w-[380px] flex-col overflow-hidden rounded-3xl border-2 border-cyan-300/60 shadow-[0_0_40px_rgba(56,189,248,0.25)]">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-cyan-400/25 bg-[#090d16]/90 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-300/65 bg-cyan-500/20 text-cyan-200 shadow-[0_0_14px_rgba(56,189,248,0.45)]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-sm leading-relaxed font-black text-cyan-100">
                แท่นเชื่อมพลังดาราจักร
              </h2>
              <p className="text-[10px] leading-relaxed text-slate-300">
                ยกระดับเลเวลตัวละครอื่นให้เท่ากับทีมหลัก 4 ตัวอัตโนมัติ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiTap();
              setPickerOpen(false);
              closeResonance();
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-300 hover:text-white"
            aria-label="ปิดแท่นเชื่อมพลัง"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto p-3.5">
          {/* Resonance Level Banner */}
          <div className="flex items-center justify-between rounded-2xl border border-cyan-300/50 bg-gradient-to-r from-cyan-950/75 via-sky-950/60 to-slate-950 px-3.5 py-2.5">
            <div>
              <p className="text-[10px] leading-relaxed font-bold text-cyan-200/90">
                ระดับเชื่อมพลังปัจจุบัน (Resonance Level)
              </p>
              <p className="text-[9.5px] leading-relaxed text-slate-300">
                คำนวณจากเลเวลต่ำสุดใน 4 ตัวละครสูงสุดของคุณ
              </p>
            </div>
            <div className="rounded-2xl border border-cyan-300 bg-cyan-400/20 px-3 py-1 font-mono text-lg font-black text-cyan-200 shadow-[0_0_16px_rgba(56,189,248,0.45)]">
              Lv.{resonanceLevel}
            </div>
          </div>

          {/* Top 4 Anchor Heroes */}
          <div>
            <p className="mb-1.5 flex items-center gap-1 text-[10.5px] leading-relaxed font-black text-amber-200">
              <Crown className="h-3.5 w-3.5 text-amber-300" />
              ผู้ค้ำจุนระดับพลัง 4 อันดับแรก (อัตโนมัติ)
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {Array.from({ length: 4 }, (_, idx) => {
                const hid = resonanceAnchorHeroIds[idx];
                const def = hid ? CHARACTER_MAP[hid] : null;
                const lv = hid ? (state.heroLevels[hid] ?? 1) : 0;
                return (
                  <div
                    key={idx}
                    className="flex flex-col items-center rounded-xl border border-amber-300/45 bg-slate-950/80 p-1.5 text-center"
                  >
                    {def ? (
                      <>
                        <HeroPortrait
                          heroId={def.id}
                          variant="avatar"
                          className="h-11 w-11 rounded-lg border border-amber-300/70"
                        />
                        <p className="mt-1 w-full truncate text-[9px] font-bold text-white">
                          {def.name}
                        </p>
                        <span className="font-mono text-[9.5px] font-black text-amber-300">
                          Lv.{lv}
                        </span>
                      </>
                    ) : (
                      <div className="flex h-16 items-center justify-center text-[9px] text-slate-500">
                        ว่าง
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Resonance Slots (4 Free -> Up to 8 Slots) */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <p className="text-[10.5px] leading-relaxed font-black text-cyan-200">
                ช่องเชื่อมพลัง ({slots.length} / {unlockedCap} ช่องที่เปิดใช้)
              </p>
              <span className="font-mono text-[9px] text-slate-400">สูงสุด {maxSlots} ช่อง</span>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {Array.from({ length: maxSlots }, (_, idx) => {
                const isLocked = idx >= unlockedCap;
                const heroId = !isLocked ? slots[idx] : undefined;
                const def = heroId ? CHARACTER_MAP[heroId] : null;

                if (isLocked) {
                  const isNextToUnlock = idx === unlockedCap;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={!isNextToUnlock}
                      onClick={() => isNextToUnlock && unlockResonanceSlot()}
                      className={`flex min-h-[78px] flex-col items-center justify-center gap-1 rounded-xl border p-1.5 text-center transition-all ${
                        isNextToUnlock
                          ? 'cursor-pointer border-amber-400/55 bg-amber-950/25 text-amber-200 hover:border-amber-300 active:scale-95'
                          : 'cursor-not-allowed border-slate-800 bg-slate-950/60 text-slate-500 opacity-65'
                      }`}
                    >
                      <Lock className="h-4 w-4" />
                      {isNextToUnlock ? (
                        <span className="flex items-center gap-0.5 font-mono text-[8.5px] font-black">
                          <Gem className="h-2.5 w-2.5 text-violet-300" />
                          200
                        </span>
                      ) : (
                        <span className="text-[8px]">ล็อก</span>
                      )}
                    </button>
                  );
                }

                if (def && heroId) {
                  return (
                    <div
                      key={idx}
                      className="relative flex min-h-[78px] flex-col items-center justify-center rounded-xl border border-cyan-300/75 bg-cyan-950/40 p-1.5 text-center shadow-[0_0_12px_rgba(56,189,248,0.25)]"
                    >
                      <button
                        type="button"
                        onClick={() => removeHeroFromResonance(heroId)}
                        className="absolute -top-1 -right-1 flex h-4.5 w-4.5 cursor-pointer items-center justify-center rounded-full bg-rose-500 text-white shadow"
                        title="ถอดออกจากแท่นเชื่อมพลัง"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                      <HeroPortrait
                        heroId={def.id}
                        variant="avatar"
                        className="h-10 w-10 rounded-lg border border-cyan-300/80"
                      />
                      <p className="mt-0.5 w-full truncate text-[9px] font-bold text-white">
                        {def.name}
                      </p>
                      <span className="font-mono text-[9.5px] font-black text-cyan-300">
                        Lv.{Math.max(state.heroLevels[heroId] ?? 1, resonanceLevel)}
                      </span>
                    </div>
                  );
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      audioEngine.playUiTap();
                      setPickerOpen(true);
                    }}
                    className="flex min-h-[78px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-cyan-400/55 bg-slate-950/75 text-cyan-300 transition-colors hover:border-cyan-300 hover:bg-cyan-950/30 active:scale-95"
                  >
                    <Plus className="h-5 w-5" />
                    <span className="text-[8.5px] font-bold">ใส่ตัวละคร</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Inline Hero Picker */}
          {pickerOpen && (
            <div className="rounded-2xl border border-cyan-400/45 bg-slate-950/90 p-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[11px] leading-relaxed font-black text-cyan-200">
                  เลือกตัวละครเข้าสู่แท่นเชื่อมพลัง
                </p>
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  className="cursor-pointer rounded bg-slate-800 px-2 py-0.5 text-[9.5px] text-slate-300"
                >
                  ปิด
                </button>
              </div>
              {eligibleHeroes.length === 0 ? (
                <p className="py-2 text-center text-[10px] leading-relaxed text-slate-400">
                  ไม่มีตัวละครอื่นที่ว่างสำหรับใส่เพิ่ม (ตัวละครทั้งหมดอยู่ในทีมหลักหรือแท่นเชื่อมพลังแล้ว)
                </p>
              ) : (
                <div className="grid max-h-40 grid-cols-2 gap-1.5 overflow-y-auto">
                  {eligibleHeroes.map((hid) => {
                    const def = CHARACTER_MAP[hid];
                    if (!def) return null;
                    return (
                      <button
                        key={hid}
                        type="button"
                        onClick={() => {
                          addHeroToResonance(hid);
                          setPickerOpen(false);
                        }}
                        className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 p-1.5 text-left hover:border-cyan-300"
                      >
                        <HeroPortrait
                          heroId={def.id}
                          variant="avatar"
                          className="h-8 w-8 shrink-0 rounded-lg border border-amber-300/50"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[10px] font-black text-white">{def.name}</p>
                          <p className="font-mono text-[8.5px] text-cyan-300">
                            Lv.{state.heroLevels[hid] ?? 1} → Lv.{resonanceLevel}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
