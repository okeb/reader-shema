'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import type { BookInfo, ChapterVerse } from '@/src/domain/entities';
import { DOCK_PILL, DOCK_PILL_ACTIVE, DOCK_PILL_IDLE, DOCK_SHEET } from '@/src/presentation/components/atoms/a-floating-button';
import { Skeleton } from '@/src/presentation/components/atoms/a-skeleton';
import type { ChapterVoices } from '@/src/presentation/hooks/use-chapter-voices';
import { PLACES, placeName } from '@/src/shared/constants/places';
import { speakerName } from '@/src/shared/constants/chapter-scenes/speakers';
import { VOICE_ERASE_OPTIONS, type VoiceEraseMode } from '@/src/shared/constants/reader-preferences';
import { BottomSheet } from './m-bottom-sheet';
import { PlacePage, SHEET_LABEL } from './m-place-page';

type Tab = 'livre' | 'scenes';

interface ChapterInfoSheetProps {
  open: boolean;
  onClose: () => void;
  onExited?: () => void;
  bookName: string;
  chapter: number;
  versionId: string;
  bookInfo: BookInfo | null;
  verses: ChapterVerse[];
  content: ChapterVoices;
  onGoToVerse: (verse: number) => void;
  onOpenPassage: (bookId: string, chapter: number, verse: number) => void;
  onVoice: (speakerId: string) => void;
  /** Effacement du trait des paroles à la fermeture : des deux côtés ou depuis la gauche. */
  voiceErase: VoiceEraseMode;
  onVoiceErase: (mode: VoiceEraseMode) => void;
}

/** Ligne « numéro de verset, titre » du plan et des autres scènes. */
function VerseLines({ items, onPick }: { items: readonly (readonly [string, number])[]; onPick: (verse: number) => void }) {
  return (
    <ol className="divide-y divide-white/[8%]">
      {items.map(([label, verse]) => (
        <li key={`${verse}-${label}`}>
          <button type="button" onClick={() => onPick(verse)} className="group flex min-h-11 w-full items-center gap-3 py-2.5 text-left">
            <span className="w-6 shrink-0 text-right font-sans text-[13px] font-semibold tabular-nums text-primary">{verse}</span>
            <span className="min-w-0 flex-1 font-sans text-[14px] font-medium leading-snug text-foreground group-hover:text-primary">
              {label}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

/**
 * Bouton « i » du téléphone (spec 53) : le livre et le plan du chapitre, puis, quand le chapitre est
 * renseigné, ses personnages et ses scènes. Un lieu ouvre sa page dans la même feuille.
 */
export function ChapterInfoSheet({
  open,
  onClose,
  onExited,
  bookName,
  chapter,
  versionId,
  bookInfo,
  verses,
  content,
  onGoToVerse,
  onOpenPassage,
  onVoice,
  voiceErase,
  onVoiceErase,
}: ChapterInfoSheetProps) {
  const [tab, setTab] = useState<Tab>('livre');
  const [place, setPlace] = useState<{ id: string; verse: number } | null>(null);
  const [more, setMore] = useState(false);
  useEffect(() => {
    if (!open) return;
    setPlace(null);
    setMore(false);
  }, [open]);

  const { scenes, voices, sources } = content;
  const shown: Tab = scenes ? tab : 'livre';
  const reference = `${bookName} ${chapter}`;
  const plan = verses.filter((v) => v.titre).map((v) => [v.titre!, v.number] as const);
  const facts = [
    ['Auteur', bookInfo?.auteur],
    ['Date', bookInfo?.date],
    ['Thème', bookInfo?.theme],
    ['Nom', bookInfo?.signification],
  ].filter((f): f is [string, string] => Boolean(f[1]));

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      onExited={onExited}
      title={place ? placeName(place.id, versionId) : reference}
      className={cn(DOCK_SHEET, 'px-5 md:mx-auto md:w-full md:max-w-lg')}
    >
      {place ? (
        <div key={place.id} className="animate-in fade-in slide-in-from-right-6 duration-300 motion-reduce:animate-none">
          <button
            type="button"
            onClick={() => setPlace(null)}
            className="-ml-2 mb-1 flex h-11 items-center gap-1 rounded-full pl-1.5 pr-3 font-sans text-[14px] font-medium text-primary transition-colors hover:bg-primary/10"
          >
            <Icon icon="hugeicons:arrow-left-01" aria-hidden className="h-5 w-5" />
            {reference}
          </button>
          <PlacePage
            placeId={place.id}
            versionId={versionId}
            verse={place.verse}
            reference={`${reference}:${place.verse}`}
            onGoToVerse={onGoToVerse}
            onOpenPassage={onOpenPassage}
          />
        </div>
      ) : (
        <>
          {scenes && (
            <div role="tablist" aria-label={`À propos de ${reference}`} className="mb-4 flex gap-1 rounded-[14px] bg-black/40 p-1">
              {(['livre', 'scenes'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={shown === t}
                  onClick={() => setTab(t)}
                  className={cn(
                    'flex h-10 items-center justify-center whitespace-nowrap rounded-[10px] px-2 font-sans text-[14px] font-medium transition-colors duration-200 max-[359px]:text-[13px]',
                    t === 'livre' ? 'flex-1' : 'flex-[2]',
                    shown === t
                      ? 'bg-white/[0.12] text-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-white/[0.05] hover:text-foreground',
                  )}
                >
                  {t === 'livre' ? 'Livre' : 'Personnages et scènes'}
                </button>
              ))}
            </div>
          )}

          {shown === 'livre' ? (
            <div role={scenes ? 'tabpanel' : undefined}>
              {bookInfo ? (
                <>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 font-sans text-[14px] leading-snug">
                    {facts.map(([k, v]) => (
                      <div key={k} className="contents">
                        <dt className="text-muted-foreground">{k}</dt>
                        <dd className="font-medium text-foreground">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  {bookInfo.introduction && (
                    <>
                      <p className={cn('mt-4 font-reader text-[15px] leading-[1.55] text-foreground', !more && 'line-clamp-4')}>
                        {bookInfo.introduction}
                      </p>
                      {bookInfo.introduction.length > 220 && (
                        <button
                          type="button"
                          aria-expanded={more}
                          onClick={() => setMore((m) => !m)}
                          className="-ml-2 flex h-11 items-center rounded-full px-2 font-sans text-[14px] font-medium text-primary"
                        >
                          {more ? 'Réduire' : 'Lire la suite'}
                        </button>
                      )}
                    </>
                  )}
                  {plan.length > 0 && (
                    <>
                      <h3 className={cn(SHEET_LABEL, 'mt-3')}>Plan du chapitre {chapter}</h3>
                      <VerseLines items={plan} onPick={onGoToVerse} />
                    </>
                  )}
                </>
              ) : (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32 rounded" />
                  <Skeleton className="h-3 w-48 rounded" />
                  <Skeleton className="h-3 w-40 rounded" />
                </div>
              )}
            </div>
          ) : (
            scenes && (
              <div role="tabpanel">
                {voices.length > 0 && (
                  <>
                    <h3 className={cn(SHEET_LABEL, 'mt-0')}>Qui parle</h3>
                    <div className="flex flex-wrap gap-2">
                      {voices.map((v) => (
                        <button key={v.id} type="button" onClick={() => onVoice(v.id)} className={cn(DOCK_PILL, DOCK_PILL_IDLE)}>
                          {speakerName(v.id, versionId)}
                        </button>
                      ))}
                    </div>
                    <h3 className={SHEET_LABEL}>Fermeture du trait</h3>
                    <div className="flex flex-wrap gap-2">
                      {VOICE_ERASE_OPTIONS.map((o) => (
                        <button
                          key={o.key}
                          type="button"
                          onClick={() => onVoiceErase(o.key)}
                          aria-pressed={voiceErase === o.key}
                          className={cn(DOCK_PILL, voiceErase === o.key ? DOCK_PILL_ACTIVE : DOCK_PILL_IDLE)}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {scenes.places.length > 0 && (
                  <>
                    <h3 className={SHEET_LABEL}>Lieux à découvrir</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {scenes.places.map(([id, verse]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setPlace({ id, verse })}
                          className="flex min-h-[108px] flex-col justify-between gap-2 rounded-[18px] bg-foreground/[0.08] p-3.5 text-left transition-colors hover:bg-primary/10"
                        >
                          <Icon icon={PLACES[id]?.icon ?? 'hugeicons:location-01'} aria-hidden className="h-[22px] w-[22px] text-primary" />
                          <span className="flex flex-col gap-0.5">
                            <span className="font-sans text-[15px] font-semibold leading-snug text-foreground">
                              {placeName(id, versionId)}
                            </span>
                            <span className="font-sans text-[12px] text-muted-foreground">verset {verse}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {scenes.scenes.length > 0 && (
                  <>
                    <h3 className={SHEET_LABEL}>{scenes.places.length > 0 ? 'Autres scènes' : 'Scènes'}</h3>
                    <VerseLines items={scenes.scenes} onPick={onGoToVerse} />
                  </>
                )}
                {sources && sources.length > 0 && (
                  <>
                    <h3 className={SHEET_LABEL}>Pour vérifier, et aller plus loin</h3>
                    <ul className="flex flex-col gap-1.5">
                      {sources.map((s) => {
                        const row = 'flex min-h-12 items-center gap-3 rounded-[14px] bg-foreground/[0.06] px-3.5 py-2 transition-colors hover:bg-primary/10';
                        return (
                          <li key={s.label}>
                            {s.href ? (
                              <a href={s.href} target="_blank" rel="noopener noreferrer" className={row}>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate font-sans text-[14px] font-medium text-foreground">{s.label}</span>
                                  {s.note && <span className="block font-sans text-[12px] leading-snug text-muted-foreground">{s.note}</span>}
                                </span>
                                <Icon icon="hugeicons:link-square-02" aria-hidden className="h-[18px] w-[18px] shrink-0 text-primary" />
                                <span className="sr-only">(nouvel onglet)</span>
                              </a>
                            ) : s.ref ? (
                              <button
                                type="button"
                                onClick={() => s.ref && onOpenPassage(s.ref.bookId, s.ref.chapter, s.ref.verse)}
                                className={cn(row, 'w-full text-left')}
                              >
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate font-sans text-[14px] font-medium text-foreground">{s.label}</span>
                                  {s.note && <span className="block font-sans text-[12px] leading-snug text-muted-foreground">{s.note}</span>}
                                </span>
                                <Icon icon="hugeicons:arrow-right-01" aria-hidden className="h-[18px] w-[18px] shrink-0 text-primary" />
                              </button>
                            ) : (
                              <div className={cn(row, 'w-full')}>
                                <span className="min-w-0 flex-1">
                                  <span className="block font-sans text-[14px] font-medium leading-snug text-foreground">{s.label}</span>
                                  {s.note && <span className="block font-sans text-[12px] leading-snug text-muted-foreground">{s.note}</span>}
                                </span>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </>
                )}
              </div>
            )
          )}
        </>
      )}
    </BottomSheet>
  );
}

export default ChapterInfoSheet;
