'use client';

import type { Ref } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';

/** Ce que le dock montre du lecteur audio (spec 59). */
export interface DockPlayer {
  /** Passage lu, ex. « Genèse 2 ». */
  title: string;
  /** Verset en cours, ou null pendant le titre narré. */
  verse: number | null;
  isPlaying: boolean;
  /** Part lue du passage, de 0 à 1. */
  progress: number;
  /** Sous la référence : « Puis Genèse 3 » ou « Fin du chapitre » ; null : rien. */
  after: string | null;
  onToggle: () => void;
  /** Ouvre la feuille « Écoute ». */
  onOpen: () => void;
}

/**
 * Courbe et durée de la transformation bloc ↔ pilule (spec 59) : une détente à la iOS, rapide au
 * départ, qui se pose doucement. Partagée avec le dock, pour que tout bouge ensemble.
 */
export const DOCK_MORPH = 'duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]';

/** Largeur de la pilule repliée en plus du texte : marges, bouton de 32 px, écarts. */
export const MINI_CHROME_W = 68;

/** Textes de la référence : complète dans le bloc, courte dans la pilule. */
export function playerLabels(player: Pick<DockPlayer, 'title' | 'verse'>): { full: string; short: string } {
  return player.verse != null
    ? { full: `${player.title} · Verset ${player.verse}`, short: `${player.title}:${player.verse}` }
    : { full: `${player.title} · Titre`, short: player.title };
}

interface DockPlayerRowProps {
  player: DockPlayer;
  /** Pilule repliée (on descend dans le texte) : bouton plus petit, référence courte. */
  collapsed?: boolean;
  /** Référence courte, mesurée par le dock pour la largeur de la pilule. */
  shortRef?: Ref<HTMLSpanElement>;
}

/**
 * Étage lecteur du dock (spec 59). Il se transforme au lieu de changer : le bouton rétrécit, les
 * marges se resserrent, la référence complète laisse place en fondu à la courte (« Genèse 2:9 »).
 */
export function DockPlayerRow({ player, collapsed = false, shortRef }: DockPlayerRowProps) {
  const { full, short } = playerLabels(player);
  // Ce qui part s'efface vite ; ce qui arrive attend que la forme se soit presque posée.
  const leave = 'opacity-0 duration-150';
  const enter = 'opacity-100 duration-300 delay-150';
  return (
    <div
      className={cn(
        'relative flex items-center transition-[padding,gap]',
        DOCK_MORPH,
        collapsed ? 'gap-1 px-1.5 py-0' : 'gap-2.5 pb-2 pl-2.5 pr-2 pt-2.5',
      )}
    >
      {/* Progression, en fine ligne sur le bord du haut. */}
      <span
        aria-hidden
        className={cn(
          'absolute top-0 h-[3px] overflow-hidden rounded-full bg-foreground/[0.08] transition-[left,right]',
          DOCK_MORPH,
          collapsed ? 'inset-x-6' : 'inset-x-[18px]',
        )}
      >
        <span
          className="block h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
          style={{ width: `${Math.round(player.progress * 100)}%` }}
        />
      </span>

      <button
        type="button"
        onClick={player.onToggle}
        aria-label={player.isPlaying ? 'Mettre en pause' : 'Reprendre la lecture'}
        className={cn(
          // Zone tactile de 44 px même quand le bouton ne fait que 32 px.
          'relative grid shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-[width,height,background-color] after:absolute after:-inset-1.5 after:content-[""] hover:bg-primary/90',
          DOCK_MORPH,
          collapsed ? 'h-8 w-8' : 'h-10 w-10',
        )}
      >
        <Icon
          icon={player.isPlaying ? 'hugeicons:pause' : 'hugeicons:play'}
          aria-hidden
          className={cn('transition-[width,height]', DOCK_MORPH, collapsed ? 'h-4 w-4' : 'h-[18px] w-[18px]')}
        />
      </button>

      <button
        type="button"
        onClick={player.onOpen}
        aria-haspopup="dialog"
        aria-label={`Écoute : ${full}`}
        className="relative flex h-11 min-w-0 flex-1 items-center gap-2 rounded-[14px] px-2 text-left text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
      >
        <span className={cn('min-w-0 flex-1 transition-opacity', collapsed ? leave : enter)}>
          <span className="block truncate font-sans text-[14px] font-semibold leading-tight">{full}</span>
          {player.after && (
            <span className="block truncate font-sans text-[12px] leading-tight text-muted-foreground">
              {player.after}
            </span>
          )}
        </span>
        <Icon
          icon="hugeicons:arrow-up-01"
          aria-hidden
          className={cn('h-5 w-5 shrink-0 transition-opacity', collapsed ? leave : enter)}
        />
        <span
          ref={shortRef}
          aria-hidden
          className={cn(
            'pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 whitespace-nowrap font-sans text-[14px] font-semibold tabular-nums transition-opacity',
            collapsed ? enter : leave,
          )}
        >
          {short}
        </span>
      </button>
    </div>
  );
}

export default DockPlayerRow;
