import { useEffect, useState } from 'react';
import { Crown, KeyRound, LogOut, RotateCcw, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { CAMPAIGN_STAGES } from '../data/world';
import { preloadGameImages } from '../utils/imagePreloader';
import { soundEngine } from '../utils/soundEngine';
import { AuthModal } from './AuthModal';

const STAR_PARTICLES = [
  { left: '12%', bottom: '18%', size: 3, delay: '0s', duration: '5.5s', color: 'bg-amber-300' },
  { left: '24%', bottom: '32%', size: 2, delay: '1.2s', duration: '6.8s', color: 'bg-sky-300' },
  { left: '38%', bottom: '14%', size: 3, delay: '2.1s', duration: '6.2s', color: 'bg-amber-200' },
  { left: '52%', bottom: '25%', size: 2, delay: '0.6s', duration: '5.8s', color: 'bg-violet-300' },
  { left: '66%', bottom: '20%', size: 3, delay: '3.0s', duration: '7.1s', color: 'bg-amber-300' },
  { left: '78%', bottom: '38%', size: 2, delay: '1.8s', duration: '5.9s', color: 'bg-cyan-300' },
  { left: '86%', bottom: '16%', size: 3, delay: '2.6s', duration: '6.5s', color: 'bg-amber-200' },
  { left: '18%', bottom: '56%', size: 2, delay: '0.9s', duration: '6.4s', color: 'bg-amber-100' },
  { left: '74%', bottom: '62%', size: 2, delay: '3.4s', duration: '5.6s', color: 'bg-violet-200' },
  { left: '46%', bottom: '48%', size: 2, delay: '2.3s', duration: '6.9s', color: 'bg-amber-300' },
];

export function TitleScreen() {
  const { state, hasExistingSave, activeAccount, startGame, resetSave, logoutAction } = useGame();
  const [confirmReset, setConfirmReset] = useState(false);
  const [coverSrc, setCoverSrc] = useState('./assets/ui/patch_1_3_cover.png');
  const [bgFailed, setBgFailed] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  // Preload all 41 character, background, boss, and UI images immediately on Title Screen
  useEffect(() => {
    preloadGameImages();
  }, []);

  const savedStage = CAMPAIGN_STAGES[state.currentStageIndex] ?? CAMPAIGN_STAGES[0];

  return (
    <div
      style={{
        paddingTop: 'max(1.5rem, env(safe-area-inset-top))',
        paddingBottom: 'max(1.75rem, env(safe-area-inset-bottom))',
      }}
      className="bg-arcane-night relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-5 text-center"
    >
      {/* Full-Screen Ver 1.2 Cover Background + Midnight-Blue/Black Bottom Gradient Overlay */}
      {!bgFailed && (
        <>
          <img
            src={coverSrc}
            alt="Aethernia Ver 1.3 Cover"
            onError={() => {
              if (coverSrc === './assets/ui/patch_1_3_cover.png') {
                setCoverSrc('./assets/ui/patch_1_2_cover.png');
              } else if (coverSrc !== './assets/backgrounds/title_bg.png') {
                setCoverSrc('./assets/backgrounds/title_bg.png');
              } else {
                setBgFailed(true);
              }
            }}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070a14]/55 via-[#090d16]/25 to-[#060914]/95" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[#050812] via-[#090f24]/82 to-transparent" />
        </>
      )}

      {/* Radial Golden & Astral Ambient Glow */}
      <div className="pointer-events-none absolute top-1/3 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/12 blur-3xl" />
      <div className="pointer-events-none absolute bottom-12 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-indigo-500/15 blur-3xl" />

      {/* Rotating Arcane Magic Circle SVG */}
      <div className="pointer-events-none absolute top-[43%] left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-40">
        <svg viewBox="0 0 320 320" className="animate-spin-slow h-[310px] w-[310px]">
          <circle cx="160" cy="160" r="148" fill="none" stroke="rgba(251,191,36,0.35)" strokeWidth="1.2" strokeDasharray="6 6" />
          <circle cx="160" cy="160" r="134" fill="none" stroke="rgba(251,191,36,0.25)" strokeWidth="1" />
          <polygon
            points="160,18 283,230 37,230"
            fill="none"
            stroke="rgba(251,191,36,0.22)"
            strokeWidth="1"
          />
          <polygon
            points="160,302 37,90 283,90"
            fill="none"
            stroke="rgba(167,139,250,0.22)"
            strokeWidth="1"
          />
        </svg>
        <svg
          viewBox="0 0 220 220"
          className="animate-spin-reverse-slow absolute top-1/2 left-1/2 h-[196px] w-[196px] -translate-x-1/2 -translate-y-1/2"
        >
          <circle cx="110" cy="110" r="96" fill="none" stroke="rgba(251,191,36,0.3)" strokeWidth="1" strokeDasharray="3 8" />
          <rect
            x="42"
            y="42"
            width="136"
            height="136"
            fill="none"
            stroke="rgba(251,191,36,0.22)"
            strokeWidth="1"
            transform="rotate(45 110 110)"
          />
        </svg>
      </div>

      {/* Floating CSS Star Dust Particles (auto-hidden on Low Graphics mode) */}
      <div className="perf-particle pointer-events-none absolute inset-0 overflow-hidden">
        {STAR_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className={`animate-float-star absolute rounded-full ${p.color}`}
            style={{
              left: p.left,
              bottom: p.bottom,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDelay: p.delay,
              animationDuration: p.duration,
              boxShadow: '0 0 8px rgba(251,191,36,0.75)',
            }}
          />
        ))}
      </div>

      {/* Top Utility Bar: Multi-Account Switcher / Logout + Reset Save */}
      <div className="z-20 flex w-full items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowAuth(true);
            }}
            className="flex cursor-pointer items-center gap-1 rounded-full border border-amber-400/45 bg-slate-950/75 px-2.5 py-1 text-[10px] font-bold text-amber-200 backdrop-blur-md transition-colors hover:border-amber-300"
          >
            <KeyRound className="h-3 w-3 text-amber-300" />
            {activeAccount ? `${activeAccount.displayName} · สลับไอดี` : 'เข้าสู่ระบบ / สมัครไอดี'}
          </button>
          {activeAccount && (
            <button
              type="button"
              onClick={logoutAction}
              className="flex cursor-pointer items-center gap-0.5 rounded-full border border-rose-500/40 bg-slate-950/75 px-2 py-1 text-[10px] font-bold text-rose-300 backdrop-blur-md hover:border-rose-400"
              title="ออกจากระบบ"
            >
              <LogOut className="h-3 w-3" />
            </button>
          )}
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="flex cursor-pointer items-center gap-1 rounded-full border border-slate-700/70 bg-slate-950/60 px-2.5 py-1 text-[10px] font-medium text-slate-400 backdrop-blur-md transition-colors hover:border-rose-400/50 hover:text-rose-300"
            title="ล้างข้อมูลเซฟ"
          >
            <RotateCcw className="h-3 w-3" />
            Reset Save
          </button>
        ) : (
          <div className="arcane-glass flex items-center gap-1.5 rounded-full border-rose-500/50 px-2.5 py-1 text-[10px]">
            <span className="text-rose-200">ยืนยันล้างเซฟ?</span>
            <button
              type="button"
              onClick={() => {
                resetSave();
                setConfirmReset(false);
              }}
              className="cursor-pointer rounded-full bg-rose-600 px-2 py-0.5 font-bold text-white hover:bg-rose-500"
            >
              ล้าง
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="cursor-pointer rounded-full bg-slate-800 px-2 py-0.5 text-slate-300 hover:bg-slate-700"
            >
              ยกเลิก
            </button>
          </div>
        )}
      </div>

      {/* Center Emblem & Cinzel Gold Logo */}
      <div className="z-10 flex flex-col items-center">
        <div className="arcane-glass shimmer-5star mb-5 flex h-16 w-16 items-center justify-center rounded-2xl text-amber-300 shadow-[0_0_28px_rgba(251,191,36,0.3)]">
          <Crown className="h-8 w-8 drop-shadow-[0_0_10px_rgba(251,191,36,0.8)]" />
        </div>

        <h1 className="font-display bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500 bg-clip-text text-[40px] leading-none font-black tracking-[0.2em] text-transparent drop-shadow-[0_4px_20px_rgba(245,158,11,0.5)]">
          AETHERNIA
        </h1>

        <p
          className="mt-2.5 max-w-[320px] text-[13px] leading-relaxed font-semibold text-amber-200 drop-shadow-[0_0_12px_rgba(251,191,36,0.85)]"
          style={{ fontFamily: "'Noto Serif Thai', Georgia, serif" }}
        >
          ลำนำแห่งมงกุฎที่แตกสลาย และคัมภีร์ผู้จารึกชะตาดาราจักร
        </p>

        <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-amber-300/65 bg-gradient-to-r from-amber-500/25 via-fuchsia-500/20 to-cyan-400/25 px-3 py-1 shadow-[0_0_16px_rgba(251,191,36,0.35)]">
          <Sparkles className="h-3 w-3 shrink-0 text-amber-200" />
          <span className="text-[10px] leading-relaxed font-black text-amber-100">
            Ver 1.3 — เงาสะท้อนแห่งรอยแยกคู่ขนาน
          </span>
        </div>
        <p className="mt-1 text-[9.5px] tracking-wider text-amber-200/75 uppercase">
          Reflections of the Parallel Rift
        </p>

        <p className="mt-2 text-[11px] leading-relaxed font-medium text-slate-400">
          4 ฝ่าย · 8 ธาตุ · 7 วิถีแห่งชะตากรรม
        </p>
      </div>

      {/* Bottom Save Summary + Glowing Pulse TAP TO START */}
      <div className="z-10 flex w-full max-w-[300px] flex-col items-center gap-4 pb-3">
        <div className="arcane-glass w-full rounded-2xl px-4 py-3 text-xs">
          {activeAccount ? (
            <div className="space-y-1">
              <p className="flex items-center justify-center gap-1.5 font-bold text-amber-200">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                {activeAccount.displayName} (Lv.{state.chroniclerLevel} · ด่าน {savedStage.code})
              </p>
              <p className="font-mono text-[10px] text-cyan-300">UID: {activeAccount.uid}</p>
              <p className="tabular-nums text-[10px] text-slate-300">
                ทอง {state.resources.gold.toLocaleString()} · อัญมณี{' '}
                {state.resources.astralGems.toLocaleString()}
              </p>
            </div>
          ) : hasExistingSave ? (
            <div className="space-y-1">
              <p className="flex items-center justify-center gap-1.5 font-bold text-amber-200">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                ผู้จารึก Lv.{state.chroniclerLevel} · ด่าน {savedStage.code}
              </p>
              <p className="text-[10px] text-amber-200/80">
                แนะนำ: สมัครไอดีใหม่เพื่อแยกเซฟ & รับกล่อง 5★ ฟรี!
              </p>
            </div>
          ) : (
            <p className="text-slate-300">เข้าสู่ระบบหรือสมัครไอดีใหม่เพื่อรับกล่อง 5★ ฟรี!</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.unlockAudio();
            soundEngine.playClick();
            if (!activeAccount) {
              setShowAuth(true);
              return;
            }
            startGame();
          }}
          className="rpg-btn-gold animate-arcane-pulse shimmer-5star font-display w-full cursor-pointer rounded-2xl px-4 py-3.5 text-xs font-black tracking-wide"
        >
          {activeAccount
            ? 'แตะเพื่อเปิดหน้าคัมภีร์แห่งโชคชะตา'
            : 'เข้าสู่ระบบ / สมัครไอดีเพื่อเริ่มผจญภัย'}
        </button>
      </div>

      <AuthModal open={showAuth} onClose={() => setShowAuth(false)} />
    </div>
  );
}
