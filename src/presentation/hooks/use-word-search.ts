'use client';

import { useQuery } from '@tanstack/react-query';
import type { WordSearchResult } from '@/src/domain/entities';
import { createSearchVersesQuery } from '@/src/application/factories/bible';
import { runQuery } from './use-cqrs';

/** Recherche par mot dans une version (spec 46) : 2 à 200 caractères, 50 versets au plus. */
export function useWordSearch(version: string, text: string, enabled: boolean) {
  const q = text.trim().slice(0, 200);
  return useQuery<WordSearchResult>({
    queryKey: ['bible', 'search', version, q.toLowerCase()],
    queryFn: () => runQuery<{ data: WordSearchResult }>(createSearchVersesQuery(version, q, 50)),
    enabled: enabled && Boolean(version) && q.length >= 2,
    staleTime: 1000 * 60 * 60,
    retry: 1,
  });
}
