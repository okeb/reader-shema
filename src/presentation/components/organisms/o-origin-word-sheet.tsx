'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import type { StrongOccurrence, StrongToken } from '@/src/domain/entities';
import { originForm, originPronunciation, strongRoot } from '@/src/domain/services/origin-words.service';
import { SELECTION_SURFACE } from '@/src/presentation/components/atoms/a-floating-button';
import { OrigineText } from '@/src/presentation/components/atoms/a-origine-text';
import type { OriginVerse } from '@/src/presentation/hooks/use-origin-words';
import { useStrongOccurrences } from '@/src/presentation/hooks/use-strong-occurrences';
import { Skeleton } from '@/src/presentation/components/atoms/a-skeleton';
import { useStrongsForVerses } from '@/src/presentation/hooks/use-strongs-for-verses';

/** Durée de la sortie (ms), comme les feuilles du bas. */
const EXIT_MS = 250;
/** Nombre d'occurrences lues pour « Le même mot ailleurs ». */
const ELSEWHERE_SCAN = 24;
/** Nombre de traductions montrées. */
const ELSEWHERE_MAX = 8;

/** Sens du dictionnaire, un par puce (« • voir avec les yeux. » → « voir avec les yeux. »). */
function senses(definition?: string): string[] {
  return (definition ?? '')
    .split('\n')
    .map((l) => l.replace(/^\s*[•·-]\s*/, '').trim())
    .filter(Boolean);
}

/** Mot français sans la ponctuation qui le suit ou le précède. */
const bare = (s: string) => s.replace(/^[\s«"“(]+|[\s.,;:!?»"”)]+$/g, '');

const sectionTitle = 'mb-1.5 font-sans text-[13px] font-semibold text-muted-foreground';

/**
 * « Le même mot ailleurs » : d'autres versets où le même numéro Strong est traduit, avec le mot
 * français employé à chaque fois (dédoublonné). Lit la concordance, puis les Strong de ces versets.
 */
function SameWordElsewhere({
  code,
  currentId,
  bookId,
  onGo,
}: {
  code: string;
  currentId: string;
  bookId: string;
  onGo: (occ: StrongOccurrence) => void;
}) {
  const occurrences = useStrongOccurrences(code, 1, ELSEWHERE_SCAN);
  const others = useMemo(
    () => (occurrences.data?.items ?? []).filter((o) => `${o.bookId}:${o.chapter}:${o.verse}` !== currentId),
    [occurrences.data, currentId],
  );
  const items = useMemo(
    () => others.map((o) => ({ id: `${o.bookId}:${o.chapter}:${o.verse}`, bookId: o.bookId, chapter: o.chapter, verse: o.verse })),
    [others],
  );
  // La concordance est indexée sur la BYM : on y lit aussi les mots français.
  const strongs = useStrongsForVerses('bym', items);
  const root = strongRoot(code);
  const chips = useMemo(() => {
    const seen = new Set<string>();
    const out: { word: string; occ: StrongOccurrence }[] = [];
    for (const occ of others) {
      const tokens = strongs.data?.[`${occ.bookId}:${occ.chapter}:${occ.verse}`];
      const tok = tokens?.find((t) => t.strong && strongRoot(t.strong) === root);
      const word = tok ? bare(tok.text) : '';
      if (!word || seen.has(word.toLowerCase())) continue;
      seen.add(word.toLowerCase());
      out.push({ word, occ });
      if (out.length >= ELSEWHERE_MAX) break;
    }
    return out;
  }, [others, strongs.data, root]);

  if (occurrences.isLoading || strongs.isLoading) {
    return <div className="flex flex-wrap gap-1.5">
          {[52, 64, 44, 60, 52, 68, 48, 60].map((w, i) => (
            <Skeleton key={i} className="h-5 rounded-full" style={{ width: `${w}px` }} />
          ))}
        </div>;
  }
  if (chips.length === 0) {
    return <p className="font-sans text-[13px] text-muted-foreground">Pas d&apos;autre traduction trouvée.</p>;
  }
  return (
    <ul className="flex flex-wrap gap-1.5">
      {chips.map(({ word, occ }) => (
        <li key={`${occ.bookId}:${occ.chapter}:${occ.verse}`}>
          <button
            type="button"
            onClick={() => onGo(occ)}
            aria-label={`${word}, ${occ.reference}`}
            className="flex h-10 items-baseline gap-1.5 rounded-full bg-foreground/[0.08] px-3.5 pt-2.5 text-[14px] transition-colors hover:bg-primary/10 hover:text-primary"
          >
            <span className="font-semibold">{word}</span>
            <span className="font-sans text-[12px] tabular-nums text-muted-foreground">
              {occ.bookId === bookId ? `${occ.chapter}:${occ.verse}` : occ.reference}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export interface OriginWordSheetProps {
  /** Ouverte. */
  open: boolean;
  /** Référence du verset (« Marc 2:5 »). */
  reference: string;
  /** Id logique du verset (`livre:chapitre:verset`). */
  verseId: string;
  bookId: string;
  /** Verset annoté, ou undefined pendant le chargement. */
  verse?: OriginVerse;
  /** Rang du mot dans `verse.words`. */
  wordIndex: number;
  onSelectWord: (wordIndex: number) => void;
  onClose: () => void;
  /** Appelé quand la sortie est finie (le dock peut remonter). */
  onExited?: () => void;
  /** Le verset est annoté seul : propose « Afficher sous tout le texte ». */
  onShowEverywhere?: () => void;
  /** Strong marqués expérimentaux pour cette version. */
  experimental?: boolean;
  onSeeOccurrences: (token: StrongToken) => void;
  onNavigateStrong: (code: string) => void;
  onGoOccurrence: (occ: StrongOccurrence) => void;
}

/**
 * Fiche d'un mot d'origine (spec 55). Elle prend la place du dock, sur la même surface sombre, sans
 * voile ni blocage du défilement : le texte reste lisible et chaque mot reste touchable au-dessus.
 * Les flèches passent au mot voisin du verset. Échap ferme.
 */
export function OriginWordSheet({
  open,
  reference,
  verseId,
  bookId,
  verse,
  wordIndex,
  onSelectWord,
  onClose,
  onExited,
  onShowEverywhere,
  experimental = false,
  onSeeOccurrences,
  onNavigateStrong,
  onGoOccurrence,
}: OriginWordSheetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [rendered, setRendered] = useState(open);
  const [leaving, setLeaving] = useState(false);
  const [allSenses, setAllSenses] = useState(false);
  // Mot du texte d'origine touché alors que la traduction ne le rend pas.
  const [loose, setLoose] = useState<number | null>(null);
  const onExitedRef = useRef(onExited);
  useEffect(() => {
    onExitedRef.current = onExited;
  }, [onExited]);

  useEffect(() => {
    if (open) {
      setRendered(true);
      setLeaving(false);
      return;
    }
    if (!rendered) return;
    setLeaving(true);
    const id = window.setTimeout(() => {
      setRendered(false);
      setLeaving(false);
      onExitedRef.current?.();
    }, EXIT_MS);
    return () => window.clearTimeout(id);
  }, [open, rendered]);

  // Focus dans la fiche à l'ouverture, rendu à l'élément d'avant à la fermeture.
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const id = window.setTimeout(() => ref.current?.focus({ preventScroll: true }), 50);
    return () => {
      window.clearTimeout(id);
      if (before && document.contains(before)) before.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Nouveau mot : sens repliés, pas de mot « non traduit » actif, contenu remis en haut.
  useEffect(() => {
    setAllSenses(false);
    setLoose(null);
    ref.current?.querySelector('[data-sheet-body]')?.scrollTo({ top: 0 });
  }, [wordIndex, verseId]);

  if (!rendered || typeof document === 'undefined') return null;

  const words = verse?.words ?? [];
  const word = words[wordIndex];
  const hebrew = verse?.lang === 'hebrew';
  const langName = hebrew ? 'hébreu' : 'grec';
  const looseToken = loose != null ? verse?.original[loose] : null;
  // Ce que la fiche décrit : le mot touché, ou un mot d'origine non traduit.
  const dict: StrongToken | null = looseToken ?? word?.original ?? word?.token ?? null;
  const code = looseToken?.strong ?? word?.code ?? '';
  const form = looseToken ? originForm(looseToken.text, looseToken.lemma) : word?.form ?? '';
  const pron = looseToken
    ? originPronunciation(form, looseToken.lang, looseToken.translit)
    : word?.pron ?? '';
  const list = senses(dict?.definition ?? word?.token.definition);
  const origine = dict?.origine || word?.token.origine;
  const grammar = [dict?.type, dict?.morph_fr && !/^[HG]?\d+$|^V-/.test(dict.morph_fr) ? dict.morph_fr : null]
    .filter(Boolean)
    .join(', ');
  const title = looseToken ? 'Mot non traduit' : word ? bare(word.text) : 'Mots d’origine';

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="false"
      aria-label={`${title}, ${reference}`}
      tabIndex={-1}
      className={cn(
        SELECTION_SURFACE,
        'fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom,0px)+12px)] z-[45] flex max-h-[min(60dvh,520px)] flex-col overflow-hidden rounded-[22px] pt-2 shadow-lg outline-none md:hidden',
        leaving
          ? 'pointer-events-none animate-out slide-out-to-bottom fill-mode-forwards duration-[250ms] ease-in'
          : 'animate-in slide-in-from-bottom duration-300 ease-out motion-reduce:animate-none',
      )}
    >
      {/* En-tête fixe : le mot, sa référence, les flèches et la croix. */}
      <div className="flex shrink-0 items-start gap-1 pl-4 pr-1.5">
        <div className="min-w-0 flex-1 pt-1.5">
          <h2 className="truncate font-serif text-[18px] font-bold leading-tight">{title}</h2>
          <p className="mt-0.5 flex items-center gap-2 font-sans text-[13px] text-muted-foreground">
            {reference}
            {experimental && (
              <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                Expérimental
              </span>
            )}
          </p>
        </div>
        <button
          type="button"
          aria-label="Mot précédent"
          disabled={!word || wordIndex <= 0}
          onClick={() => onSelectWord(wordIndex - 1)}
          className="grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-foreground/[0.08] disabled:opacity-30"
        >
          <Icon icon="hugeicons:arrow-left-01" aria-hidden className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="Mot suivant"
          disabled={!word || wordIndex >= words.length - 1}
          onClick={() => onSelectWord(wordIndex + 1)}
          className="grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-foreground/[0.08] disabled:opacity-30"
        >
          <Icon icon="hugeicons:arrow-right-01" aria-hidden className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="Fermer"
          onClick={onClose}
          className="grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-foreground/[0.08]"
        >
          <Icon icon="hugeicons:cancel-01" aria-hidden className="h-5 w-5" />
        </button>
      </div>

      <div data-sheet-body className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
        {!verse ? (
          <div className="flex flex-wrap items-baseline gap-x-1 gap-y-2 pt-2" aria-hidden>
          {[26, 34, 22, 40, 30, 20, 36, 26, 34, 22, 40, 30, 26, 36, 24].map((w, i) => (
            <Skeleton key={i} className="h-4 rounded" style={{ width: `${w}px` }} />
          ))}
        </div>
        ) : !word ? (
          <p className="py-6 font-sans text-[14px] text-muted-foreground">
            Pas de mot d&apos;origine pour ce verset.
          </p>
        ) : (
          <>
            <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span lang={hebrew ? 'he' : 'grc'} dir={hebrew ? 'rtl' : 'ltr'} className="font-serif text-[24px] text-primary">
                {form}
              </span>
              {pron && <span className="font-sans text-[15px] italic text-muted-foreground">{pron}</span>}
            </p>

            {list.length > 0 && (
              <section className="mt-4">
                <h3 className={sectionTitle}>Sens dans le dictionnaire</h3>
                <ul className="space-y-1 text-[15px] leading-snug">
                  {(allSenses ? list : list.slice(0, 1)).map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
                {list.length > 1 && (
                  <button
                    type="button"
                    aria-expanded={allSenses}
                    onClick={() => setAllSenses((v) => !v)}
                    className="-ml-2 mt-1 h-10 rounded-full px-2 font-sans text-[14px] font-semibold text-primary transition-colors hover:bg-primary/10"
                  >
                    {allSenses ? 'Moins de sens' : 'Voir les autres sens'}
                  </button>
                )}
              </section>
            )}

            {origine && (
              <p className="mt-3 font-sans text-[13px] italic leading-relaxed text-muted-foreground">
                <OrigineText origine={origine} lang={dict?.lang} onNavigate={onNavigateStrong} />
              </p>
            )}

            {!looseToken && (
              <section className="mt-4">
                <h3 className={sectionTitle}>Le même mot ailleurs</h3>
                <SameWordElsewhere
                  code={word.token.strong ?? word.code}
                  currentId={verseId}
                  bookId={bookId}
                  onGo={onGoOccurrence}
                />
              </section>
            )}

            {verse.original.length > 0 && (
              <section className="mt-4">
                <h3 className={sectionTitle}>Le verset en {langName}</h3>
                <p
                  lang={hebrew ? 'he' : 'grc'}
                  dir={hebrew ? 'rtl' : 'ltr'}
                  className="flex flex-wrap gap-x-0.5 gap-y-1 font-serif text-[17px] leading-relaxed"
                >
                  {verse.original.map((t, oi) => {
                    const text = originForm(t.text);
                    if (!text) return null;
                    const linked = words.findIndex((w) => w.originalIndex === oi);
                    const active = loose === oi || (loose == null && word.originalIndex === oi);
                    return (
                      <button
                        key={oi}
                        type="button"
                        onClick={() => (linked >= 0 ? onSelectWord(linked) : setLoose(oi))}
                        aria-pressed={active}
                        className={cn(
                          'min-h-9 rounded-[8px] px-1.5 transition-colors',
                          active
                            ? 'bg-primary/15 text-primary'
                            : linked >= 0
                              ? 'hover:bg-foreground/[0.08]'
                              : 'text-muted-foreground hover:bg-foreground/[0.08]',
                        )}
                      >
                        {text}
                      </button>
                    );
                  })}
                </p>
              </section>
            )}

            <p className="mt-4 font-sans text-[13px] text-muted-foreground">
              {grammar ? `${grammar[0].toUpperCase()}${grammar.slice(1)}. ` : ''}Strong {code}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {dict?.strong && (
                <button
                  type="button"
                  onClick={() => onSeeOccurrences(dict)}
                  className="flex h-11 items-center gap-1.5 rounded-full bg-foreground/[0.08] px-4 text-[14px] font-medium transition-colors hover:bg-primary/10 hover:text-primary"
                >
                  <Icon icon="hugeicons:search-list-02" aria-hidden className="h-4 w-4" />
                  Voir les occurrences
                </button>
              )}
              {code && (
                <button
                  type="button"
                  onClick={() => onNavigateStrong(code)}
                  className="flex h-11 items-center gap-1.5 rounded-full bg-foreground/[0.08] px-4 text-[14px] font-medium transition-colors hover:bg-primary/10 hover:text-primary"
                >
                  <Icon icon="hugeicons:book-open-02" aria-hidden className="h-4 w-4" />
                  Fiche complète
                </button>
              )}
            </div>

            {onShowEverywhere && (
              <button
                type="button"
                onClick={onShowEverywhere}
                className="mt-3 flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-primary/10 text-[14px] font-semibold text-primary transition-colors hover:bg-primary/15"
              >
                Afficher sous tout le texte
              </button>
            )}
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}

export default OriginWordSheet;
