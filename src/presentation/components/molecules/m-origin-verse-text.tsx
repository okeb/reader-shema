'use client';

import { cn } from '@/lib/utils';
import type { OriginLayers } from '@/src/shared/constants/reader-preferences';
import type { OriginVerse } from '@/src/presentation/hooks/use-origin-words';

/**
 * Texte d'un verset avec le mot d'origine sous chaque mot français (spec 55) : la forme grecque ou
 * hébraïque, sa prononciation et son numéro Strong, selon les lignes choisies. Chaque mot est une
 * colonne alignée en haut de la ligne ; le mot français garde l'interligne du texte, de sorte que
 * les mots sans Strong et les numéros de verset restent sur la même ligne de base.
 *
 * Toucher un mot qui porte un Strong ouvre sa fiche (sans sélectionner le verset). Le mot de la fiche
 * est souligné sur un fond léger, et ses lignes d'origine passent en gras.
 */
export function OriginVerseText({
  verse,
  layers,
  activeWord,
  onWord,
}: {
  verse: OriginVerse;
  layers: OriginLayers;
  /** Rang (dans `verse.words`) du mot dont la fiche est ouverte, sinon null. */
  activeWord: number | null;
  onWord: (wordIndex: number) => void;
}) {
  const hebrew = verse.lang === 'hebrew';
  return (
    <>
      {verse.tokens.map((token, i) => {
        const text = typeof token.text === 'string' ? token.text : '';
        const word = text.trim();
        if (!word) return text ? ' ' : null;
        const lead = /^\s/.test(text) ? ' ' : '';
        const trail = /\s$/.test(text) ? ' ' : '';
        const wi = verse.wordAt[i];
        if (wi < 0) {
          return (
            <span key={i}>
              {lead}
              <span className="inline-flex flex-col align-top">{word}</span>
              {trail}
            </span>
          );
        }
        const w = verse.words[wi];
        const active = activeWord === wi;
        return (
          <span key={i}>
            {lead}
            <button
              type="button"
              data-origin-word={wi}
              aria-label={`${w.text}, ${hebrew ? 'hébreu' : 'grec'} ${w.form}${w.pron ? `, ${w.pron}` : ''}, Strong ${w.code}`}
              aria-pressed={active}
              onClick={(e) => {
                e.stopPropagation();
                onWord(wi);
              }}
              className={cn(
                'inline-flex flex-col items-start rounded-[6px] pb-1 text-left align-top transition-colors',
                !active && 'hover:bg-foreground/[0.06]',
              )}
            >
              {/* Mot de la fiche : le mot français seul porte un fond léger et un soulignement ; ses
                  lignes d'origine passent en gras. Pas de cadre. */}
              <span
                className={cn(
                  active &&
                    '-mx-0.5 rounded-[4px] bg-primary/15 px-0.5 underline decoration-primary decoration-2 underline-offset-4',
                )}
              >
                {word}
              </span>
              {layers.word && (
                <span
                  data-audio-skip
                  lang={hebrew ? 'he' : 'grc'}
                  dir={hebrew ? 'rtl' : 'ltr'}
                  className={cn(
                    'font-serif text-[0.8em] leading-tight text-primary/90',
                    active && 'font-bold text-primary',
                  )}
                >
                  {w.form}
                </span>
              )}
              {layers.pron && w.pron && (
                <span data-audio-skip className={cn('font-sans text-[0.66em] italic leading-tight text-muted-foreground', active && 'font-bold text-foreground/80')}>{w.pron}</span>
              )}
              {layers.num && (
                <span data-audio-skip className={cn('font-sans text-[0.6em] font-semibold tabular-nums leading-tight text-muted-foreground/80', active && 'font-bold text-foreground/80')}>
                  {w.code}
                </span>
              )}
            </button>
            {trail}
          </span>
        );
      })}
    </>
  );
}

export default OriginVerseText;
