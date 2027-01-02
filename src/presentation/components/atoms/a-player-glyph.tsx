'use client';

import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';

/**
 * Signe du grand bouton du lecteur audio : lecture, pause, ou carré plein quand l'écoute vient d'être
 * arrêtée (spec 59), le temps que le lecteur se referme.
 */
export function PlayerGlyph({
  isPlaying,
  stopping = false,
  className,
}: {
  isPlaying: boolean;
  stopping?: boolean;
  className?: string;
}) {
  if (stopping) {
    return (
      <span aria-hidden className={cn('grid place-items-center animate-in fade-in zoom-in-50 duration-200', className)}>
        <span className="h-3/4 w-3/4 rounded-[22%] bg-current" />
      </span>
    );
  }
  return <Icon icon={isPlaying ? 'hugeicons:pause' : 'hugeicons:play'} aria-hidden className={className} />;
}

export default PlayerGlyph;
