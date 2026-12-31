'use client';

import { useEffect, useState } from 'react';

/** Écart minimal (px) entre deux positions pour changer d'état : ignore les tremblements. */
const STEP = 8;
/** Distance au bas de page (px) sous laquelle on considère la fin du chapitre atteinte. */
const END_ZONE = 160;

/**
 * Dock du téléphone (spec 44) : s'efface quand on descend dans le texte, revient dès qu'on
 * remonte, et toujours en fin de page. Renvoie aussi `atEnd`, vrai près du bas de la page
 * (fin du chapitre), qui sert à mettre en avant la flèche « chapitre suivant » (spec 45).
 */
export function useHideOnScroll(enabled = true): { hidden: boolean; atEnd: boolean } {
  const [hidden, setHidden] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setHidden(false);
      return;
    }
    let last = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const end = window.innerHeight + y >= document.documentElement.scrollHeight - END_ZONE;
      setAtEnd(end);
      if (end || y < 80) setHidden(false);
      else if (y > last + STEP) setHidden(true);
      else if (y < last - STEP) setHidden(false);
      else return;
      last = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    // Le chapitre se charge après coup : la hauteur de page change sans défilement.
    const ro = new ResizeObserver(onScroll);
    ro.observe(document.body);
    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled]);

  return { hidden, atEnd };
}

/**
 * Vrai quand on a défilé tout en bas de la page (même zone que `atEnd` du dock). Sert à allumer la
 * tuile « Suivant » de fin de chapitre, comme le bouton « Next » d'une documentation (spec 45).
 */
export function useAtPageEnd(): boolean {
  const [atEnd, setAtEnd] = useState(false);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setAtEnd(window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - END_ZONE);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    const ro = new ResizeObserver(onScroll);
    ro.observe(document.body);
    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return atEnd;
}
