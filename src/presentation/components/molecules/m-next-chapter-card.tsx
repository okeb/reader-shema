'use client';

import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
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
 * chercher les flèches. Deux tuiles côte à côte (proposition C, choisie par l'utilisateur le
 * 2026-12-31) : « Précédent » à gauche, un tiers de la largeur ; « Suivant · Marc 3 » à droite, deux
 * tiers, teintée d'orange, avec le premier intertitre du chapitre en serif. Seule, une tuile prend
 * toute la largeur (Genèse 1, dernier chapitre de la Bible).
 *
 * Le chapitre suivant est chargé ici (cache partagé avec le lecteur) : il est déjà prêt au toucher.
 */
export function NextChapterCard({ version, bookId, next, prev, onGo }: NextChapterCardProps) {
  const { data } = useChapter(next ? version : '', next?.bookId ?? '', next?.chapter ?? 0);
  const heading = data?.find((v) => v.titre)?.titre;
  const nextBook = next ? getBookById(next.bookId) : undefined;
  const prevBook = prev ? getBookById(prev.bookId) : undefined;
  const newBook = next != null && next.bookId !== bookId;

  const prevLabel = prev ? `${prevBook?.name ?? prev.bookId} ${prev.chapter}` : '';
  const nextLabel = next ? `${nextBook?.name ?? next.bookId} ${next.chapter}` : '';

  return (
    <nav aria-label="Suite de la lecture" className="mt-12 grid grid-cols-3 gap-2 md:hidden">
      {prev && (
        <button
          type="button"
          onClick={() => onGo(prev)}
          aria-label={`Chapitre précédent : ${prevLabel}`}
          className={cn(
            'flex min-h-[108px] flex-col justify-between rounded-[18px] bg-foreground/[0.05] p-3.5 text-left transition-colors hover:bg-foreground/[0.08] active:bg-foreground/[0.08]',
            next ? 'col-span-1' : 'col-span-3',
          )}
        >
          <Icon icon="hugeicons:arrow-left-02" aria-hidden className="h-[18px] w-[18px] text-muted-foreground" />
          <span className="flex flex-col gap-0.5">
            <span className="font-sans text-[12px] text-muted-foreground">Précédent</span>
            <span className="font-sans text-[15px] font-semibold text-foreground">{prevLabel}</span>
          </span>
        </button>
      )}
      {next && (
        <button
          type="button"
          onClick={() => onGo(next)}
          aria-label={`Chapitre suivant : ${nextLabel}${heading ? `, ${heading}` : ''}`}
          className={cn(
            'flex min-h-[108px] flex-col justify-between gap-2.5 rounded-[18px] bg-primary/[0.14] px-4 py-3.5 text-left transition-colors hover:bg-primary/20 active:bg-primary/20',
            prev ? 'col-span-2' : 'col-span-3',
          )}
        >
          <span className="flex items-center justify-between gap-2">
            <span className="font-sans text-[12px] font-semibold text-primary">
              {newBook ? 'Livre suivant' : 'Suivant'} · {nextLabel}
            </span>
            <Icon icon="hugeicons:arrow-right-02" aria-hidden className="h-[18px] w-[18px] shrink-0 text-primary" />
          </span>
          <span className="font-serif text-[16px] font-semibold leading-snug text-foreground">
            {heading ?? `Chapitre ${next.chapter}`}
          </span>
        </button>
      )}
    </nav>
  );
}

export default NextChapterCard;
