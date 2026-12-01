import { useEffect, useState } from 'react';
import { Sparkles, Star } from 'lucide-react';
import { CHARACTER_MAP } from '../data/characters';
import type { ElementId } from '../data/lore';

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

/**
 * Snappy ~0.7s HSR/AFK-Journey diagonal slash Ultimate Cut-in Banner,
 * dynamically scaled by 1x / 2x / 3x combat speed.
 */
export function UltimateCutinOverlay({ cutin }: UltimateCutinOverlayProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [cutin?.heroId, cutin?.startedAt]);

  if (!cutin) return null;
  const def = CHARACTER_MAP[cutin.heroId];
  if (!def) return null;

  const beamGrad = ELEMENT_BEAM_GRADIENT[def.element] ?? ELEMENT_BEAM_GRADIENT.light;
  const imgSrc = def.cutinImage;
  const durMs = cutin.durationMs ?? 720;

  return (
    <div
      key={`${cutin.heroId}_${cutin.startedAt}`}
      className="pointer-events-none absolute inset-0 z-50 flex flex-col justify-center overflow-hidden bg-slate-950/65"
    >
      {/* Angled Elemental Slash Ribbon */}
      <div
        className="relative -mx-6 -skew-y-3 overflow-hidden border-y-2 border-amber-300/90 bg-[#090d16]/95 py-2 shadow-[0_0_40px_rgba(251,191,36,0.55)]"
        style={{
          animation: `cutin-art-pop ${durMs}ms cubic-bezier(0.16, 1, 0.3, 1) forwards`,
        }}
      >
        {/* Glowing Elemental Streak */}
        <div
          className={`absolute inset-0 bg-gradient-to-r opacity-35 ${beamGrad}`}
        />
        <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-white/60 blur-[1px]" />

        {/* Content Row: 2D Cut-in Portrait + Ultimate Name */}
        <div className="relative z-10 mx-auto flex max-w-[440px] items-center gap-3 px-6 py-1">
          {/* 2D Cut-in Artwork (/assets/characters/{id}_cutin.png) */}
          <div className="relative h-28 w-44 shrink-0 overflow-hidden rounded-xl border-2 border-amber-300/90 bg-slate-950/85 shadow-[0_0_24px_rgba(251,191,36,0.55)]">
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

          {/* Ultimate Title & Stars */}
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-1 rounded-full border border-amber-300/75 bg-slate-950/90 px-2 py-0.5">
              {Array.from({ length: def.rarity }, (_, i) => (
                <Star key={i} className="h-2.5 w-2.5 fill-amber-300 text-amber-300" />
              ))}
              <span className="ml-0.5 font-mono text-[9px] font-black tracking-widest text-amber-300">
                ULTIMATE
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
          animation: `cutin-flash ${durMs}ms ease-out forwards`,
        }}
      />
    </div>
  );
}
