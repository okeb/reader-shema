'use client';

import { useState } from 'react';
import { Icon } from '@iconify/react';
import { Link } from '@/i18n/routing';
import type { TextRevisionBatch, TextRevisionBookCount } from '@/src/domain/entities';
import { getBookByOsis } from '@/src/shared/constants/bible-books';
import { useTextRevisionBook, useTextRevisions } from '@/src/presentation/hooks/use-text-revisions';
import { RevisionDiff } from '@/src/presentation/components/molecules/m-revision-diff';

/** Seule la BYM est révisée en continu par ses traducteurs. */
const VERSION = 'bym';
/** Un lot de cette taille ou moins ouvre tous ses livres d'emblée. */
const SMALL_BATCH = 30;

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const numberFormatter = new Intl.NumberFormat('fr-FR');

function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : dateFormatter.format(d);
}

function plural(n: number, one: string, many: string): string {
  return `${numberFormatter.format(n)} ${n > 1 ? many : one}`;
}

const SUMMARY_CLASS =
  'flex cursor-pointer list-none items-center gap-2 transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden';

/**
 * Page « Révisions du texte » (spec 40) : lots de révisions de la BYM, du plus récent au plus
 * ancien ; chaque livre se déplie et charge alors ses versets (avant/après mot à mot).
 */
export function TextRevisions() {
  const { data, isLoading } = useTextRevisions(VERSION);
  const [hidePunctuation, setHidePunctuation] = useState(false);
  const batches = data?.batches ?? [];

  return (
    <div className="space-y-6">
      <p className="text-foreground/80">
        La Bible de Yéhoshoua ha Mashiah est révisée régulièrement par ses traducteurs. Le lecteur
        reprend ces révisions chaque semaine : voici, mise à jour par mise à jour, les versets dont
        le texte a changé.
      </p>

      <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-foreground/80">
        <input
          type="checkbox"
          className="h-4 w-4 accent-[hsl(var(--primary))]"
          checked={hidePunctuation}
          onChange={(e) => setHidePunctuation(e.target.checked)}
        />
        Masquer les retouches de ponctuation
      </label>

      {isLoading ? (
        <div className="space-y-3" aria-busy="true" aria-label="Chargement des révisions">
          <div className="h-6 w-48 animate-pulse rounded bg-foreground/10" />
          <div className="h-4 w-72 animate-pulse rounded bg-foreground/5" />
          <div className="h-4 w-64 animate-pulse rounded bg-foreground/5" />
        </div>
      ) : batches.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucune révision publiée pour le moment.</p>
      ) : (
        <div className="space-y-4">
          {batches.map((batch, i) => (
            <RevisionBatch
              key={batch.date}
              batch={batch}
              defaultOpen={i === 0}
              hidePunctuation={hidePunctuation}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function RevisionBatch({
  batch,
  defaultOpen,
  hidePunctuation,
}: {
  batch: TextRevisionBatch;
  defaultOpen: boolean;
  hidePunctuation: boolean;
}) {
  const punctuation = batch.kinds.ponctuation ?? 0;
  const openBooks = batch.count <= SMALL_BATCH;

  return (
    <details open={defaultOpen} className="group rounded-lg border border-border/60 px-4 py-3">
      <summary className={`${SUMMARY_CLASS} justify-between`}>
        <span>
          <span className="block font-serif text-lg font-semibold text-foreground">
            {formatDate(batch.date)}
          </span>
          <span className="block text-[13px] text-muted-foreground">
            {plural(batch.count, 'verset révisé', 'versets révisés')}
            {punctuation > 0 &&
              ` · dont ${plural(punctuation, 'retouche', 'retouches')} de ponctuation`}
          </span>
        </span>
        <Icon
          icon="hugeicons:arrow-down-01"
          className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <ul className="mt-3 divide-y divide-border/40">
        {batch.books.map((book) => (
          <li key={book.osis}>
            <RevisionBookSection
              date={batch.date}
              book={book}
              defaultOpen={openBooks}
              hidePunctuation={hidePunctuation}
            />
          </li>
        ))}
      </ul>
    </details>
  );
}

function RevisionBookSection({
  date,
  book,
  defaultOpen,
  hidePunctuation,
}: {
  date: string;
  book: TextRevisionBookCount;
  defaultOpen: boolean;
  hidePunctuation: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const meta = getBookByOsis(book.osis);
  const name = meta?.name ?? book.osis;
  const { data, isLoading } = useTextRevisionBook(VERSION, date, book.osis, open);
  const verses = (data?.verses ?? []).filter((v) => !hidePunctuation || v.kind !== 'ponctuation');

  return (
    <details
      open={open}
      onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}
      className="group/book py-2"
    >
      <summary className={`${SUMMARY_CLASS} text-sm text-foreground/80`}>
        <Icon
          icon="hugeicons:arrow-right-01"
          className="h-3 w-3 shrink-0 transition-transform group-open/book:rotate-90"
          aria-hidden="true"
        />
        <span className="font-medium">{name}</span>
        <span className="ml-auto tabular-nums text-muted-foreground">
          {numberFormatter.format(book.count)}
        </span>
      </summary>

      {open && (
        <div className="mt-3 space-y-4 pb-2 pl-5">
          {isLoading ? (
            <div className="h-4 w-56 animate-pulse rounded bg-foreground/5" aria-busy="true" />
          ) : !data || data.verses.length === 0 ? (
            <p className="text-[13px] text-muted-foreground">
              Le détail de ce livre est indisponible pour le moment.
            </p>
          ) : verses.length === 0 ? (
            <p className="text-[13px] text-muted-foreground">
              Seules des retouches de ponctuation dans ce livre.
            </p>
          ) : (
            verses.map((v) => (
              <article key={`${v.chapter}:${v.verse}`} className="space-y-1">
                <header className="flex items-center gap-2 text-[13px]">
                  {meta ? (
                    <Link
                      href={{
                        pathname: '/read',
                        query: { livre: meta.id, chap: v.chapter, v: v.verse, version: VERSION },
                      }}
                      className="font-semibold text-foreground/80 underline-offset-4 hover:text-primary hover:underline"
                      aria-label={`Lire ${name} ${v.chapter}:${v.verse}`}
                    >
                      {name} {v.chapter}:{v.verse}
                    </Link>
                  ) : (
                    <span className="font-semibold text-foreground/80">
                      {name} {v.chapter}:{v.verse}
                    </span>
                  )}
                  {v.kind === 'ponctuation' && (
                    <span className="rounded bg-foreground/5 px-1.5 py-0.5 text-[11px] text-muted-foreground">
                      Ponctuation
                    </span>
                  )}
                  {v.kind === 'ajout' && (
                    <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[11px] text-primary">
                      Verset ajouté
                    </span>
                  )}
                  {v.kind === 'retrait' && (
                    <span className="rounded bg-destructive/10 px-1.5 py-0.5 text-[11px] text-destructive">
                      Verset retiré
                    </span>
                  )}
                </header>
                <RevisionDiff verse={v} />
              </article>
            ))
          )}
        </div>
      )}
    </details>
  );
}

export default TextRevisions;
