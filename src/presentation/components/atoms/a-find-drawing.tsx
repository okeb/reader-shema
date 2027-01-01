'use client';

import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';

interface FindDrawingProps {
  /** Émoji Fluent de la question (ex. « fluent-emoji:green-apple »). */
  icon?: string;
  /** Le dessin est un piège (spec 54, Genèse 2) : une fois la réponse vue, il n'en reste qu'un contour vide. */
  trap?: boolean;
  /** Réponse vue : le piège devient un contour en pointillés avec un point d'interrogation. */
  empty?: boolean;
  /** Juste trouvée : le dessin tombe et découvre le contour (coupé si les animations sont réduites). */
  fall?: boolean;
  /** Taille du dessin (ex. `h-12 w-12`) ; la taille du texte règle celle du « ? ». */
  className?: string;
}

/** Contour d'une pomme, en pointillés : ce qu'il reste du dessin quand le texte ne nomme pas le fruit. */
function EmptyOutline() {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden className="absolute inset-0 h-full w-full">
      <path
        d="M32 17C27 11 12 10 9 24C6 38 16 54 25 55C28 55.5 30 54 32 54C34 54 36 55.5 39 55C48 54 58 38 55 24C52 10 37 11 32 17Z"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray="6 5"
      />
    </svg>
  );
}

/**
 * Dessin d'une question à repérer (spec 54) : l'émoji de la question ; pour un dessin piège dont la
 * réponse est vue, un contour vide et un « ? ». Au moment où la réponse est trouvée, l'émoji tombe
 * (`animate-drawing-fall`) et laisse le contour derrière lui.
 */
export function FindDrawing({ icon, trap, empty, fall, className }: FindDrawingProps) {
  const emoji = icon ?? 'hugeicons:help-circle';
  if (!trap || !empty) {
    return <Icon icon={emoji} aria-hidden className={cn('shrink-0', className)} />;
  }
  return (
    <span aria-hidden className={cn('relative grid shrink-0 place-items-center', className)}>
      <EmptyOutline />
      <span className="relative -translate-y-[2%] font-serif font-bold leading-none">?</span>
      {fall && <Icon icon={emoji} className="animate-drawing-fall absolute inset-0 h-full w-full" />}
    </span>
  );
}

export default FindDrawing;
