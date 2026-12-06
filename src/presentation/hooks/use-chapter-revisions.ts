'use client';

import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import type { DatedTextRevision, TextRevisionBook } from '@/src/domain/entities';
import { chapterRevisions, recentRevisionDates } from '@/src/domain/services/text-revision.service';
import { textRevisionBookQuery, useTextRevisions } from './use-text-revisions';

export interface UseChapterRevisions {
  /** Révisions récentes signalées, par numéro de verset (de la plus récente à la plus ancienne). */
  byVerse: Map<number, DatedTextRevision[]>;
  /** Révisions récentes d'un verset (vide si aucune). */
  forVerse: (n: number) => DatedTextRevision[];
}

const EMPTY: DatedTextRevision[] = [];

/** Fonction stable : React Query ne recalcule le résultat combiné que si les données changent. */
function loadedBooks(results: { data?: TextRevisionBook }[]): TextRevisionBook[] {
  return results.map((r) => r.data).filter((b): b is TextRevisionBook => b != null);
}

/**
 * Versets du chapitre révisés récemment (spec 41) : journal de la version, puis versets révisés
 * du livre dans chaque lot récent qui le contient. Rien n'est chargé si `enabled` est faux
 * (autre version que la BYM, réglage « Jamais », hors lecture continue).
 */
export function useChapterRevisions(
  version: string,
  osis: string | undefined,
  chapter: number,
  enabled: boolean,
): UseChapterRevisions {
  const active = enabled && Boolean(osis);
  const journal = useTextRevisions(version, active);

  const dates = useMemo(
    () => (active && osis ? recentRevisionDates(journal.data, osis, new Date()) : []),
    [active, osis, journal.data],
  );

  const books = useQueries({
    queries: dates.map((date) => textRevisionBookQuery(version, date, osis ?? '')),
    combine: loadedBooks,
  });

  const byVerse = useMemo(() => chapterRevisions(books, chapter), [books, chapter]);

  return { byVerse, forVerse: (n) => byVerse.get(n) ?? EMPTY };
}
