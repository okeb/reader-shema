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
 * chercher les flèches. Carte sobre au style de l'app (revue le 2026-12-31) : le numéro du chapitre suivant
 * dans une tuile orange, « Lire la suite · chapitre N » (ou « Livre suivant · Marc »), le premier
 * intertitre en serif et une flèche ronde orange ; puis « Revenir à … » en petite pastille.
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
          className="group flex w-full items-center gap-3.5 rounded-[22px] bg-foreground/[0.05] p-3.5 text-left transition-colors hover:bg-primary/10 active:bg-primary/10"
        >
          {/* Le numéro du chapitre suivant dans une tuile orange, comme le grand numéro du titre. */}
          <span
            aria-hidden
            className="grid h-14 w-14 shrink-0 place-items-center rounded-[16px] bg-primary/[0.12] font-serif text-[26px] font-bold leading-none text-primary"
          >
            {next.chapter}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-sans text-[13px] font-medium text-muted-foreground">
              {newBook ? `Livre suivant · ${nextBook?.name ?? next.bookId}` : `Lire la suite · chapitre ${next.chapter}`}
            </span>
            <span className="mt-0.5 block font-serif text-[18px] font-semibold leading-snug text-foreground">
              {heading ?? `${nextBook?.name ?? next.bookId} ${next.chapter}`}
            </span>
          </span>
          <span
            aria-hidden
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:translate-x-0.5"
          >
            <Icon icon="hugeicons:arrow-right-02" className="h-5 w-5" />
          </span>
        </button>
      )}
      {prev && (
        <button
          type="button"
          onClick={() => onGo(prev)}
          className="mx-auto mt-3 flex h-10 items-center gap-1.5 rounded-full px-4 font-sans text-[14px] font-medium text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
        >
          <Icon icon="hugeicons:arrow-left-02" aria-hidden className="h-4 w-4" />
          Revenir à {prevBook?.name ?? prev.bookId} {prev.chapter}
        </button>
      )}
    </nav>
  );
}

export default NextChapterCard;
