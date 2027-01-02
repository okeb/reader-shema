'use client';

import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { PlayerGlyph } from '@/src/presentation/components/atoms/a-player-glyph';
import { SELECTION_SURFACE } from '@/src/presentation/components/atoms/a-floating-button';

interface AudioPlayerProps {
  /** Affiché tant qu'une lecture est en cours, même en pause. */
  open: boolean;
  isPlaying: boolean;
  /** Passage lu, ex. « Marc 2 ». */
  title: string;
  /** Verset en cours, ou null pendant le titre narré. */
  currentVerse: number | null;
  onToggle: () => void;
  onStop: () => void;
  /** Chapitre suivant, ex. « Marc 3 » ; null : pas d'enchaînement possible (mode références,
   *  dernier chapitre de la Bible), le choix est alors masqué. */
  nextLabel: string | null;
  continueNext: boolean;
  onToggleContinue: () => void;
  /** Téléphone : le lecteur vit dans le dock (spec 59) ; il ne flotte que si une autre barre le remplace. */
  inDock?: boolean;
  /** Le verset lu est hors de l'écran : toucher la référence y ramène. */
  away: boolean;
  onResume: () => void;
  /** L'écoute vient d'être arrêtée : le bouton devient un carré, puis le lecteur s'efface. */
  stopping: boolean;
}

/**
 * Lecteur audio flottant (au-dessus du dock), au style de la barre de sélection : pause et reprise,
 * verset en cours, et le choix de fin de chapitre : enchaîner le suivant ou s'arrêter.
 */
export function AudioPlayer({
  open,
  isPlaying,
  title,
  currentVerse,
  onToggle,
  onStop,
  nextLabel,
  continueNext,
  onToggleContinue,
  inDock = false,
  away,
  onResume,
  stopping,
}: AudioPlayerProps) {
  if (!open) return null;
  return (
    <div
      role="region"
      aria-label="Lecture audio"
      className={cn(
        SELECTION_SURFACE,
        inDock && 'max-md:hidden',
        'fixed bottom-[calc(env(safe-area-inset-bottom,0px)+92px)] left-1/2 z-30 flex w-[min(calc(100vw-24px),440px)] -translate-x-1/2 items-center gap-1.5 rounded-[22px] p-1.5 shadow-2xl md:bottom-[84px]',
        stopping
          ? 'pointer-events-none animate-out fade-out slide-out-to-bottom-2 fill-mode-forwards delay-500 duration-200'
          : 'animate-in fade-in slide-in-from-bottom-2 duration-200',
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-label={stopping ? 'Écoute arrêtée' : isPlaying ? 'Mettre en pause' : 'Reprendre la lecture'}
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
      >
        <PlayerGlyph isPlaying={isPlaying} stopping={stopping} className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={onResume}
        disabled={!away}
        className={cn(
          'flex h-11 min-w-0 flex-1 flex-col justify-center rounded-[14px] px-1 text-left transition-colors [-webkit-tap-highlight-color:transparent]',
          away && 'text-primary',
        )}
      >
        <span className="w-full truncate font-sans text-[14px] font-semibold leading-tight">{title}</span>
        <span className="w-full truncate font-sans text-[13px] leading-tight text-muted-foreground">
          {stopping ? 'Écoute arrêtée' : currentVerse == null ? 'Titre' : away ? `Revenir au verset ${currentVerse}` : `Verset ${currentVerse}`}
        </span>
      </button>
      {nextLabel && (
        <button
          type="button"
          onClick={onToggleContinue}
          aria-pressed={continueNext}
          title={continueNext ? `Puis ${nextLabel} : toucher pour s'arrêter à la fin du chapitre` : `Arrêt à la fin du chapitre : toucher pour enchaîner ${nextLabel}`}
          className={cn(
            'flex h-11 shrink-0 items-center gap-1.5 rounded-full px-3 font-sans text-[13px] font-medium transition-colors hover:bg-primary/10',
            continueNext ? 'bg-foreground/[0.08] text-foreground' : 'bg-foreground/[0.08] text-muted-foreground',
          )}
        >
          <Icon
            icon={continueNext ? 'hugeicons:arrow-right-double' : 'hugeicons:stop'}
            aria-hidden
            className={cn('h-4 w-4', continueNext && 'text-primary')}
          />
          <span className="max-w-[9rem] truncate">{continueNext ? `Puis ${nextLabel}` : 'Fin du chapitre'}</span>
        </button>
      )}
      <button
        type="button"
        onClick={onStop}
        aria-label="Arrêter la lecture"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
      >
        <Icon icon="hugeicons:cancel-01" aria-hidden className="h-5 w-5" />
      </button>
    </div>
  );
}
