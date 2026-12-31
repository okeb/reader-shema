'use client';

import { useEffect, useRef, useState, type ComponentType } from 'react';
import { cn } from '@/lib/utils';
import { DoodleBible, BIBLE_ASPECT } from '@/src/presentation/components/atoms/a-doodle-bible';
import { DoodleBuissonArdent, BUISSON_ASPECT } from '@/src/presentation/components/atoms/a-doodle-buisson-ardent';
import { DoodleMenorah, MENORAH_ASPECT } from '@/src/presentation/components/atoms/a-doodle-menorah';
import type { DoodleArtHandle, DoodleArtProps } from '@/src/presentation/components/atoms/a-doodle-parts';
import { prefersReducedMotion } from '@/src/presentation/lib/doodle-art';
import { useDoodleSeen } from '@/src/presentation/stores/doodle-seen.store';
import type { DoodleArt } from '@/src/shared/constants/doodles';

/** Illustration et format (largeur / hauteur) de chaque dessin (spec 18 §4.4). */
const ARTS: Record<DoodleArt, { Component: ComponentType<DoodleArtProps>; aspect: number }> = {
  bible: { Component: DoodleBible, aspect: BIBLE_ASPECT },
  'buisson-ardent': { Component: DoodleBuissonArdent, aspect: BUISSON_ASPECT },
  menorah: { Component: DoodleMenorah, aspect: MENORAH_ASPECT },
};

export interface DoodleRendererProps {
  /** Slug de l'occasion (clé de persistance de l'entrée 1×/jour). */
  id: string;
  art: DoodleArt;
  /** Libellé accessible (`aria-label`). */
  label: string;
  /** Mode focus : illustration figée, sans réaction (spec §4.5). */
  focus?: boolean;
  /** Hauteur (ex. `h-[4.5rem] md:h-20`) ; la largeur suit le format du dessin. */
  className?: string;
  /** Rejoue l'entrée à chaque montage (doodle qui revient, feuille du doodle), pas une fois par jour. */
  replay?: boolean;
  /** Toucher le dessin le fait réagir. Faux quand le toucher ouvre autre chose. Défaut : vrai. */
  reactive?: boolean;
}

/**
 * Rend l'illustration d'un doodle (spec 18 §6.1) à la place du logo.
 *
 * - **Entrée** jouée une fois par jour et par occasion (`bym:doodle-seen`, spec §6.2).
 * - **Clic** (hors focus) : réaction du dessin (`trigger()`).
 * - **Figé** en mode focus et sous réduction des animations (préférence OS ou réglage du lecteur).
 */
export function DoodleRenderer({ id, art, label, focus = false, className, replay = false, reactive = true }: DoodleRendererProps) {
  const artRef = useRef<DoodleArtHandle>(null);
  const markSeen = useDoodleSeen((s) => s.markSeen);
  const isSeenToday = useDoodleSeen((s) => s.isSeenToday);
  // Décidé une fois au montage : rejouer l'entrée à chaque rendu la relancerait.
  const [enter] = useState(() => !focus && (replay || !isSeenToday(id)));
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(prefersReducedMotion());
    markSeen(id);
  }, [id, markSeen]);

  const { Component, aspect } = ARTS[art];
  const still = focus || reduced;

  return (
    <span
      role="img"
      aria-label={label}
      className={cn('inline-block select-none', !still && reactive && 'cursor-pointer', className)}
      style={{ aspectRatio: aspect }}
      onPointerDown={still || !reactive ? undefined : () => artRef.current?.trigger()}
    >
      <Component ref={artRef} still={still} enter={enter && !still} />
    </span>
  );
}

export default DoodleRenderer;
