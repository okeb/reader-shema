/**
 * Petits schémas au trait des réglages de lecture (spec 51, « Schémas des options ») : une page
 * sombre où le texte est figuré par des barres grises arrondies, trois points et un filet en haut.
 * Ils montrent l'effet d'un choix d'un coup d'œil. Décoratifs : le nom de l'option reste écrit.
 */

export type SchemaKind =
  | 'theme'
  | 'lineHeight'
  | 'measure'
  | 'tint'
  | 'layout'
  | 'columns'
  | 'crossRefs'
  | 'audio'
  | 'revisions';

const W = 64;
const H = 44;
/** Zone du « texte », sous la barre de fenêtre. */
const TOP = 13;
const BOTTOM = H - 5;
const LEFT = 7;
const RIGHT = W - 7;

/** Largeurs de lignes, fixes pour que les schémas d'un même réglage se comparent. */
const LINE_WIDTHS = [1, 0.86, 0.94, 0.7, 0.9, 0.62, 0.88];

type Palette = { page: string; frame: string; chrome: string; bar: string; barSoft: string };
const DARK: Palette = {
  page: '#141414',
  frame: 'rgba(255,255,255,0.10)',
  chrome: '#5a5a5a',
  bar: '#8f8f8f',
  barSoft: '#5f5f5f',
};
const LIGHT: Palette = {
  page: '#f3f0ea',
  frame: 'rgba(0,0,0,0.12)',
  chrome: '#b9b4ab',
  bar: '#6f6a62',
  barSoft: '#a7a198',
};
const SEPIA: Palette = {
  page: '#2a2218',
  frame: 'rgba(255,220,170,0.14)',
  chrome: '#6e5b40',
  bar: '#c2a676',
  barSoft: '#7d6747',
};

function Bar({ x, y, w, color, h = 2.4 }: { x: number; y: number; w: number; color: string; h?: number }) {
  return <rect x={x} y={y} width={Math.max(2, w)} height={h} rx={h / 2} fill={color} />;
}

/** Fenêtre : fond, cadre, trois points et filet, comme la maquette. */
function Frame({ p, children, clipId }: { p: Palette; children: React.ReactNode; clipId?: string }) {
  return (
    <>
      <rect x={0.5} y={0.5} width={W - 1} height={H - 1} rx={6} fill={p.page} stroke={p.frame} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={6 + i * 3.6} cy={5.2} r={1.05} fill={p.chrome} />
      ))}
      <rect x={4} y={9} width={W - 8} height={0.6} fill={p.frame} />
      {clipId ? <g clipPath={`url(#${clipId})`}>{children}</g> : children}
    </>
  );
}

/** Lignes de texte dans une colonne [x0, x1], à partir de y, espacées de `gap`. */
function Lines({
  x0 = LEFT,
  x1 = RIGHT,
  y = TOP + 1,
  gap = 5,
  count,
  p,
  offset = 0,
}: {
  x0?: number;
  x1?: number;
  y?: number;
  gap?: number;
  count?: number;
  p: Palette;
  offset?: number;
}) {
  const n = count ?? Math.max(1, Math.floor((BOTTOM - y) / gap) + 1);
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <Bar
          key={i}
          x={x0}
          y={y + i * gap}
          w={(x1 - x0) * LINE_WIDTHS[(i + offset) % LINE_WIDTHS.length]}
          color={i === 0 && offset === 0 ? p.bar : p.barSoft}
        />
      ))}
    </>
  );
}

/** Repère dans la couleur d'accent (renvoi, audio, verset révisé). */
function Mark({ kind, x, y }: { kind: 'crossRefs' | 'audio' | 'revisions'; x: number; y: number }) {
  if (kind === 'audio') {
    // Petit haut-parleur.
    return (
      <g className="fill-primary">
        <rect x={x} y={y + 0.5} width={1.3} height={1.6} />
        <path d={`M${x + 1.3} ${y + 0.5} L${x + 3} ${y - 0.6} V${y + 3.2} L${x + 1.3} ${y + 2.1} Z`} />
      </g>
    );
  }
  if (kind === 'revisions') {
    // Losange.
    return (
      <path
        className="fill-primary"
        d={`M${x + 1.5} ${y - 0.4} L${x + 3} ${y + 1.2} L${x + 1.5} ${y + 2.8} L${x} ${y + 1.2} Z`}
      />
    );
  }
  // Renvoi : petite lettre en exposant, figurée par un point.
  return <circle className="fill-primary" cx={x + 1.2} cy={y + 0.2} r={1.15} />;
}

/** Trois lignes avec repères : partout, seulement sur la ligne sélectionnée, ou aucun. */
function Marks({ kind, value, p }: { kind: 'crossRefs' | 'audio' | 'revisions'; value: string; p: Palette }) {
  const rows = [TOP + 2, TOP + 9, TOP + 16, TOP + 23];
  const selected = 1;
  return (
    <>
      {value === 'selection' && (
        <rect x={LEFT - 2.5} y={rows[selected] - 2.2} width={RIGHT - LEFT + 5} height={6.8} rx={2} className="fill-primary/20" />
      )}
      {rows.map((y, i) => {
        const w = (RIGHT - LEFT - 6) * LINE_WIDTHS[i];
        const show = value === 'always' || (value === 'selection' && i === selected);
        return (
          <g key={i}>
            <Bar x={LEFT} y={y} w={w} color={i === selected && value === 'selection' ? p.bar : p.barSoft} />
            {show && <Mark kind={kind} x={LEFT + w + 1.6} y={y - 0.2} />}
          </g>
        );
      })}
    </>
  );
}

/**
 * Schéma d'une option. `kind` désigne le réglage, `value` la clé de l'option (ex. `'tight'`).
 */
export function OptionSchema({ kind, value }: { kind: SchemaKind; value: string | number }) {
  const v = String(value);
  const clipId = `schema-${kind}-${v}`;
  let content: React.ReactNode;
  let p = DARK;

  switch (kind) {
    case 'theme': {
      if (v === 'light') p = LIGHT;
      if (v === 'system') {
        // Moitié claire, moitié sombre, coupée en diagonale.
        return (
          <svg viewBox={`0 0 ${W} ${H}`} aria-hidden className="h-full w-full">
            <defs>
              <clipPath id={`${clipId}-l`}>
                <path d={`M0 0 H${W * 0.62} L${W * 0.38} ${H} H0 Z`} />
              </clipPath>
            </defs>
            <Frame p={DARK}>
              <Lines p={DARK} gap={6} />
            </Frame>
            <g clipPath={`url(#${clipId}-l)`}>
              <Frame p={LIGHT}>
                <Lines p={LIGHT} gap={6} />
              </Frame>
            </g>
          </svg>
        );
      }
      content = <Lines p={p} gap={6} />;
      break;
    }
    case 'lineHeight': {
      const gap = { tight: 4, normal: 5.2, relaxed: 6.6, loose: 8.4 }[v] ?? 5.2;
      content = <Lines p={p} gap={gap} />;
      break;
    }
    case 'measure': {
      const ratio = { narrow: 0.42, normal: 0.6, wide: 0.78, full: 0.92 }[v] ?? 0.6;
      const w = (W - 4) * ratio;
      const x0 = (W - w) / 2;
      content = <Lines p={p} x0={x0} x1={x0 + w} gap={5.2} />;
      break;
    }
    case 'tint': {
      if (v === 'sepia') p = SEPIA;
      content = <Lines p={p} gap={5.6} />;
      break;
    }
    case 'layout': {
      if (v === 'plain') {
        content = <Lines p={p} gap={5.2} />;
      } else if (v === 'verses') {
        // Un verset par ligne, numéro en tête, petit écart entre versets.
        const rows = [TOP + 1, TOP + 7.5, TOP + 14, TOP + 20.5];
        content = rows.map((y, i) => (
          <g key={i}>
            <circle cx={LEFT + 1} cy={y + 1.2} r={1.1} className="fill-primary" />
            <Bar x={LEFT + 4} y={y} w={(RIGHT - LEFT - 4) * LINE_WIDTHS[(i + 2) % 7]} color={p.barSoft} />
          </g>
        ));
      } else {
        // Paragraphe : lignes pleines, numéros de verset glissés dans le texte.
        content = (
          <>
            <Lines p={p} gap={5.2} />
            {[
              [LEFT + 0.6, TOP + 2.2],
              [LEFT + 30, TOP + 7.4],
              [LEFT + 14, TOP + 17.8],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r={1.1} className="fill-primary" />
            ))}
          </>
        );
      }
      break;
    }
    case 'columns': {
      const n = Number(v) || 1;
      const gutter = 4;
      const colW = (RIGHT - LEFT - gutter * (n - 1)) / n;
      content = Array.from({ length: n }, (_, c) => {
        const x0 = LEFT + c * (colW + gutter);
        return (
          <g key={c}>
            {c > 0 && <rect x={x0 - gutter / 2 - 0.3} y={TOP} width={0.6} height={BOTTOM - TOP + 2} fill={p.frame} />}
            <Lines p={p} x0={x0} x1={x0 + colW} gap={5.2} offset={c * 2} />
          </g>
        );
      });
      break;
    }
    case 'crossRefs':
    case 'audio':
    case 'revisions':
      content = <Marks kind={kind} value={v} p={p} />;
      break;
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden className="h-full w-full">
      <defs>
        <clipPath id={clipId}>
          <rect x={2} y={10} width={W - 4} height={H - 12} />
        </clipPath>
      </defs>
      <Frame p={p} clipId={clipId}>
        {content}
      </Frame>
    </svg>
  );
}

export default OptionSchema;
