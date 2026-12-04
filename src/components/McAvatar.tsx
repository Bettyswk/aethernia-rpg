import { useState } from 'react';
import { useGame } from '../context/GameContext';
import { getAvatarFrameById } from '../data/profileCosmetics';
import { UPCOMING_MC_ASSETS } from '../data/upcomingAssets';

export type McGender = 'male' | 'female';

interface McAvatarProps {
  gender: McGender;
  className?: string;
  frameId?: string;
}

/**
 * Renders the Main Character (MC) Male/Female portrait from /assets/mc/,
 * styled with the player's equipped Avatar Frame and seamlessly falling back to SVG.
 */
export function McAvatar({ gender, className = 'h-10 w-10 rounded-xl', frameId }: McAvatarProps) {
  const { state } = useGame();
  const [failedGender, setFailedGender] = useState<McGender | null>(null);
  const frame = getAvatarFrameById(frameId ?? state.equippedFrameId);
  const src =
    gender === 'female' ? `.${UPCOMING_MC_ASSETS.femalePortrait}` : `.${UPCOMING_MC_ASSETS.malePortrait}`;

  if (failedGender === gender) {
    return (
      <div
        style={frame.glowStyle ? { boxShadow: frame.glowStyle } : undefined}
        className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${
          gender === 'female'
            ? 'from-indigo-950 via-violet-900 to-amber-900/70'
            : 'from-slate-900 via-sky-950 to-amber-900/70'
        } ${frame.ringClass} ${className}`}
      >
        <svg viewBox="0 0 64 64" className="h-full w-full">
          {/* Warm astral halo behind MC */}
          <circle
            cx="32"
            cy="28"
            r="22"
            fill={gender === 'female' ? 'rgba(251,191,36,0.22)' : 'rgba(56,189,248,0.22)'}
          />
          {/* Cloak shoulders */}
          <path
            d="M12 64 C14 46, 22 42, 32 42 C42 42, 50 46, 52 64 Z"
            fill={gender === 'female' ? '#312e81' : '#1e293b'}
            stroke="#fbbf24"
            strokeWidth="1.8"
          />
          {/* Scarf / golden collar */}
          <path
            d="M22 44 Q32 50 42 44 L39 51 Q32 54 25 51 Z"
            fill="#f59e0b"
          />
          {/* Hair back (Female longer flowing hair) */}
          {gender === 'female' ? (
            <path
              d="M18 28 C16 42, 19 52, 23 55 L41 55 C45 52, 48 42, 46 28 Z"
              fill="#e2e8f0"
            />
          ) : null}
          {/* Face */}
          <circle cx="32" cy="29" r="12" fill="#fde7d3" />
          {/* Hair front / bangs */}
          {gender === 'female' ? (
            <path
              d="M19 28 C19 16, 45 16, 45 28 C41 22, 36 21, 32 23 C28 21, 23 22, 19 28 Z"
              fill="#f1f5f9"
            />
          ) : (
            <path
              d="M19 28 C19 15, 45 15, 45 28 L42 24 L37 25 L33 21 L27 25 L22 23 Z"
              fill="#334155"
            />
          )}
          {/* Eyes */}
          <circle cx="27.5" cy="30" r="1.7" fill={gender === 'female' ? '#7c3aed' : '#0284c7'} />
          <circle cx="36.5" cy="30" r="1.7" fill={gender === 'female' ? '#7c3aed' : '#0284c7'} />
          {/* Golden Astral Circlet / Lantern Crest */}
          <path
            d="M23 21 Q32 17 41 21"
            fill="none"
            stroke="#fde047"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="32" cy="18.5" r="2.2" fill="#fde047" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={gender === 'female' ? 'ผู้จารึกหญิง' : 'ผู้จารึกชาย'}
      onError={() => setFailedGender(gender)}
      style={frame.glowStyle ? { boxShadow: frame.glowStyle } : undefined}
      className={`object-cover object-top ${frame.ringClass} ${className}`}
    />
  );
}
