'use client';

import { useEffect, useId, useImperativeHandle, useRef } from 'react';
import { cn } from '@/lib/utils';
import { clamp01, f1, grain, inPoly, seeded, shadowGeom, svgId } from '@/src/presentation/lib/doodle-art';
import { DoodleShadow, GrainPath, type DoodleArtProps } from '@/src/presentation/components/atoms/a-doodle-parts';

/**
 * Repère de l'illustration : 100 × 96 unités (faisceau, livre ouvert, ombre au sol). La pointe du
 * faisceau (y < 18) déborde un peu au-dessus, dans la marge de la topbar (`overflow: visible`).
 */
export const BIBLE_VIEWBOX = '0 18 100 96';
export const BIBLE_ASPECT = 100 / 96;

const SVGNS = 'http://www.w3.org/2000/svg';

/* ── Géométrie, calculée une fois (graine fixe) ─────────────────────────────────────────── */

const R = seeded(7);
const SHADOW = shadowGeom(R, 48, 105, 6);

/**
 * Perspective : le livre est vu de face et un peu de dessus, donc son bord haut (le plus éloigné)
 * est plus étroit que son bord bas. Page de droite décrite par ses deux bords courbes, haut et bas,
 * qui partent du pli (x = 50) ; la page de gauche en est le miroir.
 */
type P = readonly [number, number];
const SPINE_TOP: P = [50, 50];
const SPINE_BOTTOM: P = [50, 76];
const TOP_CTRL: P = [65, 44.5];
const TOP_OUTER: P = [79, 48];
const BOTTOM_CTRL: P = [68, 71];
const BOTTOM_OUTER: P = [86, 74];

const PG_R = 'M50 50Q65 44.5 79 48L86 74Q68 71 50 76Z';
const PG_L = 'M50 50Q35 44.5 21 48L14 74Q32 71 50 76Z';
/** Couverture : dépasse des pages, même fuite que les pages. */
const COVER = 'M17.5 47Q34 43 50 49Q66 43 82.5 47L90 79Q70 75 50 82Q30 75 10 79Z';
/** Pivot du tournage des pages : le pli, à mi-hauteur. */
const SPINE_ORIGIN = '50px 63px';
/** Pivot du signet : sous la couverture, au pied du pli (caché par le livre). */
const RIBBON_ORIGIN = '50px 79px';

const lerp = (a: P, b: P, v: number): P => [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v];

/**
 * Lignes de texte : chacune est l'interpolation des bords haut et bas (une courbe de Bézier dont
 * les points sont interpolés), raccourcie aux deux bouts — elles suivent donc la perspective.
 */
function pageLines(side: 1 | -1): string {
  const mx = (x: number) => f1(side < 0 ? 100 - x : x);
  let d = '';
  for (let k = 0; k < 7; k++) {
    const v = (5 + k * 3) / 26;
    const p0 = lerp(SPINE_TOP, SPINE_BOTTOM, v);
    const p1 = lerp(TOP_CTRL, BOTTOM_CTRL, v);
    const p2 = lerp(TOP_OUTER, BOTTOM_OUTER, v);
    // Morceau [a, b] de la courbe (formule du « blossom » des Bézier quadratiques).
    const bl = (a: number, b: number): P => {
      const w0 = (1 - a) * (1 - b);
      const w1 = (1 - a) * b + a * (1 - b);
      const w2 = a * b;
      return [w0 * p0[0] + w1 * p1[0] + w2 * p2[0], w0 * p0[1] + w1 * p1[1] + w2 * p2[1]];
    };
    const [a, b] = [0.12, 0.88];
    const s0 = bl(a, a);
    const c = bl(a, b);
    const e = bl(b, b);
    d += `M${mx(s0[0])} ${f1(s0[1])}Q${mx(c[0])} ${f1(c[1])} ${mx(e[0])} ${f1(e[1])}`;
  }
  return d;
}
const LINES_R = pageLines(1);
const LINES_L = pageLines(-1);

/** Tranches de pages en couches, sous les pages (de la plus basse à la plus haute). */
const STACKS = [3, 2, 1].map((j) => {
  const y = (v: number) => f1(v + j * 1.3);
  const e = j * 0.6;
  const side = (m: (x: number) => number) =>
    `M50 ${y(50)}Q${f1(m(65))} ${y(44.5)} ${f1(m(79 + e))} ${y(48)}L${f1(m(86 + e))} ${y(74)}Q${f1(m(68))} ${y(71)} 50 ${y(76)}Z`;
  return {
    j,
    fill: j % 2 ? '#e9dbb8' : '#d6c095',
    left: side((x) => 100 - x),
    right: side((x) => x),
  };
});

const COVER_GRAIN = grain(
  R,
  500,
  [10, 43, 90, 82],
  inPoly([
    [17.5, 47],
    [50, 49],
    [82.5, 47],
    [90, 79],
    [50, 82],
    [10, 79],
  ]),
  (_x, y) => clamp01((y - 60) / 22) + 0.1,
  '#000',
  0.4,
  0.7,
);
/** Faisceau : il naît sur la surface des pages (BEAM_BASE) et s'élargit en montant. */
const BEAM_BASE = 60;
const BEAM_TOP = 2;
const CONE = `M18 ${BEAM_BASE}L82 ${BEAM_BASE}L102 ${BEAM_TOP}L-2 ${BEAM_TOP}Z`;
/** Poussières dans la lumière, plus denses vers les pages et au centre. */
const MOTES = grain(
  R,
  220,
  [-2, BEAM_TOP, 102, BEAM_BASE],
  (x, y) => Math.abs(x - 50) < 32 + ((BEAM_BASE - y) / (BEAM_BASE - BEAM_TOP)) * 20,
  (x, y) => clamp01((y - BEAM_TOP) / (BEAM_BASE - BEAM_TOP)) ** 1.6 * (1 - (0.6 * Math.abs(x - 50)) / 52),
  'var(--dd-beam-dot)',
  0.5,
  0.9,
);

const PAGE_GRAIN = grain(
  R,
  700,
  [13, 44, 87, 78],
  inPoly([
    [21, 48],
    [36, 45],
    [50, 50],
    [64, 45],
    [79, 48],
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
 * Bible ouverte (spec 18 §4.4) : couverture en cuir, tranches, pages bombées, signet. Les pages sont
 * la source de lumière (comme un écran) d'où monte un faisceau.
 * - Repos : les pages et le faisceau respirent (`dd-plit`, `dd-bloom`, `dd-cone`), des poussières
 *   montent (`dd-mote`), une page se tourne régulièrement (`dd-page`), le signet se balance
 *   (`dd-ribbon`).
 * - `trigger()` (clic) : une vingtaine de pages défilent en rafale, la lumière s'intensifie, le
 *   signet part en grand balancement amorti.
 */
export function DoodleBible({ ref, still = false, enter = false }: DoodleArtProps) {
  const uid = svgId(useId());
  const flipsRef = useRef<SVGGElement>(null);
  const ribbonRef = useRef<SVGGElement>(null);
  const swing = useRef<Animation | null>(null);
  const boostRef = useRef<SVGGElement>(null);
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
  };

  /** Le signet, secoué par la rafale : grand balancement qui s'amortit (s'ajoute au balancement de repos). */
  const kickRibbon = () => {
    swing.current?.cancel();
    const e = 'ease-in-out';
    swing.current =
      ribbonRef.current?.animate(
        [
          { transform: 'rotate(0deg)', easing: e },
          { transform: 'rotate(22deg)', offset: 0.14, easing: e },
          { transform: 'rotate(-16deg)', offset: 0.32, easing: e },
          { transform: 'rotate(11deg)', offset: 0.5, easing: e },
          { transform: 'rotate(-6deg)', offset: 0.67, easing: e },
          { transform: 'rotate(3deg)', offset: 0.84, easing: e },
          { transform: 'rotate(0deg)' },
        ],
        { duration: 1900 },
      ) ?? null;
  };

  const flipMany = () => {
    kickRibbon();
    boostRef.current?.animate([{ opacity: 0 }, { opacity: 1, offset: 0.22 }, { opacity: 0.7, offset: 0.7 }, { opacity: 0 }], {
      duration: 1600,
      easing: 'ease-out',
    });
    for (let i = 0; i < 22; i++) timers.current.push(setTimeout(() => flip(i), i * 45));
  };

  useImperativeHandle(ref, () => ({ trigger: () => !still && flipMany() }), [still]);

  return (
    <svg className={cn('dd-art', enter && 'dd-enter', still && 'dd-still')} viewBox={BIBLE_VIEWBOX} preserveAspectRatio="xMinYMid meet" aria-hidden="true">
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
        {/* Lumière : cône (fondu à sa base, sur les pages), surcroît au clic, pages allumées, lueur. */}
        <linearGradient id={`${uid}-beam`} gradientUnits="userSpaceOnUse" x1="0" y1={BEAM_BASE + 2} x2="0" y2={BEAM_TOP}>
          <stop offset="0" stopColor="var(--dd-beam)" stopOpacity="0" />
          <stop offset=".07" stopColor="var(--dd-beam)" stopOpacity=".7" />
          <stop offset=".45" stopColor="var(--dd-beam)" stopOpacity=".24" />
          <stop offset="1" stopColor="var(--dd-beam)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-boost`} gradientUnits="userSpaceOnUse" x1="0" y1={BEAM_BASE + 2} x2="0" y2={BEAM_TOP}>
          <stop offset="0" stopColor="var(--dd-beam-core)" stopOpacity="0" />
          <stop offset=".08" stopColor="var(--dd-beam-core)" stopOpacity=".95" />
          <stop offset=".5" stopColor="var(--dd-beam-core)" stopOpacity=".35" />
          <stop offset="1" stopColor="var(--dd-beam-core)" stopOpacity="0" />
        </linearGradient>
        <radialGradient
          id={`${uid}-lit`}
          gradientUnits="userSpaceOnUse"
          cx="50"
          cy="61"
          r="40"
          gradientTransform="translate(50 61) scale(1 .5) translate(-50 -61)"
        >
          <stop offset="0" stopColor="var(--dd-beam-core)" stopOpacity=".95" />
          <stop offset=".55" stopColor="var(--dd-beam)" stopOpacity=".5" />
          <stop offset="1" stopColor="var(--dd-beam)" stopOpacity=".12" />
        </radialGradient>
        <radialGradient id={`${uid}-bloom`}>
          <stop offset="0" stopColor="var(--dd-beam)" stopOpacity=".6" />
          <stop offset="1" stopColor="var(--dd-beam)" stopOpacity="0" />
        </radialGradient>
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
          {/* Signet, derrière la couverture : il pend sous le livre et se balance depuis le pli. */}
          <g className="dd-ribbon" style={{ transformOrigin: RIBBON_ORIGIN }}>
            <g ref={ribbonRef} style={{ transformOrigin: RIBBON_ORIGIN }}>
              <path d="M48.6 77L48.6 97L50 95L51.4 97L51.4 77Z" fill="#ff6a4d" />
            </g>
          </g>
          {/* Couverture (dépasse des pages) et son épaisseur. */}
          <path d={COVER} fill={`url(#${uid}-cover)`} />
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
          {/* Les pages s'allument (page qui tourne comprise), la lueur déborde du livre, le faisceau monte. */}
          <path className="dd-plit" d={`${PG_L}${PG_R}`} fill={`url(#${uid}-lit)`} />
          <ellipse className="dd-bloom" cx="50" cy="58" rx="48" ry="15" fill={`url(#${uid}-bloom)`} style={{ transformOrigin: '50px 58px' }} />
          <path className="dd-cone" d={CONE} fill={`url(#${uid}-beam)`} />
          <g className="dd-mote">
            <GrainPath g={MOTES} />
          </g>
          <g className="dd-mote" style={{ animationDelay: '-3s' }}>
            <GrainPath g={MOTES} />
          </g>
          <g ref={boostRef} opacity="0">
            <path d={CONE} fill={`url(#${uid}-boost)`} opacity=".55" />
            <ellipse cx="50" cy="58" rx="56" ry="20" fill={`url(#${uid}-bloom)`} />
          </g>
        </g>
      </g>
    </svg>
  );
}

export default DoodleBible;
