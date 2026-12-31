/** Mode du lecteur : lecture continue ("read") ou cartes de référence ("refs"). */
export type ReaderMode = 'read' | 'refs';

/**
 * Clé stable d'un verset : `${bookId}:${chapter}:${verse}` (préfixée par la version côté stores).
 * Utilisé pour la sélection, les surlignages, les favoris/signets (qui préfixent par la version).
 */
export function verseId(bookId: string, chapter: number, verse: number): string {
  return `${bookId}:${chapter}:${verse}`;
}

/** Construit l'URL de navigation du lecteur pour un passage. */
export function readerUrl(
  params: { livre: string; chap: number; v?: string; refs?: string[]; version?: string },
): string {
  const usp = new URLSearchParams();
  usp.set('livre', params.livre);
  usp.set('chap', String(params.chap));
  if (params.v) usp.set('v', params.v);
  if (params.refs && params.refs.length > 0) usp.set('refs', params.refs.join(','));
  if (params.version) usp.set('version', params.version);
  return `/read?${usp.toString()}`;
}

/** Un chapitre d'un livre (`bookId` + numéro). */
export interface ChapterRef {
  bookId: string;
  chapter: number;
}

/** Chapitre suivant dans l'ordre du canon (`BIBLE_BOOKS`), ou `null` après le dernier. */
export function nextChapterOf(
  books: ReadonlyArray<{ id: string; chapters: number }>,
  bookId: string,
  chapter: number,
): ChapterRef | null {
  const i = books.findIndex((b) => b.id === bookId);
  if (i < 0) return null;
  if (chapter < books[i].chapters) return { bookId, chapter: chapter + 1 };
  const next = books[i + 1];
  return next ? { bookId: next.id, chapter: 1 } : null;
}

/** Chapitre précédent dans l'ordre du canon, ou `null` avant le premier. */
export function prevChapterOf(
  books: ReadonlyArray<{ id: string; chapters: number }>,
  bookId: string,
  chapter: number,
): ChapterRef | null {
  const i = books.findIndex((b) => b.id === bookId);
  if (i < 0) return null;
  if (chapter > 1) return { bookId, chapter: chapter - 1 };
  const prev = books[i - 1];
  return prev ? { bookId: prev.id, chapter: prev.chapters } : null;
}

/**
 * Numéro du premier verset visible sous la barre du haut (éléments `[data-verse]` du lecteur), ou
 * `null` hors lecteur. Sert à montrer « le même verset » dans chaque version (spec 51).
 */
export function firstVisibleVerse(topOffset = 80): number | null {
  if (typeof document === 'undefined') return null;
  const els = document.querySelectorAll<HTMLElement>('[data-verse]');
  for (const el of els) {
    if (el.getBoundingClientRect().bottom > topOffset) return Number(el.dataset.verse) || null;
  }
  return null;
}
