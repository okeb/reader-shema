'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { SELECTION_SURFACE } from '@/src/presentation/components/atoms/a-floating-button';
import { useFocusTrap } from '@/src/presentation/hooks/use-focus-trap';
import { useScrollLock } from '@/src/presentation/hooks/use-scroll-lock';

interface DockPanelProps {
  open: boolean;
  /** Titre (serif) et nom accessible de la fenêtre. */
  title: string;
  ariaLabel?: string;
  subtitle?: ReactNode;
  onClose: () => void;
  closeLabel?: string;
  /** Bouton retour, à gauche du titre. */
  onBack?: () => void;
  backLabel?: string;
  children: ReactNode;
  /** Pied fixe (boutons), sous un filet. */
  footer?: ReactNode;
  /** Échap ferme la fenêtre (faux si le contenu gère Échap lui-même). */
  closeOnEscape?: boolean;
  /** Largeur maximale de la fenêtre (ordinateur) ; par défaut `max-w-xl`. */
  maxWidth?: string;
}

/**
 * Fenêtre au style du dock (spec 57) pour écrire : ancrée en haut de l'écran sur téléphone, pour
 * rester au-dessus du clavier (comme « Rechercher »), centrée sur ordinateur. Surface sombre, coins
 * de 22 px, titre serif, X de 44 px ; le corps défile, le pied reste visible.
 */
export function DockPanel({
  open,
  title,
  ariaLabel,
  subtitle,
  onClose,
  closeLabel = 'Fermer',
  onBack,
  backLabel = 'Retour',
  children,
  footer,
  closeOnEscape = true,
  maxWidth = 'max-w-xl',
}: DockPanelProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open || !closeOnEscape) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, closeOnEscape, onClose]);
  useScrollLock(open);
  useFocusTrap(open, ref);
  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center bg-black/40 px-3 pt-[calc(env(safe-area-inset-top,0px)+12px)] backdrop-blur-sm animate-in fade-in duration-200 md:px-4 md:pt-[10vh]"
      onMouseDown={onClose}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel ?? title}
        onMouseDown={(e) => e.stopPropagation()}
        className={cn(
          SELECTION_SURFACE,
          `flex max-h-[calc(100dvh-24px-env(safe-area-inset-top,0px))] w-full flex-col rounded-[22px] border-0 px-5 pb-4 pt-3 shadow-2xl animate-in slide-in-from-top-2 duration-200 md:max-h-[80vh]`,
          maxWidth,
        )}
      >
        <div className="mb-2 flex items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label={backLabel}
              className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-primary transition-colors hover:bg-primary/10"
            >
              <Icon icon="hugeicons:arrow-left-01" aria-hidden className="h-5 w-5" />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-serif text-[18px] font-bold leading-tight tracking-tight text-foreground">{title}</h2>
            {subtitle && <p className="mt-0.5 font-sans text-[13px] text-muted-foreground">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            title={closeLabel}
            className="-mr-2 grid h-11 w-11 shrink-0 place-items-center self-start rounded-full text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
          >
            <Icon icon="hugeicons:cancel-01" aria-hidden className="h-5 w-5" />
          </button>
        </div>
        <div className="-mx-5 min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-1">{children}</div>
        {footer && <div className="mt-3 flex items-center gap-2 border-t border-white/[10%] pt-3">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
