'use client';

import { useEffect, useRef, type RefObject } from 'react';

/** Bande réservée au geste « retour » du téléphone, de chaque côté de l'écran (spec 45). */
const EDGE = 28;
/** Distance horizontale minimale d'un balayage. */
const MIN_DX = 70;

/**
 * Balayage horizontal sur le texte pour changer de chapitre (spec 45) : vers la gauche → suivant,
 * vers la droite → précédent. Un seul doigt, un geste nettement horizontal (|dx| > 2 |dy|), et
 * jamais s'il part à moins de 28 px d'un bord, réservé au geste « retour » du système.
 */
export function useChapterSwipe(
  ref: RefObject<HTMLElement | null>,
  { enabled, onNext, onPrev }: { enabled: boolean; onNext: () => void; onPrev: () => void },
): void {
  // Les rappels changent à chaque chapitre : on lit toujours les derniers sans réabonner.
  const cb = useRef({ onNext, onPrev });
  useEffect(() => {
    cb.current = { onNext, onPrev };
  }, [onNext, onPrev]);

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    let start: { x: number; y: number } | null = null;

    const onStart = (e: TouchEvent) => {
      const t = e.touches[0];
      start =
        e.touches.length === 1 && t.clientX >= EDGE && t.clientX <= window.innerWidth - EDGE
          ? { x: t.clientX, y: t.clientY }
          : null;
    };
    const onEnd = (e: TouchEvent) => {
      if (!start) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      start = null;
      // Une sélection de texte en cours (glisser pour sélectionner) n'est pas un balayage.
      if (window.getSelection()?.toString()) return;
      if (Math.abs(dx) > MIN_DX && Math.abs(dx) > 2 * Math.abs(dy)) {
        if (dx < 0) cb.current.onNext();
        else cb.current.onPrev();
      }
    };
    const onCancel = () => {
      start = null;
    };

    el.addEventListener('touchstart', onStart, { passive: true });
    el.addEventListener('touchend', onEnd, { passive: true });
    el.addEventListener('touchcancel', onCancel, { passive: true });
    return () => {
      el.removeEventListener('touchstart', onStart);
      el.removeEventListener('touchend', onEnd);
      el.removeEventListener('touchcancel', onCancel);
    };
  }, [ref, enabled]);
}
