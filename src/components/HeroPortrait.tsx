import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { CHARACTER_MAP } from '../data/characters';

export type HeroPortraitVariant = 'avatar' | 'showcase' | 'cutin' | 'banner';

interface HeroPortraitProps {
  heroId: string;
  variant?: HeroPortraitVariant;
  className?: string;
  imgClassName?: string;
  fallbackLabel?: string;
}

/**
 * Smart Auto-Crop 2D Character Portrait with automatic onError fallback.
 * Uses a single 3:4 `{id}_cutin.png` asset cleanly across all aspect ratios:
 * - showcase: object-contain (full 3:4 silhouette)
 * - cutin (16:9): object-cover object-top scale-110 (zooms in on face & eyes)
 * - avatar (1:1): object-cover object-top (clean square/circle face crop)
 * - banner: object-cover object-top (summon banner & result cards)
 */
export function HeroPortrait({
  heroId,
  variant = 'avatar',
  className = '',
  imgClassName = '',
  fallbackLabel,
}: HeroPortraitProps) {
  const def = CHARACTER_MAP[heroId];
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [heroId]);

  if (!def) {
    return <div className={`bg-slate-800 ${className}`} />;
  }

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center overflow-hidden ${className}`}
        style={{
          background: `linear-gradient(150deg, ${def.cssColor}dd 0%, #0f172aee 80%)`,
        }}
      >
        {variant === 'avatar' ? (
          <span className="font-display text-[10px] font-black text-white drop-shadow">
            {(fallbackLabel ?? def.name).slice(0, 2)}
          </span>
        ) : (
          <div className="flex flex-col items-center justify-center gap-1 p-2 text-center">
            <Sparkles className="h-8 w-8 text-amber-200 drop-shadow" />
            <span className="font-display text-xs font-black text-white">{def.name}</span>
          </div>
        )}
      </div>
    );
  }

  const autoCropClass =
    variant === 'showcase'
      ? 'h-full w-full object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.75)]'
      : variant === 'cutin'
        ? 'h-full w-full object-cover object-top scale-110 drop-shadow-[0_0_24px_rgba(251,191,36,0.65)]'
        : 'h-full w-full object-cover object-top';

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img
        src={def.cutinImage.startsWith('/') ? `.${def.cutinImage}` : def.cutinImage}
        alt={def.name}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`${autoCropClass} ${imgClassName}`}
      />
    </div>
  );
}
