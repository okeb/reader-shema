import { cn } from '@/lib/utils';
import type { Place } from '@/src/shared/constants/places';
import { COAST, DEAD_SEA, LAKE, MAP_POINTS, RIVER, type LonLat } from '@/src/shared/constants/places-geo';

const WIDTH = 330;

/** Petite carte d'un lieu (spec 53) : le lieu en orange, quelques repères et l'eau. Tracée ici, sans réseau. */
export function PlaceMap({ place, title }: { place: Place; title: string }) {
  if (!place.map) return null;
  const [west, south, east, north] = place.map;
  const k = Math.cos((((south + north) / 2) * Math.PI) / 180);
  const scale = WIDTH / ((east - west) * k);
  const height = Math.round((north - south) * scale);
  const xy = ([lon, lat]: LonLat) => [(lon - west) * k * scale, (north - lat) * scale] as const;
  const path = (line: readonly LonLat[]) => `M${line.map((p) => xy(p).map((n) => n.toFixed(1)).join(' ')).join('L')}`;
  const inside = ([lon, lat]: LonLat) => lon > west && lon < east && lat > south && lat < north;
  const points = place.points ?? [];
  const main = place.water ? 0 : (place.sites ?? 1);
  const water = 'fill-[#2e5a75]';
  const [lakeX, lakeY] = xy([35.59, 32.815]);
  const small = height > 0 && east - west > 0.9;
  // Échelle : un trait de longueur ronde, un cinquième de la largeur environ.
  const km = (n: number) => (n / 111.32) * scale;
  const step = [1, 2, 5, 10, 20, 50].findLast((n) => km(n) < WIDTH / 4) ?? 1;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${height}`}
      role="img"
      aria-label={`Carte : ${title}`}
      className="block w-full rounded-[14px] bg-foreground/[0.06] font-sans"
    >
      <path d={`${path(COAST)}L-60 -60L-60 ${height + 60}Z`} className={water} />
      <path
        d={path(RIVER)}
        fill="none"
        strokeWidth={place.water === 'river' ? 3.5 : 2}
        strokeLinejoin="round"
        className={place.water === 'river' ? 'stroke-primary' : 'stroke-[#4f86a6]'}
      />
      <path d={`${path(LAKE)}Z`} className={place.water === 'lake' ? 'fill-[#4b8db3]' : water} />
      <path d={`${path(DEAD_SEA)}Z`} className={water} />
      {inside([35.59, 32.815]) && !small && (
        <text x={lakeX} y={lakeY} textAnchor="middle" className="fill-foreground text-[12px] italic">
          <tspan x={lakeX}>Mer de</tspan>
          <tspan x={lakeX} dy="15">
            Galilée
          </tspan>
        </text>
      )}
      {place.water === 'river' && (
        <>
          <text x={lakeX + 14} y={lakeY + 4} className="fill-foreground text-[12px] italic">Mer de Galilée</text>
          <text x={xy([35.62, 31.6])[0]} y={xy([35.6, 31.6])[1]} className="fill-foreground text-[12px] italic">Mer Morte</text>
        </>
      )}
      {points.map((id, i) => {
        const p = MAP_POINTS[id];
        const [x, y] = xy(p.at);
        const on = i < main;
        const dx = p.side === 'r' ? 10 : p.side === 'l' ? -10 : 0;
        const dy = p.side === 't' ? -11 : p.side === 'b' ? 20 : 4;
        return (
          <g key={id}>
            <circle cx={x} cy={y} r={on ? 6 : 3.5} className={on ? 'fill-primary' : 'fill-muted-foreground'} />
            <text
              x={x + dx}
              y={y + dy}
              textAnchor={p.side === 'r' ? 'start' : p.side === 'l' ? 'end' : 'middle'}
              className={cn('fill-foreground', on ? 'text-[14px] font-bold' : 'text-[12px] font-medium')}
            >
              {p.label}
            </text>
          </g>
        );
      })}
      <g className="stroke-muted-foreground" strokeWidth="1.5">
        <path d={`M${WIDTH - 12} ${height - 12}h-${km(step).toFixed(1)}`} />
      </g>
      <text x={WIDTH - 12} y={height - 18} textAnchor="end" className="fill-muted-foreground text-[11px]">
        {step} km
      </text>
    </svg>
  );
}

export default PlaceMap;
