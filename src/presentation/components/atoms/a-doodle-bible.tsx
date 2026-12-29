'use client';

import { useEffect, useId, useImperativeHandle, useRef } from 'react';
import { cn } from '@/lib/utils';
import { clamp01, f1, grain, inPoly, seeded, shadowGeom, svgId } from '@/src/presentation/lib/doodle-art';
import { DoodleShadow, GrainPath, type DoodleArtProps } from '@/src/presentation/components/atoms/a-doodle-parts';

/** Repère de l'illustration : 100 × 80 unités (livre ouvert et son ombre au sol). */
export const BIBLE_VIEWBOX = '0 34 100 80';
export const BIBLE_ASPECT = 100 / 80;

const SVGNS = 'http://www.w3.org/2000/svg';

/* ── Géométrie, calculée une fois (graine fixe) ─────────────────────────────────────────── */

const R = seeded(7);
const SHADOW = shadowGeom(R, 48, 105, 6);

/** Pages droite et gauche (bord haut bombé, symétriques autour du pli x = 50). */
const PG_R = 'M50 50Q68 44 86 48L86 74Q68 71 50 76Z';
const PG_L = 'M50 50Q32 44 14 48L14 74Q32 71 50 76Z';
/** Pivot du tournage des pages : le pli, à mi-hauteur. */
const SPINE_ORIGIN = '50px 63px';

/** Lignes de texte parallèles au bord haut de la page (`side` = 1 droite, -1 gauche). */
function pageLines(side: 1 | -1): string {
  const edgeY = (t: number) => (1 - t) ** 2 * 50 + 2 * (1 - t) * t * 44 + t * t * 48;
  const m = (x: number) => (side < 0 ? 100 - x : x);
  let d = '';
  for (let k = 0; k < 7; k++) {
    const o = 5 + k * 3;
    d += `M${m(54)} ${f1(edgeY(1 / 9) + o)}Q${m(68)} ${44 + o} ${m(82)} ${f1(edgeY(8 / 9) + o)}`;
  }
  return d;
}
const LINES_R = pageLines(1);
const LINES_L = pageLines(-1);

/** Tranches de pages en couches, sous les pages (de la plus basse à la plus haute). */
const STACKS = [3, 2, 1].map((j) => {
  const y = (v: number) => f1(v + j * 1.3);
  const e = f1(j * 0.6);
  return {
    j,
    fill: j % 2 ? '#e9dbb8' : '#d6c095',
    left: `M50 ${y(50)}Q32 ${y(44)} ${f1(14 - e)} ${y(48)}L${f1(14 - e)} ${y(74)}Q32 ${y(71)} 50 ${y(76)}Z`,
    right: `M50 ${y(50)}Q68 ${y(44)} ${f1(86 + e)} ${y(48)}L${f1(86 + e)} ${y(74)}Q68 ${y(71)} 50 ${y(76)}Z`,
  };
});

const COVER_GRAIN = grain(
  R,
  500,
  [10, 43, 90, 82],
  inPoly([
    [10, 47],
    [50, 49],
    [90, 47],
    [90, 79],
    [50, 82],
    [10, 79],
  ]),
  (_x, y) => clamp01((y - 60) / 22) + 0.1,
  '#000',
  0.4,
  0.7,
);
const PAGE_GRAIN = grain(
  R,
  700,
  [13, 44, 87, 78],
  inPoly([
    [14, 48],
    [32, 45],
    [50, 50],
    [68, 45],
    [86, 48],
    [86, 74],
    [68, 72],
    [50, 76],
    [32, 72],
    [14, 74],
  ]),
  (x, y) => clamp01(1 - Math.abs(x - 50) / 16) * 0.8 + clamp01((y - 66) / 12) * 0.6,
  '#8a6a3a',
  0.35,
  0.6,
);

/* ── Composant ──────────────────────────────────────────────────────────────────────────── */

/**
 * Bible ouverte (spec 18 §4.4) : couverture en cuir, tranches, pages bombées, signet.
 * - Repos : une page se tourne régulièrement (`dd-page`).
 * - `trigger()` (clic) : une vingtaine de pages défilent en rafale, quelques éclats dorés.
 */
export function DoodleBible({ ref, still = false, enter = false }: DoodleArtProps) {
  const uid = svgId(useId());
  const flipsRef = useRef<SVGGElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  /** Une page qui tourne, de droite à gauche, autour du pli. */
  const flip = (i: number) => {
    const box = flipsRef.current;
    if (!box) return;
    const u = document.createElementNS(SVGNS, 'use');
    u.setAttribute('href', `#${uid}-pg`);
    u.style.transformOrigin = SPINE_ORIGIN;
    box.append(u);
    u.animate(
      [
        { transform: 'none' },
        { transform: 'translateY(-5px) scaleX(.4) skewY(-7deg)', offset: 0.35 },
        { transform: 'translateY(-6px) scaleX(0)', offset: 0.5 },
        { transform: 'translateY(-5px) scaleX(-.4) skewY(7deg)', offset: 0.65 },
        { transform: 'scaleX(-1)' },
      ],
      { duration: 340, easing: 'ease-in-out' },
    ).onfinish = () => u.remove();
    if (i % 3 === 0) spark();
  };

  /** Éclat doré qui s'échappe du livre. */
  const spark = () => {
    const box = flipsRef.current;
    if (!box) return;
    const p = document.createElementNS(SVGNS, 'path');
    const x = 40 + Math.random() * 20;
    p.setAttribute('d', `M${f1(x)} 45c.3 2 1 2.7 3 3c-2 .3-2.7 1-3 3c-.3-2-1-2.7-3-3c2-.3 2.7-1 3-3z`);
    p.setAttribute('fill', 'var(--dd-spark)');
    box.append(p);
    const dx = (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random() * 20);
    const dy = -(14 + Math.random() * 20);
    p.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${f1(dx)}px,${f1(dy)}px)`, opacity: 0 }], {
      duration: 900,
      easing: 'cubic-bezier(.2,.7,.3,1)',
    }).onfinish = () => p.remove();
  };

  const flipMany = () => {
    for (let i = 0; i < 22; i++) timers.current.push(setTimeout(() => flip(i), i * 45));
  };

  useImperativeHandle(ref, () => ({ trigger: () => !still && flipMany() }), [still]);

  return (
    <svg className={cn('dd-art', enter && 'dd-enter', still && 'dd-still')} viewBox={BIBLE_VIEWBOX} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-cover`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9a6634" />
          <stop offset="1" stopColor="#3a2210" />
        </linearGradient>
        <linearGradient id={`${uid}-paper`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#ead9b4" />
        </linearGradient>
        {/* Ombre de chaque page : claire au bord, sombre vers le pli (page bombée). */}
        <linearGradient id={`${uid}-gutL`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity=".25" />
          <stop offset=".55" stopColor="#5a3a10" stopOpacity="0" />
          <stop offset="1" stopColor="#5a3a10" stopOpacity=".38" />
        </linearGradient>
        <linearGradient id={`${uid}-gutR`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity=".25" />
          <stop offset=".55" stopColor="#5a3a10" stopOpacity="0" />
          <stop offset="1" stopColor="#5a3a10" stopOpacity=".38" />
        </linearGradient>
        {/* Page de droite, réutilisée par la page qui tourne et par la rafale du clic. */}
        <g id={`${uid}-pg`}>
          <path d={PG_R} fill={`url(#${uid}-paper)`} stroke="#cdb68a" strokeWidth=".3" />
          <path d={LINES_R} stroke="#c4ae82" strokeWidth=".7" fill="none" strokeLinecap="round" />
          <path d={PG_R} fill={`url(#${uid}-gutR)`} />
        </g>
      </defs>

      <DoodleShadow s={SHADOW} />

      <g className="dd-drop" style={{ transformOrigin: '50px 100px' }}>
        <g className="dd-float">
          {/* Couverture (dépasse des pages) et son épaisseur. */}
          <path d="M10 47Q30 43 50 49Q70 43 90 47L90 79Q70 75 50 82Q30 75 10 79Z" fill={`url(#${uid}-cover)`} />
          <GrainPath g={COVER_GRAIN} />
          <path d="M10 79Q30 75 50 82Q70 75 90 79L90 82Q70 78 50 85Q30 78 10 82Z" fill="#24150a" />
          {STACKS.map((s) => (
            <g key={s.j} fill={s.fill} stroke="#b89c6a" strokeWidth=".25">
              <path d={s.left} />
              <path d={s.right} />
            </g>
          ))}
          {/* Pages ouvertes. */}
          <path d={PG_L} fill={`url(#${uid}-paper)`} stroke="#cdb68a" strokeWidth=".3" />
          <path d={LINES_L} stroke="#c4ae82" strokeWidth=".7" fill="none" strokeLinecap="round" />
          <path d={PG_L} fill={`url(#${uid}-gutL)`} />
          <use href={`#${uid}-pg`} />
          <GrainPath g={PAGE_GRAIN} />
          <path d="M48 50Q50 51 52 50L52 76Q50 77 48 76Z" fill="rgba(70,45,12,.35)" />
          {/* Page qui se tourne d'elle-même, et rafale du clic. */}
          <g className="dd-page" style={{ transformOrigin: SPINE_ORIGIN }}>
            <use href={`#${uid}-pg`} />
            <path className="dd-pgs" d={PG_R} fill="#5a3a10" opacity="0" />
          </g>
          <g ref={flipsRef} />
          {/* Signet. */}
          <path d="M48.5 82L48.5 94L50 92L51.5 94L51.5 82Z" fill="#ff6a4d" />
        </g>
      </g>
    </svg>
  );
}

export default DoodleBible;
