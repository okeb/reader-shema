'use client';

import { useQuery } from '@tanstack/react-query';
import type { TextRevisionBook, TextRevisionJournal } from '@/src/domain/entities';
import {
  createGetTextRevisionBookQuery,
  createGetTextRevisionsQuery,
} from '@/src/application/factories/bible';
import { runQuery } from './use-cqrs';

/** Le journal ne change qu'au déploiement de l'API (mise à jour hebdomadaire du texte). */
const STALE_TIME = 1000 * 60 * 60; // 1 h

/** Journal des révisions du texte d'une version (spec 40). */
export function useTextRevisions(version: string) {
  return useQuery<TextRevisionJournal>({
    queryKey: ['bible', 'text-revisions', version],
    queryFn: () => runQuery<{ data: TextRevisionJournal }>(createGetTextRevisionsQuery(version)),
    staleTime: STALE_TIME,
  });
}

/**
 * Versets révisés d'un livre dans un lot (spec 40). `enabled` = livre déplié :
 * les versets ne sont chargés qu'à l'ouverture.
 */
export function useTextRevisionBook(version: string, date: string, osis: string, enabled: boolean) {
  return useQuery<TextRevisionBook>({
    queryKey: ['bible', 'text-revisions', version, date, osis],
    queryFn: () =>
      runQuery<{ data: TextRevisionBook }>(createGetTextRevisionBookQuery(version, date, osis)),
    enabled,
    staleTime: STALE_TIME,
  });
}
