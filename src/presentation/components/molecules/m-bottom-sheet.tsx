'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { useScrollLock } from '@/src/presentation/hooks/use-scroll-lock';
import { useFocusTrap } from '@/src/presentation/hooks/use-focus-trap';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  /** Titre affiché en haut de la feuille (et nom accessible du dialogue). */
  title: string;
  children: ReactNode;
  /**
   * Sans voile sombre : le texte derrière reste visible, pour voir l'effet d'un réglage en direct
   * (spec 51). Un toucher hors de la feuille la ferme quand même.
   */
  clear?: boolean;
  /** Classes additionnelles sur la feuille (hauteur, etc.). */
  className?: string;
}

/**
 * Feuille qui monte du bas de l'écran (refonte mobile, spec 42) : coins arrondis en haut, bouton
 * Fermer, Échap, piège à focus, défilement du fond verrouillé, zone de sécurité du bas respectée.
 * Rendue par portail. L'entrée glisse depuis le bas (`tailwindcss-animate`), coupée par
 * « Réduire les animations » comme le reste de l'app.
 */
export function BottomSheet({ open, onClose, title, children, clear = false, className }: BottomSheetProps) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollLock(open);
  useFocusTrap(open, ref);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className={cn('fixed inset-0 z-[60] flex items-end', !clear && 'bg-black/40 animate-in fade-in duration-200')}
      onClick={onClose}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'max-h-[88dvh] w-full overflow-y-auto overscroll-contain rounded-t-[26px] bg-background px-5 pt-2 text-foreground',
          'pb-[calc(env(safe-area-inset-bottom,0px)+20px)] animate-in slide-in-from-bottom duration-300 ease-out',
          clear ? 'shadow-[0_-12px_40px_rgba(0,0,0,0.25)]' : 'shadow-2xl',
          className,
        )}
      >
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-serif text-[21px] font-bold leading-tight">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="-mr-2.5 grid h-11 w-11 place-items-center rounded-full text-foreground transition-colors hover:bg-foreground/5"
          >
            <Icon icon="hugeicons:cancel-01" className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export default BottomSheet;
