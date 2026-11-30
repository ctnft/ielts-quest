/** Decorative 16-bit castle library: shelves, a reading desk, parchment, quill and ink. */
export function WritingScene({ className }: { className?: string }) {
  const c = (name: string) => ({ fill: `var(--map-${name})` });
  const books = ["roof", "lighthouse", "canopy", "arena", "flower", "wood"];
  return (
    <svg viewBox="0 0 160 112" className={className} shapeRendering="crispEdges" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
      <rect width="160" height="112" style={c("stone")} />
      {/* stone wall pattern */}
      {Array.from({ length: 6 }, (_, row) =>
        Array.from({ length: 8 }, (_, col) => (
          <rect key={`${row}-${col}`} x={col * 20 + (row % 2) * 10} y={row * 12} width="19" height="11" style={c("stone-shade")} opacity={0.35} />
        )),
      )}
      {/* window with banner */}
      <rect x="66" y="8" width="28" height="30" style={c("wood-dark")} />
      <rect x="70" y="12" width="20" height="26" style={c("sky")} />
      <rect x="79" y="12" width="2" height="26" style={c("wood-dark")} />
      <rect x="20" y="6" width="12" height="22" style={c("roof")} />
      <rect x="23" y="11" width="6" height="6" style={c("flower")} />
      {/* bookshelves */}
      {[0, 1].map((side) => (
        <g key={side} transform={`translate(${side ? 112 : 4} 30)`}>
          <rect width="44" height="56" style={c("wood-dark")} />
          {[4, 22, 40].map((y) => (
            <g key={y}>
              <rect x="3" y={y + 14} width="38" height="3" style={c("wood")} />
              {books.map((book, i) => (
                <rect key={book} x={4 + i * 6} y={y + (i % 3)} width="5" height={14 - (i % 3)} style={c(book)} />
              ))}
            </g>
          ))}
        </g>
      ))}
      {/* floor */}
      <rect y="86" width="160" height="26" style={c("wood")} />
      <rect y="86" width="160" height="3" style={c("wood-dark")} />
      {/* desk with parchment, ink and quill */}
      <rect x="52" y="70" width="56" height="8" style={c("wood-dark")} />
      <rect x="56" y="78" width="6" height="20" style={c("wood-dark")} />
      <rect x="98" y="78" width="6" height="20" style={c("wood-dark")} />
      <rect x="60" y="58" width="30" height="13" style={c("parchment")} />
      <rect x="60" y="68" width="30" height="3" style={c("parchment-shade")} />
      {[61, 64, 67].map((y) => (
        <rect key={y} x="64" y={y} width="20" height="1" style={c("ink")} />
      ))}
      <rect x="94" y="62" width="8" height="8" style={c("ink")} />
      <rect x="95" y="60" width="6" height="2" style={c("ink")} />
      <rect x="99" y="44" width="2" height="18" style={c("snow")} />
      <rect x="97" y="44" width="2" height="10" style={c("snow")} />
      <rect x="101" y="46" width="2" height="8" style={c("snow")} />
      {/* candle */}
      <rect x="40" y="62" width="4" height="10" style={c("snow")} />
      <rect x="41" y="58" width="2" height="4" style={c("lighthouse-light")} />
      <rect x="36" y="72" width="12" height="3" style={c("wood-dark")} />
    </svg>
  );
}
