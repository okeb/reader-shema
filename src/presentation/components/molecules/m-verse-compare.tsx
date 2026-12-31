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
 * « Comparer » (spec 47) : le verset dans chaque version, les mots qui diffèrent soulignés. La
 * comparaison ignore les majuscules, les accents et la ponctuation (`compareTexts`). Soulignés,
 * pas seulement colorés, pour ne rien dire par la seule couleur.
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
      title={`Comparer · ${reference}`}
      className={cn(DOCK_SHEET, 'px-5 md:mx-auto md:w-full md:max-w-lg')}
    >
      <p className="mb-4 font-sans text-[13px] text-muted-foreground">
        Les mots soulignés diffèrent d'une version à l'autre.
      </p>
      <div className="flex flex-col gap-5">
        {items.map((item) => {
          const texts = versions.map((_, i) => results[i]?.data?.[item.id] ?? '');
          const tokens = compareTexts(texts);
          return (
            <section key={item.id} className="flex flex-col gap-3">
              {items.length > 1 && (
                <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Verset {item.verse}
                </h3>
              )}
              {versions.map((v, i) => (
                <div key={v.id} className="rounded-[16px] bg-foreground/[0.06] px-4 py-3">
                  <p className={cn('mb-1 font-sans text-[12px] font-semibold', v.id === primaryId ? 'text-primary' : 'text-muted-foreground')}>
                    {v.label}
                  </p>
                  {texts[i] ? (
                    <p className="font-serif text-[16px] leading-relaxed text-foreground">
                      {tokens[i].map((t, k) =>
                        t.differs ? (
                          <span key={k} className="underline decoration-primary decoration-2 underline-offset-[5px]">
                            {t.text}
                          </span>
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
                </div>
              ))}
            </section>
          );
        })}
      </div>
    </BottomSheet>
  );
}
