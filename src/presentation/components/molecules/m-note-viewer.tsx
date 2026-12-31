'use client';

import { useState } from 'react';
import { Icon } from '@iconify/react';
import { DockPanel } from '@/src/presentation/components/molecules/m-dock-panel';
import type { Note, VerseRef } from '@/src/domain/entities';

export interface NoteViewerProps {
  open: boolean;
  anchorVerse: VerseRef | null;
  notes: Note[];
  activeNoteId: string | null;
  onEdit: (noteId: string) => void;
  onClose: () => void;
  /** Affiché pour ouvrir un éditeur vierge (nouvelle note). Quand fourni, active le
   *  bouton « Créer… » et l'état vide (sinon 0 note → return null, comportement spec 24). */
  onCreate?: () => void;
  /** Nb de versets de la sélection — pilotage singulier/pluriel de l'état vide. */
  selectionCount?: number;
  /** Force l'affichage de l'index (liste) même pour 1 note (flux sélection). Défaut false
   *  (flux marge spec 24 : 1 note → détail direct, 2+ → liste+détail inline). */
  forceIndex?: boolean;
  /** Versets de la sélection — pour le titre du header (références jointes par « · »).
   *  Si absent, retombe sur la référence de l'ancre (flux marge spec 24). */
  selectionVerses?: VerseRef[];
}

/**
 * Notes d'un verset ou d'une sélection, au style du dock (`DockPanel`). Plusieurs notes : la
 * liste, puis le détail d'une note (retour à la liste) ; une seule : son détail. Le détail montre
 * le passage, la note et « Modifier ». Avec `onCreate`, « Nouvelle note » est proposé.
 */
export function NoteViewer({
  open,
  anchorVerse,
  notes,
  activeNoteId,
  onEdit,
  onClose,
  onCreate,
  selectionCount = 1,
  forceIndex = false,
  selectionVerses,
}: NoteViewerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(activeNoteId);
  const hasIndex = forceIndex || notes.length > 1;
  const [view, setView] = useState<'index' | 'detail'>(hasIndex && !activeNoteId ? 'index' : 'detail');

  if (!open) return null;
  if (notes.length === 0 && !onCreate) return null;

  const headerTitle =
    selectionVerses && selectionVerses.length > 0
      ? selectionVerses.map((v) => v.reference).join(' · ')
      : anchorVerse?.reference ?? 'Note';
  const active = notes.find((n) => n.id === selectedId) ?? notes[0];
  const showIndex = hasIndex && (view === 'index' || !active);
  const countLabel = `${notes.length} note${notes.length > 1 ? 's' : ''}`;

  const newBtn = onCreate && (
    <button
      type="button"
      onClick={onCreate}
      className="flex h-11 items-center gap-1.5 rounded-full bg-foreground/[0.08] px-4 font-sans text-[14px] font-medium text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
    >
      <Icon icon="hugeicons:add-01" aria-hidden className="h-4 w-4" />
      Nouvelle note
    </button>
  );

  return (
    <DockPanel
      open={open}
      title={headerTitle}
      ariaLabel={forceIndex ? `Notes de la sélection — ${anchorVerse?.reference ?? ''}` : `Note — ${headerTitle}`}
      subtitle={notes.length === 0 ? (selectionCount > 1 ? 'Aucune note sur ces versets' : 'Aucune note sur ce verset') : countLabel}
      onClose={onClose}
      closeLabel="Fermer la note"
      onBack={!showIndex && hasIndex ? () => setView('index') : undefined}
      backLabel="Retour à la liste"
      footer={
        showIndex ? (
          newBtn
        ) : (
          <>
            {newBtn}
            <button
              type="button"
              onClick={() => onEdit(active.id)}
              className="ml-auto h-11 rounded-full bg-primary px-5 font-sans text-[14px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Modifier
            </button>
          </>
        )
      }
    >
      {showIndex ? (
        <ul className="flex flex-col gap-1 pb-1">
          {notes.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => {
                  setSelectedId(n.id);
                  setView('detail');
                }}
                className="flex min-h-11 w-full flex-col gap-0.5 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-primary/10"
              >
                <span className="font-sans text-[12px] font-semibold text-primary">{n.verses.map((v) => v.reference).join(' · ')}</span>
                <span className="line-clamp-2 font-sans text-[14px] leading-snug text-foreground">
                  {n.text || <span className="italic text-muted-foreground">Note vide</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        active && (
          <div className="pb-1">
            {active.verses.length > 1 && (
              <p className="mb-1 font-sans text-[12px] font-semibold text-primary">{active.verses.map((v) => v.reference).join(' · ')}</p>
            )}
            {active.verses[0]?.text && (
              <p className="mb-3 line-clamp-4 font-reader text-[14px] leading-[1.55] text-muted-foreground">
                {active.verses.map((v) => v.text).filter(Boolean).join(' ')}
              </p>
            )}
            <p className="whitespace-pre-wrap font-sans text-[15px] leading-relaxed text-foreground">
              {active.text || <span className="italic text-muted-foreground">Note vide</span>}
            </p>
          </div>
        )
      )}
    </DockPanel>
  );
}
