'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/src/presentation/components/atoms/a-skeleton';
import { DOCK_SHEET } from '@/src/presentation/components/atoms/a-floating-button';
import { BottomSheet } from '@/src/presentation/components/molecules/m-bottom-sheet';
import { crossRefSlug, formatCrossRef, type CrossRef } from '@/src/presentation/lib/cross-refs-format';
import { runQuery } from '@/src/presentation/hooks/use-cqrs';
import { createGetReferencesQuery } from '@/src/application/factories/bible';
import type { GetReferencesResult } from '@/src/domain/use-cases/bible';

export interface CrossRefsProps {
  open: boolean;
  /** Référence du verset source, ex. « Jean 3:16 ». */
  reference: string;
  /** Renvois à afficher (déjà ordonnés). */
  refs: CrossRef[];
  /** Version active (extraits affichés dans cette version). */
  version: string;
  /** Navigue vers un renvoi (le pop reste ouvert pour enchaîner sur desktop). */
  onNavigate: (ref: CrossRef) => void;
  onClose: () => void;
  /** Appelé quand la feuille a fini de glisser vers le bas (le dock peut remonter). */
  onExited?: () => void;
}

type State = 'loading' | 'loaded' | 'error';

/**
 * Renvois d'un verset, « Passages liés » : feuille au style du dock (spec 47), centrée sur
 * ordinateur. Chaque passage : sa référence et deux lignes du texte ; toucher la ligne l'ouvre.
 * Charge les extraits à la demande (`getReferences` via CQRS, version active), liste navigable.
 *
 * Porté de l'ancien `components/molecules/m-cross-refs.tsx`. Adapté au `CrossRef` du domaine
 * (`verseStart`/`verseEnd` au lieu de `vStart`/`vEnd`) + `getReferences` routé par CQRS.
 */
export function CrossRefs({ open, reference, refs, version, onNavigate, onClose, onExited }: CrossRefsProps) {
  const [state, setState] = useState<State>('loading');
  // Extrait par slug "bookId/chap/vStart[-vEnd]".
  const [excerpts, setExcerpts] = useState<Map<string, string>>(new Map());

  // Charge les extraits à chaque ouverture / changement de verset source.
  useEffect(() => {
    if (!open || refs.length === 0) return;
    let cancelled = false;
    setState('loading');
    setExcerpts(new Map());
    void (async () => {
      try {
        const cards = await runQuery<GetReferencesResult>(
          createGetReferencesQuery(version, refs.map(crossRefSlug)),
        );
        if (cancelled) return;
        const map = new Map<string, string>();
        for (const c of cards) {
          if (!c.bookId || c.chapter == null || c.verses.length === 0) continue;
          const v0 = c.verses[0].number;
          const key = `${c.bookId}/${c.chapter}/${v0}`;
          map.set(key, c.verses.map((v) => v.text).join(' '));
        }
        setExcerpts(map);
        setState('loaded');
      } catch {
        if (!cancelled) setState('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, reference, version, refs]);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      onExited={onExited}
      title={reference}
      kicker="Passages liés"
      className={cn(DOCK_SHEET, 'px-5 md:mx-auto md:w-full md:max-w-lg')}
    >
      {state === 'error' ? (
        <p className="py-6 font-sans text-[14px] text-muted-foreground">
          Les passages liés n'ont pas pu être chargés. Vérifie ta connexion.
        </p>
      ) : (
        <ul className="divide-y divide-white/[8%]">
          {refs.map((ref) => {
            const slug = crossRefSlug(ref);
            const key = `${ref.bookId}/${ref.chapter}/${ref.verseStart}`;
            const excerpt = excerpts.get(key);
            return (
              <li key={slug}>
                <button
                  type="button"
                  onClick={() => onNavigate(ref)}
                  className="group flex w-full items-start gap-3 py-3 text-left focus:outline-none"
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-sans text-[13px] font-semibold text-primary group-hover:underline group-focus-visible:underline">
                    {formatCrossRef(ref)}
                  </span>
                  {state === 'loading' ? (
                    <span className="flex flex-col gap-2 pt-1">
                      <Skeleton className="h-4 w-full rounded" />
                      <Skeleton className="h-4 w-2/3 rounded" />
                    </span>
                  ) : excerpt ? (
                    <span className="line-clamp-2 font-reader text-[15px] leading-[1.55] text-foreground">{excerpt}</span>
                  ) : null}
                  </span>
                  <Icon icon="hugeicons:arrow-right-01" aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </BottomSheet>
  );
}

export default CrossRefs;