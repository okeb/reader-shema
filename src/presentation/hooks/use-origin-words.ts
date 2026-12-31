'use client';

import { useMemo } from 'react';
import type { StrongFetchItem, StrongToken } from '@/src/domain/entities';
import {
  alignOrigin,
  originForm,
  originPronunciation,
  type OriginToken,
} from '@/src/domain/services/origin-words.service';
import { useStrongsForVerses } from './use-strongs-for-verses';

/** Un mot de la traduction qui porte un numéro Strong, avec ce qui s'affiche sous lui (spec 55). */
export interface OriginWord {
  /** Rang du mot dans les tokens de la traduction. */
  tokenIndex: number;
  /** Mot français, sans espaces de bord (« Yéhoshoua, »). */
  text: string;
  /** Token de la traduction (définition, étymologie…). */
  token: StrongToken;
  /** Token du texte d'origine relié, ou null quand le rapprochement échoue. */
  original: StrongToken | null;
  /** Rang du token d'origine relié, ou null. */
  originalIndex: number | null;
  /** Forme grecque ou hébraïque affichée. */
  form: string;
  /** Prononciation affichée. */
  pron: string;
  /** Numéro Strong affiché (celui du texte d'origine, sinon celui de la traduction). */
  code: string;
}

/** Un verset prêt à être annoté : la traduction en tokens et ses mots d'origine. */
export interface OriginVerse {
  /** Tokens de la traduction, dans l'ordre (reconstruisent le texte du verset). */
  tokens: StrongToken[];
  /** Tokens du texte d'origine, dans l'ordre. */
  original: StrongToken[];
  /** Mots qui portent un Strong, dans l'ordre du verset. */
  words: OriginWord[];
  /** Pour chaque token de la traduction, son rang dans `words`, ou -1. */
  wordAt: number[];
  /** Langue d'origine du verset. */
  lang: 'greek' | 'hebrew';
}

const asOrigin = (t: StrongToken): OriginToken => ({
  text: t.text,
  strong: t.strong && /^[HG]\d{1,5}$/.test(t.strong) ? t.strong : null,
  morph: t.morph,
  gloss: t.gloss,
});

/** Assemble un verset annoté à partir des tokens de la traduction et du texte d'origine. */
export function buildOriginVerse(tokens: StrongToken[], original: StrongToken[]): OriginVerse {
  const alignment = alignOrigin(tokens.map(asOrigin), original.map(asOrigin));
  const lang: 'greek' | 'hebrew' =
    [...original, ...tokens].find((t) => t.lang === 'hebrew' || t.lang === 'greek')?.lang === 'hebrew'
      ? 'hebrew'
      : 'greek';
  const words: OriginWord[] = [];
  const wordAt = tokens.map(() => -1);
  tokens.forEach((token, tokenIndex) => {
    const strong = asOrigin(token).strong;
    if (!strong) return;
    const originalIndex = alignment[tokenIndex];
    const orig = originalIndex != null ? original[originalIndex] : null;
    const form = originForm(orig?.text, orig?.lemma ?? token.lemma);
    wordAt[tokenIndex] = words.length;
    words.push({
      tokenIndex,
      text: token.text.trim(),
      token,
      original: orig,
      originalIndex,
      form,
      pron: originPronunciation(form, orig?.lang ?? token.lang ?? lang, orig?.translit ?? token.translit),
      code: orig?.strong ?? strong,
    });
  });
  return { tokens, original, words, wordAt, lang };
}

/**
 * Mots d'origine des versets demandés d'un chapitre (spec 55) : la traduction avec ses Strong et le
 * texte d'origine (« orig »), reliés mot à mot. Renvoie `numéro du verset → OriginVerse` ; un verset
 * dont l'une des deux réponses manque n'y figure pas.
 */
export function useOriginWords({
  version,
  bookId,
  chapter,
  verses,
  enabled,
}: {
  version: string;
  bookId: string;
  chapter: number;
  verses: number[];
  enabled: boolean;
}): { byVerse: Record<number, OriginVerse>; loading: boolean } {
  const items = useMemo<StrongFetchItem[]>(
    () =>
      enabled
        ? [...new Set(verses)].sort((a, b) => a - b).map((verse) => ({ id: `${bookId}:${chapter}:${verse}`, bookId, chapter, verse }))
        : [],
    [enabled, verses, bookId, chapter],
  );
  const translation = useStrongsForVerses(version, items);
  const original = useStrongsForVerses('orig', items);

  const byVerse = useMemo(() => {
    const out: Record<number, OriginVerse> = {};
    if (!translation.data || !original.data) return out;
    for (const it of items) {
      const tokens = translation.data[it.id];
      const orig = original.data[it.id];
      if (tokens?.length && orig) out[it.verse] = buildOriginVerse(tokens, orig);
    }
    return out;
  }, [items, translation.data, original.data]);

  return { byVerse, loading: items.length > 0 && (translation.isLoading || original.isLoading) };
}
