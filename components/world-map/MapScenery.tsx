import { MAP_COLS, MAP_ROWS, TERRAIN } from "@/lib/world-map";

/** Size of one terrain tile in SVG units. The map viewBox is 960 × 544. */
export const TILE = 32;
export const MAP_WIDTH = MAP_COLS * TILE;
export const MAP_HEIGHT = MAP_ROWS * TILE;

const c = (name: string) => ({ fill: `var(--map-${name})` });

function terrainAt(x: number, y: number): string {
  return TERRAIN[y]?.[x] ?? "~";
}

const isWater = (t: string) => t === "~";

function Tile({ t, x, y }: { t: string; x: number; y: number }) {
  const X = x * TILE;
  const Y = y * TILE;
  const odd = (x + y) % 2 === 1;

  switch (t) {
    case "~": {
      const nearLand = [
        [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1],
      ].some(([dx, dy]) => !isWater(terrainAt(x + dx, y + dy)));
      const wave = !nearLand && (x * 7 + y * 13) % 9 === 0;
      return (
        <g>
          <rect x={X} y={Y} width={TILE} height={TILE} style={c(nearLand ? "ocean-shallow" : "ocean")} />
          {wave && (
            <>
              <rect x={X + 6} y={Y + 12} width={10} height={3} style={c("wave")} />
              <rect x={X + 16} y={Y + 21} width={8} height={3} style={c("wave")} />
            </>
          )}
        </g>
      );
    }
    case "r":
      return (
        <g>
          <rect x={X} y={Y} width={TILE} height={TILE} style={c("river")} />
          <rect x={X + 8} y={Y + (odd ? 10 : 20)} width={10} height={3} style={c("wave")} />
        </g>
      );
    case "s":
      return (
        <g>
          <rect x={X} y={Y} width={TILE} height={TILE} style={c("sand")} />
          {(x + y) % 3 === 0 && <rect x={X + 10} y={Y + 14} width={4} height={4} style={c("sand-shade")} />}
        </g>
      );
    case "G": {
      const flower = (x * 3 + y * 5) % 4 === 0;
      return (
        <g>
          <rect x={X} y={Y} width={TILE} height={TILE} style={c(odd ? "meadow-alt" : "meadow")} />
          {flower && (
            <>
              <rect x={X + 8} y={Y + 8} width={4} height={4} style={c("flower")} />
              <rect x={X + 20} y={Y + 18} width={4} height={4} style={c("flower-alt")} />
            </>
          )}
        </g>
      );
    }
    case "f":
      return (
        <g>
          <rect x={X} y={Y} width={TILE} height={TILE} style={c(odd ? "grass-alt" : "grass")} />
          <rect x={X + 13} y={Y + 21} width={6} height={9} style={c("trunk")} />
          <rect x={X + 5} y={Y + 8} width={22} height={14} style={c("canopy")} />
          <rect x={X + 9} y={Y + 3} width={14} height={6} style={c("canopy")} />
          <rect x={X + 9} y={Y + 8} width={7} height={5} style={c("canopy-light")} />
        </g>
      );
    case "m":
      return (
        <g>
          <rect x={X} y={Y} width={TILE} height={TILE} style={c("grass-alt")} />
          <rect x={X + 2} y={Y + 22} width={28} height={10} style={c("rock")} />
          <rect x={X + 6} y={Y + 14} width={20} height={8} style={c("rock")} />
          <rect x={X + 10} y={Y + 6} width={12} height={8} style={c("rock")} />
          <rect x={X + 16} y={Y + 14} width={10} height={18} style={c("rock-shade")} />
          <rect x={X + 13} y={Y + 2} width={6} height={5} style={c("snow")} />
        </g>
      );
    default: {
      const tuft = (x * 5 + y * 3) % 7 === 0;
      return (
        <g>
          <rect x={X} y={Y} width={TILE} height={TILE} style={c(odd ? "grass-alt" : "grass")} />
          {tuft && (
            <>
              <rect x={X + 10} y={Y + 16} width={3} height={6} style={c("canopy-light")} />
              <rect x={X + 15} y={Y + 14} width={3} height={8} style={c("canopy-light")} />
            </>
          )}
        </g>
      );
    }
  }
}

function Castle() {
  const X = 21.6 * TILE;
  const Y = 1.2 * TILE;
  return (
    <g>
      <rect x={X} y={Y + 28} width={88} height={40} style={c("stone")} />
      <rect x={X} y={Y + 58} width={88} height={10} style={c("stone-shade")} />
      {[0, 16, 32, 48, 64, 80].map((dx) => (
        <rect key={dx} x={X + dx} y={Y + 22} width={8} height={6} style={c("stone")} />
      ))}
      <rect x={X - 6} y={Y + 14} width={22} height={54} style={c("stone")} />
      <rect x={X + 72} y={Y + 14} width={22} height={54} style={c("stone")} />
      <rect x={X - 8} y={Y + 6} width={26} height={8} style={c("roof")} />
      <rect x={X - 2} y={Y} width={14} height={6} style={c("roof")} />
      <rect x={X + 70} y={Y + 6} width={26} height={8} style={c("roof")} />
      <rect x={X + 76} y={Y} width={14} height={6} style={c("roof")} />
      <rect x={X + 36} y={Y + 44} width={16} height={24} style={c("wood-dark")} />
      <rect x={X + 4} y={Y - 14} width={2} height={14} style={c("wood-dark")} />
      <rect x={X + 6} y={Y - 14} width={10} height={6} style={c("flower")} />
    </g>
  );
}

function Arena() {
  const X = 26.2 * TILE;
  const Y = 6.2 * TILE;
  return (
    <g>
      <rect x={X} y={Y + 10} width={76} height={46} style={c("arena")} />
      <rect x={X + 6} y={Y + 4} width={64} height={6} style={c("arena")} />
      <rect x={X} y={Y + 44} width={76} height={12} style={c("arena-shade")} />
      {[6, 22, 38, 54].map((dx) => (
        <rect key={dx} x={X + dx} y={Y + 18} width={10} height={20} style={c("arena-shade")} />
      ))}
      <rect x={X + 34} y={Y - 10} width={2} height={14} style={c("wood-dark")} />
      <rect x={X + 36} y={Y - 10} width={10} height={6} style={c("flower")} />
    </g>
  );
}

function Cottage() {
  const X = 2.3 * TILE;
  const Y = 9.1 * TILE;
  return (
    <g>
      <rect x={X} y={Y + 18} width={36} height={24} style={c("stone")} />
      <rect x={X - 4} y={Y + 12} width={44} height={8} style={c("roof")} />
      <rect x={X + 4} y={Y + 5} width={28} height={8} style={c("roof")} />
      <rect x={X + 12} y={Y} width={12} height={6} style={c("roof")} />
      <rect x={X + 14} y={Y + 28} width={9} height={14} style={c("wood-dark")} />
    </g>
  );
}

function Palm({ x, y }: { x: number; y: number }) {
  const X = x * TILE;
  const Y = y * TILE;
  return (
    <g>
      <rect x={X + 14} y={Y + 12} width={5} height={20} style={c("trunk")} />
      <rect x={X + 4} y={Y + 6} width={24} height={6} style={c("canopy-light")} />
      <rect x={X + 10} y={Y + 2} width={12} height={4} style={c("canopy")} />
      <rect x={X + 2} y={Y + 12} width={6} height={4} style={c("canopy-light")} />
      <rect x={X + 24} y={Y + 12} width={6} height={4} style={c("canopy-light")} />
    </g>
  );
}

function TreasureChest({ x, y }: { x: number; y: number }) {
  const X = x * TILE;
  const Y = y * TILE;
  return (
    <g>
      <rect x={X + 4} y={Y + 10} width={24} height={16} style={c("wood")} />
      <rect x={X + 4} y={Y + 8} width={24} height={4} style={c("wood-dark")} />
      <rect x={X + 4} y={Y + 24} width={24} height={2} style={c("wood-dark")} />
      <rect x={X + 13} y={Y + 13} width={6} height={6} style={c("flower")} />
    </g>
  );
}

function Coin({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y} width={10} height={12} style={c("flower")} />
      <rect x={x + 3} y={y + 3} width={3} height={6} style={c("wood")} />
    </g>
  );
}

function Boat({ x, y }: { x: number; y: number }) {
  const X = x * TILE;
  const Y = y * TILE;
  return (
    <g>
      <rect x={X} y={Y + 20} width={34} height={8} style={c("wood")} />
      <rect x={X + 4} y={Y + 28} width={26} height={4} style={c("wood-dark")} />
      <rect x={X + 16} y={Y - 4} width={3} height={24} style={c("wood-dark")} />
      <rect x={X + 19} y={Y} width={12} height={16} style={c("cloud")} />
    </g>
  );
}

function Cloud({ x, y }: { x: number; y: number }) {
  return (
    <g opacity={0.92}>
      <rect x={x} y={y + 8} width={64} height={14} style={c("cloud")} />
      <rect x={x + 12} y={y} width={30} height={10} style={c("cloud")} />
      <rect x={x + 40} y={y + 4} width={16} height={6} style={c("cloud")} />
    </g>
  );
}

/** Static terrain, landmarks and decorations. Purely decorative. */
export function MapScenery() {
  return (
    <g>
      {TERRAIN.map((row, y) =>
        Array.from(row).map((t, x) => <Tile key={`${x}-${y}`} t={t} x={x} y={y} />),
      )}
      <Cottage />
      <Castle />
      <Arena />
      <Palm x={14} y={11} />
      <Palm x={16} y={10.4} />
      <TreasureChest x={26} y={12.6} />
      <Coin x={7.2 * TILE} y={12.4 * TILE} />
      <Coin x={7.8 * TILE} y={12.9 * TILE} />
      <Coin x={20.2 * TILE} y={7.2 * TILE} />
      <Boat x={14.2} y={3} />
      <Boat x={22} y={13.2} />
    </g>
  );
}

/** Drifting clouds, drawn above everything else in the SVG. */
export function MapClouds() {
  return (
    <g className="motion-safe:animate-cloud-drift">
      <Cloud x={120} y={24} />
      <Cloud x={520} y={70} />
      <Cloud x={700} y={420} />
    </g>
  );
}
