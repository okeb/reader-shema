'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { DOCK_SHEET } from '@/src/presentation/components/atoms/a-floating-button';
import { HighlightDots } from '@/src/presentation/components/atoms/a-highlight-dots';
import { useChapterMarkers } from '@/src/presentation/hooks/use-chapter-markers';
import { BIBLE_BOOKS, BOOK_SECTIONS, getBookById, searchBooks, type BibleBook } from '@/src/shared/constants/bible-books';
import { dockAway } from '@/src/presentation/lib/dock-away';
import { BottomSheet } from './m-bottom-sheet';
import { BookMarkers, bookMarkerLabel } from './m-chapter-grid';

interface BookChapterSheetProps {
  open: boolean;
  onClose: () => void;
  /** Livre et chapitre lus : la feuille s'ouvre sur ce livre, ce chapitre marqué. */
  bookId: string;
  chapter: number;
  onSelect: (bookId: string, chapter: number) => void;
}

/** Tuile au style du dock : un ton plus clair que la feuille, orange léger au survol et active. */
const TILE =
  'relative flex h-12 min-w-0 items-center rounded-[14px] transition-colors hover:bg-primary/10 hover:text-primary';
const TILE_IDLE = 'bg-foreground/[0.08] text-foreground';
const TILE_ACTIVE = 'bg-primary/10 font-semibold text-primary';

/**
 * Choix du livre et du chapitre au téléphone (spec 58) : feuille du bas au style du dock, en deux
 * étapes. Elle s'ouvre sur les chapitres du livre lu ; « ‹ Livres » montre les livres par section,
 * avec un filtre. Un livre d'un seul chapitre s'ouvre directement.
 */
export function BookChapterSheet({ open, onClose, bookId, chapter, onSelect }: BookChapterSheetProps) {
  const [step, setStep] = useState<'chapters' | 'books'>('chapters');
  // Sens du dernier passage, pour faire glisser l'étape qui arrive du bon côté.
  const [forward, setForward] = useState(true);
  const [sheetBookId, setSheetBookId] = useState(bookId);
  const [search, setSearch] = useState('');
  const activeRef = useRef<HTMLButtonElement | null>(null);
  const { bookHighlights, bookNotes, bookBookmarks, chapterHighlights, chapterNotes, chapterBookmarks } =
    useChapterMarkers();

  // Chaque ouverture repart des chapitres du livre lu.
  useEffect(() => {
    if (!open) return;
    setStep('chapters');
    setForward(true);
    setSheetBookId(bookId);
    setSearch('');
  }, [open, bookId]);

  // L'élément actif (chapitre lu, livre lu) vient au milieu de la liste.
  useEffect(() => {
    if (!open) return;
    const id = window.requestAnimationFrame(() => activeRef.current?.scrollIntoView({ block: 'center' }));
    return () => window.cancelAnimationFrame(id);
  }, [open, step, sheetBookId]);

  const book = getBookById(sheetBookId) ?? BIBLE_BOOKS[0];

  const pickBook = (b: BibleBook) => {
    if (b.chapters === 1) {
      onSelect(b.id, 1);
      onClose();
      return;
    }
    setSheetBookId(b.id);
    setForward(true);
    setStep('chapters');
  };
  const showBooks = () => {
    setSearch('');
    setForward(false);
    setStep('books');
  };

  const q = search.trim();
  const results = q ? searchBooks(q).map((r) => r.book) : BIBLE_BOOKS;
  const stepClass = cn(
    'animate-in fade-in duration-200',
    forward ? 'slide-in-from-right-4' : 'slide-in-from-left-4',
  );

  const bookTile = (b: BibleBook) => {
    const active = b.id === bookId;
    const hl = bookHighlights(b.id);
    const nNotes = bookNotes(b.id);
    const bm = bookBookmarks(b.id);
    return (
      <button
        key={b.id}
        type="button"
        ref={active ? activeRef : null}
        aria-current={active ? 'true' : undefined}
        aria-label={bookMarkerLabel(b.name, hl?.count ?? 0, nNotes, bm?.count ?? 0)}
        onClick={() => pickBook(b)}
        className={cn(TILE, 'gap-1.5 px-4 text-left text-[14px]', active ? TILE_ACTIVE : TILE_IDLE)}
      >
        <span className="min-w-0 truncate">{b.name}</span>
        <BookMarkers colors={hl?.colors} hasNotes={nNotes > 0} bookmarkColor={bm?.colors[0]} />
      </button>
    );
  };

  const backButton =
    step === 'chapters' ? (
      <button
        type="button"
        onClick={showBooks}
        className="-ml-0.5 flex h-11 shrink-0 items-center gap-1 rounded-full bg-foreground/[0.08] pl-2.5 pr-4 font-sans text-[14px] font-medium text-primary transition-colors hover:bg-primary/10"
      >
        <Icon icon="hugeicons:arrow-left-01" aria-hidden className="h-[18px] w-[18px]" />
        Livres
      </button>
    ) : undefined;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={step === 'chapters' ? book.name : 'Choisir un livre'}
      leading={backButton}
      onExited={() => dockAway(false)}
      className={cn(DOCK_SHEET, 'h-[calc(88dvh-12px)]')}
    >
      {step === 'chapters' ? (
        <div key={`c-${book.id}`} className={stepClass}>
          <p className="mb-3 font-sans text-[13px] text-muted-foreground">Choisir un chapitre</p>
          <div className="grid grid-cols-5 gap-2 pb-2">
            {Array.from({ length: book.chapters }, (_, i) => i + 1).map((n) => {
              const current = book.id === bookId && n === chapter;
              const hl = chapterHighlights(book.id, n);
              const nNotes = chapterNotes(book.id, n);
              const bm = chapterBookmarks(book.id, n);
              const label = [
                `Chapitre ${n}`,
                hl && `${hl.count} verset${hl.count > 1 ? 's' : ''} surligné${hl.count > 1 ? 's' : ''}`,
                nNotes > 0 && `${nNotes} note${nNotes > 1 ? 's' : ''}`,
                bm && `${bm.count} signet${bm.count > 1 ? 's' : ''}`,
              ]
                .filter(Boolean)
                .join(', ');
              return (
                <button
                  key={n}
                  type="button"
                  ref={current ? activeRef : null}
                  aria-label={label}
                  aria-current={current ? 'true' : undefined}
                  onClick={() => {
                    onSelect(book.id, n);
                    onClose();
                  }}
                  className={cn(
                    TILE,
                    'justify-center font-sans text-[15px] tabular-nums',
                    current ? TILE_ACTIVE : TILE_IDLE,
                  )}
                >
                  {n}
                  {/* Repères : signet à gauche, note à droite, points de surlignage en bas. */}
                  {bm && (
                    <Icon
                      icon="ph:bookmark-simple-fill"
                      aria-hidden
                      className="pointer-events-none absolute left-1.5 top-1.5 h-2.5 w-2.5"
                      style={{ color: bm.colors[0] }}
                    />
                  )}
                  {nNotes > 0 && (
                    <Icon
                      icon="hugeicons:notebook-pen"
                      aria-hidden
                      className="pointer-events-none absolute right-1.5 top-1.5 h-2.5 w-2.5 text-muted-foreground"
                    />
                  )}
                  {hl && (
                    <HighlightDots
                      colors={hl.colors}
                      className="pointer-events-none absolute inset-x-0 bottom-1.5 justify-center"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div key="books" className={stepClass}>
          {/* Le filtre reste en haut pendant que la liste défile. */}
          <div className="sticky top-0 z-10 bg-[#1f1e1c] pb-3">
            <label className="flex h-12 items-center gap-2.5 rounded-full bg-foreground/[0.08] px-4">
              <Icon icon="hugeicons:search-01" aria-hidden className="h-[18px] w-[18px] shrink-0 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && results[0]) pickBook(results[0]);
                }}
                placeholder="Filtrer les livres"
                aria-label="Filtrer les livres"
                enterKeyHint="go"
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent caret-primary font-sans text-[16px] text-foreground outline-none placeholder:text-muted-foreground"
              />
            </label>
          </div>
          {q ? (
            results.length > 0 ? (
              <div className="grid grid-cols-2 gap-2 pb-2">{results.map(bookTile)}</div>
            ) : (
              <p className="py-8 text-center font-sans text-[13px] text-muted-foreground">Aucun livre</p>
            )
          ) : (
            BOOK_SECTIONS.map((section) => (
              <section key={section.id} className="pb-4">
                <h3 className="mb-2 font-sans text-[13px] font-semibold text-muted-foreground">{section.label}</h3>
                <div className="grid grid-cols-2 gap-2">
                  {BIBLE_BOOKS.filter((b) => b.section === section.id).map(bookTile)}
                </div>
              </section>
            ))
          )}
        </div>
      )}
    </BottomSheet>
  );
}

export default BookChapterSheet;
