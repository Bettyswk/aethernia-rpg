import { useState } from 'react';
import { Gift, KeyRound, LogIn, UserPlus, Users, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { soundEngine } from '../utils/soundEngine';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  const {
    accounts,
    activeAccount,
    registerAccountAction,
    loginAccountAction,
    quickSwitchAccountAction,
  } = useGame();

  const [mode, setMode] = useState<'login' | 'register'>(() =>
    accounts.length === 0 ? 'register' : 'login',
  );
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (mode === 'register') {
      const res = registerAccountAction(username, password, displayName);
      if (!res.ok) {
        setErrorMsg(res.error ?? 'ไม่สามารถสมัครไอดีได้');
        return;
      }
      setUsername('');
      setPassword('');
      setDisplayName('');
      onClose();
    } else {
      const res = loginAccountAction(username, password);
      if (!res.ok) {
        setErrorMsg(res.error ?? 'เข้าสู่ระบบไม่สำเร็จ');
        return;
      }
      setUsername('');
      setPassword('');
      onClose();
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#050811]/92 p-3.5 backdrop-blur-md">
      <div className="rpg-panel-ornate rpg-bg-stone flex max-h-[90%] w-full max-w-[375px] flex-col overflow-hidden rounded-2xl p-4 text-left shadow-2xl">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between border-b border-amber-400/25 pb-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-400/45 bg-amber-500/20 text-amber-300">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-sm font-black text-amber-200">
                บัญชีผู้จารึก (Multi-Account)
              </h3>
              <p className="text-[10px] text-slate-400">แยกไฟล์เซฟความคืบหน้า 100% ตามเลข UID 9 หลัก</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="cursor-pointer rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="mb-3 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMode('login');
              setErrorMsg(null);
            }}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition-all ${
              mode === 'login'
                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                : 'border-slate-800 bg-slate-950/75 text-slate-400'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            เข้าสู่ระบบ (Login)
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMode('register');
              setErrorMsg(null);
            }}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition-all ${
              mode === 'register'
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                : 'border-slate-800 bg-slate-950/75 text-slate-400'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            สมัครไอดีใหม่
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-0.5">
          {/* Login / Register Form */}
          <form onSubmit={handleSubmit} className="space-y-2">
            <div>
              <label className="mb-0.5 block text-[10px] font-bold text-slate-300">
                ชื่อผู้ใช้ (Username)
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="เช่น chronicler01"
                className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                required
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="mb-0.5 block text-[10px] font-bold text-slate-300">
                  ชื่อผู้จารึกในเกม (Display Name)
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="เช่น อัศวินแห่งดารา"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="mb-0.5 block text-[10px] font-bold text-slate-300">
                รหัสผ่าน (Password)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="อย่างน้อย 4 ตัวอักษร"
                className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                required
              />
            </div>

            {mode === 'register' && (
              <div className="rounded-xl border border-amber-400/35 bg-amber-950/25 p-2 text-[10px] text-amber-100">
                <p className="flex items-center gap-1 font-black text-amber-300">
                  <Gift className="h-3.5 w-3.5" />
                  แพ็กต้อนรับไอดีใหม่ฟรีทันที!
                </p>
                <p className="mt-0.5 leading-relaxed text-amber-100/90">
                  💎 3,200 Gems · 🎫 10 ตั๋วสุ่ม · 🪙 25,000 Gold · ✨ 15,000 Shards · 📖 10 Tomes · 🛡️ เซ็ตอัศวินรุ่งอรุณ 4★ ครบชุด + 🎁 กล่องเลือกตัวละคร 5★ ฟรี 1 ตัว!
                </p>
              </div>
            )}

            {errorMsg && (
              <p className="rounded-lg border border-rose-500/50 bg-rose-950/60 px-2.5 py-1.5 text-[10px] font-bold text-rose-200">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="rpg-btn-gold w-full cursor-pointer rounded-xl py-2.5 text-xs font-black"
            >
              {mode === 'register' ? 'สมัครไอดีใหม่ & รับแพ็กต้อนรับ' : 'เข้าสู่ระบบ'}
            </button>
          </form>

          {/* Local Quick Switch Account List */}
          <div className="border-t border-slate-800 pt-2.5">
            <h4 className="mb-1.5 flex items-center gap-1.5 text-[11px] font-black text-cyan-300">
              <Users className="h-3.5 w-3.5" />
              ไอดีในเครื่อง (Quick Switch) · {accounts.length} บัญชี
            </h4>
            {accounts.length === 0 ? (
              <p className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-center text-[10px] text-slate-400">
                ยังไม่มีไอดีที่บันทึกไว้ในเครื่อง — สมัครไอดีใหม่ด้านบนได้เลย!
              </p>
            ) : (
              <div className="space-y-1.5">
                {accounts.map((acc) => {
                  const isCurrent = activeAccount?.uid === acc.uid;
                  return (
                    <div
                      key={acc.uid}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 ${
                        isCurrent
                          ? 'border-amber-400/60 bg-amber-500/15'
                          : 'border-slate-800 bg-slate-950/75'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white">
                          {acc.displayName}{' '}
                          <span className="font-normal text-slate-400">(@{acc.username})</span>
                        </p>
                        <p className="font-mono text-[9px] text-amber-300">UID: {acc.uid}</p>
                      </div>
                      <button
                        type="button"
                        disabled={isCurrent}
                        onClick={() => {
                          quickSwitchAccountAction(acc.uid);
                          onClose();
                        }}
                        className={`shrink-0 rounded-lg px-2.5 py-1 text-[10px] font-black ${
                          isCurrent
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'rpg-btn-arcane cursor-pointer'
                        }`}
                      >
                        {isCurrent ? 'ใช้งานอยู่' : 'สลับไอดี'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
