'use client';

import { cn } from '@/lib/utils';
import { SELECTION_SURFACE } from '@/src/presentation/components/atoms/a-floating-button';
import { PassageSearch } from '@/src/presentation/components/organisms/o-passage-search';

/**
 * Page `/search?p=` (spec 38, spec 46) : la recherche en pleine page, même contenu que le panneau
 * « Rechercher » (`PassageSearch`) : une référence, ou un mot cherché dans la version lue. Reçoit
 * le texte de départ (`p=`) de la page serveur `app/[locale]/search`.
 */
export function SearchPage({ initialQuery }: { initialQuery: string }) {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col px-3 pt-[calc(env(safe-area-inset-top,0px)+12px)] md:px-4 md:pt-[12vh]">
      <div className={cn(SELECTION_SURFACE, 'flex max-h-[80dvh] flex-col rounded-[22px] border-0 px-5 pb-4 pt-4 shadow-xl')}>
        <PassageSearch
          initialQuery={initialQuery}
          header={<h1 className="mb-4 font-serif text-[18px] font-bold tracking-tight text-foreground">Rechercher</h1>}
        />
      </div>
    </div>
  );
}
