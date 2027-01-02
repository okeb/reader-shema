'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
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
  /** Mot court à côté du titre (ex. « Comparer » quand le titre est la référence). */
  kicker?: string;
  /** Élément avant le titre, dans l'en-tête fixe (ex. « ‹ Livres », spec 58). */
  leading?: ReactNode;
  /** Élément avant la croix, dans l'en-tête fixe (ex. « Arrêter », spec 59). */
  trailing?: ReactNode;
  children: ReactNode;
  /**
   * Sans voile sombre : le texte derrière reste visible, pour voir l'effet d'un réglage en direct
   * (spec 51). Un toucher hors de la feuille la ferme quand même.
   */
  clear?: boolean;
  /** Classes additionnelles sur la feuille (hauteur, etc.). */
  className?: string;
  /** Appelé quand la sortie est finie (la feuille a glissé hors de l'écran). */
  onExited?: () => void;
}

/** Durée de la sortie (ms), alignée sur `duration-[250ms]` des classes de sortie. */
const EXIT_MS = 250;

/**
 * Feuille qui monte du bas de l'écran (refonte mobile, spec 42) : coins arrondis en haut, bouton
 * Fermer, Échap, piège à focus, défilement du fond verrouillé, zone de sécurité du bas respectée.
 * Rendue par portail. L'entrée glisse depuis le bas (`tailwindcss-animate`), coupée par
 * « Réduire les animations » comme le reste de l'app.
 */
export function BottomSheet({
  open,
  onClose,
  title,
  kicker,
  leading,
  trailing,
  children,
  clear = false,
  className,
  onExited,
}: BottomSheetProps) {
  const ref = useRef<HTMLDivElement>(null);
  // À la fermeture, la feuille reste montée le temps de glisser vers le bas, puis disparaît.
  const [rendered, setRendered] = useState(open);
  const [leaving, setLeaving] = useState(false);
  const onExitedRef = useRef(onExited);
  useEffect(() => {
    onExitedRef.current = onExited;
  }, [onExited]);
  useEffect(() => {
    if (open) {
      setRendered(true);
      setLeaving(false);
      return;
    }
    if (!rendered) return;
    setLeaving(true);
    const id = window.setTimeout(() => {
      setRendered(false);
      setLeaving(false);
      onExitedRef.current?.();
    }, EXIT_MS);
    return () => window.clearTimeout(id);
  }, [open, rendered]);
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

  if (!rendered || typeof document === 'undefined') return null;

  // L'en-tête (titre, croix) reste fixe ; seul le contenu défile dessous, sa barre de défilement
  // contre le bord de la feuille. Le contenu reprend la marge horizontale de la feuille (px-N).
  const sheetClass = cn(
    'flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[26px] bg-background px-5 pt-2 text-foreground',
    'pb-[calc(env(safe-area-inset-bottom,0px)+20px)]',
    leaving
      ? 'animate-out slide-out-to-bottom fill-mode-forwards duration-[250ms] ease-in'
      : 'animate-in slide-in-from-bottom duration-300 ease-out',
    clear ? 'shadow-[0_-12px_40px_rgba(0,0,0,0.25)]' : 'shadow-2xl',
    className,
  );
  const pxMatch = [...sheetClass.matchAll(/(?:^|\s)px-(\d+(?:\.\d+)?)(?=\s|$)/g)].pop();
  const inset = `${(pxMatch ? Number(pxMatch[1]) : 5) * 0.25}rem`;

  return createPortal(
    <div
      className={cn(
        'fixed inset-0 z-[60] flex items-end',
        !clear && 'bg-black/40 animate-in fade-in duration-200',
        leaving && 'pointer-events-none animate-out fade-out fill-mode-forwards duration-[250ms]',
      )}
      onClick={onClose}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={kicker ? `${kicker} · ${title}` : title}
        onClick={(e) => e.stopPropagation()}
        className={sheetClass}
      >
        <div className="mb-2 flex shrink-0 items-center justify-between gap-3">
          {leading}
          <h2 className="mr-auto flex min-w-0 items-baseline gap-2 font-serif text-[18px] font-bold leading-tight">
            <span className="truncate">{title}</span>
            {kicker && <span className="shrink-0 font-sans text-[13px] font-medium text-muted-foreground">{kicker}</span>}
          </h2>
          {trailing}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="-mr-2.5 grid h-11 w-11 place-items-center rounded-full text-foreground transition-colors hover:bg-foreground/5"
          >
            <Icon icon="hugeicons:cancel-01" className="h-5 w-5" />
          </button>
        </div>
        <div
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
          style={{ marginInline: `-${inset}`, paddingInline: inset }}
        >
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default BottomSheet;
