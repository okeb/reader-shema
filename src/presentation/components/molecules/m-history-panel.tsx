'use client';

import { useState } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import type { NavHistoryEntry } from '@/src/domain/entities';
import { groupByDay } from '@/src/presentation/lib/date-grouping';
import { getVersion } from '@/src/shared/constants/bible-versions';
import { EmptyState } from '@/src/presentation/components/atoms/a-empty-state';
import { DOCK_SHEET } from '@/src/presentation/components/atoms/a-floating-button';
import { BottomSheet } from './m-bottom-sheet';
import { ConfirmDialog } from './m-confirm-dialog';

interface HistoryPanelProps {
  open: boolean;
  history: NavHistoryEntry[];
  /** Clé `livre:chapitre` du chapitre en cours de lecture : sa rangée est marquée en permanence. */
  currentKey?: string | null;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onClose: () => void;
  /** Appelé quand la sortie est finie (la feuille a glissé hors de l'écran). */
  onExited?: () => void;
}

/**
 * Historique de lecture (spec 64) : la feuille au style du dock, comme le carnet qu'elle voisinne.
 * Les entrées, regroupées par jour (`groupByDay`, partagé avec l'accueil), sont des rangées de
 * 44 px — texte plein, survol orange léger, chapitre en cours marqué en permanence — avec un ✕ de
 * retrait visible en permanence (accessible au doigt) et le chevron d'ouverture. « Effacer
 * l'historique » vit au pied sous filet ; l'effacement global est irréversible → confirmation via
 * `ConfirmDialog` (inchangée), puis la feuille se referme sur un état vide (pas de fanfare).
 *
 * Les données restent celles de `bym:nav-history` : local-only, dédupliqué, plafonné (spec 13).
 */
export function HistoryPanel({
  open,
  history,
  currentKey = null,
  onSelect,
  onRemove,
  onClear,
  onClose,
  onExited,
}: HistoryPanelProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const groups = groupByDay(history);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      onExited={onExited}
      title="Historique"
      className={cn(DOCK_SHEET, 'px-5 md:mx-auto md:w-full md:max-w-lg')}
    >
      {history.length === 0 ? (
        <EmptyState icon="hugeicons:clock-01" title="Aucune lecture récente" className="py-10">
          Les chapitres que tu lis apparaîtront ici.
        </EmptyState>
      ) : (
        <>
          <p className="mb-5 font-sans text-[13px] text-muted-foreground">Les chapitres lus récemment.</p>

          {/* Un groupe par jour : un titre discret (h3, sans surcharge visuelle), une seule `ul`. */}
          <div className="flex flex-col gap-5">
            {groups.map((group) => (
              <section key={group.label} className="flex flex-col gap-2">
                <h3 className="font-sans text-[13px] text-muted-foreground">{group.label}</h3>
                <ul className="flex flex-col gap-1">
                  {group.items.map((entry) => {
                    const isCurrent = `${entry.bookId}:${entry.chapter}` === currentKey;
                    return (
                      <li
                        key={entry.id}
                        className={cn(
                          'group/row flex items-center rounded-full pr-1 transition-colors',
                          isCurrent ? 'bg-primary/10' : 'hover:bg-primary/10',
                        )}
                      >
                        {/* Toucher la rangée y mène (référence, version et sélection restaurées). */}
                        <button
                          type="button"
                          onClick={() => onSelect(entry.id)}
                          className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full pl-3 text-left"
                        >
                          <span
                            className={cn(
                              'min-w-0 flex-1 truncate font-sans text-[14px]',
                              isCurrent
                                ? 'font-semibold text-primary'
                                : 'font-medium text-foreground group-hover/row:text-primary',
                            )}
                          >
                            {entry.reference}
                          </span>
                          <span className="shrink-0 font-sans text-[12px] text-muted-foreground">
                            {getVersion(entry.version).shortLabel}
                          </span>
                        </button>
                        {/* ✕ de retrait, visible en permanence (accessible au doigt), rouge à l'appui. */}
                        <button
                          type="button"
                          onClick={() => onRemove(entry.id)}
                          aria-label={`Retirer ${entry.reference} de l'historique`}
                          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive active:text-destructive"
                        >
                          <Icon icon="hugeicons:cancel-01" aria-hidden className="h-4 w-4" />
                        </button>
                        <Icon
                          icon="hugeicons:arrow-right-01"
                          aria-hidden
                          className="mr-1.5 h-4 w-4 shrink-0 text-muted-foreground group-hover/row:text-primary"
                        />
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>

          {/* Pied sous filet : effacement global, irréversible (confirmation). */}
          <div className="mt-5 border-t border-white/[8%] pt-3">
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="flex h-11 w-full items-center gap-2 rounded-full px-3 font-sans text-[14px] text-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
            >
              <Icon icon="hugeicons:delete-02" aria-hidden className="h-[18px] w-[18px]" />
              Effacer l'historique
            </button>
          </div>
        </>
      )}

      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Effacer l'historique ?"
        description="Les chapitres récents seront retirés de cet appareil. Cette action est irréversible."
        confirmLabel="Effacer"
        onConfirm={() => {
          onClear();
          onClose();
        }}
      />
    </BottomSheet>
  );
}

export default HistoryPanel;
