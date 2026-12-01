import { useEffect, useState } from 'react';
import { Check, Crown, Sparkles, UserRound, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { soundEngine } from '../utils/soundEngine';
import { McAvatar, type McGender } from './McAvatar';

export function McProfileModal() {
  const {
    state,
    activeAccount,
    mcProfileOpen,
    closeMcProfile,
    setMcProfile,
  } = useGame();

  const [selectedGender, setSelectedGender] = useState<McGender>(state.mcGender);
  const [nameInput, setNameInput] = useState<string>(
    state.mcName || activeAccount?.displayName || 'ผู้จารึกแห่งเอเธอร์เนีย',
  );

  useEffect(() => {
    if (mcProfileOpen) {
      setSelectedGender(state.mcGender);
      setNameInput(state.mcName || activeAccount?.displayName || 'ผู้จารึกแห่งเอเธอร์เนีย');
    }
  }, [mcProfileOpen, state.mcGender, state.mcName, activeAccount?.displayName]);

  if (!mcProfileOpen) return null;

  const handleSave = () => {
    soundEngine.playReward();
    setMcProfile(selectedGender, nameInput.trim() || 'ผู้จารึกแห่งเอเธอร์เนีย');
    closeMcProfile();
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-xs">
      <div className="rpg-panel-ornate rpg-bg-stone w-full max-w-[360px] overflow-hidden rounded-3xl border border-amber-300/50 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-400/25 bg-[#090d16]/90 px-4 py-3">
          <div className="flex items-center gap-2">
            <UserRound className="h-4.5 w-4.5 text-amber-300" />
            <div>
              <h3 className="font-display text-sm font-black text-amber-100">
                โปรไฟล์ผู้จารึก (ตัวละครหลัก MC)
              </h3>
              <p className="text-[10px] text-slate-400">
                UID: {activeAccount?.uid ?? 'GUEST'} · เลเวล {state.chroniclerLevel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              closeMcProfile();
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-300 hover:text-white"
            aria-label="ปิดหน้าต่างโปรไฟล์"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-4">
          {/* Gender Picker */}
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-black text-amber-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              เลือกรูปลักษณ์ตัวละครหลัก (ใช้เดินสำรวจโลก & รูปโปรไฟล์)
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'male' as const, label: 'ผู้จารึกชาย', sub: 'นักเดินทางถือตะเกียงทอง' },
                  { id: 'female' as const, label: 'ผู้จารึกหญิง', sub: 'นักเดินทางถือตะเกียงดารา' },
                ] as const
              ).map((opt) => {
                const active = selectedGender === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedGender(opt.id);
                    }}
                    className={`relative flex cursor-pointer flex-col items-center rounded-2xl border-2 p-3 text-center transition-all active:scale-95 ${
                      active
                        ? 'border-amber-300 bg-amber-500/15 shadow-[0_0_20px_rgba(251,191,36,0.3)]'
                        : 'border-slate-700/80 bg-slate-900/75 opacity-80 hover:opacity-100'
                    }`}
                  >
                    {active && (
                      <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-slate-950">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    )}
                    <McAvatar
                      gender={opt.id}
                      className={`h-16 w-16 rounded-2xl border-2 ${
                        active ? 'border-amber-300' : 'border-slate-600'
                      }`}
                    />
                    <p className="mt-2 text-xs font-black text-white">{opt.label}</p>
                    <p className="text-[9.5px] text-slate-300">{opt.sub}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* MC Name Input */}
          <div>
            <label
              htmlFor="mc-name-input"
              className="mb-1.5 flex items-center gap-1.5 text-[11px] font-black text-amber-200"
            >
              <Crown className="h-3.5 w-3.5 text-amber-300" />
              ชื่อผู้จารึก (MC Name)
            </label>
            <input
              id="mc-name-input"
              type="text"
              maxLength={22}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="กรอกชื่อตัวละครหลัก..."
              className="w-full rounded-xl border border-amber-300/35 bg-slate-950/90 px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-300"
            />
          </div>

          {/* Save Button */}
          <button
            type="button"
            onClick={handleSave}
            className="rpg-btn-gold flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl text-xs font-black active:scale-95"
          >
            <Check className="h-4 w-4" />
            บันทึกโปรไฟล์ & สลับตัวละครหลักทันที
          </button>
        </div>
      </div>
    </div>
  );
}
