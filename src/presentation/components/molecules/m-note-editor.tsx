'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { DockPanel } from '@/src/presentation/components/molecules/m-dock-panel';
import { parseReference } from '@/src/presentation/lib/parse-reference';
import { runQuery } from '@/src/presentation/hooks/use-cqrs';
import { createGetVersesTextQuery } from '@/src/application/factories/bible';
import type { GetVersesTextResult } from '@/src/domain/use-cases/bible';
import type { Note, VerseRef } from '@/src/domain/entities';

export interface NoteEditorProps {
  open: boolean;
  /** Verset ancre (celui depuis lequel l'éditeur a été ouvert) — titre de la fenêtre. */
  anchorVerse: VerseRef | null;
  /** Versets à associer par défaut (versets sélectionnés, ou versets de la note éditée). */
  initialVerses: VerseRef[];
  /** Texte initial (note éditée) ; "" pour une nouvelle note. */
  initialText: string;
  /** Id de la note éditée, ou null pour une nouvelle note. */
  initialNoteId: string | null;
  /** Autres notes sur le verset ancre (pour basculer vers une existante / en créer une nouvelle). */
  otherNotes: Note[];
  /** Version active (pour résoudre le texte d'un verset ajouté via la saisie de référence). */
  version: string;
  /** Sauvegarde unifiée : crée ou met à jour ; `verses` vide → supprime la note existante. */
  onSave: (noteId: string | null, verses: VerseRef[], text: string) => void;
  /** Supprime une note existante (bouton « Supprimer »). */
  onDelete: (noteId: string) => void;
  /** Ferme l'éditeur (sans sauvegarder). */
  onClose: () => void;
}

/**
 * Éditeur de note (multi-versets), au style du dock (`DockPanel`, ancré en haut sur téléphone). Une note peut référencer plusieurs versets et un
 * verset peut porter plusieurs notes. La fenêtre affiche :
 *  - le verset ancre (titre) ;
 *  - la liste des versets associés à la note courante (chacun détachable via ✕) ;
 *  - un champ « + Associer un verset » (saisie d'une référence, ex. « jean 3 16 ») ;
 *  - l'association insère au curseur une ligne-citation `« texte » — (Référence)`, sauf si la note
 *    la cite déjà ; la référence structurée reste la seule source de vérité (spec 60) ;
 *  - les autres notes sur le verset ancre (cliquables pour éditer) + bouton « Nouvelle note » ;
 *  - le textarea.
 *
 * Sauvegarde unifiée : si la note n'a plus aucun verset associé, elle est supprimée à
 * l'enregistrement (cohérent avec le retrait du dernier verset).
 *
 * Porté de l'ancien `m-note-editor.tsx` : état local manuel (sans react-hook-form/zod — un seul
 * textarea + des chips dynamiques ne le justifie pas, et la logique est éprouvée). La seule
 * adaptation : la résolution du texte d'un verset ajouté passe par CQRS (`runQuery` +
 * `createGetVersesTextQuery`) au lieu de `getVersesText` direct.
 */
export function NoteEditor({
  open,
  anchorVerse,
  initialVerses,
  initialText,
  initialNoteId,
  otherNotes,
  version,
  onSave,
  onDelete,
  onClose,
}: NoteEditorProps) {
  const [text, setText] = useState(initialText);
  const [verses, setVerses] = useState<VerseRef[]>(initialVerses);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(initialNoteId);
  const [adding, setAdding] = useState(false);
  const [refInput, setRefInput] = useState('');
  const [refError, setRefError] = useState<string | null>(null);
  const [refBusy, setRefBusy] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);

  // (Ré)initialise l'état local à l'ouverture / au changement de cible.
  useEffect(() => {
    if (!open) return;
    setText(initialText);
    setVerses(initialVerses);
    setEditingNoteId(initialNoteId);
    setAdding(false);
    setRefInput('');
    setRefError(null);
  }, [open, initialText, initialVerses, initialNoteId]);

  // Échap = ferme (sans sauvegarder — la sauvegarde est explicite via Enregistrer).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    textRef.current?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const title = anchorVerse?.reference ?? 'Nouvelle note';
  const empty = verses.length === 0;

  /** Détache un verset de la note courante (retire du tableau local). */
  const detach = (verseId: string) => setVerses((prev) => prev.filter((v) => v.verseId !== verseId));

  /** Ajoute un verset saisi sous forme de référence (« jean 3 16 »). */
  const addVerse = async () => {
    const parsed = parseReference(refInput);
    if (!parsed || !parsed.selection) {
      setRefError('Référence invalide. Ex. « jean 3 16 ».');
      return;
    }
    // Prend le premier verset de la sélection (ex. « 12-20 » → 12).
    const first = parseInt(parsed.selection.split(/[,-]/)[0]!, 10);
    if (Number.isNaN(first)) {
      setRefError('Référence invalide. Ex. « jean 3 16 ».');
      return;
    }
    const verseId = `${version}:${parsed.bookId}:${parsed.chapter}:${first}`;
    if (verses.some((v) => v.verseId === verseId)) {
      setRefError('Ce verset est déjà associé.');
      return;
    }
    setRefBusy(true);
    setRefError(null);
    const itemKey = `${parsed.bookId}:${parsed.chapter}:${first}`;
    let verseText = '';
    try {
      const textMap = await runQuery<GetVersesTextResult>(
        createGetVersesTextQuery(version, [
          { id: itemKey, bookId: parsed.bookId, chapter: parsed.chapter, verse: first },
        ]),
      );
      verseText = textMap[itemKey] ?? '';
    } catch {
      /* texte indisponible — on associe quand même (référence affichée) */
    }
    // La ligne-citation (spec 60) : du texte simple inséré au curseur (ou à la fin hors focus),
    // sauf si la note cite déjà la référence. Pas de rich-text : la donnée vit dans `verses`.
    if (verseText) {
      const refLine = `(${parsed.bookName} ${parsed.chapter}:${first})`;
      const citation = `« ${verseText} » — ${refLine}`;
      const ta = textRef.current;
      const focused = ta != null && document.activeElement === ta;
      const at = focused && ta ? ta.selectionStart : null;
      setText((prev) => {
        if (prev.includes(refLine)) return prev;
        if (at === null) {
          const pad = prev.length > 0 && !prev.endsWith('\n') ? '\n' : '';
          return `${prev}${pad}${citation}\n`;
        }
        const before = prev.slice(0, at);
        const after = prev.slice(at);
        const lead = before.length > 0 && !before.endsWith('\n') ? '\n' : '';
        const trail = after.length > 0 && !after.startsWith('\n') ? '\n' : '';
        return `${before}${lead}${citation}${trail}${after}`;
      });
    }
    setVerses((prev) => [
      ...prev,
      {
        verseId,
        bookId: parsed.bookId,
        chapter: parsed.chapter,
        verse: first,
        reference: `${parsed.bookName} ${parsed.chapter}:${first}`,
        text: verseText,
      },
    ]);
    setRefBusy(false);
    setRefInput('');
    setAdding(false);
  };

  /** Bascule vers une note existante (charge son texte + ses versets). */
  const loadNote = (note: Note) => {
    setEditingNoteId(note.id);
    setText(note.text);
    setVerses(note.verses);
    setAdding(false);
    setRefInput('');
    setRefError(null);
  };

  /** Démarre une nouvelle note (versets = versets sélectionnés à l'ouverture, ou ancre seule). */
  const startNew = () => {
    setEditingNoteId(null);
    setText('');
    // Reviens aux versets initiaux (ceux avec lesquels l'éditeur a été ouvert).
    setVerses(initialVerses.length > 0 ? initialVerses : anchorVerse ? [anchorVerse] : []);
    setAdding(false);
    setRefInput('');
    setRefError(null);
  };

  const handleSave = () => {
    onSave(editingNoteId, verses, text.trim());
    onClose();
  };

  const handleDelete = () => {
    if (editingNoteId) onDelete(editingNoteId);
    onClose();
  };

  const chip = 'flex h-9 items-center gap-1 rounded-full bg-foreground/[0.08] pl-3.5 pr-1 font-sans text-[13px] text-foreground';
  const sectionTitle = 'mb-2 font-sans text-[13px] text-muted-foreground';
  const context = verses.length > 0 ? verses : anchorVerse ? [anchorVerse] : [];

  return (
    <DockPanel
      open={open}
      title={title}
      ariaLabel={`Note — ${title}`}
      subtitle={editingNoteId ? 'Modifier la note' : 'Nouvelle note'}
      onClose={onClose}
      closeLabel="Fermer la note"
      closeOnEscape={false}
      footer={
        <>
          {editingNoteId ? (
            <button
              type="button"
              onClick={handleDelete}
              className="flex h-11 items-center gap-1.5 rounded-full px-3 font-sans text-[14px] text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
            >
              <Icon icon="hugeicons:delete-02" aria-hidden className="h-[18px] w-[18px]" />
              Supprimer
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={!editingNoteId && empty}
            className="ml-auto h-11 rounded-full bg-primary px-5 font-sans text-[14px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {empty && editingNoteId ? 'Supprimer la note' : 'Enregistrer'}
          </button>
        </>
      }
    >
      {/* Le passage, pour écrire en l'ayant sous les yeux. */}
      {context[0]?.text && (
        <p className="mb-3 line-clamp-4 font-reader text-[14px] leading-[1.55] text-muted-foreground">
          {context.map((v) => v.text).filter(Boolean).join(' ')}
        </p>
      )}

      <textarea
        ref={textRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Ta réflexion…"
        aria-label={`Note pour ${title}`}
        className="min-h-40 w-full resize-none rounded-[18px] border-0 bg-foreground/[0.06] px-4 py-3 font-sans text-[16px] leading-relaxed text-foreground outline-none ring-2 ring-transparent transition-shadow placeholder:text-muted-foreground/70 focus:ring-primary/80"
      />

      {/* Versets associés */}
      <div className="mt-4">
        <p className={sectionTitle}>Versets de la note</p>
        {empty && (
          <p className="mb-2 font-sans text-[13px] leading-snug text-muted-foreground">
            Aucun verset : la note sera supprimée à l'enregistrement.
          </p>
        )}
        <ul className="flex flex-wrap gap-2">
          {verses.map((v) => (
            <li key={v.verseId} className={chip}>
              <span className="truncate">{v.reference}</span>
              <button
                type="button"
                title="Détacher ce verset"
                aria-label={`Détacher ${v.reference}`}
                onClick={() => detach(v.verseId)}
                className="grid h-7 w-7 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              >
                <Icon icon="hugeicons:cancel-01" aria-hidden className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
          {!adding && (
            <li>
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="flex h-9 items-center gap-1.5 rounded-full px-3 font-sans text-[14px] font-medium text-primary transition-colors hover:bg-primary/10"
              >
                <Icon icon="hugeicons:add-01" aria-hidden className="h-4 w-4" />
                Verset
              </button>
            </li>
          )}
        </ul>
        {adding && (
          <div className="mt-2 flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <input
                autoFocus
                value={refInput}
                onChange={(e) => setRefInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (!refBusy) void addVerse();
                  } else if (e.key === 'Escape') {
                    e.stopPropagation();
                    setAdding(false);
                    setRefInput('');
                    setRefError(null);
                  }
                }}
                placeholder="ex. « jean 3 16 »"
                aria-label="Référence du verset à ajouter"
                disabled={refBusy}
                className="h-11 min-w-0 flex-1 rounded-full border-0 bg-foreground/[0.08] px-4 font-sans text-[16px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              <button
                type="button"
                onClick={() => void addVerse()}
                disabled={refBusy}
                className="h-11 shrink-0 rounded-full bg-primary/10 px-4 font-sans text-[14px] font-semibold text-primary transition-colors hover:bg-primary/20 disabled:opacity-50"
              >
                {refBusy ? '…' : 'Ajouter'}
              </button>
            </div>
            {refError && <p className="font-sans text-[13px] text-destructive">{refError}</p>}
          </div>
        )}
      </div>

      {/* Autres notes sur ce verset */}
      {otherNotes.length > 0 && (
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <p className="font-sans text-[13px] text-muted-foreground">Autres notes sur ce verset</p>
            <button
              type="button"
              onClick={startNew}
              className="flex h-9 items-center gap-1 rounded-full px-2 font-sans text-[13px] font-medium text-primary transition-colors hover:bg-primary/10"
            >
              <Icon icon="hugeicons:add-01" aria-hidden className="h-3.5 w-3.5" />
              Nouvelle note
            </button>
          </div>
          <ul className="flex flex-col gap-1">
            {otherNotes.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => loadNote(n)}
                  className={cn(
                    'flex w-full flex-col gap-0.5 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-primary/10',
                    editingNoteId === n.id && 'bg-foreground/[0.08]',
                  )}
                >
                  <span className="font-sans text-[12px] font-semibold text-primary">{n.verses.map((v) => v.reference).join(' · ')}</span>
                  <span className="line-clamp-2 font-sans text-[14px] leading-snug text-foreground">
                    {n.text || <span className="italic text-muted-foreground">Note vide</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </DockPanel>
  );
}

export default NoteEditor;