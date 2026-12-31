'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { HighlightDots } from '@/src/presentation/components/atoms/a-highlight-dots';
import { Skeleton } from '@/src/presentation/components/atoms/a-skeleton';
import { DOCK_SHEET } from '@/src/presentation/components/atoms/a-floating-button';
import { useChapter } from '@/src/presentation/hooks/use-chapter';
import { useChapterMarkers } from '@/src/presentation/hooks/use-chapter-markers';
import { useActiveVersion } from '@/src/presentation/stores/active-version.store';
import { useAnnotations } from '@/src/presentation/stores/annotations.store';
import { BIBLE_BOOKS, BOOK_SECTIONS, getBookById, searchBooks } from '@/src/shared/constants/bible-books';
import { BottomSheet } from './m-bottom-sheet';
import { BookMarkers, bookMarkerLabel } from './m-chapter-grid';

type Step = 'book' | 'chapter' | 'verse';

interface PassagePickerProps {
  open: boolean;
  onClose: () => void;
  onExited?: () => void;
  /** Passage lu : le sélecteur s'ouvre sur les chapitres de ce livre. */
  bookId: string;
  chapter: number;
  /** Sans verset : le chapitre entier. */
  onSelect: (bookId: string, chapter: number, verse?: number) => void;
}

/** Repères d'une case : surlignages, note, étude. */
interface CellMarks {
  colors?: string[];
  note?: boolean;
  study?: string;
}

const LABEL = 'font-sans text-[13px] text-muted-foreground';
const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

/** Case numérotée (chapitre ou verset), assez grande pour le pouce. */
function Cell({
  n,
  label,
  current = false,
  audio = false,
  marks,
  onClick,
}: {
  n: number;
  label: string;
  current?: boolean;
  audio?: boolean;
  marks?: CellMarks;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={current ? 'true' : undefined}
      onClick={onClick}
      className={cn(
        'relative grid h-12 place-items-center rounded-[14px] font-sans text-[15px] font-medium tabular-nums transition-colors',
        current
          ? 'bg-primary font-semibold text-primary-foreground'
          : cn('bg-foreground/[0.08] hover:bg-primary/10', audio ? 'text-primary' : 'text-foreground'),
      )}
    >
      {n}
      {marks?.study && (
        <Icon
          icon="ph:bookmark-simple-fill"
          aria-hidden
          className="absolute left-1.5 top-1.5 h-2.5 w-2.5"
          style={current ? undefined : { color: marks.study }}
        />
      )}
      {marks?.note && (
        <Icon
          icon="hugeicons:notebook-pen"
          aria-hidden
          className={cn('absolute right-1.5 top-1.5 h-2.5 w-2.5', current ? 'opacity-80' : 'text-muted-foreground')}
        />
      )}
      {marks?.colors && marks.colors.length > 0 && (
        <HighlightDots colors={marks.colors} ringed={current} className="absolute inset-x-0 bottom-1.5 justify-center" />
      )}
    </button>
  );
}

const Grid = ({ children }: { children: ReactNode }) => <div className="grid grid-cols-5 gap-2">{children}</div>;

/**
 * Choisir un passage au téléphone (lot 6), en trois temps dans une même feuille : le livre, le
 * chapitre, le verset. S'ouvre sur les chapitres du livre lu, le geste le plus courant. Le chapitre
 * entier reste à portée de pouce pendant le choix du verset. Même code de repères que la grille de
 * l'ordinateur : chiffre orange = audio, points = surlignages, coins = étude et note.
 */
export function PassagePicker({ open, onClose, onExited, bookId, chapter, onSelect }: PassagePickerProps) {
  const [step, setStep] = useState<Step>('chapter');
  const [dir, setDir] = useState<'forward' | 'back'>('forward');
  const [pickBook, setPickBook] = useState(bookId);
  const [pickChapter, setPickChapter] = useState(chapter);
  const [filter, setFilter] = useState('');
  const topRef = useRef<HTMLDivElement>(null);
  const currentBookRef = useRef<HTMLButtonElement>(null);

  const book = getBookById(pickBook) ?? BIBLE_BOOKS[0];
  const single = book.chapters === 1;

  useEffect(() => {
    if (!open) return;
    const b = getBookById(bookId) ?? BIBLE_BOOKS[0];
    setPickBook(b.id);
    setPickChapter(chapter);
    setStep(b.chapters === 1 ? 'verse' : 'chapter');
    setDir('forward');
    setFilter('');
  }, [open, bookId, chapter]);

  // Chaque étape commence en haut ; la liste des livres, sur le livre lu.
  useLayoutEffect(() => {
    if (!open) return;
    if (step === 'book') currentBookRef.current?.scrollIntoView({ block: 'center' });
    else topRef.current?.scrollIntoView({ block: 'start' });
  }, [open, step]);

  const to = (next: Step, way: 'forward' | 'back') => {
    setDir(way);
    setStep(next);
  };
  const back = step === 'verse' && !single ? { label: book.name, run: () => to('chapter', 'back') } : { label: 'Livres', run: () => to('book', 'back') };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      onExited={onExited}
      title={step === 'book' ? 'Choisir un livre' : step === 'chapter' || single ? book.name : `${book.name} ${pickChapter}`}
      // Hauteur fixe : la feuille ne change pas de taille d'une étape à l'autre.
      className={cn(DOCK_SHEET, 'h-[640px] px-5 pb-0 md:mx-auto md:w-full md:max-w-lg')}
    >
      <div ref={topRef} />
      <div
        key={step}
        className={cn(
          'flex min-h-full flex-col animate-in fade-in duration-300 ease-out motion-reduce:animate-none',
          dir === 'forward' ? 'slide-in-from-right-6' : 'slide-in-from-left-6',
        )}
      >
        {step !== 'book' && (
          <button
            type="button"
            onClick={back.run}
            className="-ml-2 mb-1 flex h-11 items-center gap-1 self-start rounded-full pl-1.5 pr-3 font-sans text-[14px] font-medium text-primary transition-colors hover:bg-primary/10"
          >
            <Icon icon="hugeicons:arrow-left-01" aria-hidden className="h-5 w-5" />
            {back.label}
          </button>
        )}
        {step === 'book' && (
          <BookStep
            filter={filter}
            onFilter={setFilter}
            current={bookId}
            currentRef={currentBookRef}
            onPick={(b) => {
              setPickBook(b.id);
              setPickChapter(1);
              to(b.chapters === 1 ? 'verse' : 'chapter', 'forward');
            }}
          />
        )}
        {step === 'chapter' && (
          <ChapterStep
            bookId={book.id}
            chapters={book.chapters}
            current={book.id === bookId ? chapter : undefined}
            onPick={(n) => {
              setPickChapter(n);
              to('verse', 'forward');
            }}
          />
        )}
        {step === 'verse' && (
          <VerseStep
            bookId={book.id}
            chapter={pickChapter}
            title={single ? book.name : `${book.name} ${pickChapter}`}
            onPick={(v) => onSelect(book.id, pickChapter, v)}
          />
        )}
      </div>
    </BottomSheet>
  );
}

/** Première étape : les 66 livres, sur deux colonnes, dans l'ordre et les sections de l'app. */
function BookStep({
  filter,
  onFilter,
  current,
  currentRef,
  onPick,
}: {
  filter: string;
  onFilter: (q: string) => void;
  current: string;
  currentRef: React.RefObject<HTMLButtonElement | null>;
  onPick: (book: (typeof BIBLE_BOOKS)[number]) => void;
}) {
  const { bookHighlights, bookNotes, bookBookmarks } = useChapterMarkers();
  const q = filter.trim();
  const books = useMemo(() => (q ? searchBooks(q).map((r) => r.book) : BIBLE_BOOKS), [q]);
  return (
    <div className="pb-5">
      <div className="sticky top-0 z-10 -mx-5 bg-[#1f1e1c] px-5 pb-3 pt-0.5">
        <label htmlFor="passage-book" className="sr-only">
          Filtrer les livres
        </label>
        <input
          id="passage-book"
          type="search"
          value={filter}
          onChange={(e) => onFilter(e.target.value)}
          placeholder="Filtrer les livres"
          autoComplete="off"
          className="h-11 w-full rounded-full border-0 bg-foreground/[0.08] px-4 font-sans text-[16px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary [&::-webkit-search-cancel-button]:hidden"
        />
      </div>
      {books.length === 0 && <p className={cn(LABEL, 'py-6 text-center')}>Aucun livre ne porte ce nom.</p>}
      {BOOK_SECTIONS.map((section) => {
        const list = books.filter((b) => b.section === section.id);
        if (list.length === 0) return null;
        return (
          <section key={section.id} aria-label={section.label} className="mb-5">
            <h3 className={cn(LABEL, 'mb-2')}>{section.label}</h3>
            <div className="grid grid-cols-2 gap-2">
              {list.map((b) => {
                const active = b.id === current;
                const hl = bookHighlights(b.id);
                const notes = bookNotes(b.id);
                const bm = bookBookmarks(b.id);
                return (
                  <button
                    key={b.id}
                    ref={active ? currentRef : undefined}
                    type="button"
                    lang="fr"
                    aria-current={active ? 'true' : undefined}
                    aria-label={bookMarkerLabel(b.name, hl?.count ?? 0, notes, bm?.count ?? 0)}
                    onClick={() => onPick(b)}
                    className={cn(
                      'flex min-h-12 items-center gap-1.5 rounded-[14px] px-3.5 py-2 text-left font-sans text-[14px] font-medium leading-snug transition-colors max-[359px]:px-2.5 max-[359px]:text-[13px]',
                      active ? 'bg-primary/10 font-semibold text-primary' : 'bg-foreground/[0.06] text-foreground hover:bg-primary/10',
                    )}
                  >
                    <span className="min-w-0 hyphens-auto break-words">{b.name}</span>
                    <BookMarkers colors={hl?.colors} hasNotes={notes > 0} bookmarkColor={bm?.colors[0]} />
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/** Deuxième étape : les chapitres du livre. */
function ChapterStep({
  bookId,
  chapters,
  current,
  onPick,
}: {
  bookId: string;
  chapters: number;
  current?: number;
  onPick: (chapter: number) => void;
}) {
  const { audioChaptersOf, chapterHighlights, chapterNotes, chapterBookmarks } = useChapterMarkers();
  const audio = audioChaptersOf(bookId);
  return (
    <div className="pb-5">
      <p className={cn(LABEL, 'mb-3 flex items-center justify-between gap-3')}>
        Choisir un chapitre
        {(audio?.size ?? 0) > 0 && (
          <span className="text-[12px]">
            <span aria-hidden className="font-semibold text-primary">12</span> avec audio
          </span>
        )}
      </p>
      <Grid>
        {Array.from({ length: chapters }, (_, i) => i + 1).map((n) => {
          const hl = chapterHighlights(bookId, n);
          const notes = chapterNotes(bookId, n);
          const bm = chapterBookmarks(bookId, n);
          const hasAudio = audio?.has(n) ?? false;
          return (
            <Cell
              key={n}
              n={n}
              current={n === current}
              audio={hasAudio}
              marks={{ colors: hl?.colors, note: notes > 0, study: bm?.colors[0] }}
              label={[
                `Chapitre ${n}`,
                hasAudio && 'audio',
                hl && `${plural(hl.count, 'verset')} surligné${hl.count > 1 ? 's' : ''}`,
                notes > 0 && plural(notes, 'note'),
                bm && `${plural(bm.count, 'verset')} dans une étude`,
              ]
                .filter(Boolean)
                .join(', ')}
              onClick={() => onPick(n)}
            />
          );
        })}
      </Grid>
    </div>
  );
}

/**
 * Troisième étape : le verset, ou le chapitre entier (bouton toujours visible en bas). Le nombre de
 * versets est celui de la version lue ; le chapitre, chargé ici, est déjà prêt au toucher.
 */
function VerseStep({
  bookId,
  chapter,
  title,
  onPick,
}: {
  bookId: string;
  chapter: number;
  title: string;
  onPick: (verse?: number) => void;
}) {
  const version = useActiveVersion((s) => s.primaryId);
  const highlights = useAnnotations((s) => s.highlights);
  const notes = useAnnotations((s) => s.notes);
  const { data: verses, isError } = useChapter(version, bookId, chapter);
  const noted = useMemo(
    () => new Set(Object.values(notes).flatMap((n) => n.verses.map((v) => v.verseId))),
    [notes],
  );
  return (
    <>
      <p className={cn(LABEL, 'mb-3')}>Choisir un verset, ou lire en entier</p>
      <div className="flex-1 pb-4">
        {isError ? (
          <p className="font-sans text-[14px] leading-relaxed text-muted-foreground">
            Les versets n&apos;ont pas pu être chargés. Tu peux quand même ouvrir le chapitre.
          </p>
        ) : (
          <Grid>
            {verses
              ? verses.map((v) => {
                  const id = `${version}:${bookId}:${chapter}:${v.number}`;
                  const color = highlights[id];
                  const note = noted.has(id);
                  return (
                    <Cell
                      key={v.number}
                      n={v.number}
                      marks={{ colors: color ? [color] : undefined, note }}
                      label={[`Verset ${v.number}`, color && 'surligné', note && 'avec une note'].filter(Boolean).join(', ')}
                      onClick={() => onPick(v.number)}
                    />
                  );
                })
              : Array.from({ length: 20 }, (_, i) => <Skeleton key={i} className="h-12 rounded-[14px]" />)}
          </Grid>
        )}
      </div>
      <div className="sticky bottom-0 -mx-5 bg-gradient-to-t from-[#1f1e1c] from-70% to-transparent px-5 pb-4 pt-5">
        <button
          type="button"
          onClick={() => onPick()}
          className="flex h-12 w-full items-center justify-center rounded-full bg-primary font-sans text-[15px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Lire {title}
        </button>
      </div>
    </>
  );
}

export default PassagePicker;
