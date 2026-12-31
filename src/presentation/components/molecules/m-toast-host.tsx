'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { SELECTION_SURFACE } from '@/src/presentation/components/atoms/a-floating-button';
import { useToast } from '@/src/presentation/stores/toast.store';

/** Durée d'affichage d'un message (ms), puis il s'efface. */
const SHOW_MS = 2200;
/** Durée de la sortie (ms). */
const EXIT_MS = 250;

/**
 * Message de fin d'action, en haut de l'écran, au style du dock : une pastille sombre avec une coche
 * et quelques mots. Il descend, reste un peu plus de deux secondes, puis s'efface. Au-dessus des
 * feuilles et du dock. Annoncé aux lecteurs d'écran (`role="status"`). Monté une fois dans le layout.
 */
export function ToastHost() {
  const toast = useToast((s) => s.toast);
  const hide = useToast((s) => s.hide);
  const [leaving, setLeaving] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!toast) return;
    setLeaving(false);
    const out = window.setTimeout(() => setLeaving(true), SHOW_MS);
    const done = window.setTimeout(hide, SHOW_MS + EXIT_MS);
    return () => {
      window.clearTimeout(out);
      window.clearTimeout(done);
    };
  }, [toast, hide]);

  if (!mounted) return null;
  return createPortal(
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top,0px)+52px)] z-[80] flex justify-center px-3"
    >
      {toast && (
        <div
          key={toast.id}
          className={cn(
            SELECTION_SURFACE,
            'flex h-11 max-w-[min(92vw,26rem)] items-center gap-2 rounded-full px-4 font-sans text-[14px] font-medium shadow-lg',
            leaving
              ? 'animate-out fade-out slide-out-to-top-2 fill-mode-forwards duration-[250ms]'
              : 'animate-in fade-in slide-in-from-top-3 duration-300 ease-out',
          )}
        >
          <Icon icon={toast.icon ?? 'hugeicons:checkmark-circle-02'} aria-hidden className="h-[18px] w-[18px] shrink-0 text-green-500" />
          <span className="truncate">{toast.message}</span>
        </div>
      )}
    </div>,
    document.body,
  );
}

export default ToastHost;
