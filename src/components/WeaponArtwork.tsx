import { useState } from 'react';
import type { WeaponType } from '../data/lore';

interface WeaponArtworkProps {
  iconImage?: string;
  weaponType: WeaponType;
  rarity: 3 | 4 | 5;
  alt: string;
  className?: string;
}

const RARITY_STROKE: Record<3 | 4 | 5, { primary: string; glow: string; bg: string }> = {
  5: { primary: '#fbbf24', glow: '#fef08a', bg: 'from-amber-950/90 to-slate-950' },
  4: { primary: '#c084fc', glow: '#f3e8ff', bg: 'from-violet-950/90 to-slate-950' },
  3: { primary: '#38bdf8', glow: '#e0f2fe', bg: 'from-sky-950/90 to-slate-950' },
};

function WeaponTypeSvg({ weaponType, rarity }: { weaponType: WeaponType; rarity: 3 | 4 | 5 }) {
  const palette = RARITY_STROKE[rarity];
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full p-1.5" fill="none" aria-hidden="true">
      {weaponType === 'greatsword' && (
        <>
          <path d="M48 10L54 16L27 43L21 37L48 10Z" fill={palette.primary} fillOpacity="0.28" stroke={palette.glow} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M16 33L31 48" stroke={palette.primary} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M22 42L12 52" stroke={palette.glow} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="11" cy="53" r="3" fill={palette.primary} />
        </>
      )}
      {weaponType === 'blade' && (
        <>
          <path d="M51 11L24 38L20 34L44 10L51 11Z" fill={palette.primary} fillOpacity="0.3" stroke={palette.glow} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M18 32L28 42" stroke={palette.primary} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M21 39L13 47" stroke={palette.glow} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M36 22L48 34" stroke={palette.primary} strokeOpacity="0.65" strokeWidth="1.8" strokeDasharray="3 3" />
        </>
      )}
      {weaponType === 'polearm' && (
        <>
          <path d="M12 52L44 20" stroke={palette.glow} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M42 12L54 10L50 22L44 20L42 12Z" fill={palette.primary} fillOpacity="0.35" stroke={palette.glow} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M36 16C42 16 47 21 48 28" stroke={palette.primary} strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
      {weaponType === 'ranged' && (
        <>
          <path d="M20 12C40 16 48 28 44 52" stroke={palette.glow} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M20 12L44 52" stroke={palette.primary} strokeOpacity="0.7" strokeWidth="1.6" />
          <path d="M14 48L48 14" stroke={palette.primary} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M41 14H48V21" stroke={palette.glow} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {weaponType === 'catalyst' && (
        <>
          <circle cx="32" cy="24" r="11" fill={palette.primary} fillOpacity="0.28" stroke={palette.glow} strokeWidth="2.2" />
          <path d="M32 16L34.5 21.5L40 24L34.5 26.5L32 32L29.5 26.5L24 24L29.5 21.5L32 16Z" fill={palette.glow} />
          <path d="M32 35V53" stroke={palette.primary} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M24 44H40" stroke={palette.glow} strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export function WeaponArtwork({ iconImage, weaponType, rarity, alt, className = 'h-10 w-10' }: WeaponArtworkProps) {
  const [failed, setFailed] = useState(false);
  const palette = RARITY_STROKE[rarity];

  if (!iconImage || failed) {
    return (
      <div className={`flex items-center justify-center rounded-lg bg-gradient-to-br ${palette.bg} ${className}`}>
        <WeaponTypeSvg weaponType={weaponType} rarity={rarity} />
      </div>
    );
  }

  return (
    <img
      src={iconImage}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-contain ${className}`}
    />
  );
}
