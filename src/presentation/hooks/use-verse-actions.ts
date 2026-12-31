'use client';

import { useCallback, useMemo } from 'react';
import { formatPassageForCopy } from '@/src/domain/services/passage-formatter.service';
import { copyText } from '@/src/presentation/lib/clipboard';
import { showToast } from '@/src/presentation/stores/toast.store';
import { compressVerses } from '@/src/domain/value-objects/verse-selection.vo';
import { getVersion } from '@/src/shared/constants/bible-versions';
import type { BiblicalVerse, ChapterVerse } from '@/src/domain/entities';
import type { ReaderMode } from '@/src/presentation/lib/reader-helpers';
import type { VerseSelection } from '@/src/presentation/hooks/use-verse-selection';
import type { useStudies, StudyVerseInput } from '@/src/presentation/stores/studies.store';
import type { useAnnotations } from '@/src/presentation/stores/annotations.store';

/** Cible d'une note : identifiant verset + données pour amorcer l'éditeur. */
export interface NoteTarget {
  id: string;
  reference: string;
  text: string;
  bookId: string;
  chapter: number;
  verse: number;
}

/** Donnée indexée par id de sélection : texte + référence + localisation. */
export interface SelectionEntry {
  reference: string;
  text: string;
  bookId?: string;
  chapter?: number;
  verse?: number;
  sortKey: number;
}

interface UseVerseActionsArgs {
  mode: ReaderMode;
  cards: BiblicalVerse[];
  verses: ChapterVerse[];
  bookId: string;
  chapter: number;
  bookName: string;
  /** Version primaire active (namespace favoris/signets). */
  version: string;
  selection: VerseSelection;
  // Les stores Zustand sont surchargés (no-arg + selector) : `ReturnType<typeof useFavorites>`
  // résoudrait l'overload du sélecteur (`U` → unknown). `.getState` est non-surchargé → renvoie
  // l'état complet, d'où un type stable.
  studies: ReturnType<typeof useStudies.getState>;
  annotations: ReturnType<typeof useAnnotations.getState>;
}

/**
 * Centralise les actions s'appliquant à la sélection courante (copier, favori, signet, surlignage,
 * note) ainsi que les valeurs dérivées partagées par le rendu et le panneau Strong (`selectionData`,
 * `bmIdFor`, `studyColorOf`). Construit `id stable → donnée du verset` selon le mode.
 *
 * Porté de l'ancien `lib/verse-actions.ts` : logique identique, imports remappés vers les services
 * domaines + stores Zustand + helpers clipboard du nouveau projet.
 */
export function useVerseActions({
  mode,
  cards,
  verses,
  bookId,
  chapter,
  bookName,
  version,
  selection,
  studies,
  annotations,
}: UseVerseActionsArgs) {

  // Id stable d'un signet : `${version}:${bookId}:${chapter}:${verse}` (indépendant du mode).
  const bmIdFor = useCallback(
    (b: string, c: number, n: number) => `${version}:${b}:${c}:${n}`,
    [version],
  );

  // Données indexées par id de sélection (texte + référence + localisation), selon le mode.
  const selectionData = useMemo(() => {
    const map = new Map<string, SelectionEntry>();
    if (mode === 'refs') {
      for (const c of cards) {
        map.set(c.id, {
          reference: c.reference,
          text: c.verses.map((v) => `${v.number} ${v.text}`).join(' '),
          bookId: c.bookId,
          chapter: c.chapter,
          verse: c.verses[0]?.number,
          sortKey: c.verses[0]?.number ?? 0,
        });
      }
    } else {
      for (const v of verses) {
        map.set(`${bookId}:${chapter}:${v.number}`, {
          reference: `${bookName} ${chapter}:${v.number}`,
          text: v.text,
          bookId,
          chapter,
          verse: v.number,
          sortKey: v.number,
        });
      }
    }
    return map;
  }, [mode, cards, verses, bookId, chapter, bookName]);

  // Texte formaté de la sélection pour la **copie** : en-tête « Livre Chapitre », un verset par
  // ligne numéroté, puis la version en toutes lettres sur la dernière ligne. Vide si vide.
  const selectionVerseCopyText = useCallback(() => {
    const items = selection.selectedIds
      .map((id) => selectionData.get(id))
      .filter((d): d is SelectionEntry => d != null)
      .sort((a, b) => a.sortKey - b.sortKey);
    if (items.length === 0) return '';
    return formatPassageForCopy(items, {
      mode,
      bookName,
      chapter,
      versionLabel: getVersion(version).label,
    });
  }, [selection.selectedIds, selectionData, mode, bookName, chapter, version]);

  // Partage la sélection via la feuille native (`navigator.share`) : texte formaté + lien qui encode
  // la sélection (read → `v=` compressé, refs → URL `refs=` courante) + thème appliqué. Repli copie
  // `texte\nlien` sur desktop sans Web Share. Pas de feedback si la feuille est annulée.
  // Référence lisible de la sélection (« Jean 3:16-17 » en lecture, 1ʳᵉ carte en mode renvois) :
  // affichée en tête de la barre d'actions mobile et utilisée comme titre de partage.
  const selectionReference = useMemo(() => {
    const items = selection.selectedIds
      .map((id) => selectionData.get(id))
      .filter((d): d is SelectionEntry => d != null)
      .sort((a, b) => a.sortKey - b.sortKey);
    if (items.length === 0) return '';
    if (mode !== 'read') return items[0].reference;
    const versesNos = items.map((it) => it.verse ?? 0).filter((n) => n > 0);
    // « Marc 2:4-5 », ou « Marc 2:3, 5 » si les versets sont séparés (spec 47).
    return `${bookName} ${chapter}:${compressVerses(versesNos).replace(/,/g, ', ')}`;
  }, [selection.selectedIds, selectionData, mode, bookName, chapter]);

  // « Copier » (un seul geste, spec 47 revue le 2026-12-31) : le texte de la sélection (versets,
  // référence, version en toutes lettres) puis le lien qui y mène (`v=` en lecture, version, thème
  // appliqué). Un message en haut de l'écran confirme la copie.
  const copyPassage = useCallback(() => {
    if (typeof window === 'undefined') return;
    const text = selectionVerseCopyText();
    if (!text) return;
    const url = new URL(window.location.href);
    url.searchParams.set('version', version);
    url.searchParams.set('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    if (mode === 'read') {
      const versesNos = selection.selectedIds
        .map((id) => selectionData.get(id)?.verse ?? 0)
        .filter((n) => n > 0)
        .sort((x, y) => x - y);
      if (versesNos.length > 0) url.searchParams.set('v', compressVerses(versesNos));
    }
    void copyText(`${text}\n\n${url.toString()}`).then((ok) =>
      ok
        ? showToast(selection.selectedIds.length > 1 ? 'Versets copiés avec leur lien' : 'Verset copié avec son lien')
        : showToast('Copie impossible sur cet appareil', 'hugeicons:alert-circle'),
    );
  }, [selectionVerseCopyText, version, mode, selection.selectedIds, selectionData]);

  // --- Études (spec 56/47) ---

  // Ids des versets sélectionnés (ceux qui ont une localisation complète).
  const selectedBookmarkIds = useMemo(() => {
    const ids: string[] = [];
    for (const id of selection.selectedIds) {
      const d = selectionData.get(id);
      if (d && d.bookId && d.chapter != null && d.verse != null) {
        ids.push(bmIdFor(d.bookId, d.chapter, d.verse));
      }
    }
    return ids;
  }, [selection.selectedIds, selectionData, bmIdFor]);

  // La sélection, prête à ranger dans une étude (dans l'ordre du texte).
  const selectionStudyItems = useMemo<StudyVerseInput[]>(() => {
    const out: (StudyVerseInput & { sortKey: number })[] = [];
    for (const id of selection.selectedIds) {
      const d = selectionData.get(id);
      if (!d || !d.bookId || d.chapter == null || d.verse == null) continue;
      out.push({
        id: bmIdFor(d.bookId, d.chapter, d.verse),
        version,
        reference: d.reference,
        text: d.text,
        bookId: d.bookId,
        chapter: d.chapter,
        verse: d.verse,
        sortKey: d.sortKey,
      });
    }
    return out.sort((a, b) => a.sortKey - b.sortKey).map(({ sortKey: _k, ...v }) => v);
  }, [selection.selectedIds, selectionData, bmIdFor, version]);

  // Études qui contiennent déjà toute la sélection.
  const selectionStudyCount = useMemo(
    () =>
      selectedBookmarkIds.length === 0
        ? 0
        : studies.studies.filter((s) => selectedBookmarkIds.every((id) => s.verses.some((v) => v.id === id))).length,
    [selectedBookmarkIds, studies.studies],
  );

  // Couleur de la première étude qui contient un verset (soulignement ondulé dans le texte).
  const studyColorById = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of studies.studies) for (const v of s.verses) if (!map.has(v.id)) map.set(v.id, s.color);
    return map;
  }, [studies.studies]);
  const studyColorOf = useCallback((verseId: string) => studyColorById.get(verseId), [studyColorById]);

  const toggleStudyForSelection = useCallback(
    (studyId: string) => {
      const study = studies.studies.find((s) => s.id === studyId);
      const allIn = !!study && selectionStudyItems.every((it) => study.verses.some((v) => v.id === it.id));
      studies.toggleVerses(studyId, selectionStudyItems);
      if (study) showToast(allIn ? `Retiré de « ${study.name} »` : `Ajouté à « ${study.name} »`);
    },
    [studies, selectionStudyItems],
  );
  const createStudyForSelection = useCallback(
    (name: string) => {
      const id = studies.createStudy(name);
      studies.addVerses(id, selectionStudyItems);
      showToast(`Ajouté à la nouvelle étude « ${name.trim() || 'Nouvelle étude'} »`);
    },
    [studies, selectionStudyItems],
  );

  // Les versets choisis se suivent-ils ? (« Noter » ne vaut que pour un passage continu.)
  const selectionContiguous = useMemo(() => {
    const nums = selectionStudyItems.map((v) => v.verse ?? 0);
    if (nums.length <= 1) return true;
    const sameChapter = selectionStudyItems.every(
      (v) => v.bookId === selectionStudyItems[0].bookId && v.chapter === selectionStudyItems[0].chapter,
    );
    return sameChapter && nums.every((n, i) => i === 0 || n === nums[i - 1] + 1);
  }, [selectionStudyItems]);

  // --- Surlignages & notes (annotations) ---

  // Couleur partagée par toute la sélection (si unique), sinon null — pour cocher le feutre actif.
  const selectionHighlightColor = useMemo(() => {
    const colors = new Set<string>();
    for (const id of selectedBookmarkIds) {
      const c = annotations.highlightOf(id);
      if (c) colors.add(c);
    }
    return colors.size === 1 ? Array.from(colors)[0] : null;
  }, [selectedBookmarkIds, annotations]);

  // Au moins un verset sélectionné est-il surligné ?
  const selectionHighlighted = useMemo(
    () => selectedBookmarkIds.some((id) => annotations.highlightOf(id) != null),
    [selectedBookmarkIds, annotations],
  );

  // Applique (ou bascule) une couleur de feutre sur toute la sélection.
  const highlightSelected = useCallback(
    (color: string) => {
      // Toggle : si tous les sélectionnés portent déjà cette couleur, on retire.
      const allSame =
        selectedBookmarkIds.length > 0 &&
        selectedBookmarkIds.every((id) => annotations.highlightOf(id) === color);
      for (const id of selectedBookmarkIds) {
        if (allSame) annotations.removeHighlight(id);
        else annotations.setHighlight(id, color);
      }
      if (selectedBookmarkIds.length > 0) showToast(allSame ? 'Surlignage retiré' : 'Verset surligné', allSame ? 'hugeicons:eraser' : 'hugeicons:highlighter');
    },
    [selectedBookmarkIds, annotations],
  );

  // Retire le surlignage de toute la sélection.
  const removeHighlightForSelection = useCallback(() => {
    for (const id of selectedBookmarkIds) annotations.removeHighlight(id);
  }, [selectedBookmarkIds, annotations]);

  // Cible de note = verset ancre de la sélection (une note par verset).
  const noteTarget = useMemo<NoteTarget | null>(() => {
    const selId = selection.anchorId;
    if (!selId) return null;
    const d = selectionData.get(selId);
    if (!d || !d.bookId || d.chapter == null || d.verse == null) return null;
    return {
      id: bmIdFor(d.bookId, d.chapter, d.verse),
      reference: d.reference,
      text: d.text,
      bookId: d.bookId,
      chapter: d.chapter,
      verse: d.verse,
    };
  }, [selection.anchorId, selectionData, bmIdFor]);

  // Le verset ancre porte-t-il déjà une note ?
  const selectionHasNote = noteTarget != null && annotations.hasNote(noteTarget.id);

  return {
    selectionData,
    selectionReference,
    copyPassage,
    selectedBookmarkIds,
    selectionStudyItems,
    selectionStudyCount,
    studyColorOf,
    toggleStudyForSelection,
    createStudyForSelection,
    selectionContiguous,
    bmIdFor,
    selectionHighlightColor,
    selectionHighlighted,
    highlightSelected,
    removeHighlightForSelection,
    noteTarget,
    selectionHasNote,
  };
}