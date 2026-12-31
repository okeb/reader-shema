'use client';

import { useState, type ReactNode } from 'react';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { Link, useRouter } from '@/i18n/routing';
import { BottomSheet } from '@/src/presentation/components/molecules/m-bottom-sheet';
import { DoodleLogo } from '@/src/presentation/components/molecules/m-doodle-logo';
import { PassageLauncher } from '@/src/presentation/components/molecules/m-passage-launcher';
import { useDoodle } from '@/src/presentation/hooks/use-doodle';
import { useCoarsePointer } from '@/src/presentation/hooks/use-coarse-pointer';
import { useVersesText } from '@/src/presentation/hooks/use-verses-text';
import { useStrongsForVerses } from '@/src/presentation/hooks/use-strongs-for-verses';
import { DEFAULT_BIBLE_VERSION } from '@/src/shared/constants/bible-versions';
import { getBookById } from '@/src/shared/constants/bible-books';
import type { StrongToken } from '@/src/domain/entities';

/** Une envie de la première visite : une phrase du texte à lire tout de suite (spec 52). */
interface Wish {
  key: string;
  label: string;
  bookId: string;
  chapter: number;
  verse: number;
}

/** Un récit, une prière, une parole de sagesse (décision spec 52). */
const WISHES: Wish[] = [
  { key: 'debut', label: 'Le début', bookId: 'marc', chapter: 1, verse: 1 },
  { key: 'priere', label: 'Une prière', bookId: 'psaumes', chapter: 23, verse: 1 },
  { key: 'sagesse', label: 'Sagesse', bookId: 'proverbes', chapter: 3, verse: 5 },
];

/** Exemple de « Pourquoi les Bibles diffèrent » : Marc 2:5, le mot grec G863 (« pardonnés »). */
const WHY = { bookId: 'marc', chapter: 2, verse: 5, strong: 'G863' } as const;

/** Couleurs fixes du bandeau (indépendantes de l'accent choisi, comme le prototype). */
const HERO_INK = '#241005';

/** Ligne de la liste « Autres façons d'entrer ». */
function WayRow({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-16 w-full items-center justify-between gap-3 border-b border-border text-left text-base"
    >
      {children}
      <Icon icon="hugeicons:arrow-right-01" aria-hidden className="h-5 w-5 shrink-0 text-primary" />
    </button>
  );
}

/** Le verset de l'exemple, mot traduit surligné (`mark`). */
function MarkedVerse({ tokens, fallback }: { tokens?: StrongToken[]; fallback?: string }) {
  if (!tokens?.length) return <>{fallback ?? '…'}</>;
  return (
    <>
      {tokens.map((t, i) =>
        t.strong === WHY.strong ? (
          <mark key={i} className="rounded bg-primary/25 px-0.5 text-inherit">
            {t.text}
          </mark>
        ) : (
          <span key={i}>{t.text}</span>
        ),
      )}
    </>
  );
}

/**
 * « Pourquoi deux Bibles ne disent pas le même mot ? » (spec 52) : Marc 2:5 dans deux versions,
 * le mot traduit surligné, puis le mot grec qu'elles traduisent.
 */
function WhyBiblesDiffer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<'lsg' | 'bym' | 'grec'>('lsg');
  const items = [{ id: 'v', bookId: WHY.bookId, chapter: WHY.chapter, verse: WHY.verse }];
  const lsg = useStrongsForVerses(open ? 'lsg' : '', items).data?.v;
  const bym = useStrongsForVerses(open ? 'bym' : '', items).data?.v;
  const greek = (lsg ?? bym)?.find((t) => t.strong === WHY.strong);
  const tabs = [
    { key: 'lsg', label: 'Segond' },
    { key: 'bym', label: 'BYM' },
    { key: 'grec', label: 'Grec' },
  ] as const;

  return (
    <BottomSheet open={open} onClose={onClose} title="Pourquoi deux Bibles ne disent pas le même mot ?">
      <p className="mb-4 text-muted-foreground">Marc 2:5, le même verset traduit deux fois.</p>
      <div aria-live="polite" className="min-h-[7.5em] font-serif text-[26px] font-bold leading-[1.25]">
        {tab === 'grec' ? (
          greek?.lemma ? (
            <>
              <span lang="grc">{greek.lemma}</span>
              {greek.translit && (
                <span className="mt-2 block font-sans text-base font-normal italic text-muted-foreground">
                  {greek.translit}
                </span>
              )}
              {greek.definition && (
                <span className="mt-2 line-clamp-3 font-sans text-base font-normal">{greek.definition}</span>
              )}
            </>
          ) : (
            '…'
          )
        ) : (
          <MarkedVerse tokens={tab === 'lsg' ? lsg : bym} />
        )}
      </div>
      <p className="mb-4 mt-3 text-[15px] text-muted-foreground">
        {tab === 'grec'
          ? 'Un seul mot grec, que chaque traduction rend avec ses propres mots.'
          : tab === 'lsg'
            ? 'Louis Segond 1910'
            : 'Bible de Yéhoshoua ha Mashiah'}
      </p>
      <div role="group" aria-label="Version" className="flex gap-1.5">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            aria-pressed={tab === t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              'h-[46px] flex-1 rounded-full border-[1.5px] border-foreground text-[15px] font-semibold',
              tab === t.key && 'bg-foreground text-background',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
    </BottomSheet>
  );
}

interface FirstVisitProps {
  /** Icône de marque résolue par l'accueil (variante choisie ou tirage). */
  logoSrc: string | null;
}

/**
 * Accueil de la première visite sur téléphone (spec 52) : un texte plutôt qu'un logo. Trois envies
 * changent aussitôt la phrase affichée en très grand et le bouton « Lire », qui ouvre le chapitre
 * sur ce verset. Puis d'autres façons d'entrer : chercher, choisir un chapitre, comprendre pourquoi
 * les Bibles diffèrent. Pas de dock. Cesse de s'afficher dès le premier passage ouvert (l'accueil
 * en décide d'après la position de lecture et l'historique).
 *
 * Doctrine 00 : décrire et orienter, jamais féliciter ni compter.
 */
export function FirstVisit({ logoSrc }: FirstVisitProps) {
  const router = useRouter();
  const [wishKey, setWishKey] = useState(WISHES[0].key);
  const [whyOpen, setWhyOpen] = useState(false);
  const { doodle } = useDoodle();
  const coarse = useCoarsePointer();
  const wish = WISHES.find((w) => w.key === wishKey) ?? WISHES[0];
  const book = getBookById(wish.bookId);
  const version = DEFAULT_BIBLE_VERSION;
  const { data } = useVersesText(version.id, [
    { id: wish.key, bookId: wish.bookId, chapter: wish.chapter, verse: wish.verse },
  ]);
  const phrase = data?.[wish.key];
  const art = doodle?.art;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <section
        className="rounded-b-[34px] bg-[#ff8a3d] px-5 pb-[22px] pt-[calc(env(safe-area-inset-top,0px)+16px)]"
        style={{ color: HERO_INK }}
      >
        <div className="flex items-center gap-3 font-semibold">
          {doodle && art ? (
            <DoodleLogo doodle={{ ...doodle, art }} coarse={coarse} className="h-14" />
          ) : (
            <span className="grid h-10 w-10 shrink-0 place-items-center">
              {logoSrc && <Image src={logoSrc} alt="" width={1254} height={1254} priority className="h-10 w-10" />}
            </span>
          )}
          Shema Reader
        </div>

        <h1 className="mb-2.5 mt-[26px] max-w-[26ch] text-[17px] font-medium leading-snug">
          Qu&apos;avez-vous envie de lire ?
        </h1>
        <div role="group" aria-label="Envies" className="flex gap-1.5">
          {WISHES.map((w) => (
            <button
              key={w.key}
              type="button"
              aria-pressed={w.key === wish.key}
              onClick={() => setWishKey(w.key)}
              className="h-[46px] flex-1 rounded-full border-[1.5px] px-1 text-[15px] font-semibold"
              style={
                w.key === wish.key
                  ? { borderColor: HERO_INK, background: HERO_INK, color: '#ffd9bd' }
                  : { borderColor: HERO_INK }
              }
            >
              {w.label}
            </button>
          ))}
        </div>

        <blockquote aria-live="polite" className="mt-4 flex min-h-[6em] flex-col justify-end">
          <p className="font-serif text-[clamp(30px,9.4vw,42px)] font-bold leading-[1.17]">
            {phrase ?? <span className="inline-block h-9 w-4/5 animate-pulse rounded-lg bg-black/10" />}
          </p>
          <footer className="mt-3 text-base font-medium">
            {book?.name} {wish.chapter}:{wish.verse}, {version.shortLabel}
          </footer>
        </blockquote>

        <Link
          href={{
            pathname: '/read',
            query: { livre: wish.bookId, chap: String(wish.chapter), v: String(wish.verse) },
          }}
          className="mt-4 flex h-[58px] w-full items-center justify-between rounded-full px-[22px] text-lg font-semibold"
          style={{ background: HERO_INK, color: '#fff4ec' }}
        >
          Lire {book?.name} {wish.chapter}
          <Icon icon="hugeicons:arrow-right-02" aria-hidden className="h-6 w-6" />
        </Link>
      </section>

      <nav aria-label="Autres façons d'entrer" className="px-5 pb-6 pt-4">
        <WayRow onClick={() => window.dispatchEvent(new Event('bym:open-search'))}>Chercher un passage</WayRow>
        <PassageLauncher
          variant="row"
          label="Choisir un chapitre"
          defaultBookId={wish.bookId}
          onSelect={(b, c) => router.push({ pathname: '/read', query: { livre: b, chap: String(c) } })}
        />
        <WayRow onClick={() => setWhyOpen(true)}>Pourquoi les Bibles diffèrent</WayRow>
      </nav>

      <WhyBiblesDiffer open={whyOpen} onClose={() => setWhyOpen(false)} />
    </div>
  );
}

export default FirstVisit;
