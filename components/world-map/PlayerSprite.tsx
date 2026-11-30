import { cx } from "@/lib/cx";

type Px = [x: number, y: number, w: number, h: number, color: string];

// 16×24 pixel adventurer (1 unit = 1 pixel). Colors come from --sprite-* tokens.
const PIXELS: Px[] = [
  [4, 0, 8, 3, "hair"],
  [3, 2, 10, 2, "hair"],
  [4, 4, 8, 6, "skin"],
  [3, 4, 1, 4, "hair"],
  [12, 4, 1, 4, "hair"],
  [6, 6, 1, 2, "eye"],
  [9, 6, 1, 2, "eye"],
  [4, 9, 8, 1, "skin-shade"],
  [3, 10, 10, 6, "shirt"],
  [3, 14, 10, 2, "shirt-shade"],
  [1, 11, 2, 5, "skin"],
  [13, 11, 2, 5, "skin"],
  [3, 16, 10, 2, "belt"],
  [4, 18, 3, 5, "boots"],
  [9, 18, 3, 5, "boots"],
];

/** The player sprite as an SVG group, for use inside another <svg> (e.g. the world map). */
export function PlayerSpriteShape({
  x,
  y,
  scale = 1,
  animate = true,
  walkingClassName,
}: {
  x: number;
  y: number;
  scale?: number;
  animate?: boolean;
  /** Extra classes for the body, e.g. a faster bob while travelling. */
  walkingClassName?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={2} y={22} width={12} height={3} style={{ fill: "var(--map-shadow)" }} />
      <g className={cx(animate && "motion-safe:animate-pixel-bob", walkingClassName)}>
        {PIXELS.map(([px, py, w, h, color], index) => (
          <rect key={index} x={px} y={py} width={w} height={h} style={{ fill: `var(--sprite-${color})` }} />
        ))}
      </g>
    </g>
  );
}

/** Standalone player sprite (decorative). */
export function PlayerSprite({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 26"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <PlayerSpriteShape x={0} y={0} />
    </svg>
  );
}
