'use client';

import { useEffect } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { Link } from '@/i18n/routing';
import type { DatedTextRevision } from '@/src/domain/entities';
import { RevisionDiff } from '@/src/presentation/components/molecules/m-revision-diff';

export interface VerseRevisionProps {
  open: boolean;
  /** Référence du verset, ex. « Genèse 1:2 ». */
  reference: string;
  /** Révisions récentes du verset, de la plus récente à la plus ancienne. */
  revisions: DatedTextRevision[];
  onClose: () => void;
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
 * Avant/après d'un verset révisé récemment (spec 41) : bottom sheet sur mobile, popover centré
 * sur desktop (même gabarit que les renvois). Lien vers la page « Révisions du texte ».
 */
export function VerseRevision({ open, reference, revisions, onClose }: VerseRevisionProps) {
  // Échap = ferme.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/30 px-0 backdrop-blur-sm sm:items-center sm:px-4"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="verse-revision-title"
        className={cn(
          'flex max-h-[75vh] w-full max-w-md flex-col overflow-hidden bg-popover shadow-2xl',
          'rounded-t-2xl sm:rounded-2xl',
          'animate-fade-in-up',
        )}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-input/60 px-4 py-3.5">
          <Icon icon="hugeicons:pencil-edit-02" className="h-5 w-5 shrink-0 text-primary" />
          <h2 id="verse-revision-title" className="min-w-0 flex-1 truncate text-sm font-semibold">
            Révisé · {reference}
          </h2>
          <button
            type="button"
            onClick={onClose}
            title="Fermer"
            aria-label="Fermer l'avant/après"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent"
          >
            <Icon icon="ph:x" className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto px-4 py-4">
          {revisions.map(({ date, revision }) => (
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

        <div className="border-t border-input/60 px-4 py-3">
          <Link
            href="/revisions"
            onClick={onClose}
            className="inline-flex items-center gap-1 text-[13px] font-medium text-primary underline-offset-4 hover:underline"
          >
            Toutes les révisions du texte
            <Icon icon="hugeicons:arrow-right-01" className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default VerseRevision;
