'use client';

import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { useChapter } from '@/src/presentation/hooks/use-chapter';
import { useAtPageEnd } from '@/src/presentation/hooks/use-hide-on-scroll';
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
 * 2026-12-31) : « Précédent » à gauche, un tiers de la largeur ; « Suivant » au-dessus de « Marc 3 » à
 * droite, deux tiers, même style que « Précédent », avec l'intertitre du chapitre dessous. Tout en bas
 * de la page, elle prend un orange léger qui invite à continuer ; au toucher, un orange vif. Seule, une tuile prend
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
  const prevBookChange = prev != null && prev.bookId !== bookId;

  // Tout en bas de la page, la tuile « Suivant » prend un orange léger.
  const lit = useAtPageEnd();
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
            // La flèche, puis « Précédent » et le chapitre juste dessous, en haut de la tuile.
            'flex min-h-[108px] flex-col justify-start gap-2.5 rounded-[18px] bg-foreground/[0.05] p-3.5 text-left transition-colors hover:bg-foreground/[0.08] active:bg-foreground/[0.08]',
            next ? 'col-span-1' : 'col-span-3',
          )}
        >
          <Icon icon="hugeicons:arrow-left-02" aria-hidden className="h-[18px] w-[18px] text-muted-foreground" />
          <span className="flex flex-col gap-0.5">
            <span className="font-sans text-[12px] text-muted-foreground">
              {prevBookChange ? 'Livre précédent' : 'Précédent'}
            </span>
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
            // Calée en haut comme « Précédent » : flèche, libellé et chapitre sur les mêmes lignes.
            'group flex min-h-[108px] flex-col justify-start gap-2.5 rounded-[18px] p-3.5 text-right transition-colors duration-300',
            // Neutre comme « Précédent ». Tout en bas de la page, un orange léger invite à continuer
            // sans faire croire à une sélection ; l'orange vif reste le retour du toucher.
            lit
              ? 'bg-primary/[0.14] text-primary active:bg-primary active:text-primary-foreground'
              : 'bg-foreground/[0.05] hover:bg-foreground/[0.08] active:bg-primary active:text-primary-foreground',
            prev ? 'col-span-2' : 'col-span-3',
          )}
        >
          <Icon
            icon="hugeicons:arrow-right-02"
            aria-hidden
            className={cn(
              'h-[18px] w-[18px] self-end transition-colors',
              lit ? 'text-primary group-active:text-primary-foreground' : 'text-muted-foreground group-active:text-primary-foreground',
            )}
          />
          <span className="flex flex-col gap-0.5">
            <span
              className={cn(
                'font-sans text-[12px] transition-colors',
                lit ? 'text-primary/80 group-active:text-primary-foreground/80' : 'text-muted-foreground group-active:text-primary-foreground/80',
              )}
            >
              {newBook ? 'Livre suivant' : 'Suivant'}
            </span>
            <span className="font-sans text-[15px] font-semibold">{nextLabel}</span>
            {heading && (
              <span
                className={cn(
                  'line-clamp-2 font-sans text-[13px] leading-snug transition-colors',
                  lit ? 'text-foreground/80 group-active:text-primary-foreground/85' : 'text-muted-foreground group-active:text-primary-foreground/85',
                )}
              >
                {heading}
              </span>
            )}
          </span>
        </button>
      )}
    </nav>
  );
}

export default NextChapterCard;
