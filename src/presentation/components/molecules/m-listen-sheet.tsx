'use client';

import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import {
  DOCK_PILL,
  DOCK_PILL_ACTIVE,
  DOCK_PILL_IDLE,
  DOCK_SHEET,
} from '@/src/presentation/components/atoms/a-floating-button';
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
  /** Amène le verset lu à l'écran ; absent hors du mode lecture. */
  onGoToVerse?: () => void;
}

/** « 1,25 × » */
const rateLabel = (r: number) => `${String(r).replace('.', ',')} ×`;

/**
 * Feuille « Écoute » du téléphone (spec 59), ouverte depuis l'étage lecteur du dock : verset
 * précédent ou suivant, pause, vitesse, enchaînement du chapitre suivant, retour au verset lu, arrêt.
 */
export function ListenSheet({ open, onClose, player, onPrev, onNext, onStop, nextLabel, onGoToVerse }: ListenSheetProps) {
  const { continueNext, toggleContinue, rate, setRate } = useAudioPlayer();
  const round = 'grid place-items-center rounded-full transition-colors';
  return (
    <BottomSheet open={open} onClose={onClose} title="Écoute" onExited={() => dockAway(false)} className={DOCK_SHEET}>
      {player && (
        <div className="flex flex-col gap-5 pb-1 font-sans">
          <div>
            <p className="text-[15px] font-semibold">{playerLabels(player).full}</p>
            <div aria-hidden className="mt-2.5 h-1 overflow-hidden rounded-full bg-foreground/[0.08]">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
                style={{ width: `${Math.round(player.progress * 100)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-center gap-7">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Verset précédent"
              className={cn(round, 'h-12 w-12 bg-foreground/[0.08] hover:bg-primary/10 hover:text-primary')}
            >
              <Icon icon="hugeicons:previous" aria-hidden className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={player.onToggle}
              aria-label={player.isPlaying ? 'Mettre en pause' : 'Reprendre la lecture'}
              className={cn(round, 'h-16 w-16 bg-primary text-primary-foreground hover:bg-primary/90')}
            >
              <Icon icon={player.isPlaying ? 'hugeicons:pause' : 'hugeicons:play'} aria-hidden className="h-7 w-7" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Verset suivant"
              className={cn(round, 'h-12 w-12 bg-foreground/[0.08] hover:bg-primary/10 hover:text-primary')}
            >
              <Icon icon="hugeicons:next" aria-hidden className="h-5 w-5" />
            </button>
          </div>

          <div>
            <p className="mb-2 text-[13px] text-muted-foreground">Vitesse</p>
            <div role="group" aria-label="Vitesse de lecture" className="flex flex-wrap gap-2">
              {AUDIO_RATES.map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={rate === r}
                  onClick={() => setRate(r)}
                  className={cn(DOCK_PILL, 'text-[13px] tabular-nums', rate === r ? DOCK_PILL_ACTIVE : DOCK_PILL_IDLE)}
                >
                  {rateLabel(r)}
                </button>
              ))}
            </div>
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

          <div className="flex gap-2">
            {onGoToVerse && (
              <button type="button" onClick={onGoToVerse} className={cn(DOCK_PILL, DOCK_PILL_IDLE, 'flex-1')}>
                Aller au verset lu
              </button>
            )}
            <button
              type="button"
              onClick={onStop}
              className={cn(DOCK_PILL, 'flex-1 bg-foreground/[0.08] font-semibold text-primary hover:bg-primary/10')}
            >
              Arrêter l'écoute
            </button>
          </div>
        </div>
      )}
    </BottomSheet>
  );
}

export default ListenSheet;
