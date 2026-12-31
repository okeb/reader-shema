'use client';

import { useEffect, useMemo, useState } from 'react';
import type { SearchHit } from '@/src/domain/entities';
import { rankHits, searchTerms } from '@/src/domain/services/word-search.service';
import { getBookById } from '@/src/shared/constants/bible-books';
import { parsePartialReference } from '@/src/presentation/lib/parse-reference';
import { useWordSearch } from './use-word-search';

/** Ligne de résultat : aller à une référence, compléter un livre, ou un verset trouvé par mot. */
export type PassageSearchItem =
  | { kind: 'ref'; key: string; label: string; bookId: string; chapter: number; selection?: string }
  | { kind: 'book'; key: string; label: string; bookId: string }
  | { kind: 'hit'; key: string; reference: string; hit: SearchHit };

export type WordSearchStatus = 'idle' | 'loading' | 'done' | 'error';

/** Retarde une valeur : la recherche par mot part quand on cesse de taper. */
function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setV(value), ms);
    return () => window.clearTimeout(t);
  }, [value, ms]);
  return v;
}

/**
 * Recherche d'un passage (spec 46) : une référence se résout sur l'appareil, sans réseau
 * (« Mc 1:7 », « genese 3:12-20 ») ; un texte qui n'en est pas une est cherché comme mot dans la
 * version lue, via l'API. Un nom de livre seul (« marc ») propose les deux.
 */
export function usePassageSearch(value: string, version: string, maxBooks = 4) {
  const text = value.trim();
  const partial = useMemo(() => parsePartialReference(value), [value]);
  const { resolvedBook, chapter, selection, bookResults } = partial;
  const isReference = resolvedBook != null && chapter != null;

  const refItems = useMemo<PassageSearchItem[]>(() => {
    if (!text) return [];
    const items: PassageSearchItem[] = [];
    if (resolvedBook) {
      const chap = chapter ?? 1;
      items.push({
        kind: 'ref',
        key: `ref:${resolvedBook.id}:${chap}:${selection ?? ''}`,
        label: `${resolvedBook.name} ${chap}${selection ? `:${selection}` : ''}`,
        bookId: resolvedBook.id,
        chapter: chap,
        selection: selection ?? undefined,
      });
    }
    if (!isReference) {
      for (const r of bookResults.filter((b) => b.book.id !== resolvedBook?.id).slice(0, maxBooks)) {
        items.push({ kind: 'book', key: `book:${r.book.id}`, label: r.book.name, bookId: r.book.id });
      }
    }
    return items;
  }, [text, resolvedBook, chapter, selection, bookResults, isReference, maxBooks]);

  // Par mot : 2 caractères au moins, et pas une référence complète.
  const wordMode = text.length >= 2 && !isReference;
  const query = useDebounced(wordMode ? text : '', 300);
  const settled = query === text;
  const search = useWordSearch(version, query, wordMode && query.length >= 2);
  const terms = useMemo(() => searchTerms(query), [query]);

  const hits = useMemo<PassageSearchItem[]>(() => {
    if (!wordMode || !settled || !search.data || search.data.mode === 'reference') return [];
    return rankHits(search.data.hits, terms).map((hit) => {
      const book = getBookById(hit.bookId);
      return {
        kind: 'hit' as const,
        key: `hit:${hit.bookId}:${hit.chapter}:${hit.verse}`,
        reference: `${book?.name ?? hit.bookId} ${hit.chapter}:${hit.verse}`,
        hit,
      };
    });
  }, [wordMode, settled, search.data, terms]);

  const status: WordSearchStatus = !wordMode
    ? 'idle'
    : !settled || search.isFetching
      ? 'loading'
      : search.isError
        ? 'error'
        : search.data
          ? 'done'
          : 'loading';

  const reference =
    isReference && resolvedBook ? { bookId: resolvedBook.id, chapter: chapter!, selection: selection ?? undefined } : null;

  return { hasInput: text.length > 0, query: text, terms, refItems, hits, items: [...refItems, ...hits], status, reference };
}
