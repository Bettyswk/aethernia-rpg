import { useState } from 'react';
import { Crown, Footprints, Gem, Hand, Shield, Sparkles } from 'lucide-react';
import { getArtifactIconPath } from '../data/upcomingAssets';
import type { EquipSlot, EquipmentItem, EquipmentSetId } from '../types/equipment';

type EquipmentRarity = EquipmentItem['rarity'];

interface ArtifactIconProps {
  setId: EquipmentSetId;
  slot: EquipSlot;
  rarity?: EquipmentRarity;
  className?: string;
}

const RARITY_BG: Record<EquipmentRarity, string> = {
  legendary: 'from-amber-500/30 via-orange-600/25 to-slate-950 border-amber-300/70 text-amber-200',
  epic: 'from-violet-500/30 via-fuchsia-600/25 to-slate-950 border-violet-300/70 text-violet-200',
  rare: 'from-sky-500/30 via-cyan-600/25 to-slate-950 border-sky-300/65 text-sky-200',
};

/**
 * Displays an Artifact icon from /assets/artifacts/ with automatic graceful fallback
 * to a styled Lucide RPG slot icon when the PNG has not been placed yet.
 */
export function ArtifactIcon({
  setId,
  slot,
  rarity = 'epic',
  className = 'h-9 w-9 rounded-xl',
}: ArtifactIconProps) {
  const path = getArtifactIconPath(setId, slot);
  const [failedPath, setFailedPath] = useState<string | null>(null);

  const SlotGlyph =
    slot === 'head'
      ? Crown
      : slot === 'hands'
        ? Hand
        : slot === 'body'
          ? Shield
          : slot === 'feet'
            ? Footprints
            : slot === 'relic'
              ? Gem
              : Sparkles;

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border bg-gradient-to-br ${RARITY_BG[rarity]} ${className}`}
    >
      {failedPath === path ? (
        <SlotGlyph className="h-[55%] w-[55%]" />
      ) : (
        <img
          src={`.${path}`}
          alt={`${setId} ${slot}`}
          onError={() => setFailedPath(path)}
          className="h-full w-full object-contain p-0.5"
        />
      )}
    </div>
  );
}
