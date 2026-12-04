import { useState, useSyncExternalStore } from 'react';
import { BookOpen, Crown, Gift, Sparkles, Swords, Users, X } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';
import { performanceSettings } from '../utils/performanceSettings';

interface PatchNotesModalProps {
  open: boolean;
  onClose: () => void;
  onOpenMailbox: () => void;
  onOpenAstreaGacha: () => void;
  onOpenAstreaQuest: () => void;
}

export function PatchNotesModal({
  open,
  onClose,
  onOpenMailbox,
  onOpenAstreaGacha,
  onOpenAstreaQuest,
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
        {/* Patch 1.2 Cover Artwork Header (with graceful fallback) */}
        <div className="relative h-40 shrink-0 overflow-hidden border-b border-amber-400/40 bg-gradient-to-br from-[#1c1036] via-[#2b1a0c] to-[#0f1d38]">
          {!coverFailed && (
            <img
              src="./assets/ui/patch_1_2_cover.png"
              alt="Ver 1.2 Cover — ยามดวงดาราหวนคืนสู่ปฐมกาล"
              onError={() => setCoverFailed(true)}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070b16] via-[#090f24]/45 to-[#060912]/45" />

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
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/80 bg-gradient-to-r from-amber-400/35 via-fuchsia-400/35 to-cyan-300/35 px-2.5 py-0.5 text-[9px] leading-relaxed font-black text-amber-100 shadow">
              <Crown className="h-3 w-3" />
              PATCH UPDATE VER 1.2
            </span>
            <h2 className="mt-1 bg-gradient-to-r from-amber-100 via-yellow-200 to-amber-300 bg-clip-text text-base leading-relaxed font-black text-transparent drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              ยามดวงดาราหวนคืนสู่ปฐมกาล
            </h2>
            <p className="text-[10px] leading-relaxed font-semibold text-amber-100/85">
              When the Stars Return to Genesis
            </p>
          </div>
        </div>

        {/* Highlights */}
        <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3.5 text-[11px]">
          <div className="rounded-2xl border border-amber-300/45 bg-amber-950/25 p-3">
            <p className="flex items-center gap-1.5 leading-relaxed font-black text-amber-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              ปฐมเทพี MYTHIC เพียงหนึ่งเดียว: แอสเทรีย (Astrea)
            </p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-slate-200">
              เปิดตัวตัวละคร 5★ พิเศษระดับ MYTHIC พร้อมคัตซีนวิดีโออัลติเมทเต็มหน้าจอ, อาวุธประจำตัว "อัสตรัม เอเทอร์นัม" และบทตำนานปฐมเทพี 4 ด่าน (รับกรอบ/ฉายา "พยานแห่งปฐมกาล" + 500 เพชรดารา)
            </p>
          </div>

          <div className="rounded-2xl border border-fuchsia-400/35 bg-fuchsia-950/25 p-3">
            <p className="flex items-center gap-1.5 leading-relaxed font-black text-fuchsia-200">
              <Swords className="h-3.5 w-3.5 text-fuchsia-300" />
              เนื้อเรื่องบทที่ 7 & บอส 2 เฟส: น็อกซ์ เอเทอร์นัม
            </p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-slate-200">
              เปิดด่านใหม่ 7-1 ถึง 7-10 ทั้งโหมดปกติและฝันร้าย พร้อมบอส 2 เฟส "อวตารสุริยคราส" ที่กางโล่วิถีสุริยคราสและชาร์จเตือนก่อนปล่อยท่าใหญ่!
            </p>
          </div>

          <div className="rounded-2xl border border-cyan-400/35 bg-cyan-950/25 p-3">
            <p className="flex items-center gap-1.5 leading-relaxed font-black text-cyan-200">
              <Users className="h-3.5 w-3.5 text-cyan-300" />
              ชุดทีมสำเร็จรูป 3 ช่อง & จูนประสิทธิภาพ Android
            </p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-slate-200">
              สลับชุดทีม 1 / 2 / 3 ได้ทันทีในหน้าจัดทีม พร้อมระบบล้างแรมวิดีโออัตโนมัติ, ปุ่มตั้งค่าคุณภาพด่วน และตู้เพลงดาราจักรครบ 7 เพลงจริง!
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-400/45 bg-emerald-950/30 p-3">
            <p className="flex items-center gap-1.5 leading-relaxed font-black text-emerald-200">
              <Gift className="h-3.5 w-3.5 text-emerald-300" />
              ของขวัญชดเชยอัปเดต Ver 1.2 ในกล่องจดหมาย!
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
                onOpenAstreaGacha();
              }}
              className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-amber-200/80 bg-gradient-to-r from-amber-400 via-yellow-300 to-fuchsia-300 py-2 text-[10.5px] leading-relaxed font-black text-slate-950 shadow active:scale-95"
            >
              <Sparkles className="h-3.5 w-3.5" />
              ตู้กาชาแอสเทรีย
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playUiTap();
                onClose();
                onOpenAstreaQuest();
              }}
              className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-fuchsia-300/60 bg-fuchsia-950/65 py-2 text-[10.5px] leading-relaxed font-black text-fuchsia-100 hover:bg-fuchsia-900/70 active:scale-95"
            >
              <BookOpen className="h-3.5 w-3.5" />
              เควสต์ตำนาน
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
