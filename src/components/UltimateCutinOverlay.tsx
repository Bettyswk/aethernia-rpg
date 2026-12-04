import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { FastForward, Sparkles, Star } from 'lucide-react';
import { CHARACTER_MAP } from '../data/characters';
import type { ElementId } from '../data/lore';
import { combatEngine } from '../game/combatEngine';
import { audioEngine } from '../utils/audioEngine';
import { performanceSettings } from '../utils/performanceSettings';

interface UltimateCutinOverlayProps {
  cutin: { heroId: string; startedAt: number; durationMs?: number } | null;
}

const ELEMENT_BEAM_GRADIENT: Record<ElementId, string> = {
  fire: 'from-orange-600 via-amber-400 to-rose-500',
  water: 'from-blue-600 via-cyan-400 to-sky-300',
  wind: 'from-emerald-600 via-teal-400 to-lime-300',
  earth: 'from-amber-600 via-lime-400 to-emerald-500',
  lightning: 'from-violet-600 via-fuchsia-400 to-indigo-400',
  ice: 'from-cyan-500 via-sky-300 to-blue-500',
  light: 'from-amber-400 via-yellow-200 to-orange-400',
  dark: 'from-fuchsia-700 via-rose-500 to-purple-500',
};

const HERO_VIDEO_CUTSCENES: Record<string, string> = {
  astrea: './assets/videos/ult_astrea.mp4',
  sirius: './assets/videos/ult_sirius.mp4',
};

/**
 * Full-screen Video Ultimate Cutscene Player (for MYTHIC Astrea) +
 * Snappy HSR/AFK-Journey diagonal slash Ultimate Cut-in Banner for all other heroes.
 */
export function UltimateCutinOverlay({ cutin }: UltimateCutinOverlayProps) {
  const perf = useSyncExternalStore(
    performanceSettings.subscribe,
    performanceSettings.getSnapshot,
  );
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [imgError, setImgError] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const videoSrc = cutin ? HERO_VIDEO_CUTSCENES[cutin.heroId] : undefined;
  const shouldPlayVideo = Boolean(videoSrc) && !videoFailed && perf.graphicsQuality !== 'low';

  useEffect(() => {
    setImgError(false);
    setVideoFailed(false);
  }, [cutin?.heroId, cutin?.startedAt]);

  const releaseVideoMemory = () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      video.pause();
      video.removeAttribute('src');
      video.load();
    } catch {
      // Ignore WebView cleanup errors
    }
  };

  // Safe Promise .play() for Android WebView & browser autoplay policies + strict RAM cleanup
  useEffect(() => {
    if (!cutin || !shouldPlayVideo) return;
    const video = videoRef.current;
    if (!video) return;

    video.currentTime = 0;
    video.muted = false;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Android WebView blocked unmuted autoplay -> fallback to muted video + audioEngine SFX
        video.muted = true;
        if (cutin.heroId === 'astrea') {
          audioEngine.playAstreaUltimateSfx();
        } else if (cutin.heroId === 'sirius') {
          audioEngine.playSiriusUltimateSfx();
        }
        const retry = video.play();
        if (retry && typeof retry.catch === 'function') {
          retry.catch(() => {
            setVideoFailed(true);
          });
        }
      });
    }

    return () => {
      releaseVideoMemory();
    };
  }, [cutin, shouldPlayVideo]);

  if (!cutin) return null;
  const def = CHARACTER_MAP[cutin.heroId];
  if (!def) return null;

  const isMythic = Boolean(def.isMythic);
  const beamGrad = ELEMENT_BEAM_GRADIENT[def.element] ?? ELEMENT_BEAM_GRADIENT.light;
  const imgSrc = def.cutinImage;
  const durMs = cutin.durationMs ?? 720;

  const handleSkip = () => {
    releaseVideoMemory();
    audioEngine.playUiTap();
    combatEngine.skipUltimateCutin();
  };

  // =========================================================================
  // 1. Full-Screen Video Cutscene Mode (MYTHIC Astrea)
  // =========================================================================
  if (shouldPlayVideo && videoSrc) {
    return (
      <div
        key={`${cutin.heroId}_${cutin.startedAt}_video`}
        className="absolute inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-black"
      >
        <video
          ref={videoRef}
          src={videoSrc}
          playsInline
          preload="auto"
          onEnded={() => {
            releaseVideoMemory();
            combatEngine.skipUltimateCutin();
          }}
          onError={() => setVideoFailed(true)}
          className="h-full w-full object-cover"
        />

        {/* Prismatic Gold Vignette & Ultimate Title Overlay */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent px-4 pt-12 pb-6">
          <div className="inline-flex items-center gap-1 rounded-full border border-amber-300/80 bg-gradient-to-r from-amber-500/35 via-fuchsia-500/30 to-cyan-400/35 px-2.5 py-0.5 shadow-[0_0_16px_rgba(251,191,36,0.5)]">
            <Sparkles className="h-3 w-3 text-amber-200" />
            <span className="font-mono text-[9.5px] leading-relaxed font-black tracking-widest text-amber-100">
              MYTHIC ULTIMATE
            </span>
          </div>
          <h2 className="mt-1 bg-gradient-to-r from-amber-100 via-yellow-200 to-fuchsia-200 bg-clip-text text-xl leading-relaxed font-black text-transparent drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
            {def.ultimate.nameTh}
          </h2>
          <p className="text-[11px] leading-relaxed font-bold text-amber-100/90">
            {def.name} · {def.titleTh}
          </p>
        </div>

        {/* Top-right Skip Button */}
        <button
          type="button"
          onClick={handleSkip}
          style={{ top: 'max(0.85rem, env(safe-area-inset-top))' }}
          className="absolute right-3 z-20 flex cursor-pointer items-center gap-1 rounded-full border border-amber-300/75 bg-slate-950/80 px-3 py-1.5 text-[11px] leading-relaxed font-black text-amber-200 shadow-lg active:scale-95"
        >
          <span>ข้าม</span>
          <FastForward className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  // =========================================================================
  // 2. Fallback / Standard Diagonal Cut-in (Prismatic Gold Rift for MYTHIC)
  // =========================================================================
  return (
    <div
      key={`${cutin.heroId}_${cutin.startedAt}`}
      className={`${isMythic ? 'pointer-events-auto' : 'pointer-events-none'} absolute inset-0 z-50 flex flex-col justify-center overflow-hidden bg-slate-950/75`}
    >
      {isMythic && (
        <button
          type="button"
          onClick={handleSkip}
          style={{ top: 'max(0.85rem, env(safe-area-inset-top))' }}
          className="absolute right-3 z-40 flex cursor-pointer items-center gap-1 rounded-full border border-amber-300/75 bg-slate-950/85 px-3 py-1.5 text-[11px] leading-relaxed font-black text-amber-200 shadow-lg active:scale-95"
        >
          <span>ข้าม</span>
          <FastForward className="h-3.5 w-3.5" />
        </button>
      )}

      {/* Angled Elemental / Prismatic Slash Ribbon */}
      <div
        className={`relative -mx-6 -skew-y-3 overflow-hidden border-y-2 py-2.5 ${
          isMythic
            ? 'border-amber-200 bg-gradient-to-r from-[#1a1033] via-[#2b1a0c] to-[#0d1c33] shadow-[0_0_55px_rgba(251,191,36,0.75)]'
            : 'border-amber-300/90 bg-[#090d16]/95 shadow-[0_0_40px_rgba(251,191,36,0.55)]'
        }`}
        style={{
          animation: `cutin-art-pop ${Math.min(durMs, 950)}ms cubic-bezier(0.16, 1, 0.3, 1) forwards`,
        }}
      >
        {/* Glowing Elemental / Prismatic Streak */}
        <div
          className={`absolute inset-0 bg-gradient-to-r ${
            isMythic
              ? 'from-amber-400/45 via-fuchsia-400/35 to-cyan-300/45'
              : `opacity-35 ${beamGrad}`
          }`}
        />
        <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-white/70 blur-[1px]" />

        {/* Content Row: 2D Cut-in Portrait + Ultimate Name */}
        <div className="relative z-10 mx-auto flex max-w-[440px] items-center gap-3 px-6 py-1">
          <div
            className={`relative h-28 w-44 shrink-0 overflow-hidden rounded-xl border-2 bg-slate-950/85 ${
              isMythic
                ? 'border-amber-200 shadow-[0_0_30px_rgba(244,114,182,0.65)]'
                : 'border-amber-300/90 shadow-[0_0_24px_rgba(251,191,36,0.55)]'
            }`}
          >
            {!imgError ? (
              <img
                src={imgSrc}
                alt={def.name}
                onError={() => setImgError(true)}
                className="h-full w-full scale-110 object-cover object-top"
              />
            ) : (
              <div
                className="flex h-full w-full flex-col items-center justify-center p-2 text-center"
                style={{
                  background: `linear-gradient(155deg, ${def.cssColor}dd 0%, #0f172aee 75%)`,
                }}
              >
                <Sparkles className="h-9 w-9 text-amber-200" />
                <span className="mt-1 text-xs leading-relaxed font-black text-white">
                  {def.name}
                </span>
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-slate-950/60" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-1 rounded-full border border-amber-300/75 bg-slate-950/90 px-2 py-0.5">
              {Array.from({ length: def.rarity }, (_, i) => (
                <Star key={i} className="h-2.5 w-2.5 fill-amber-300 text-amber-300" />
              ))}
              <span className="ml-0.5 font-mono text-[9px] leading-relaxed font-black tracking-widest text-amber-300">
                {isMythic ? 'MYTHIC ULT' : 'ULTIMATE'}
              </span>
            </div>

            <h2 className="mt-1 bg-gradient-to-r from-white via-amber-200 to-amber-400 bg-clip-text text-lg leading-relaxed font-black text-transparent drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              {def.ultimate.nameTh}
            </h2>

            <p className="truncate text-[11px] leading-relaxed font-bold text-amber-100/90">
              {def.name} · {def.titleTh}
            </p>
          </div>
        </div>
      </div>

      {/* Brief Radiant Flash */}
      <div
        className="pointer-events-none absolute inset-0 z-30 bg-white/75"
        style={{
          animation: `cutin-flash ${Math.min(durMs, 850)}ms ease-out forwards`,
        }}
      />
    </div>
  );
}
