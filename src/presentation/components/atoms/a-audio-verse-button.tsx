'use client';

import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';

interface AAudioVerseButtonProps {
  /** Numéro du verset (pour l'aria-label). */
  verseNumber: number;
  /** Vrai si ce verset est la piste en cours : le bouton s'efface en gardant sa place. */
  isCurrent: boolean;
  onPlay: () => void;
  /** Visibilité du bouton au repos. */
  visibility?: 'always' | 'selection';
  /** Vrai si le verset (ou sa carte parente) est sélectionné — utilisé en mode `visibility="selection"`. */
  isSelected?: boolean;
  className?: string;
}

/**
 * Bouton « Écouter » d'un verset (spec 37 §5.1) : haut-parleur discret, qui devient primaire au survol
 * du verset (`group-hover`). Sur le verset en cours de lecture il est invisible mais garde sa place
 * (le texte ne se décale pas) : le repère est le texte peint au fil de la voix, la pause est dans le
 * lecteur. `visibility="selection"` ne le montre que si le verset est sélectionné. Le mode `never`
 * est géré par l'appelant. Réutilisé en mode « read » et sur les `VerseCard` du mode « références ».
 */
export function AAudioVerseButton({
  verseNumber,
  isCurrent,
  onPlay,
  visibility = 'always',
  isSelected = false,
  className,
}: AAudioVerseButtonProps) {
  const label = `Écouter le verset ${verseNumber}`;
  const hiddenUnlessSelected = visibility === 'selection' && !isSelected;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onPlay();
      }}
      aria-label={label}
      title={label}
      className={cn(
        'h-5 w-auto shrink-0 items-center justify-center rounded-md px-0.5 text-muted-foreground/60 transition-colors duration-200 group-hover:text-primary',
        hiddenUnlessSelected ? 'hidden' : 'inline-flex',
        isCurrent && 'invisible',
        className,
      )}
    >
      <Icon icon="hugeicons:volume-high" className="h-3 w-3" aria-hidden />
    </button>
  );
}

/**
 * Égaliseur 3 barres de la lecture audio (spec 37) : animé pendant la lecture, figé en pause, sur le
 * bouton « Écouter » de la sélection (spec 59).
 */
export function AudioEq({ playing, className }: { playing: boolean; className?: string }) {
  return (
    <span className={cn('flex h-3.5 items-end gap-[2px]', className)} aria-hidden>
      {[
        ['60%', '0ms'],
        ['100%', '180ms'],
        ['60%', '360ms'],
      ].map(([height, delay]) => (
        <span
          key={delay}
          className={cn('w-[2px] rounded-full bg-primary', playing && 'animate-eq')}
          style={{ height, animationDelay: delay }}
        />
      ))}
    </span>
  );
}

export default AAudioVerseButton;