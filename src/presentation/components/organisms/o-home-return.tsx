'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { Link, useRouter } from '@/i18n/routing';
import { getBookById } from '@/src/shared/constants/bible-books';
import { getVersion } from '@/src/shared/constants/bible-versions';
import { useReadingPosition } from '@/src/presentation/stores/reading-position.store';
import { useNavigationHistory } from '@/src/presentation/stores/navigation-history.store';
import { useStudies } from '@/src/presentation/stores/studies.store';
import { useAnnotations } from '@/src/presentation/stores/annotations.store';
import { useActiveVersion } from '@/src/presentation/stores/active-version.store';
import { useDoodle } from '@/src/presentation/hooks/use-doodle';
import { useCoarsePointer } from '@/src/presentation/hooks/use-coarse-pointer';
import { useVersesText } from '@/src/presentation/hooks/use-verses-text';
import {
  DOCK_ACTION_BTN,
  DOCK_ACTION_ICON,
  DOCK_ACTION_LABEL,
  DOCK_BAR,
  GLASS_PILL,
  SELECTION_SURFACE,
} from '@/src/presentation/components/atoms/a-floating-button';
import { DoodleLogo } from '@/src/presentation/components/molecules/m-doodle-logo';
import { PassageLauncher } from '@/src/presentation/components/molecules/m-passage-launcher';
import { VersionPicker } from '@/src/presentation/components/molecules/m-version-picker';
import { TextSettingsSheet } from '@/src/presentation/components/organisms/o-text-settings-sheet';
import { openAfterDock } from '@/src/presentation/lib/dock-away';

/** Carte de l'accueil au retour : surface du dock, coins de 22 px. */
const CARD = cn(SELECTION_SURFACE, 'block rounded-[22px] border-0 px-5 py-4 transition-colors hover:bg-[#2a2926]');
const CARD_LABEL = 'font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground';
const plural = (n: number, w: string) => `${n} ${w}${n > 1 ? 's' : ''}`;

/** Numéro du jour (heure locale) : change le verset surligné montré chaque jour. */
function dayNumber(): number {
  const d = new Date();
  return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86_400_000);
}

function Arrow() {
  return <Icon icon="hugeicons:arrow-right-01" aria-hidden className="h-5 w-5 shrink-0 text-primary" />;
}

function Card({ href, label, children, aside }: { href: Parameters<typeof Link>[0]['href']; label: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <Link href={href} className={CARD}>
      <span className="flex items-start justify-between gap-3">
        <span className={CARD_LABEL}>{label}</span>
        {aside}
      </span>
      <span className="mt-1.5 flex items-end justify-between gap-3">
        <span className="min-w-0 flex-1">{children}</span>
        <Arrow />
      </span>
    </Link>
  );
}

/**
 * Accueil au retour, sur téléphone (spec 52) : reprendre où l'on en était, l'étude en cours, un
 * verset surligné qui change chaque jour, puis choisir un chapitre et les passages lus récemment.
 * Un bloc sans contenu ne s'affiche pas. Le dock est celui de la lecture, sans les flèches.
 */
export function HomeReturn({ logoSrc }: { logoSrc: string | null }) {
  const router = useRouter();
  const { doodle } = useDoodle();
  const coarse = useCoarsePointer();
  const art = doodle?.art;

  const position = useReadingPosition((s) => s.position);
  const history = useNavigationHistory((s) => s.history);
  const studies = useStudies((s) => s.studies);
  const lastOpenedId = useStudies((s) => s.lastOpenedId);
  const notes = useAnnotations((s) => s.notes);
  const highlights = useAnnotations((s) => s.highlights);
  const primaryId = useActiveVersion((s) => s.primaryId);

  // Étude en cours : la dernière ouverte, sinon la dernière modifiée qui a des versets.
  const study = useMemo(() => {
    const last = lastOpenedId ? studies.find((s) => s.id === lastOpenedId) : undefined;
    if (last && last.verses.length > 0) return last;
    return [...studies].filter((s) => s.verses.length > 0).sort((a, b) => b.updatedAt - a.updatedAt)[0];
  }, [studies, lastOpenedId]);
  const studyNotes = useMemo(() => {
    if (!study) return 0;
    const ids = new Set(study.verses.map((v) => v.id));
    return Object.values(notes).filter((n) => n.verses.some((v) => ids.has(v.verseId))).length;
  }, [study, notes]);

  // Vous aviez surligné : un verset de la version lue, qui change chaque jour.
  const marked = useMemo(() => {
    const prefix = `${primaryId}:`;
    const list = Object.entries(highlights)
      .filter(([k, c]) => k.startsWith(prefix) && c)
      .sort(([a], [b]) => a.localeCompare(b));
    if (list.length === 0) return null;
    const [key, color] = list[dayNumber() % list.length];
    const parts = key.slice(prefix.length).split(':');
    const verse = Number(parts.pop());
    const chapter = Number(parts.pop());
    const bookId = parts.join(':');
    const book = getBookById(bookId);
    if (!book || !Number.isFinite(chapter) || !Number.isFinite(verse)) return null;
    return { id: `${bookId}:${chapter}:${verse}`, bookId, chapter, verse, color, reference: `${book.name} ${chapter}:${verse}` };
  }, [highlights, primaryId]);
  const { data: markedText } = useVersesText(primaryId, marked ? [{ id: marked.id, bookId: marked.bookId, chapter: marked.chapter, verse: marked.verse }] : []);

  const recent = history.slice(0, 6);

  // Dock : Texte ouvre la feuille de réglages, le dock s'efface d'abord (spec 57).
  const [textOpen, setTextOpen] = useState(false);
  const [away, setAway] = useState(false);
  useEffect(() => {
    const on = (e: Event) => setAway(Boolean((e as CustomEvent<{ open: boolean }>).detail?.open));
    window.addEventListener('bym:dock-away', on);
    return () => window.removeEventListener('bym:dock-away', on);
  }, []);

  const resumeBook = position ? getBookById(position.bookId) : undefined;

  return (
    <div className="bg-background pb-6 text-foreground">
      <header className="flex items-center justify-between gap-3 px-4 pb-2 pt-[calc(env(safe-area-inset-top,0px)+14px)]">
        {doodle && art ? (
          <DoodleLogo doodle={{ ...doodle, art }} coarse={coarse} className="h-12" />
        ) : (
          <span className="grid h-10 w-10 shrink-0 place-items-center">
            {logoSrc && <Image src={logoSrc} alt="Shema Reader" width={1254} height={1254} priority className="h-10 w-10" />}
          </span>
        )}
        <VersionPicker variant="sheet" />
      </header>

      <main className="flex flex-col gap-2 px-3 pt-2">
        <h1 className="sr-only">Accueil</h1>
        {position && resumeBook && (
          <Card
            href={{
              pathname: '/read',
              query: { livre: position.bookId, chap: String(position.chapter), ...(position.verse ? { v: String(position.verse) } : {}) },
            }}
            label="Reprendre"
            aside={<span className="font-serif text-[28px] font-semibold leading-none text-primary">{position.chapter}</span>}
          >
            <span className="block font-sans text-[18px] font-semibold text-foreground">
              {resumeBook.name} {position.chapter}
              {position.verse ? `, verset ${position.verse}` : ''}
            </span>
            {position.heading && <span className="mt-0.5 block truncate font-serif text-[15px] text-muted-foreground">{position.heading}</span>}
          </Card>
        )}

        {study && (
          <Card
            href={{ pathname: '/read', query: { carnet: study.id } }}
            label="Étude en cours"
            aside={<span className="font-sans text-[12px] text-muted-foreground">{plural(study.verses.length, 'verset')}</span>}
          >
            <span className="flex items-center gap-2">
              <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: study.color }} />
              <span className="truncate font-sans text-[18px] font-semibold text-foreground">{study.name}</span>
            </span>
            {studyNotes > 0 && <span className="mt-0.5 block font-sans text-[13px] text-muted-foreground">{plural(studyNotes, 'note')}</span>}
          </Card>
        )}

        {marked && markedText?.[marked.id] && (
          <Card
            href={{ pathname: '/read', query: { livre: marked.bookId, chap: String(marked.chapter), v: String(marked.verse) } }}
            label="Vous aviez surligné"
            aside={<span className="font-sans text-[12px] text-muted-foreground">{marked.reference}</span>}
          >
            <span className="mt-1 block font-serif text-[17px] leading-[1.7] text-foreground">
              <span
                className="rounded-[3px] px-0.5 [box-decoration-break:clone] [-webkit-box-decoration-break:clone]"
                style={{ backgroundColor: `color-mix(in srgb, ${marked.color} 32%, transparent)` }}
              >
                {markedText[marked.id]}
              </span>
            </span>
            <span className="sr-only">Surligné, en {getVersion(primaryId).label}</span>
          </Card>
        )}

        <div className={cn(SELECTION_SURFACE, 'rounded-[22px] border-0 px-5 [&_button]:border-b-0')}>
          <PassageLauncher
            variant="row"
            label="Choisir un chapitre"
            defaultBookId={position?.bookId ?? 'jean'}
            onSelect={(b, c) => router.push({ pathname: '/read', query: { livre: b, chap: String(c) } })}
          />
        </div>

        {recent.length > 0 && (
          <section aria-labelledby="home-recent" className="mt-3 px-2">
            <h2 id="home-recent" className={CARD_LABEL}>
              Lus récemment
            </h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {recent.map((e) => {
                const u = new URL(e.url, 'http://l');
                return (
                  <li key={e.id}>
                    <Link
                      href={{ pathname: '/read', query: Object.fromEntries(u.searchParams) }}
                      className="inline-flex h-10 items-center rounded-full bg-foreground/[0.08] px-4 font-sans text-[14px] text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                    >
                      {e.reference}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </main>

      {/* Dock de la lecture, sans les flèches de chapitre. */}
      <nav
        aria-label="Accueil"
        aria-hidden={away || undefined}
        inert={away}
        className={cn(
          'fixed bottom-[calc(env(safe-area-inset-bottom,0px)+20px)] left-1/2 z-30 flex -translate-x-1/2',
          GLASS_PILL,
          DOCK_BAR,
          'rounded-full transition-[transform,opacity] duration-300 ease-out',
          away && 'pointer-events-none translate-y-[calc(100%+28px)] opacity-0',
        )}
      >
        <span className="flex w-full items-center px-1.5 py-1.5">
          <Link
            href={{ pathname: '/read', query: { carnet: 'etudes' } }}
            className={cn(DOCK_ACTION_BTN, 'w-14 flex-none rounded-full hover:bg-primary/10')}
          >
            <Icon icon="hugeicons:notebook-02" aria-hidden className={DOCK_ACTION_ICON} />
            <span className={DOCK_ACTION_LABEL}>Carnet</span>
          </Link>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('bym:open-search'))}
            className="mx-1 flex h-14 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-foreground/[0.08] text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
          >
            <Icon icon="hugeicons:search-01" aria-hidden className="h-[18px] w-[18px] shrink-0" />
            <span className="truncate font-sans text-sm font-semibold">Rechercher</span>
          </button>
          <button
            type="button"
            onClick={() => openAfterDock(() => setTextOpen(true))}
            className={cn(DOCK_ACTION_BTN, 'w-14 flex-none rounded-full hover:bg-primary/10')}
          >
            <Icon icon="hugeicons:text-font" aria-hidden className={DOCK_ACTION_ICON} />
            <span className={DOCK_ACTION_LABEL}>Texte</span>
          </button>
        </span>
      </nav>
      <TextSettingsSheet
        open={textOpen}
        onClose={() => setTextOpen(false)}
        showLayout={false}
      />
    </div>
  );
}
