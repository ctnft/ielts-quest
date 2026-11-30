import { PATH_LEGS, TERRAIN, type TilePoint } from "@/lib/world-map";
import { TILE } from "./MapScenery";

const center = (p: TilePoint) => `${p.x * TILE + TILE / 2},${p.y * TILE + TILE / 2}`;
const c = (name: string) => `var(--map-${name})`;

type Crossing = TilePoint & { horizontal: boolean };

/** Tiles where a path leg crosses water (ocean or river) — these get bridges. */
function findCrossings(): Crossing[] {
  const seen = new Set<string>();
  const crossings: Crossing[] = [];
  for (const leg of PATH_LEGS) {
    for (let i = 0; i < leg.length - 1; i++) {
      const a = leg[i];
      const b = leg[i + 1];
      const horizontal = a.y === b.y;
      const steps = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
      for (let s = 0; s <= steps; s++) {
        const x = a.x + Math.sign(b.x - a.x) * s;
        const y = a.y + Math.sign(b.y - a.y) * s;
        const t = TERRAIN[y]?.[x];
        const key = `${x},${y}`;
        if ((t === "~" || t === "r") && !seen.has(key)) {
          seen.add(key);
          crossings.push({ x, y, horizontal });
        }
      }
    }
  }
  return crossings;
}

const CROSSINGS = findCrossings();

function Bridge({ x, y, horizontal }: Crossing) {
  const X = x * TILE;
  const Y = y * TILE;
  if (horizontal) {
    return (
      <g>
        <rect x={X} y={Y + 7} width={TILE} height={18} style={{ fill: c("wood") }} />
        {[0, 8, 16, 24].map((dx) => (
          <rect key={dx} x={X + dx} y={Y + 7} width={2} height={18} style={{ fill: c("wood-dark") }} />
        ))}
        <rect x={X} y={Y + 5} width={TILE} height={3} style={{ fill: c("wood-dark") }} />
        <rect x={X} y={Y + 24} width={TILE} height={3} style={{ fill: c("wood-dark") }} />
      </g>
    );
  }
  return (
    <g>
      <rect x={X + 7} y={Y} width={18} height={TILE} style={{ fill: c("wood") }} />
      {[0, 8, 16, 24].map((dy) => (
        <rect key={dy} x={X + 7} y={Y + dy} width={18} height={2} style={{ fill: c("wood-dark") }} />
      ))}
      <rect x={X + 5} y={Y} width={3} height={TILE} style={{ fill: c("wood-dark") }} />
      <rect x={X + 24} y={Y} width={3} height={TILE} style={{ fill: c("wood-dark") }} />
    </g>
  );
}

/**
 * The dotted travel route. Legs up to `completedLegs` are drawn as a solid gold trail,
 * the rest as a dotted path still to explore.
 */
export function WorldPath({ completedLegs }: { completedLegs: number }) {
  return (
    <g>
      {CROSSINGS.map((crossing) => (
        <Bridge key={`${crossing.x},${crossing.y}`} {...crossing} />
      ))}
      {PATH_LEGS.map((leg, index) => {
        const points = leg.map(center).join(" ");
        const done = index < completedLegs;
        return (
          <g key={index}>
            <polyline
              points={points}
              fill="none"
              strokeLinejoin="miter"
              strokeLinecap="square"
              strokeWidth={14}
              style={{ stroke: c("path"), opacity: 0.55 }}
            />
            <polyline
              points={points}
              fill="none"
              strokeLinejoin="miter"
              strokeLinecap="butt"
              strokeWidth={done ? 6 : 5}
              strokeDasharray={done ? "10 6" : "6 10"}
              style={{ stroke: done ? c("path-done") : c("path-dot") }}
            />
          </g>
        );
      })}
    </g>
  );
}
