'use client';

import { Icon } from '@iconify/react';
import { useChapter } from '@/src/presentation/hooks/use-chapter';
import { getBookById } from '@/src/shared/constants/bible-books';
import type { ChapterRef } from '@/src/presentation/lib/reader-helpers';

interface NextChapterCardProps {
  /** Version lue : l'intertitre du chapitre suivant vient de cette version. */
  version: string;
  bookId: string;
  next: ChapterRef | null;
  prev: ChapterRef | null;
  onGo: (to: ChapterRef) => void;
}

/**
 * Fin de chapitre sur téléphone (spec 45) : la suite s'offre sous le dernier verset, sans remonter
 * chercher les flèches. Carte « Lire la suite » avec le numéro et le premier intertitre du chapitre
 * suivant (ou « Lire Marc » au dernier chapitre d'un livre), puis « Revenir à … ».
 *
 * Le chapitre suivant est chargé ici (cache partagé avec le lecteur) : il est déjà prêt au toucher.
 */
export function NextChapterCard({ version, bookId, next, prev, onGo }: NextChapterCardProps) {
  const { data } = useChapter(next ? version : '', next?.bookId ?? '', next?.chapter ?? 0);
  const heading = data?.find((v) => v.titre)?.titre;
  const nextBook = next ? getBookById(next.bookId) : undefined;
  const prevBook = prev ? getBookById(prev.bookId) : undefined;
  const newBook = next != null && next.bookId !== bookId;

  return (
    <nav aria-label="Suite de la lecture" className="mt-11 md:hidden">
      {next && (
        <button
          type="button"
          onClick={() => onGo(next)}
          className="relative flex min-h-[190px] w-full flex-col justify-end overflow-hidden rounded-[28px] bg-primary p-5 text-left text-primary-foreground"
        >
          <span
            aria-hidden
            className="absolute -top-6 right-3.5 font-serif text-[200px] font-bold leading-none opacity-[0.16]"
          >
            {next.chapter}
          </span>
          <span className="font-semibold">
            {newBook ? `Lire ${nextBook?.name ?? next.bookId}` : `Lire la suite · chapitre ${next.chapter}`}
          </span>
          <span className="mt-0.5 block min-h-[1.2em] max-w-[75%] font-serif text-2xl font-bold leading-tight">
            {heading ?? (newBook ? `Chapitre ${next.chapter}` : '')}
          </span>
          <Icon icon="hugeicons:arrow-right-02" aria-hidden className="absolute bottom-5 right-5 h-7 w-7" />
        </button>
      )}
      {prev && (
        <button
          type="button"
          onClick={() => onGo(prev)}
          className="mx-auto mt-2 block min-h-11 px-4 font-medium text-muted-foreground"
        >
          Revenir à {prevBook?.name ?? prev.bookId} {prev.chapter}
        </button>
      )}
    </nav>
  );
}

export default NextChapterCard;
