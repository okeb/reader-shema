/**
 * Outils de dessin des doodles (spec 18 §6.1) — purs et déterministes.
 *
 * Les illustrations sont dessinées en code dans un repère de 100 unités de large. Le « grain » (la
 * texture du style) est fait de milliers de points : chaque nuage est un seul `<path>` de segments
 * de longueur nulle, rendus en points par `stroke-linecap: round`. Le tirage utilise une graine
 * fixe : le dessin est identique à chaque visite.
 */

export type Pt = readonly [number, number];

/** Arrondi au dixième (chaînes SVG plus courtes). */
export const f1 = (n: number): number => Math.round(n * 10) / 10;

/** Borne une valeur dans [0, 1]. */
export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** Générateur pseudo-aléatoire (Park-Miller) à graine fixe, valeurs dans ]0, 1[. */
export function seeded(seed: number): () => number {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Test point-dans-polygone (règle pair-impair). */
export function inPoly(poly: readonly Pt[]): (x: number, y: number) => boolean {
  return (x, y) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i];
      const [xj, yj] = poly[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
}

/** Un nuage de grain prêt à rendre. */
export interface Grain {
  d: string;
  color: string;
  width: number;
  opacity: number;
}

/**
 * Tire jusqu'à `n` points dans la boîte `[x0, y0, x1, y1]`, gardés s'ils sont dans la forme
 * (`inside`) et acceptés selon la densité locale (`dens`, entre 0 et 1).
 */
export function grain(
  rand: () => number,
  n: number,
  box: readonly [number, number, number, number],
  inside: (x: number, y: number) => boolean,
  dens: (x: number, y: number) => number,
  color: string,
  width: number,
  opacity: number,
): Grain {
  const [x0, y0, x1, y1] = box;
  let d = '';
  let count = 0;
  let tries = 0;
  while (count < n && tries < n * 40) {
    tries++;
    const x = x0 + rand() * (x1 - x0);
    const y = y0 + rand() * (y1 - y0);
    if (!inside(x, y) || rand() > dens(x, y)) continue;
    d += `M${f1(x)} ${f1(y)}h0`;
    count++;
  }
  return { d, color, width, opacity };
}

/** Ombre au sol : nuage de grain fixe + noyau sombre qui « respire » avec le flottement. */
export interface ShadowGeom {
  grain: Grain;
  cx: number;
  cy: number;
  coreRx: number;
}

export function shadowGeom(rand: () => number, rx: number, cy: number, ry = 6.5): ShadowGeom {
  const cx = 50;
  const q = (x: number, y: number) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
  return {
    grain: grain(
      rand,
      Math.round(rx * 24),
      [cx - rx, cy - ry, cx + rx, cy + ry],
      (x, y) => q(x, y) < 1,
      (x, y) => 1 - q(x, y),
      'var(--dd-shd)',
      0.45,
      0.9,
    ),
    cx,
    cy,
    coreRx: f1(rx * 0.45),
  };
}

/** Nettoie un identifiant React (`useId`) pour l'utiliser dans `url(#…)`. */
export const svgId = (raw: string): string => raw.replace(/[^a-zA-Z0-9_-]/g, '');

/** Préférence « réduire les animations » (OS ou réglage du lecteur `reduce-motion`). */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    document.documentElement.classList.contains('reduce-motion') ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
