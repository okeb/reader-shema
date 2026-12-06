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

/**
 * Requête « versets révisés d'un livre dans un lot ». Partagée par la page Révisions (spec 40)
 * et le repère de lecture (spec 41) : même clé, donc même cache.
 */
export function textRevisionBookQuery(version: string, date: string, osis: string) {
  return {
    queryKey: ['bible', 'text-revisions', version, date, osis],
    queryFn: (): Promise<TextRevisionBook> =>
      runQuery<{ data: TextRevisionBook }>(createGetTextRevisionBookQuery(version, date, osis)),
    staleTime: STALE_TIME,
  };
}

/** Journal des révisions du texte d'une version (spec 40). `enabled` faux = aucune requête. */
export function useTextRevisions(version: string, enabled = true) {
  return useQuery<TextRevisionJournal>({
    queryKey: ['bible', 'text-revisions', version],
    queryFn: () => runQuery<{ data: TextRevisionJournal }>(createGetTextRevisionsQuery(version)),
    enabled,
    staleTime: STALE_TIME,
  });
}

/**
 * Versets révisés d'un livre dans un lot (spec 40). `enabled` = livre déplié :
 * les versets ne sont chargés qu'à l'ouverture.
 */
export function useTextRevisionBook(version: string, date: string, osis: string, enabled: boolean) {
  return useQuery<TextRevisionBook>({ ...textRevisionBookQuery(version, date, osis), enabled });
}
