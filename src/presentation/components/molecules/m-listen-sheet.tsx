'use client';

import { useRef } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import {
  DOCK_PILL,
  DOCK_PILL_ACTIVE,
  DOCK_PILL_IDLE,
  DOCK_SHEET,
} from '@/src/presentation/components/atoms/a-floating-button';
import { PlayerGlyph } from '@/src/presentation/components/atoms/a-player-glyph';
import { AUDIO_RATES, useAudioPlayer } from '@/src/presentation/stores/audio-player.store';
import { dockAway } from '@/src/presentation/lib/dock-away';
import { BottomSheet } from './m-bottom-sheet';
import { playerLabels, type DockPlayer } from './m-dock-player';

interface ListenSheetProps {
  open: boolean;
  onClose: () => void;
  player: DockPlayer | null;
  onPrev: () => void;
  onNext: () => void;
  onStop: () => void;
  /** Chapitre suivant (« Genèse 3 ») ; null : pas d'enchaînement possible. */
  nextLabel: string | null;
}

/** « 1,25 × » */
const rateLabel = (r: number) => `${String(r).replace('.', ',')} ×`;

/**
 * Feuille « Écoute » du téléphone (spec 59), ouverte depuis l'étage lecteur du dock : arrêt dans
 * l'en-tête, loin des commandes ; verset précédent ou suivant et pause ; une pastille par vitesse ;
 * enchaînement du chapitre suivant. À l'arrêt, le grand bouton devient un carré, puis la feuille part.
 */
export function ListenSheet({ open, onClose, player, onPrev, onNext, onStop, nextLabel }: ListenSheetProps) {
  const { continueNext, toggleContinue, rate, setRate } = useAudioPlayer();
  // Le contenu reste en place pendant que la feuille glisse hors de l'écran, l'écoute déjà finie.
  const last = useRef(player);
  if (player) last.current = player;
  const shown = player ?? last.current;
  const stopping = shown?.stopping === true;
  const round = 'grid shrink-0 place-items-center rounded-full transition-colors';
  const step = cn(round, 'h-12 w-12 bg-foreground/[0.08] hover:bg-primary/10 hover:text-primary disabled:opacity-40');
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Écoute"
      onExited={() => dockAway(false)}
      className={DOCK_SHEET}
      trailing={
        <button
          type="button"
          onClick={onStop}
          disabled={stopping}
          aria-label="Arrêter l'écoute"
          className={cn(
            'relative flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 font-sans text-[13px] font-medium transition-colors after:absolute after:-inset-y-1 after:inset-x-0 after:content-[""] disabled:opacity-40',
            DOCK_PILL_IDLE,
          )}
        >
          <Icon icon="hugeicons:stop" aria-hidden className="h-4 w-4" />
          Arrêter
        </button>
      }
    >
      {shown && (
        <div className="flex flex-col gap-5 pb-1 font-sans">
          <div>
            <p role="status" className="text-[15px] font-semibold">
              {stopping ? 'Écoute arrêtée' : playerLabels(shown).full}
            </p>
            <div aria-hidden className="mt-2.5 h-1 overflow-hidden rounded-full bg-foreground/[0.08]">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
                style={{ width: `${Math.round(shown.progress * 100)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-center gap-7">
            <button type="button" onClick={onPrev} disabled={stopping} aria-label="Verset précédent" className={step}>
              <Icon icon="hugeicons:previous" aria-hidden className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={shown.onToggle}
              disabled={stopping}
              aria-label={stopping ? 'Écoute arrêtée' : shown.isPlaying ? 'Mettre en pause' : 'Reprendre la lecture'}
              className={cn(round, 'h-16 w-16 bg-primary text-primary-foreground hover:bg-primary/90')}
            >
              <PlayerGlyph isPlaying={shown.isPlaying} stopping={stopping} className="h-7 w-7" />
            </button>
            <button type="button" onClick={onNext} disabled={stopping} aria-label="Verset suivant" className={step}>
              <Icon icon="hugeicons:next" aria-hidden className="h-5 w-5" />
            </button>
          </div>

          <div role="group" aria-label="Vitesse de lecture" className="grid grid-cols-4 gap-2">
            {AUDIO_RATES.map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={rate === r}
                onClick={() => setRate(r)}
                className={cn(
                  DOCK_PILL,
                  'whitespace-nowrap px-0 text-[13px] tabular-nums',
                  rate === r ? DOCK_PILL_ACTIVE : DOCK_PILL_IDLE,
                )}
              >
                {rateLabel(r)}
              </button>
            ))}
          </div>

          {nextLabel && (
            <button
              type="button"
              role="switch"
              aria-checked={continueNext}
              onClick={toggleContinue}
              className="flex min-h-12 items-center justify-between gap-3 border-t border-white/[8%] pt-3 text-left"
            >
              <span className="text-[14px]">À la fin, enchaîner {nextLabel}</span>
              <span
                aria-hidden
                className={cn(
                  'relative h-6 w-10 shrink-0 rounded-full transition-colors',
                  continueNext ? 'bg-primary' : 'bg-foreground/20',
                )}
              >
                <span
                  className={cn(
                    'absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white transition-[left] duration-200',
                    continueNext ? 'left-[19px]' : 'left-[3px]',
                  )}
                />
              </span>
            </button>
          )}
        </div>
      )}
    </BottomSheet>
  );
}

export default ListenSheet;
