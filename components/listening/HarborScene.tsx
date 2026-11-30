/** Decorative 16-bit harbour: sea, island, lighthouse, pier and a tour boat. */
export function HarborScene({ className }: { className?: string }) {
  const c = (name: string) => ({ fill: `var(--map-${name})` });
  return (
    <svg viewBox="0 0 160 112" className={className} shapeRendering="crispEdges" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMax slice">
      <rect width="160" height="112" style={c("sky")} />
      {/* sun + clouds */}
      <rect x="122" y="12" width="14" height="14" style={c("lighthouse-light")} />
      <g className="motion-safe:animate-cloud-drift">
        <rect x="14" y="16" width="28" height="6" style={c("cloud")} />
        <rect x="20" y="12" width="14" height="4" style={c("cloud")} />
        <rect x="70" y="26" width="22" height="5" style={c("cloud")} />
      </g>
      {/* sea */}
      <rect y="64" width="160" height="48" style={c("ocean")} />
      <rect y="64" width="160" height="4" style={c("ocean-shallow")} />
      {[[10, 76], [44, 90], [86, 80], [120, 96], [140, 74], [24, 102]].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="8" height="2" style={c("wave")} />
      ))}
      {/* island */}
      <rect x="92" y="56" width="62" height="12" style={c("sand")} />
      <rect x="98" y="48" width="50" height="10" style={c("grass")} />
      <rect x="104" y="44" width="36" height="6" style={c("grass-alt")} />
      {/* palm */}
      <rect x="140" y="34" width="3" height="16" style={c("trunk")} />
      <rect x="133" y="30" width="16" height="4" style={c("canopy-light")} />
      <rect x="137" y="27" width="8" height="3" style={c("canopy")} />
      {/* lighthouse */}
      <rect x="112" y="14" width="14" height="32" style={c("stone")} />
      <rect x="112" y="20" width="14" height="5" style={c("lighthouse")} />
      <rect x="112" y="32" width="14" height="5" style={c("lighthouse")} />
      <rect x="110" y="10" width="18" height="4" style={c("wood-dark")} />
      <rect x="114" y="4" width="10" height="6" style={c("lighthouse-light")} />
      <rect x="116" y="0" width="6" height="4" style={c("lighthouse")} />
      <rect x="117" y="38" width="4" height="8" style={c("wood-dark")} />
      {/* pier */}
      <rect x="0" y="58" width="56" height="5" style={c("wood")} />
      {[4, 18, 32, 46].map((x) => (
        <rect key={x} x={x} y="63" width="3" height="10" style={c("wood-dark")} />
      ))}
      <rect x="0" y="52" width="22" height="6" style={c("sand")} />
      {/* tour boat */}
      <g>
        <rect x="40" y="70" width="40" height="8" style={c("cloud")} />
        <rect x="44" y="78" width="32" height="4" style={c("roof")} />
        <rect x="50" y="62" width="18" height="8" style={c("stone")} />
        <rect x="53" y="64" width="4" height="3" style={c("ocean-shallow")} />
        <rect x="60" y="64" width="4" height="3" style={c("ocean-shallow")} />
        <rect x="58" y="52" width="2" height="10" style={c("wood-dark")} />
        <rect x="60" y="52" width="8" height="5" style={c("flower")} />
      </g>
    </svg>
  );
}
