'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { Link } from '@/i18n/routing';
import type { DatedTextRevision } from '@/src/domain/entities';
import { DOCK_SHEET } from '@/src/presentation/components/atoms/a-floating-button';
import { BottomSheet } from '@/src/presentation/components/molecules/m-bottom-sheet';
import { RevisionDiff } from '@/src/presentation/components/molecules/m-revision-diff';

export interface VerseRevisionProps {
  open: boolean;
  /** Référence du verset, ex. « Genèse 1:2 ». */
  reference: string;
  /** Révisions récentes du verset, de la plus récente à la plus ancienne. */
  revisions: DatedTextRevision[];
  onClose: () => void;
  /** Appelé quand la feuille a fini de glisser vers le bas (le dock peut remonter). */
  onExited?: () => void;
}

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : dateFormatter.format(d);
}

/**
 * Avant/après d'un verset révisé récemment (spec 41) : feuille au style du dock, centrée sur
 * ordinateur, comme les passages liés. Lien vers la page « Révisions du texte ».
 */
export function VerseRevision({ open, reference, revisions, onClose, onExited }: VerseRevisionProps) {
  // Le parent oublie le verset dès la fermeture : la feuille garde son contenu le temps de sortir.
  const [shown, setShown] = useState({ reference, revisions });
  useEffect(() => {
    if (open) setShown({ reference, revisions });
  }, [open, reference, revisions]);
  const content = open ? { reference, revisions } : shown;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      onExited={onExited}
      title={content.reference}
      kicker="Révisé"
      className={cn(DOCK_SHEET, 'px-5 md:mx-auto md:w-full md:max-w-lg')}
    >
      <div className="space-y-5">
        {content.revisions.map(({ date, revision }) => (
          <section key={date} className="space-y-1.5">
            <p className="flex items-center gap-2 text-[12px] text-muted-foreground">
              Mise à jour du {formatDate(date)}
              {revision.kind === 'ajout' && (
                <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[11px] text-primary">
                  Verset ajouté
                </span>
              )}
            </p>
            <RevisionDiff verse={revision} />
          </section>
        ))}
      </div>

      <div className="mt-5 border-t border-white/[8%] pt-1">
        <Link
          href="/revisions"
          onClick={onClose}
          className="inline-flex h-11 items-center gap-1 text-[13px] font-medium text-primary underline-offset-4 hover:underline"
        >
          Toutes les révisions du texte
          <Icon icon="hugeicons:arrow-right-01" className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </BottomSheet>
  );
}

export default VerseRevision;
