'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { useRouter } from '@/i18n/routing';
import { markMatches } from '@/src/domain/services/word-search.service';
import { getBookById } from '@/src/shared/constants/bible-books';
import { parseSelection } from '@/src/domain/value-objects/verse-selection.vo';
import { useChapter } from '@/src/presentation/hooks/use-chapter';
import { useNavigationHistory } from '@/src/presentation/stores/navigation-history.store';
import { useActiveVersion } from '@/src/presentation/stores/active-version.store';
import { usePassageSearch, type PassageSearchItem } from '@/src/presentation/hooks/use-passage-search';
import { Skeleton } from '@/src/presentation/components/atoms/a-skeleton';
import { ConfirmDialog } from '@/src/presentation/components/molecules/m-confirm-dialog';

/** Exemples de « À essayer » : une référence, puis des mots. */
const TRY = ['Jean 3:16', 'berger', 'lumière', 'pardon'];

const LABEL = 'font-sans text-[14px] font-semibold text-foreground';
const CHIP =
  'inline-flex h-10 items-center rounded-full bg-foreground/[0.08] px-3.5 font-sans text-[14px] text-foreground transition-colors hover:bg-primary/10 hover:text-primary';
const ROW = 'flex w-full items-center gap-3 rounded-2xl px-3 text-left transition-colors';

const plural = (n: number) => `${n} verset${n > 1 ? 's' : ''}`;

function toReadQuery(url: string): Record<string, string> {
  return Object.fromEntries(new URL(url, 'http://l').searchParams);
}

/** Verset choisi en mode « ajouter » (`onPick`). */
export interface PickedVerse {
  bookId: string;
  chapter: number;
  verse: number;
  reference: string;
  text: string;
}

type Row = PassageSearchItem | { kind: 'verse'; key: string; picked: PickedVerse };

export interface PassageSearchProps {
  /**
   * Mode « ajouter un verset » (spec 49) : toucher un verset le choisit au lieu de l'ouvrir. Une
   * référence (« marc 3 », « Marc 2:3-5 ») liste les versets du chapitre ou du passage.
   */
  onPick?: (verse: PickedVerse) => void;
  /** Ids (`version:livre:chap:verset`) déjà choisis : marqués d'une coche. */
  pickedIds?: ReadonlySet<string>;
  /** Texte de départ (`/search?p=`). */
  initialQuery?: string;
  /** Change à chaque ouverture : vide le champ et y remet le focus. */
  openKey?: number;
  /** Appelé après avoir choisi un passage (la palette se ferme). */
  onDone?: () => void;
  /** Titre et fermeture, au-dessus du champ. */
  header?: ReactNode;
  /** Classes de la zone des résultats (hauteur, défilement). */
  bodyClassName?: string;
}

/**
 * Recherche d'un passage (spec 46), commune à la palette et à la page `/search` : un champ, puis
 * « Lus récemment » et « À essayer » quand il est vide ; sinon la référence lue, les livres qui
 * commencent ainsi, et les versets qui contiennent le mot, mot surligné, dans la police de lecture.
 * Flèches haut et bas, Entrée pour ouvrir.
 */
export function PassageSearch({ initialQuery = '', openKey, onDone, header, bodyClassName, onPick, pickedIds }: PassageSearchProps) {
  const router = useRouter();
  const history = useNavigationHistory((s) => s.history);
  const clearHistory = useNavigationHistory((s) => s.clear);
  const pushHistory = useNavigationHistory((s) => s.push);
  const primaryId = useActiveVersion((s) => s.primaryId);
  const [value, setValue] = useState(initialQuery);
  const [focused, setFocused] = useState(0);
  const [confirmClear, setConfirmClear] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const search = usePassageSearch(value, primaryId);
  const { hasInput, query, terms, hits, status, reference } = search;

  // Mode « ajouter » : une référence liste ses versets, à choisir un par un.
  const pickRef = onPick ? reference : null;
  const chapterQuery = useChapter(primaryId, pickRef?.bookId ?? '', pickRef?.chapter ?? 0);
  const verseRows = useMemo<Row[]>(() => {
    if (!pickRef || !chapterQuery.data) return [];
    const book = getBookById(pickRef.bookId);
    const only = pickRef.selection ? new Set(parseSelection(pickRef.selection)) : null;
    return chapterQuery.data
      .filter((v) => !only || only.has(v.number))
      .map((v) => ({
        kind: 'verse' as const,
        key: `verse:${pickRef.bookId}:${pickRef.chapter}:${v.number}`,
        picked: {
          bookId: pickRef.bookId,
          chapter: pickRef.chapter,
          verse: v.number,
          reference: `${book?.name ?? pickRef.bookId} ${pickRef.chapter}:${v.number}`,
          text: v.text,
        },
      }));
  }, [pickRef, chapterQuery.data]);
  // En mode « ajouter », « Aller à Marc 1 » complète le champ au lieu d'ouvrir le chapitre.
  const items: Row[] = pickRef ? verseRows : search.items;
  // Un passage n'apparaît qu'une fois (l'historique garde chaque verset visé).
  const recent = history.filter((h, i) => history.findIndex((x) => x.reference === h.reference) === i).slice(0, 6);

  useEffect(() => {
    if (openKey === undefined) return;
    setValue('');
    setFocused(0);
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(t);
  }, [openKey]);

  useEffect(() => {
    if (openKey !== undefined) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(t);
  }, [openKey]);

  useEffect(() => setFocused(0), [value]);

  // Garde la ligne choisie au clavier dans la zone visible.
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${focused}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [focused]);

  const go = useCallback(
    (bookId: string, chapter: number, sel?: string) => {
      const book = getBookById(bookId);
      if (!book) return;
      const reference = `${book.name} ${chapter}${sel ? `:${sel}` : ''}`;
      const url = `/read?livre=${bookId}&chap=${chapter}${sel ? `&v=${encodeURIComponent(sel)}` : ''}`;
      pushHistory({ version: primaryId, bookId, chapter, selection: sel, reference, url });
      router.push({ pathname: '/read', query: { livre: bookId, chap: String(chapter), ...(sel ? { v: sel } : {}) } });
      onDone?.();
    },
    [pushHistory, primaryId, router, onDone],
  );

  const activate = useCallback(
    (item: Row | undefined) => {
      if (!item) return;
      if (item.kind === 'verse') onPick?.(item.picked);
      else if (item.kind === 'hit' && onPick)
        onPick({ bookId: item.hit.bookId, chapter: item.hit.chapter, verse: item.hit.verse, reference: item.reference, text: item.hit.text });
      else if (item.kind === 'ref' && onPick) {
        setValue(`${item.label}`);
        inputRef.current?.focus();
      } else if (item.kind === 'ref') go(item.bookId, item.chapter, item.selection);
      else if (item.kind === 'hit') go(item.hit.bookId, item.hit.chapter, String(item.hit.verse));
      else {
        setValue(`${item.label} `);
        inputRef.current?.focus();
      }
    },
    [go, onPick],
  );

  const openRecent = (url: string, reference: string) => {
    if (onPick) {
      setValue(reference);
      inputRef.current?.focus();
      return;
    }
    router.push({ pathname: '/read', query: toReadQuery(url) });
    onDone?.();
  };

  const isPicked = (b: string, c: number, v: number) => pickedIds?.has(`${primaryId}:${b}:${c}:${v}`) ?? false;
  const pickMark = (on: boolean) =>
    onPick && (
      <span
        aria-hidden
        className={cn(
          'grid h-7 w-7 shrink-0 place-items-center rounded-full',
          on ? 'bg-primary/15 text-primary' : 'bg-foreground/[0.08] text-foreground',
        )}
      >
        <Icon icon={on ? 'hugeicons:tick-02' : 'hugeicons:add-01'} className="h-4 w-4" />
      </span>
    );

  const row = (item: Row, index: number) => {
    const active = focused === index;
    const common = {
      key: item.key,
      id: `passage-search-${index}`,
      'data-index': index,
      role: 'option' as const,
      'aria-selected': active,
      onMouseEnter: () => setFocused(index),
      onClick: () => activate(item),
    };
    if (item.kind === 'verse') {
      const on = isPicked(item.picked.bookId, item.picked.chapter, item.picked.verse);
      return (
        <button {...common} type="button" className={cn(ROW, 'items-start py-3', active && 'bg-foreground/[0.08]')}>
          <span className="min-w-0 flex-1">
            <span className="block font-sans text-[13px] font-semibold text-primary">{item.picked.reference}</span>
            <span className="mt-1 block font-reader text-[15px] leading-[1.55] text-foreground">{item.picked.text}</span>
          </span>
          {pickMark(on)}
          {on && <span className="sr-only">(déjà dans l'étude)</span>}
        </button>
      );
    }
    if (item.kind === 'hit') {
      const on = isPicked(item.hit.bookId, item.hit.chapter, item.hit.verse);
      return (
        <button {...common} type="button" className={cn(ROW, 'items-start gap-3 py-3', active && 'bg-foreground/[0.08]')}>
          <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="font-sans text-[13px] font-semibold text-primary">{item.reference}</span>
          <span className="font-reader text-[15px] leading-[1.55] text-foreground">
            {markMatches(item.hit.text, terms).map((p, i) =>
              p.match ? (
                <mark key={i} className="rounded-[3px] bg-primary/25 px-0.5 text-foreground [box-decoration-break:clone]">
                  {p.text}
                </mark>
              ) : (
                <span key={i}>{p.text}</span>
              ),
            )}
          </span>
          </span>
          {pickMark(on)}
          {on && <span className="sr-only">(déjà dans l'étude)</span>}
        </button>
      );
    }
    return (
      <button {...common} type="button" className={cn(ROW, 'min-h-12 py-2', active && 'bg-foreground/[0.08]')}>
        <Icon
          icon="hugeicons:book-open-01"
          aria-hidden
          className={cn('h-5 w-5 shrink-0', item.kind === 'ref' ? 'text-primary' : 'text-muted-foreground')}
        />
        <span className="min-w-0 flex-1 truncate font-sans text-[15px] font-medium">
          {item.kind === 'ref' && !onPick ? `Aller à ${item.label}` : item.label}
        </span>
        {item.kind === 'ref' && active && <span className="hidden font-sans text-xs text-muted-foreground md:inline">↵</span>}
      </button>
    );
  };

  const refCount = pickRef ? items.length : items.length - hits.length;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {header}
      <div className="flex h-12 shrink-0 items-center gap-3 rounded-full bg-foreground/[0.06] px-5 ring-2 ring-transparent transition-shadow focus-within:ring-primary/80">
        <Icon icon="hugeicons:search-01" aria-hidden className="h-5 w-5 shrink-0 text-muted-foreground" />
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              activate(items[focused]);
            } else if (e.key === 'ArrowDown' && items.length > 0) {
              e.preventDefault();
              setFocused((i) => (i + 1) % items.length);
            } else if (e.key === 'ArrowUp' && items.length > 0) {
              e.preventDefault();
              setFocused((i) => (i - 1 + items.length) % items.length);
            }
          }}
          role="combobox"
          aria-expanded={hasInput}
          aria-controls="passage-search-list"
          aria-activedescendant={hasInput && items.length > 0 ? `passage-search-${focused}` : undefined}
          aria-label="Rechercher un passage ou un mot"
          enterKeyHint="search"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Marc 2:5, paralytique…"
          className="caret-primary min-w-0 flex-1 bg-transparent font-sans text-[16px] text-foreground outline-none placeholder:text-muted-foreground/70"
        />
        {hasInput && (
          <button
            type="button"
            aria-label="Effacer la recherche"
            onClick={() => {
              setValue('');
              inputRef.current?.focus();
            }}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-primary/10 hover:text-primary"
          >
            <Icon icon="hugeicons:cancel-01" aria-hidden className="h-4 w-4" />
          </button>
        )}
      </div>

      <div ref={listRef} className={cn('mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain', bodyClassName)}>
        {!hasInput ? (
          <div className="flex flex-col gap-5 pb-2">
            {recent.length > 0 && (
              <section aria-labelledby="passage-search-recent">
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 id="passage-search-recent" className={LABEL}>
                    Lus récemment
                  </h3>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="font-sans text-[13px] text-muted-foreground transition-colors hover:text-primary"
                  >
                    Effacer
                  </button>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {recent.map((h) => (
                    <li key={h.id}>
                      <button type="button" onClick={() => openRecent(h.url, h.reference)} className={CHIP}>
                        {h.reference}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section aria-labelledby="passage-search-try">
              <h3 id="passage-search-try" className={cn(LABEL, 'mb-2.5')}>
                À essayer
              </h3>
              <ul className="flex flex-wrap gap-2">
                {TRY.map((t) => (
                  <li key={t}>
                    <button
                      type="button"
                      onClick={() => {
                        setValue(t);
                        inputRef.current?.focus();
                      }}
                      className={CHIP}
                    >
                      {t}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        ) : (
          <div id="passage-search-list" role="listbox" aria-label="Résultats" className="flex flex-col gap-0.5 pb-2">
            {items.slice(0, refCount).map((it, i) => row(it, i))}
            {/* « marc » : la référence suffit, sans « Aucun verset » en dessous. */}
            {pickRef && chapterQuery.isLoading && (
              <p aria-live="polite" className="px-3 font-sans text-[13px] text-muted-foreground">
                Chargement des versets…
              </p>
            )}
            {status !== 'idle' && !(refCount > 0 && status === 'done' && hits.length === 0) && (
              <p aria-live="polite" className={cn('px-3 pb-1 font-sans text-[13px] text-muted-foreground', refCount > 0 && 'mt-3')}>
                {status === 'loading'
                  ? `Recherche de « ${query} »…`
                  : status === 'error'
                    ? 'La recherche par mot demande une connexion.'
                    : hits.length === 0
                      ? `Aucun verset pour « ${query} ». Essaie un autre mot, ou une référence comme « Jean 3:16 ».`
                      : hits.length >= 50
                        ? `Les 50 versets les plus proches de « ${query} »`
                        : `${plural(hits.length)} pour « ${query} »`}
              </p>
            )}
            {status === 'loading' && hits.length === 0 && (
              <div className="flex flex-col gap-4 px-3 pt-2" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex flex-col gap-2">
                    <Skeleton className="h-3.5 w-24 rounded" />
                    <Skeleton className="h-4 w-full rounded" />
                    <Skeleton className="h-4 w-2/3 rounded" />
                  </div>
                ))}
              </div>
            )}
            {items.slice(refCount).map((it, i) => row(it, refCount + i))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Effacer les passages lus récemment ?"
        description="La liste des passages lus récemment sera vidée."
        confirmLabel="Effacer"
        onConfirm={clearHistory}
      />
    </div>
  );
}
