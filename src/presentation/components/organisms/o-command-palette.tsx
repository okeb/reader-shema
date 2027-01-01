'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { SELECTION_SURFACE } from '@/src/presentation/components/atoms/a-floating-button';
import { PassageSearch } from '@/src/presentation/components/organisms/o-passage-search';
import { dockAway } from '@/src/presentation/lib/dock-away';

/**
 * Panneau « Rechercher » (spec 46) : ⌘K, ou « Rechercher » dans le dock (`bym:open-search`).
 * Au style du dock : sur téléphone, une feuille en haut de l'écran, au-dessus du clavier ; sur
 * ordinateur, une fenêtre centrée. Le contenu est `PassageSearch`, commun à la page `/search`.
 */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [openKey, setOpenKey] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // « Rechercher » du dock : sur téléphone, le clavier ne s'ouvre que si le champ prend le focus
    // pendant le toucher lui-même (iOS). Le panneau est donc rendu tout de suite (il n'est plus
    // `inert`), puis le champ reçoit le focus dans le même geste.
    const show = () => {
      flushSync(() => {
        setOpenKey((k) => k + 1);
        setOpen(true);
      });
      dialogRef.current?.querySelector('input')?.focus({ preventScroll: true });
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => {
          if (!o) setOpenKey((k) => k + 1);
          return !o;
        });
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('bym:open-search', show);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('bym:open-search', show);
    };
  }, []);

  // Le dock s'efface sous le panneau, puis revient (spec 57).
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open === wasOpen.current) return;
    wasOpen.current = open;
    dockAway(open);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-start justify-center px-3 pt-[calc(env(safe-area-inset-top,0px)+12px)] transition-opacity duration-200 md:px-4 md:pt-[14vh]',
        open ? 'bg-black/40 opacity-100 backdrop-blur-sm' : 'pointer-events-none opacity-0',
      )}
      onMouseDown={close}
      aria-hidden={!open}
      inert={!open}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Rechercher"
        onMouseDown={(e) => e.stopPropagation()}
        className={cn(
          SELECTION_SURFACE,
          'flex max-h-[calc(100dvh-24px-env(safe-area-inset-top,0px))] w-full max-w-xl flex-col rounded-[22px] border-0 px-5 pb-4 pt-4 shadow-2xl transition-transform duration-200 ease-out md:max-h-[72vh]',
          open ? 'translate-y-0' : '-translate-y-3',
        )}
      >
        <PassageSearch
          openKey={openKey}
          onDone={close}
          header={
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-serif text-[18px] font-bold tracking-tight text-foreground">Rechercher</h2>
              <span className="flex items-center gap-2">
                <kbd className="hidden h-6 items-center rounded-full bg-foreground/[0.08] px-2 font-mono text-[11px] text-muted-foreground md:inline-flex">
                  Esc
                </kbd>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Fermer la recherche"
                  className="-mr-2 grid h-11 w-11 place-items-center rounded-full text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                >
                  <Icon icon="hugeicons:cancel-01" aria-hidden className="h-5 w-5" />
                </button>
              </span>
            </div>
          }
        />
      </div>
    </div>
  );
}

export default CommandPalette;
