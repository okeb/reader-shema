'use client';

import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { Link } from '@/i18n/routing';
import { DOCK_SHEET } from '@/src/presentation/components/atoms/a-floating-button';
import { BottomSheet } from '@/src/presentation/components/molecules/m-bottom-sheet';
import { DoodleRenderer } from '@/src/presentation/components/molecules/m-doodle-renderer';
import { getBookById } from '@/src/shared/constants/bible-books';
import type { Doodle, DoodleArt, DoodleVerseRef } from '@/src/shared/constants/doodles';

export interface DoodleSheetProps {
  open: boolean;
  doodle: Doodle & { art: DoodleArt };
  onClose: () => void;
}

/** Référence affichable d'un verset lié (ex. « Exode 12:1-14 »). */
function formatRef(ref: DoodleVerseRef): string {
  const name = getBookById(ref.bookId)?.name ?? ref.bookId;
  return `${name} ${ref.chapter}${ref.v ? `:${ref.v}` : ''}`;
}

/**
 * Feuille du doodle (spec 18, refonte du 2026-12-31) : elle monte du bas quand on touche le doodle
 * ou le point posé sur le logo. Le dessin en grand (rejoue son entrée, réagit au toucher), le nom
 * de l'occasion, son explication, les versets liés en pastilles, et une partie « Source » avec le
 * lien « En savoir plus ». Remplace le petit menu ouvert par l'icône d'info.
 */
export function DoodleSheet({ open, doodle, onClose }: DoodleSheetProps) {
  const verses = doodle.verses?.length ? doodle.verses : doodle.verseRef ? [{ ref: doodle.verseRef }] : [];

  return (
    <BottomSheet open={open} onClose={onClose} title={doodle.label} className={cn(DOCK_SHEET, 'px-5 md:mx-auto md:w-full md:max-w-lg')}>
      <div className="flex justify-center py-3">
        <DoodleRenderer id={doodle.id} art={doodle.art} label={doodle.label} replay className="h-36" />
      </div>

      {doodle.description && (
        <p className="font-sans text-[15px] leading-relaxed text-foreground/90">{doodle.description}</p>
      )}

      {verses.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 font-sans text-[13px] text-muted-foreground">À lire</p>
          <div className="flex flex-wrap gap-2">
            {verses.map(({ ref, label }) => (
              <Link
                key={`${ref.bookId}-${ref.chapter}-${ref.v ?? ''}`}
                href={{
                  pathname: '/read',
                  query: { livre: ref.bookId, chap: ref.chapter, ...(ref.v ? { v: ref.v } : {}) },
                }}
                onClick={onClose}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-foreground/[0.08] px-3.5 font-sans text-[14px] font-medium text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
              >
                {label ?? formatRef(ref)}
                <Icon icon="hugeicons:arrow-right-01" aria-hidden className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {doodle.source && (
        <div className="mt-5 border-t border-white/[8%] pt-4">
          <p className="mb-1 font-sans text-[13px] text-muted-foreground">Source</p>
          <a
            href={doodle.source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 font-sans text-[14px] font-medium text-primary transition-colors hover:text-primary/80"
          >
            {doodle.source.label || 'En savoir plus'}
            <Icon icon="hugeicons:arrow-up-right-01" aria-hidden className="h-4 w-4" />
          </a>
        </div>
      )}
    </BottomSheet>
  );
}

export default DoodleSheet;
