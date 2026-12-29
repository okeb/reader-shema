import type { Ref } from 'react';
import type { Grain, ShadowGeom } from '@/src/presentation/lib/doodle-art';

/** Poignée exposée par une illustration de doodle (spec 18 §6.1). */
export interface DoodleArtHandle {
  /** Réaction au clic (rafale de pages, embrasement…). */
  trigger: () => void;
}

/** Props communes des illustrations de doodle. */
export interface DoodleArtProps {
  ref?: Ref<DoodleArtHandle>;
  /** Illustration figée : aucune animation, aucune réaction (mode focus, réduction des animations). */
  still?: boolean;
  /** Joue l'animation d'entrée (une fois par jour, cf. spec §6.2). */
  enter?: boolean;
}

/** Nuage de grain : un seul `<path>` de points. */
export function GrainPath({ g }: { g: Grain }) {
  return (
    <path
      d={g.d}
      stroke={g.color}
      strokeWidth={g.width}
      strokeLinecap="round"
      fill="none"
      opacity={g.opacity}
    />
  );
}

/**
 * Ombre au sol : grain bleu fixe + noyau sombre animé (`dd-shk`) au rythme du flottement.
 * `grounded` : objet posé (ménorah), ombre de contact fixe et plus resserrée, sans animation.
 */
export function DoodleShadow({ s, grounded = false }: { s: ShadowGeom; grounded?: boolean }) {
  const core = <ellipse cx={s.cx} cy={s.cy} rx={s.coreRx} ry={grounded ? 1.7 : 2.2} fill="var(--dd-shc)" />;
  return (
    <g>
      <GrainPath g={s.grain} />
      {grounded ? (
        core
      ) : (
        <g className="dd-shk" style={{ transformOrigin: `${s.cx}px ${s.cy}px` }}>
          {core}
        </g>
      )}
    </g>
  );
}
