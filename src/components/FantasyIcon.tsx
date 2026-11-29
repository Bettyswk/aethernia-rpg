import { useState, type ReactNode } from 'react';

interface FantasyIconProps {
  src: string;
  alt: string;
  className?: string;
  fallback: ReactNode;
}

/**
 * Renders a fantasy UI icon PNG from /assets/ui/ with automatic onError fallback
 * to the original Lucide icon so the UI never displays broken image icons.
 */
export function FantasyIcon({ src, alt, className = 'h-4 w-4', fallback }: FantasyIconProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <>{fallback}</>;
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={`shrink-0 object-contain drop-shadow-[0_1px_3px_rgba(0,0,0,0.75)] ${className}`}
    />
  );
}
