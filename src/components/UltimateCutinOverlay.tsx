import { useEffect, useState } from 'react';
import { Sparkles, Star } from 'lucide-react';
import { CHARACTER_MAP } from '../data/characters';
import type { ElementId } from '../data/lore';

interface UltimateCutinOverlayProps {
  cutin: { heroId: string; startedAt: number } | null;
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

  return (
    <div
      key={`${cutin.heroId}_${cutin.startedAt}`}
      className="pointer-events-none absolute inset-0 z-50 flex flex-col justify-center overflow-hidden bg-slate-950/88"
    >
      {/* Diagonal Elemental Light Beam */}
      <div
        className={`animate-cutin-slash absolute -inset-x-24 top-1/4 h-44 bg-gradient-to-r opacity-90 blur-[1px] ${beamGrad}`}
      />
      <div
        className={`animate-cutin-slash absolute -inset-x-24 top-[42%] h-6 bg-white/80`}
      />

      {/* 16:9 Dramatic Face/Eyes Zoom Cut-in (Smart Auto-Crop: object-cover object-top scale-110) */}
      <div className="animate-cutin-art relative z-10 mx-auto flex w-full max-w-[380px] items-center justify-center px-4">
        {!imgError ? (
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border-2 border-amber-300/90 bg-slate-950/80 shadow-[0_0_32px_rgba(251,191,36,0.65)]">
            <img
              src={imgSrc}
              alt={def.name}
              onError={() => setImgError(true)}
              className="h-full w-full scale-110 object-cover object-top"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/20" />
          </div>
        ) : (
          /* Stylish 2D Anime Cut-in Fallback Card */
          <div
            className="relative flex h-60 w-44 flex-col items-center justify-between overflow-hidden rounded-2xl border-2 border-amber-300/90 p-3 shadow-[0_0_32px_rgba(251,191,36,0.55)]"
            style={{
              background: `linear-gradient(155deg, ${def.cssColor}dd 0%, #0f172aee 70%)`,
            }}
          >
            <div className="flex w-full items-center justify-between">
              <span className="rounded bg-black/50 px-1.5 py-0.5 font-mono text-[9px] font-black text-amber-300">
                {def.elementLabelTh}
              </span>
              <span className="flex items-center gap-0.5">
                {Array.from({ length: def.rarity }, (_, idx) => (
                  <Star key={idx} className="h-2.5 w-2.5 fill-amber-300 text-amber-300" />
                ))}
              </span>
            </div>

            {/* Stylized 2D Emblem Avatar */}
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full border-4 border-white/75 bg-slate-950/60 shadow-inner">
              <Sparkles className="h-12 w-12 text-amber-200" />
              <span className="absolute -bottom-2 rounded-full bg-amber-400 px-2 py-0.5 text-[9px] font-black text-slate-950">
                {def.name}
              </span>
            </div>

            <div className="w-full rounded-lg bg-black/55 px-2 py-1 text-center">
              <p className="text-[10px] font-bold text-white">{def.titleTh}</p>
              <p className="text-[8px] text-amber-200">{def.pathLabelTh}</p>
            </div>
          </div>
        )}
      </div>

      {/* Ultimate Name, 5★ Stars & Dramatic Quote */}
      <div className="animate-cutin-text relative z-20 -mt-12 px-5">
        <div className="inline-flex items-center gap-1 rounded-full border border-amber-300/70 bg-slate-950/90 px-2.5 py-0.5">
          {Array.from({ length: def.rarity }, (_, i) => (
            <Star key={i} className="h-3 w-3 fill-amber-300 text-amber-300" />
          ))}
          <span className="ml-1 font-mono text-[10px] font-black tracking-widest text-amber-300">
            ULTIMATE
          </span>
        </div>

        <h2 className="mt-1.5 bg-gradient-to-r from-white via-amber-200 to-amber-400 bg-clip-text text-2xl font-black tracking-wide text-transparent drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
          {def.ultimate.nameTh}
        </h2>

        <p className="mt-1.5 rounded-xl border-l-4 border-amber-400 bg-slate-950/85 px-3 py-2 text-xs font-semibold italic text-amber-100 shadow-lg">
          "{def.ultimateQuote}"
        </p>
      </div>

      {/* End Flash Effect (at ~1.0s - 1.2s) */}
      <div className="animate-cutin-flash pointer-events-none absolute inset-0 z-30 bg-white" />
    </div>
  );
}
