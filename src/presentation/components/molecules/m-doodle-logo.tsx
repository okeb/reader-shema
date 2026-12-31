'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { DoodleRenderer } from '@/src/presentation/components/molecules/m-doodle-renderer';
import { DoodleSheet } from '@/src/presentation/components/molecules/m-doodle-sheet';
import type { Doodle, DoodleArt } from '@/src/shared/constants/doodles';

/** Durée du doodle avant de revenir au logo (ms) : le temps de son entrée et d'un regard. */
const DOODLE_MS = 6500;

export interface DoodleLogoProps {
  /** Occasion active (avec dessin) ; null : le logo seul. */
  doodle: (Doodle & { art: DoodleArt }) | null;
  /** Le logo habituel, rendu tel quel (lien vers l'accueil dans le lecteur). */
  logo: ReactNode;
  /** Hauteur du doodle (ex. `h-[4.5rem] md:h-20`). */
  className?: string;
  /** Aligne le logo en haut du doodle (barre du lecteur collée en haut) au lieu de le centrer. */
  alignTop?: boolean;
  /** Quand cette clé change (changement de chapitre), le doodle revient. */
  replayKey?: string;
}

/**
 * Doodle d'occasion à la place du logo (spec 18, refonte du 2026-12-31), à la façon de Google et
 * YouTube : à l'arrivée sur la page (et à chaque `replayKey`), le doodle joue quelques secondes puis
 * se fond dans le logo habituel, qui reste. On finit toujours sur le logo, pour qu'on ne prenne pas
 * le doodle pour lui. Pendant ce temps, toucher le doodle ouvre sa feuille ; ensuite, un point de
 * couleur sur le coin du logo signale l'occasion et ouvre la même feuille. Le logo garde son rôle
 * (lien vers l'accueil). Avec « Réduire les animations », le passage se fait sans fondu.
 */
export function DoodleLogo({ doodle, logo, className, replayKey, alignTop = false }: DoodleLogoProps) {
  const [phase, setPhase] = useState<'doodle' | 'logo'>('doodle');
  const [sheetOpen, setSheetOpen] = useState(false);
  const id = doodle?.id;

  useEffect(() => {
    if (!id) return;
    setPhase('doodle');
    const t = setTimeout(() => setPhase('logo'), DOODLE_MS);
    return () => clearTimeout(t);
  }, [id, replayKey]);

  if (!doodle) return <>{logo}</>;
  const showDoodle = phase === 'doodle';

  return (
    <>
      <span className={cn('relative inline-grid justify-items-start [&>*]:[grid-area:1/1]', alignTop ? 'items-start' : 'items-center')}>
        <span
          className={cn(
            'relative inline-block transition-[opacity,transform] duration-500 ease-out',
            showDoodle ? 'pointer-events-none scale-90 opacity-0' : 'scale-100 opacity-100',
          )}
          aria-hidden={showDoodle || undefined}
        >
          {logo}
          {!showDoodle && (
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              aria-label={`${doodle.label} : voir le doodle`}
              title={doodle.label}
              className="pointer-events-auto absolute -right-3 -top-3 grid h-7 w-7 place-items-center rounded-full"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-background" />
            </button>
          )}
        </span>
        {/* Le dessin est remonté (clé) à chaque retour, pour rejouer son entrée. Un bloc et non un
            <button> : Safari (iPhone) calcule mal la largeur d'un dessin à `aspect-ratio` dans un
            bouton, l'étire et centre l'illustration au milieu de la barre. */}
        <span
          role="button"
          tabIndex={showDoodle ? 0 : -1}
          aria-hidden={!showDoodle || undefined}
          aria-label={`${doodle.label} : en savoir plus`}
          onClick={() => setSheetOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setSheetOpen(true);
            }
          }}
          className={cn(
            'inline-block w-max cursor-pointer origin-left transition-[opacity,transform] duration-500 ease-out',
            showDoodle ? 'pointer-events-auto scale-100 opacity-100' : 'pointer-events-none scale-75 opacity-0',
          )}
        >
          <DoodleRenderer key={`${doodle.id}:${replayKey ?? ''}`} id={doodle.id} art={doodle.art} label={doodle.label} replay reactive={false} className={className} />
        </span>
      </span>
      <DoodleSheet open={sheetOpen} doodle={doodle} onClose={() => setSheetOpen(false)} />
    </>
  );
}

export default DoodleLogo;
