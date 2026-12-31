'use client';

import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import { cn } from '@/lib/utils';
import type { StrongFetchItem } from '@/src/domain/entities';
import { compareTexts } from '@/src/domain/services/verse-compare.service';
import { createGetVersesTextQuery } from '@/src/application/factories/bible';
import { SELECTABLE_VERSIONS } from '@/src/shared/constants/bible-versions';
import { runQuery } from '@/src/presentation/hooks/use-cqrs';
import { DOCK_SHEET } from '@/src/presentation/components/atoms/a-floating-button';
import { BottomSheet } from './m-bottom-sheet';

interface VerseCompareProps {
  open: boolean;
  onClose: () => void;
  onExited?: () => void;
  /** Référence de la sélection, ex. « Marc 2:5 ». */
  reference: string;
  /** Versets à comparer (id = `bookId:chapitre:verset`). */
  items: StrongFetchItem[];
  /** Version lue : affichée en premier. */
  primaryId: string;
}

/**
 * « Comparer » (spec 47) : le verset dans chaque version, une ligne par version avec sa pastille.
 * Les mots qui diffèrent de la version lue sont surlignés dans les autres (`<mark>`). La
 * comparaison ignore les majuscules, les accents et la ponctuation (`compareTexts`).
 */
export function VerseCompare({ open, onClose, onExited, reference, items, primaryId }: VerseCompareProps) {
  const versions = useMemo(
    () => [...SELECTABLE_VERSIONS].sort((a, b) => Number(b.id === primaryId) - Number(a.id === primaryId)),
    [primaryId],
  );
  const key = items.map((i) => i.id).join('|');
  const results = useQueries({
    queries: versions.map((v) => ({
      queryKey: ['bible', 'verses-text', v.id, key],
      queryFn: () => runQuery<{ data: Record<string, string> }>(createGetVersesTextQuery(v.id, items)),
      enabled: open && items.length > 0,
      staleTime: 1000 * 60 * 60,
    })),
  });
  const loading = results.some((r) => r.isLoading);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      onExited={onExited}
      title={reference}
      kicker="Comparer"
      className={cn(DOCK_SHEET, 'px-5 md:mx-auto md:w-full md:max-w-lg')}
    >
      <div className="flex flex-col gap-4">
        {items.map((item) => {
          const texts = versions.map((_, i) => results[i]?.data?.[item.id] ?? '');
          // Chaque version est comparée à la version lue (en tête de liste), pas aux autres entre elles.
          const tokens = texts.map((t, i) => (i === 0 ? compareTexts([t])[0] : compareTexts([texts[0], t])[1]));
          return (
            <section key={item.id}>
              {items.length > 1 && (
                <h3 className="font-sans text-[13px] font-semibold text-muted-foreground">Verset {item.verse}</h3>
              )}
              <ul className="divide-y divide-white/[8%]">
                {versions.map((v, i) => (
                  <li key={v.id} className="flex gap-3 py-3">
                    <span
                      title={v.label}
                      className={cn(
                        'mt-0.5 h-6 w-14 shrink-0 rounded-full text-center font-sans text-[12px] font-semibold leading-6',
                        v.id === primaryId ? 'bg-primary/15 text-primary' : 'bg-foreground/[0.08] text-muted-foreground',
                      )}
                    >
                      {v.shortLabel}
                    </span>
                    {texts[i] ? (
                      <p className="min-w-0 font-reader text-[15px] leading-[1.6] text-foreground">
                        {tokens[i].map((t, k) =>
                          // Les mots qui changent ne sont marqués que dans les autres versions : la
                          // version lue sert de repère. <mark> les signale aussi aux lecteurs d'écran.
                          t.differs && v.id !== primaryId ? (
                            <mark key={k} className="rounded-[3px] bg-primary/25 px-0.5 text-foreground [box-decoration-break:clone]">
                              {t.text}
                            </mark>
                          ) : (
                            <span key={k}>{t.text}</span>
                          ),
                        )}
                      </p>
                    ) : (
                      <p className="font-sans text-[13px] text-muted-foreground">
                        {loading ? 'Chargement…' : 'Ce verset manque dans cette version.'}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </BottomSheet>
  );
}
