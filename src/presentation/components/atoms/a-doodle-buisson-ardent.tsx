'use client';

import { useEffect, useId, useImperativeHandle, useRef, type CSSProperties, type PointerEvent } from 'react';
import { cn } from '@/lib/utils';
import {
  clamp01,
  f1,
  grain,
  seeded,
  shadowGeom,
  svgId,
  type Grain,
} from '@/src/presentation/lib/doodle-art';
import { DoodleShadow, GrainPath, type DoodleArtProps } from '@/src/presentation/components/atoms/a-doodle-parts';

/** Repère de l'illustration : 100 × 128 unités (flammes en haut, ombre au sol en bas). */
export const BUISSON_VIEWBOX = '0 -6 100 128';
export const BUISSON_ASPECT = 100 / 128;

const SVGNS = 'http://www.w3.org/2000/svg';

/* ── Géométrie, calculée une fois (graine fixe) ─────────────────────────────────────────── */

const R = seeded(23);
const SHADOW = shadowGeom(R, 46, 116);
const FLAME_BASE = 74;

interface Flame {
  x: number;
  tri: string;
  light: Grain;
  dark: Grain;
  fd: number;
  dl: number;
  gd: number;
}

/** Flammes triangulaires `[x, demi-largeur, hauteur, décalage de la pointe]`. */
const FLAMES: Flame[] = (
  [
    [26, 8, 32, -1],
    [37, 12, 52, 0],
    [50, 14, 76, 1],
    [63, 12, 56, 1],
    [74, 8, 36, 2],
  ] as const
).map(([x, w, h, dx], k) => {
  const inside = (px: number, py: number) =>
    py <= 0 && py >= -h && Math.abs(px - dx * (-py / h)) < w * (1 + py / h);
  return {
    x,
    tri: `M${-w} 0L${dx} ${-h}L${w} 0Z`,
    light: grain(R, Math.round(h * 2.6), [-w, -h, w, 0], inside, () => 1, '#ffd2c2', 0.35, 0.55),
    dark: grain(
      R,
      Math.round(h * 2.2),
      [-w, -h, w, 0],
      inside,
      (_px, py) => clamp01(1 + py / (h * 0.55)),
      '#9e0f1c',
      0.4,
      0.6,
    ),
    fd: f1(0.45 + R() * 0.45),
    dl: f1(-R()),
    gd: f1(0.2 + k * 0.035),
  };
});

/** Buisson : union de cercles `[cx, cy, r]`. */
const BUSH: readonly (readonly [number, number, number])[] = [
  [26, 82, 13],
  [38, 73, 16],
  [54, 70, 18],
  [69, 76, 15],
  [78, 86, 11],
  [33, 90, 12],
  [48, 90, 14],
  [64, 90, 13],
];
const inBush = (x: number, y: number) => BUSH.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 < r * r);
const BUSH_BOX = [12, 52, 90, 104] as const;
/** Grain noir dans l'ombre (bas), grain rouge éclairé par le feu (haut), grain vif révélé au survol. */
const BUSH_DARK = grain(R, 2000, BUSH_BOX, inBush, (_x, y) => clamp01((y - 64) / 32) ** 1.1, '#000', 0.42, 0.7);
const BUSH_LIT = grain(R, 1100, BUSH_BOX, inBush, (_x, y) => clamp01(1 - (y - 54) / 24) ** 1.3, '#ff5a3c', 0.45, 0.9);
const BUSH_HOT = grain(R, 1500, BUSH_BOX, inBush, () => 1, '#ff9a52', 0.5, 1);

/** Étincelles en losange qui montent en boucle. */
const DIAMONDS = Array.from({ length: 6 }, () => {
  const x = f1(30 + R() * 40);
  const y = f1(10 + R() * 30);
  const s = f1(1.6 + R() * 1.4);
  return {
    d: `M${x} ${f1(y - s * 1.7)}l${s} ${f1(s * 1.7)}l${-s} ${f1(s * 1.7)}l${-s} ${f1(-s * 1.7)}z`,
    style: {
      '--d': `${f1(2 + R() * 2)}s`,
      '--dl': `${f1(-R() * 4)}s`,
      '--x': `${Math.round(-12 + R() * 24)}px`,
    } as CSSProperties,
  };
});

/* ── Composant ──────────────────────────────────────────────────────────────────────────── */

/**
 * Buisson ardent (spec 18 §4.4) : buisson granuleux d'où sortent des flammes triangulaires.
 * - Survol (souris) : les flammes se penchent vers le curseur, le grain s'avive de son côté.
 * - `trigger()` (clic) : embrasement — flammes plus hautes et plus jaunes, halo, losanges.
 */
export function DoodleBuissonArdent({ ref, still = false, enter = false }: DoodleArtProps) {
  const uid = svgId(useId());
  const svgRef = useRef<SVGSVGElement>(null);
  const fxRef = useRef<SVGGElement>(null);
  const auraRef = useRef<SVGEllipseElement>(null);
  const hotGradRef = useRef<SVGRadialGradientElement>(null);
  const hotMaskRef = useRef<SVGRectElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const surge = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const o: KeyframeAnimationOptions = { duration: 1700, easing: 'cubic-bezier(.3,.7,.3,1)' };
    svg.querySelectorAll('.dd-blow').forEach((g, i) =>
      g.animate(
        [
          { transform: 'scale(1,1)' },
          { transform: 'scale(1.18,1.65)', offset: 0.28 },
          { transform: 'scale(1.12,1.5)', offset: 0.6 },
          { transform: 'scale(1,1)' },
        ],
        { ...o, delay: i * 30 },
      ),
    );
    svg
      .querySelectorAll('.dd-hot')
      .forEach((h) => h.animate([{ opacity: 0 }, { opacity: 0.95, offset: 0.28 }, { opacity: 0.85, offset: 0.6 }, { opacity: 0 }], o));
    auraRef.current?.animate(
      [
        { opacity: 0, transform: 'scale(.6)' },
        { opacity: 1, transform: 'scale(1.3)', offset: 0.3 },
        { opacity: 0.75, transform: 'scale(1.2)', offset: 0.6 },
        { opacity: 0, transform: 'scale(.7)' },
      ],
      o,
    );
    for (let i = 0; i < 12; i++) timers.current.push(setTimeout(spark, i * 60));
  };

  /** Losange qui jaillit des flammes puis s'éteint. */
  const spark = () => {
    const fx = fxRef.current;
    if (!fx) return;
    const p = document.createElementNS(SVGNS, 'path');
    const x = 30 + Math.random() * 40;
    const y = 8 + Math.random() * 22;
    p.setAttribute('d', `M${f1(x)} ${f1(y - 2.6)}l1.6 2.6-1.6 2.6-1.6-2.6z`);
    p.setAttribute('fill', '#ff6a4d');
    fx.append(p);
    const dir = Math.random() < 0.5 ? -1 : 1;
    const dx = dir * (12 + Math.random() * 22);
    const dy = -(18 + Math.random() * 26);
    p.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${f1(dx)}px,${f1(dy)}px)`, opacity: 0 }], {
      duration: 800 * (0.8 + Math.random() * 0.4),
      easing: 'cubic-bezier(.2,.7,.3,1)',
    }).onfinish = () => p.remove();
  };

  useImperativeHandle(ref, () => ({ trigger: () => !still && surge() }), [still]);

  /** Survol : flammes tournées vers le curseur (plus fort quand il est proche), grain avivé. */
  const heat = (clientX: number | null, clientY = 0) => {
    const svg = svgRef.current;
    if (!svg) return;
    const leans = svg.querySelectorAll<SVGGElement>('.dd-lean');
    if (clientX === null) {
      leans.forEach((g) => (g.style.transform = ''));
      hotMaskRef.current?.setAttribute('opacity', '0');
      return;
    }
    const m = svg.getScreenCTM();
    if (!m) return;
    const pt = new DOMPoint(clientX, clientY).matrixTransform(m.inverse());
    leans.forEach((g) => {
      const dx = pt.x - Number(g.dataset.x);
      const dy = pt.y - (FLAME_BASE - 30);
      const k = clamp01(1 - Math.hypot(dx, dy) / 140);
      const a = Math.max(-24, Math.min(24, (Math.atan2(dx, -dy) * 180) / Math.PI));
      g.style.transform = `rotate(${f1(a * 0.6 * k)}deg) scale(1,${f1(1 + 0.2 * k)})`;
    });
    hotGradRef.current?.setAttribute('cx', String(f1(pt.x)));
    hotGradRef.current?.setAttribute('cy', String(f1(pt.y)));
    hotMaskRef.current?.setAttribute('opacity', String(f1(clamp01(1 - Math.hypot(pt.x - 50, pt.y - 80) / 90))));
  };

  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (still || e.pointerType !== 'mouse') return;
    heat(e.clientX, e.clientY);
  };

  return (
    <svg
      ref={svgRef}
      className={cn('dd-art', enter && 'dd-enter', still && 'dd-still')}
      viewBox={BUISSON_VIEWBOX}
      preserveAspectRatio="xMinYMid meet"
      aria-hidden="true"
      onPointerMove={onPointerMove}
      onPointerLeave={() => heat(null)}
    >
      <defs>
        <linearGradient id={`${uid}-fl`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#e3202b" />
          <stop offset="1" stopColor="#ff7a55" />
        </linearGradient>
        <linearGradient id={`${uid}-hot`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ff5a1a" />
          <stop offset=".55" stopColor="#ffb02e" />
          <stop offset="1" stopColor="#ffe46a" />
        </linearGradient>
        <linearGradient id={`${uid}-bush`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f7a50" />
          <stop offset="1" stopColor="#0c2419" />
        </linearGradient>
        <radialGradient id={`${uid}-aura`}>
          <stop offset="0" stopColor="#ffd23d" stopOpacity=".85" />
          <stop offset=".5" stopColor="#ff7a1a" stopOpacity=".4" />
          <stop offset="1" stopColor="#ff4a14" stopOpacity="0" />
        </radialGradient>
        <radialGradient ref={hotGradRef} id={`${uid}-hg`} gradientUnits="userSpaceOnUse" cx="50" cy="60" r="24">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <mask id={`${uid}-hm`} maskUnits="userSpaceOnUse" x="-10" y="-60" width="120" height="190">
          <rect ref={hotMaskRef} x="-10" y="-60" width="120" height="190" fill={`url(#${uid}-hg)`} opacity="0" />
        </mask>
      </defs>

      <DoodleShadow s={SHADOW} />

      <g className="dd-float">
          <ellipse
            ref={auraRef}
            cx="50"
            cy="44"
            rx="62"
            ry="60"
            fill={`url(#${uid}-aura)`}
            opacity="0"
            style={{ transformOrigin: '50px 60px' }}
          />
          {FLAMES.map((f) => (
            <g key={f.x} transform={`translate(${f.x} ${FLAME_BASE})`}>
              <g className="dd-lean" data-x={f.x}>
                <g className="dd-blow">
                  <g className="dd-ignite" style={{ '--gd': `${f.gd}s` } as CSSProperties}>
                    <g className="dd-spike" style={{ '--fd': `${f.fd}s`, '--dl': `${f.dl}s` } as CSSProperties}>
                      <path d={f.tri} fill={`url(#${uid}-fl)`} />
                      <path className="dd-hot" d={f.tri} fill={`url(#${uid}-hot)`} opacity="0" />
                      <GrainPath g={f.light} />
                      <GrainPath g={f.dark} />
                    </g>
                  </g>
                </g>
              </g>
            </g>
          ))}
          <g fill={`url(#${uid}-bush)`}>
            {BUSH.map(([cx, cy, r]) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
            ))}
          </g>
          <GrainPath g={BUSH_DARK} />
          <GrainPath g={BUSH_LIT} />
          <g mask={`url(#${uid}-hm)`}>
            <GrainPath g={BUSH_HOT} />
          </g>
      </g>

      {DIAMONDS.map((d) => (
        <path key={d.d} className="dd-rise" d={d.d} fill="#ff6a4d" style={d.style} />
      ))}
      <g ref={fxRef} />
    </svg>
  );
}

export default DoodleBuissonArdent;
