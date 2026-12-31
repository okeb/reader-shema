'use client';

import { useImperativeHandle, useId, useRef, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import { clamp01, f1, grain, seeded, shadowGeom, svgId, type Grain } from '@/src/presentation/lib/doodle-art';
import { DoodleShadow, GrainPath, type DoodleArtProps } from '@/src/presentation/components/atoms/a-doodle-parts';

/** Repère de l'illustration : 100 × 106 unités (flammes en haut, socle posé au sol en bas). */
// Marge autour du dessin (2026-12-31) : la ménorah remplissait tout son cadre et paraissait plus
// grande que les autres doodles ; elle occupe maintenant environ 80 % de la hauteur.
export const MENORAH_VIEWBOX = '-14 -12 128 134';
export const MENORAH_ASPECT = 128 / 134;

const SVGNS = 'http://www.w3.org/2000/svg';

/* ── Géométrie, calculée une fois (graine fixe) ─────────────────────────────────────────── */

const R = seeded(41);
const CX = 50;
/** Hauteur des sept lampes (sommet des branches) et du sol. */
const TOP = 34;
const GROUND = 102;
const CUP = 30.4;
/** Rayons des trois branches en arc, de part et d'autre de la tige. */
const ARCS = [11, 22, 33] as const;
const KNOPS = [45, 56, 67, 80] as const;

/** Ombre de contact : la ménorah est posée, l'ombre ne respire pas. */
const SHADOW = { ...shadowGeom(R, 30, GROUND + 0.5, 3.6), coreRx: f1(30 * 0.62) };

const BODY = `${ARCS.map((r) => `M${CX - r} ${TOP}A${r} ${r} 0 0 0 ${CX + r} ${TOP}`).join('')}M${CX} ${TOP}V91`;
const inBody = (x: number, y: number) =>
  (y >= TOP && ARCS.some((r) => Math.abs(Math.hypot(x - CX, y - TOP) - r) < 1.6)) ||
  (Math.abs(x - CX) < 1.6 && y > TOP && y < 91) ||
  KNOPS.some((k) => ((x - CX) / 2.8) ** 2 + ((y - k) / 1.7) ** 2 < 1) ||
  (y >= 88 && y < 91 && Math.abs(x - CX) < 5) ||
  (y >= 90.5 && y < 96 && x > 40 && x < 60) ||
  (y >= 96 && y < GROUND && x > 33 && x < 67);
const BODY_BOX = [15, TOP - 1, 85, GROUND] as const;
/** Grain noir dans le bas (ombre), grain clair en haut (éclairé par les flammes). */
const BODY_DARK = grain(R, 1300, BODY_BOX, inBody, (_x, y) => clamp01((y - 40) / 60) + 0.12, '#000', 0.38, 0.7);
const BODY_LIT = grain(R, 450, BODY_BOX, inBody, (_x, y) => clamp01(1 - (y - TOP) / 34), '#fff3c4', 0.35, 0.75);

interface Lamp {
  x: number;
  /** Rang depuis le centre (0 = lampe centrale, 3 = extrémités) : ordre d'allumage et de l'huile. */
  ord: number;
  cup: string;
  tri: string;
  light: Grain;
  dark: Grain;
  fd: number;
  dl: number;
  gl: number;
}

/** Sept lampes : une au centre, trois de chaque côté. */
const LAMPS: Lamp[] = [-33, -22, -11, 0, 11, 22, 33].map((d) => {
  const x = CX + d;
  const ord = Math.abs(d) / 11;
  const h = d === 0 ? 21 : 18.5;
  const w = 3.2;
  const dx = f1(R() * 0.8 - 0.4);
  const inside = (px: number, py: number) =>
    py <= 0 && py >= -h && Math.abs(px - dx * (-py / h)) < w * (1 + py / h);
  return {
    x,
    ord,
    // Coupe en fleur d'amandier (Exode 25:33).
    cup: `M${f1(x - 3.6)} ${CUP}Q${x} 29.2 ${f1(x + 3.6)} ${CUP}L${f1(x + 1.9)} 34.6Q${x} 35.6 ${f1(x - 1.9)} 34.6Z`,
    tri: `M${-w} 0L${dx} ${-h}L${w} 0Z`,
    light: grain(R, Math.round(h * w * 0.9), [-w, -h, w, 0], inside, () => 1, '#ffd2c2', 0.35, 0.55),
    dark: grain(R, Math.round(h * w * 0.6), [-w, -h, w, 0], inside, (_px, py) => clamp01(1 + py / (h * 0.55)), '#9e0f1c', 0.4, 0.6),
    fd: f1(0.4 + R() * 0.4),
    dl: f1(-R()),
    gl: f1(-R() * 2),
  };
});

/** Étincelles en losange qui montent en boucle au-dessus des flammes. */
const DIAMONDS = Array.from({ length: 4 }, () => {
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

/** Délai d'allumage à l'entrée : la lampe centrale, puis les paires vers l'extérieur. */
const enterDelay = (ord: number) => `${f1(0.3 + ord * 0.16)}s`;

/** Huile versée : une lampe par rang toutes les `STEP` ms, chute de `FALL` ms, flamme ravivée `LIFT` ms. */
const STEP = 280;
const FALL = 560;
const LIFT = 1000;
const inOut = (frames: Keyframe[]): Keyframe[] => frames.map((k) => ({ easing: 'ease-in-out', ...k }));

/* ── Composant ──────────────────────────────────────────────────────────────────────────── */

/**
 * Ménorah du Temple (spec 18 §4.4) : sept lampes sur des branches en arc, posée au sol sur un socle.
 * - Repos : flammes jaunes qui vacillent, lueur autour de chaque lampe, halo commun qui respire.
 * - `trigger()` (clic) : huile versée — une goutte tombe dans chaque lampe, du centre vers
 *   l'extérieur, et chaque flamme se ravive en la recevant. Les lampes ne s'éteignent jamais.
 */
export function DoodleMenorah({ ref, still = false, enter = false }: DoodleArtProps) {
  const uid = svgId(useId());
  const svgRef = useRef<SVGSVGElement>(null);
  const oilRef = useRef<SVGGElement>(null);
  const auraRef = useRef<SVGEllipseElement>(null);
  const haloRef = useRef<SVGGElement>(null);

  const pourOil = () => {
    const svg = svgRef.current;
    const box = oilRef.current;
    if (!svg || !box) return;
    LAMPS.forEach(({ x, ord }) => {
      const land = ord * STEP + FALL;
      const total = land + LIFT;
      const k = (t: number) => t / total;

      // La goutte : larme dorée, chute accélérée, disparaît dans la coupe (dessinée par-dessus).
      const drop = document.createElementNS(SVGNS, 'g');
      drop.setAttribute('transform', `translate(${f1(x + 1.6)} 0) scale(1.5)`);
      drop.innerHTML =
        `<g><path d="M0 -2.6Q1.7 -.2 1.7 .9A1.7 1.7 0 0 1 -1.7 .9Q-1.7 -.2 0 -2.6Z" fill="url(#${uid}-oil)"/>` +
        `<circle cx="-.6" cy=".6" r=".45" fill="#fff8dc" opacity=".9"/></g>`;
      box.append(drop);
      const fall = land + 40;
      (drop.firstElementChild as SVGGElement)
        .animate(
          [
            { transform: 'translateY(-6px)', opacity: 0 },
            { transform: 'translateY(-6px)', opacity: 0, offset: (ord * STEP) / fall },
            { transform: 'translateY(-4px)', opacity: 1, offset: (ord * STEP + 90) / fall, easing: 'cubic-bezier(.5,0,1,.6)' },
            { transform: 'translateY(20.4px)', opacity: 1, offset: land / fall },
            { transform: 'translateY(21px)', opacity: 0 },
          ],
          { duration: fall },
        )
        .onfinish = () => drop.remove();

      // La flamme se ravive : elle s'élève, s'élargit un peu, puis revient ; sa lueur grandit.
      svg.querySelector(`.dd-blow[data-x="${x}"]`)?.animate(
        inOut([
          { transform: 'scale(1,1)' },
          { transform: 'scale(1,1)', offset: k(land) },
          { transform: 'scale(1.18,1.45)', offset: k(land + 200) },
          { transform: 'scale(1.06,1.15)', offset: k(land + 560) },
          { transform: 'scale(1,1)' },
        ]),
        { duration: total },
      );
      svg.querySelector(`.dd-lamp[data-x="${x}"]`)?.animate(
        inOut([
          { transform: 'scale(1)' },
          { transform: 'scale(1)', offset: k(land) },
          { transform: 'scale(1.4)', offset: k(land + 220) },
          { transform: 'scale(1)' },
        ]),
        { duration: total },
      );
    });

    // Une fois la dernière paire ravivée, le halo s'élargit puis s'apaise.
    const last = 3 * STEP + FALL;
    const T = last + 1400;
    auraRef.current?.animate(
      [
        { opacity: 0, transform: 'scale(.7)' },
        { opacity: 0, transform: 'scale(.7)', offset: (last - 150) / T },
        { opacity: 0.7, transform: 'scale(1.2)', offset: (last + 300) / T },
        { opacity: 0, transform: 'scale(1.05)' },
      ],
      { duration: T },
    );
    haloRef.current?.animate(
      inOut([
        { transform: 'scale(1)' },
        { transform: 'scale(1)', offset: (last - 150) / T },
        { transform: 'scale(1.25)', offset: (last + 350) / T },
        { transform: 'scale(1)' },
      ]),
      { duration: T },
    );
  };

  useImperativeHandle(ref, () => ({ trigger: () => !still && pourOil() }), [still]);

  return (
    <svg
      ref={svgRef}
      className={cn('dd-art', enter && 'dd-enter', still && 'dd-still')}
      viewBox={MENORAH_VIEWBOX}
      preserveAspectRatio="xMinYMid meet"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-brass`} gradientUnits="userSpaceOnUse" x1="0" y1="12" x2="0" y2="97">
          <stop offset="0" stopColor="#f6cf6a" />
          <stop offset=".5" stopColor="#c98e2a" />
          <stop offset="1" stopColor="#5e3a0c" />
        </linearGradient>
        <linearGradient id={`${uid}-fl`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#e3202b" />
          <stop offset="1" stopColor="#ff7a55" />
        </linearGradient>
        <linearGradient id={`${uid}-hot`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ff5a1a" />
          <stop offset=".55" stopColor="#ffb02e" />
          <stop offset="1" stopColor="#ffe46a" />
        </linearGradient>
        <linearGradient id={`${uid}-oil`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9a0" />
          <stop offset=".5" stopColor="#f2b631" />
          <stop offset="1" stopColor="#b9780f" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`}>
          <stop offset="0" stopColor="#fff0a8" stopOpacity=".95" />
          <stop offset=".35" stopColor="#ffc23a" stopOpacity=".6" />
          <stop offset=".7" stopColor="#ff8a1f" stopOpacity=".18" />
          <stop offset="1" stopColor="#ff8a1f" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-halo`}>
          <stop offset="0" stopColor="#ffd25a" stopOpacity=".55" />
          <stop offset=".55" stopColor="#ffa62b" stopOpacity=".22" />
          <stop offset="1" stopColor="#ff8a1f" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-aura`}>
          <stop offset="0" stopColor="#ffd23d" stopOpacity=".85" />
          <stop offset=".5" stopColor="#ff7a1a" stopOpacity=".4" />
          <stop offset="1" stopColor="#ff4a14" stopOpacity="0" />
        </radialGradient>
      </defs>

      <DoodleShadow s={SHADOW} grounded />

      <ellipse
        ref={auraRef}
        cx="50"
        cy="22"
        rx="54"
        ry="28"
        fill={`url(#${uid}-aura)`}
        opacity="0"
        style={{ transformOrigin: '50px 30px' }}
      />
      <g ref={haloRef} className="dd-mhalo" style={{ transformOrigin: '50px 22px' }}>
        <ellipse className="dd-mhalo-b" cx="50" cy="20" rx="50" ry="24" fill={`url(#${uid}-halo)`} />
      </g>

      {/* Corps : branches en arc, tige, nœuds, socle à deux marches. */}
      <path d={BODY} stroke={`url(#${uid}-brass)`} strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <g fill={`url(#${uid}-brass)`}>
        {KNOPS.map((y) => (
          <ellipse key={y} cx="50" cy={y} rx="2.8" ry="1.7" />
        ))}
        <path d="M47 88L53 88L55 91L45 91Z" />
        <rect x="40" y="90.5" width="20" height="5.5" rx="1" />
        <rect x="33" y="96" width="34" height="6" rx="1.2" />
      </g>
      <GrainPath g={BODY_DARK} />
      <GrainPath g={BODY_LIT} />

      {/* Lueurs sous toutes les flammes (sinon chaque lueur ternirait la flamme voisine). */}
      {LAMPS.map((l) => (
        <g
          key={`glow-${l.x}`}
          className="dd-lamp"
          data-x={l.x}
          style={{ '--gd': enterDelay(l.ord), transformOrigin: `${l.x}px 24px` } as CSSProperties}
        >
          <ellipse
            className="dd-lglow"
            cx={l.x}
            cy="20"
            rx="10"
            ry="15"
            fill={`url(#${uid}-glow)`}
            style={{ '--gl': `${l.gl}s` } as CSSProperties}
          />
        </g>
      ))}

      {/* Gouttes d'huile (clic) : sous les coupes, pour qu'elles y disparaissent. */}
      <g ref={oilRef} />

      {LAMPS.map((l) => (
        <g key={l.x}>
          <path d={l.cup} fill={`url(#${uid}-brass)`} />
          <g transform={`translate(${l.x} ${CUP})`}>
            <g className="dd-blow" data-x={l.x}>
              <g className="dd-ignite" style={{ '--gd': enterDelay(l.ord) } as CSSProperties}>
                <g className="dd-spike" style={{ '--fd': `${l.fd}s`, '--dl': `${l.dl}s` } as CSSProperties}>
                  <path d={l.tri} fill={`url(#${uid}-fl)`} />
                  <path d={l.tri} fill={`url(#${uid}-hot)`} opacity=".9" />
                  <GrainPath g={l.light} />
                  <GrainPath g={l.dark} />
                </g>
              </g>
            </g>
          </g>
        </g>
      ))}

      {DIAMONDS.map((d) => (
        <path key={d.d} className="dd-rise" d={d.d} fill="#ff6a4d" style={d.style} />
      ))}
    </svg>
  );
}

export default DoodleMenorah;
