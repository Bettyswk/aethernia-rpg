import { useState, useSyncExternalStore } from 'react';
import { Clock, Crown, Gift, Layers, Sparkles, Star, X } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';
import { performanceSettings } from '../utils/performanceSettings';

interface PatchNotesModalProps {
  open: boolean;
  onClose: () => void;
  onOpenMailbox: () => void;
  onOpenParallelRift: () => void;
  onOpenAstreaGacha: () => void;
}

export function PatchNotesModal({
  open,
  onClose,
  onOpenMailbox,
  onOpenParallelRift,
  onOpenAstreaGacha,
}: PatchNotesModalProps) {
  const perf = useSyncExternalStore(
    performanceSettings.subscribe,
    performanceSettings.getSnapshot,
  );
  const [coverFailed, setCoverFailed] = useState(false);

  if (!open) return null;

  const blurCls = perf.graphicsQuality === 'low' ? '' : 'backdrop-blur-md';

  return (
    <div
      style={{
        paddingTop: 'max(0.85rem, env(safe-area-inset-top))',
        paddingBottom: 'max(0.85rem, env(safe-area-inset-bottom))',
      }}
      className={`absolute inset-0 z-[70] flex items-center justify-center bg-[#060910]/90 px-3.5 ${blurCls}`}
    >
      <div className="arcane-glass rpg-bg-astral flex max-h-[90%] w-full max-w-[390px] flex-col overflow-hidden rounded-3xl border-2 border-amber-300/75 shadow-[0_0_40px_rgba(251,191,36,0.35)]">
        {/* Patch 1.3 Cover Artwork Header */}
        <div className="relative h-36 shrink-0 overflow-hidden border-b border-amber-400/40 bg-gradient-to-br from-[#1b1038] via-[#131d3d] to-[#0a0f24]">
          {!coverFailed && (
            <img
              src="./assets/ui/patch_1_3_cover.png"
              alt="Ver 1.3 — เงาสะท้อนแห่งรอยแยกคู่ขนาน"
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.fallback) {
                  img.dataset.fallback = '1';
                  img.src = './assets/ui/patch_1_2_cover.png';
                } else {
                  setCoverFailed(true);
                }
              }}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-75"
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070b16] via-[#090f24]/55 to-[#060912]/40" />

          <button
            type="button"
            onClick={() => {
              audioEngine.playUiTap();
              onClose();
            }}
            className="absolute top-2.5 right-2.5 z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-amber-300/45 bg-slate-950/80 text-slate-200 hover:border-amber-300 hover:text-white"
            aria-label="ปิดประกาศอัปเดต"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-3">
            <span className="inline-flex items-center gap-1 rounded-full border border-fuchsia-300/80 bg-gradient-to-r from-fuchsia-500/35 via-amber-400/30 to-cyan-400/35 px-2.5 py-0.5 text-[9px] leading-relaxed font-black text-amber-100 shadow">
              <Crown className="h-3 w-3" />
              PATCH UPDATE VER 1.3
            </span>
            <h2 className="mt-1 bg-gradient-to-r from-amber-100 via-fuchsia-200 to-cyan-200 bg-clip-text text-base leading-relaxed font-black text-transparent drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              เงาสะท้อนแห่งรอยแยกคู่ขนาน
            </h2>
            <p className="text-[10px] leading-relaxed font-semibold text-amber-100/85">
              Reflections of the Parallel Rift
            </p>
          </div>
        </div>

        {/* Highlights */}
        <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3.5 text-[11px]">
          <div className="rounded-2xl border border-fuchsia-400/45 bg-fuchsia-950/25 p-3">
            <p className="flex items-center gap-1.5 leading-relaxed font-black text-fuchsia-200">
              <Layers className="h-3.5 w-3.5 text-fuchsia-300" />
              โหมด Endgame 2 ทีม: รอยแยกคู่ขนาน (Parallel Rift)
            </p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-slate-200">
              ท้าทาย 8 ชั้น (ห้องมิติ 1 ทีม A + ห้องมิติ 2 ทีม B ห้ามใช้ตัวซ้ำ!) สะสมสูงสุด 24 ดาว รับเพชรดารา, Relic Essence และผงผลึกอาร์ติแฟกต์ รีเซ็ตทุกสัปดาห์!
            </p>
          </div>

          <div className="rounded-2xl border border-amber-300/45 bg-amber-950/25 p-3">
            <p className="flex items-center gap-1.5 leading-relaxed font-black text-amber-200">
              <Star className="h-3.5 w-3.5 text-amber-300" />
              ระบบกลุ่มดาวตัวซ้ำ C1–C6 (Astral Constellations)
            </p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-slate-200">
              ปลดล็อกพลังกลุ่มดาว C1–C6 ทำงานจริงในสนามรบ พร้อมหน้าต่างวงแหวนดาว 6 ดวงในเมนูตัวละคร และโอนย้ายตัวซ้ำจากเซฟเก่าให้ครบ 100% อัตโนมัติ!
            </p>
          </div>

          <div className="rounded-2xl border border-cyan-400/35 bg-cyan-950/25 p-3">
            <p className="flex items-center gap-1.5 leading-relaxed font-black text-cyan-200">
              <Clock className="h-3.5 w-3.5 text-cyan-300" />
              หีบ AFK ออฟไลน์ตามเวลาจริง (สูงสุด 12 ชม.)
            </p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-slate-200">
              คำนวณเวลาออฟไลน์จริงครอบคลุมทั้ง 7 บท + โหมดฝันร้าย รับ Gold, Soul Shards, ตำราสกิล และผงผลึก พร้อมสุ่มแถมของขวัญสายสัมพันธ์/อาวุธ 3★ เมื่อสะสมเกิน 4 ชม.!
            </p>
          </div>

          <div className="rounded-2xl border border-indigo-400/40 bg-indigo-950/30 p-3">
            <p className="flex items-center gap-1.5 leading-relaxed font-black text-indigo-200">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              ระบบ QoL ใหม่ + ฉากผจญภัยมีชีวิต + หอเกียรติยศ
            </p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-slate-200">
              • รีเซ็ตเลเวลคืนทรัพยากร 100% (ฟรี 3 ครั้ง/สัปดาห์), ล็อกอาร์ติแฟกต์, ย่อย 3★ อัตโนมัติ, กวาดล้าง x1/x3 และปุ่มวิเคราะห์ทีม (Smart Synergy)
              <br />• ฉากผจญภัย: ภูตแสงดาวติดตามตัวชี้ทางหีบ, แคมป์ไฟพักแรม (+15% ATK/DEF), พ่อค้าพเนจรรายวัน และเสาปริศนาธาตุ!
              <br />• กราฟสรุปผลแยกดาเมจสกิล vs ปฏิกิริยาธาตุ, บีบอัดโค้ดเซฟ AETH13 + Checksum และหอเกียรติยศในหน้าโปรไฟล์!
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-400/45 bg-emerald-950/30 p-3">
            <p className="flex items-center gap-1.5 leading-relaxed font-black text-emerald-200">
              <Gift className="h-3.5 w-3.5 text-emerald-300" />
              ของขวัญต้อนรับแพตช์ Ver 1.3 ในกล่องจดหมาย!
            </p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-emerald-100/90">
              มอบให้ทุกไอดีอัตโนมัติ: <strong>1,600 เพชรดารา + 10 ตั๋วดาราจักร</strong> กดรับได้ที่กล่องจดหมาย (Mailbox)
            </p>
          </div>
        </div>

        {/* Footer Shortcut Actions */}
        <div className="shrink-0 space-y-1.5 border-t border-amber-400/25 bg-[#090d16]/95 p-3">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                audioEngine.playUiTap();
                onClose();
                onOpenParallelRift();
              }}
              className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-fuchsia-300/70 bg-gradient-to-r from-fuchsia-500/80 via-violet-500/80 to-indigo-500/80 py-2 text-[10.5px] leading-relaxed font-black text-white shadow active:scale-95"
            >
              <Layers className="h-3.5 w-3.5" />
              รอยแยกคู่ขนาน
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playUiTap();
                onClose();
                onOpenAstreaGacha();
              }}
              className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-amber-200/80 bg-gradient-to-r from-amber-400 via-yellow-300 to-fuchsia-300 py-2 text-[10.5px] leading-relaxed font-black text-slate-950 shadow active:scale-95"
            >
              <Sparkles className="h-3.5 w-3.5" />
              ตู้ MYTHIC แอสเทรีย
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                audioEngine.playUiTap();
                onClose();
                onOpenMailbox();
              }}
              className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-emerald-400/50 bg-emerald-950/50 py-1.5 text-[10px] leading-relaxed font-black text-emerald-200 active:scale-95"
            >
              <Gift className="h-3 w-3" />
              รับของขวัญจดหมาย
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playUiTap();
                onClose();
              }}
              className="cursor-pointer rounded-xl border border-slate-700 bg-slate-900 py-1.5 text-[10px] leading-relaxed font-bold text-slate-200 hover:border-amber-300 active:scale-95"
            >
              เข้าสู่เกมเลย
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
