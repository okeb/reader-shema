'use client';

import { Icon } from '@iconify/react';
import { getBookById } from '@/src/shared/constants/bible-books';
import { PLACES, placeName } from '@/src/shared/constants/places';
import { PlaceMap } from '@/src/presentation/components/atoms/a-place-map';
import { DOCK_PILL } from '@/src/presentation/components/atoms/a-floating-button';
import { withNames } from '@/src/presentation/lib/chapter-voices';
import { cn } from '@/lib/utils';

export interface PlacePageProps {
  placeId: string;
  versionId: string;
  /** Verset du chapitre lu où le lieu apparaît, avec sa référence (« Marc 2:1 »). */
  verse: number;
  reference: string;
  onGoToVerse: (verse: number) => void;
  onOpenPassage: (bookId: string, chapter: number, verse: number) => void;
}

/** Titre de groupe, comme dans le panneau du verset. */
export const SHEET_LABEL = 'mb-2 mt-6 font-sans text-[13px] text-muted-foreground';

/** Page d'un lieu dans son contexte biblique (spec 53, § 4.2). Le titre est porté par la feuille. */
export function PlacePage({ placeId, versionId, verse, reference, onGoToVerse, onOpenPassage }: PlacePageProps) {
  const place = PLACES[placeId];
  if (!place) return null;
  const t = (s: string) => withNames(s, versionId);
  return (
    <div className="pb-2">
      <p className="mb-3 font-sans text-[14px] leading-relaxed text-muted-foreground">{t(place.summary)}</p>
      <PlaceMap place={place} title={placeName(placeId, versionId)} />
      <p className="mt-3 flex items-center gap-2 font-sans text-[14px] font-medium text-foreground">
        <Icon
          icon={place.map ? 'hugeicons:location-01' : 'hugeicons:help-circle'}
          aria-hidden
          className="h-[18px] w-[18px] shrink-0 text-primary"
        />
        {place.certainty}
      </p>
      <button
        type="button"
        onClick={() => onGoToVerse(verse)}
        className={cn(DOCK_PILL, 'mt-3 bg-primary/10 font-semibold text-primary hover:bg-primary/20')}
      >
        Lire {reference}
      </button>

      <h3 className={SHEET_LABEL}>Dans la Bible</h3>
      {place.mentions && <p className="mb-1 font-sans text-[14px] leading-relaxed text-foreground/80">{t(place.mentions)}</p>}
      <ul className="divide-y divide-white/[8%]">
        {place.moments.map(([text, bookId, chapter, v]) => (
          <li key={`${bookId}${chapter}:${v}`}>
            <button
              type="button"
              onClick={() => onOpenPassage(bookId, chapter, v)}
              className="group flex min-h-11 w-full items-center gap-3 py-2.5 text-left"
            >
              <span className="min-w-0 flex-1 font-sans text-[14px] font-medium leading-snug text-foreground">{t(text)}</span>
              <span className="shrink-0 font-sans text-[13px] font-semibold text-primary group-hover:underline">
                {getBookById(bookId)?.name ?? bookId} {chapter}:{v}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <h3 className={SHEET_LABEL}>Ce qu&apos;on en sait</h3>
      <div className="space-y-3 font-reader text-[15px] leading-[1.55] text-foreground">
        {place.facts.map((f) => (
          <p key={f}>{t(f)}</p>
        ))}
      </div>

      <h3 className={SHEET_LABEL}>Pour aller plus loin</h3>
      <ul className="flex flex-col gap-1.5">
        {place.links.map((l) => (
          <li key={l.url}>
            <a
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 items-center gap-3 rounded-[14px] bg-foreground/[0.06] px-3.5 py-2 transition-colors hover:bg-primary/10"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate font-sans text-[14px] font-medium text-foreground">{l.title}</span>
                <span className="block font-sans text-[12px] text-muted-foreground">{l.source}</span>
              </span>
              <Icon icon="hugeicons:link-square-02" aria-hidden className="h-[18px] w-[18px] shrink-0 text-primary" />
              <span className="sr-only">(nouvel onglet)</span>
            </a>
          </li>
        ))}
      </ul>
      {place.map && (
        <p className="mt-4 font-sans text-[12px] text-muted-foreground">
          Carte : OpenBible (CC BY), contributeurs OpenStreetMap et Natural Earth.
        </p>
      )}
    </div>
  );
}

export default PlacePage;
