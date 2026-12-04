import { memo } from 'react';

/**
 * Lightweight Celestial Luxury corner filigree ornament (inline SVG, zero image decode cost).
 */
export const CelestialCorners = memo(function CelestialCorners({
  color = '#fbbf24',
  opacity = 0.65,
}: {
  color?: string;
  opacity?: number;
}) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden="true">
      {/* Top-Left */}
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        className="absolute top-1.5 left-1.5"
        style={{ opacity }}
      >
        <path d="M1 12V2a1 1 0 0 1 1-1h10" fill="none" stroke={color} strokeWidth="1.4" />
        <circle cx="4" cy="4" r="1.2" fill={color} />
      </svg>
      {/* Top-Right */}
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        className="absolute top-1.5 right-1.5"
        style={{ opacity }}
      >
        <path d="M15 12V2a1 1 0 0 0-1-1H4" fill="none" stroke={color} strokeWidth="1.4" />
        <circle cx="12" cy="4" r="1.2" fill={color} />
      </svg>
      {/* Bottom-Left */}
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        className="absolute bottom-1.5 left-1.5"
        style={{ opacity }}
      >
        <path d="M1 4v10a1 1 0 0 0 1 1h10" fill="none" stroke={color} strokeWidth="1.4" />
        <circle cx="4" cy="12" r="1.2" fill={color} />
      </svg>
      {/* Bottom-Right */}
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        className="absolute right-1.5 bottom-1.5"
        style={{ opacity }}
      >
        <path d="M15 4v10a1 1 0 0 1-1 1H4" fill="none" stroke={color} strokeWidth="1.4" />
        <circle cx="12" cy="12" r="1.2" fill={color} />
      </svg>
    </div>
  );
});
