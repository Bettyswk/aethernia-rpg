import { useEffect, useState, useSyncExternalStore } from 'react';
import { Sparkles } from 'lucide-react';
import { performanceSettings } from '../utils/performanceSettings';

const FANTASY_LOADING_TIPS: string[] = [
  'กำลังรวบรวมเศษเสี้ยวแห่งปฐมธาตุ...',
  'กำลังเปิดหน้าคัมภีร์ไร้หน้า...',
  'กำลังปลุกพลังวิถีแห่งดาราจักรทั้งเจ็ด...',
  'กำลังเชื่อมเส้นทางสู่มหาวิหารสุริยันทองคำ...',
  'กำลังปรับจูนกระแสเวทมนตร์และอาวุธประจำตัว...',
  'กำลังจารึกชะตากรรมของผู้จารึกแห่งเอเธอร์เนีย...',
];

interface AstralLoaderProps {
  mode?: 'fullscreen' | 'compact';
  progress?: number; // 0..100 for fullscreen mode
  label?: string;
  className?: string;
}

export function AstralLoader({
  mode = 'compact',
  progress = 0,
  label,
  className = '',
}: AstralLoaderProps) {
  const perf = useSyncExternalStore(performanceSettings.subscribe, performanceSettings.getSnapshot);
  const isLowGfx = perf.graphicsQuality === 'low';
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    if (mode !== 'fullscreen') return;
    const timer = window.setInterval(() => {
      setTipIndex((prev) => (prev + 1) % FANTASY_LOADING_TIPS.length);
    }, 1500);
    return () => window.clearInterval(timer);
  }, [mode]);

  // =========================================================================
  // COMPACT SPINNER MODE (for modals, account switch, image loading, gacha)
  // =========================================================================
  if (mode === 'compact') {
    return (
      <div className={`inline-flex flex-col items-center justify-center gap-1.5 ${className}`}>
        <div className="relative flex h-9 w-9 items-center justify-center">
          <svg
            viewBox="0 0 48 48"
            className={`h-full w-full ${isLowGfx ? 'animate-spin' : 'animate-spin-slow'}`}
            style={{ animationDuration: '2.2s' }}
          >
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="rgba(251,191,36,0.28)"
              strokeWidth="2"
            />
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2.4"
              strokeDasharray="34 90"
              strokeLinecap="round"
            />
            <circle
              cx="24"
              cy="24"
              r="13"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.6"
              strokeDasharray="18 55"
              strokeLinecap="round"
            />
          </svg>
          <Sparkles className="absolute h-3.5 w-3.5 text-amber-200" />
        </div>
        {label && (
          <span className="text-[10px] leading-relaxed font-semibold text-amber-200/90">
            {label}
          </span>
        )}
      </div>
    );
  }

  // =========================================================================
  // FULL-SCREEN PRELOADER OVERLAY (Double Rotating Golden Magic Circle)
  // =========================================================================
  const clampedProgress = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <div
      className={`absolute inset-0 z-[70] flex flex-col items-center justify-center bg-gradient-to-b from-[#070b18] via-[#0b1226] to-[#050811] px-6 text-center text-slate-100 select-none ${className}`}
    >
      {/* Subtle Ambient Golden Radial Glow */}
      {!isLowGfx && (
        <div className="pointer-events-none absolute h-64 w-64 rounded-full bg-amber-400/12 blur-3xl" />
      )}

      {/* Double Rotating Magic Circle */}
      <div className="relative flex h-44 w-44 items-center justify-center">
        {/* Outer Golden Arcane Ring (Clockwise) */}
        <svg
          viewBox="0 0 200 200"
          className="absolute inset-0 h-full w-full animate-spin-slow"
          style={{ animationDuration: isLowGfx ? '18s' : '11s' }}
        >
          <circle
            cx="100"
            cy="100"
            r="92"
            fill="none"
            stroke="rgba(251,191,36,0.65)"
            strokeWidth="1.8"
          />
          <circle
            cx="100"
            cy="100"
            r="84"
            fill="none"
            stroke="rgba(251,191,36,0.45)"
            strokeWidth="1.2"
            strokeDasharray="6 6"
          />
          {/* 8 Cardinal Starlight Nodes */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const cx = 100 + Math.cos(rad) * 92;
            const cy = 100 + Math.sin(rad) * 92;
            return <circle key={deg} cx={cx} cy={cy} r="3" fill="#fde68a" />;
          })}
          {/* Outer Inscribed Hexagram */}
          <polygon
            points="100,16 172,142 28,142"
            fill="none"
            stroke="rgba(251,191,36,0.38)"
            strokeWidth="1.2"
          />
          <polygon
            points="100,184 28,58 172,58"
            fill="none"
            stroke="rgba(251,191,36,0.38)"
            strokeWidth="1.2"
          />
        </svg>

        {/* Inner Starlight Ring (Counter-Clockwise) */}
        <svg
          viewBox="0 0 200 200"
          className="absolute inset-4 h-[calc(100%-2rem)] w-[calc(100%-2rem)] animate-spin-reverse-slow"
          style={{ animationDuration: isLowGfx ? '14s' : '7.5s' }}
        >
          <circle
            cx="100"
            cy="100"
            r="74"
            fill="none"
            stroke="rgba(56,189,248,0.6)"
            strokeWidth="1.8"
            strokeDasharray="16 8"
          />
          <circle
            cx="100"
            cy="100"
            r="56"
            fill="none"
            stroke="rgba(253,224,71,0.75)"
            strokeWidth="1.5"
          />
          <rect
            x="60"
            y="60"
            width="80"
            height="80"
            fill="none"
            stroke="rgba(251,191,36,0.45)"
            strokeWidth="1.2"
            transform="rotate(45 100 100)"
          />
        </svg>

        {/* Center Radiant Star */}
        <div
          className={`relative flex h-14 w-14 items-center justify-center rounded-full border border-amber-300/75 bg-slate-950/90 ${
            isLowGfx ? '' : 'shadow-[0_0_26px_rgba(251,191,36,0.6)]'
          }`}
        >
          <Sparkles className={`h-7 w-7 text-amber-200 ${isLowGfx ? '' : 'animate-pulse'}`} />
        </div>
      </div>

      {/* Title & Progress Bar */}
      <h2 className="font-display mt-5 text-lg font-black tracking-widest text-amber-200">
        AETHERNIA
      </h2>
      <p className="mt-1 min-h-[24px] text-xs leading-relaxed font-medium text-amber-100/90">
        {label ?? FANTASY_LOADING_TIPS[tipIndex]}
      </p>

      <div className="mt-4 w-full max-w-[270px]">
        <div className="h-2.5 w-full overflow-hidden rounded-full border border-amber-300/40 bg-slate-950/90 p-0.5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-300 to-cyan-300 transition-all duration-200"
            style={{ width: `${clampedProgress}%` }}
          />
        </div>
        <p className="mt-1.5 font-mono text-[11px] font-black text-amber-300">
          {clampedProgress}%
        </p>
      </div>
    </div>
  );
}
