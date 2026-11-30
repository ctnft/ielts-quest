import { ArrowRight, Compass } from "lucide-react";
import type { ReactNode } from "react";
import type { MapFeatureKind, TaskVisual as Visual } from "@/lib/writing";

/** Series colours in fixed order (validated palette, see tokens.css --chart-*). */
const SERIES = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];
const fmt = (n: number) => n.toLocaleString("en");

function Legend({ names }: { names: string[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm font-bold text-foreground" aria-label="Legend">
      {names.map((name, i) => (
        <li key={name} className="flex items-center gap-1.5">
          <span className="inline-block size-3 border border-outline" style={{ background: SERIES[i] }} aria-hidden="true" />
          {name}
        </li>
      ))}
    </ul>
  );
}

function DataTable({ caption, columns, rows, unit }: { caption: string; columns: string[]; rows: { label: string; values: (number | string)[] }[]; unit?: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[20rem] border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-sunken">
            <th scope="col" className="border border-border-strong px-3 py-2 text-left font-bold text-foreground">
              {unit ? <span className="font-normal text-muted-foreground">({unit})</span> : null}
            </th>
            {columns.map((column) => (
              <th key={column} scope="col" className="border border-border-strong px-3 py-2 text-right font-bold text-foreground">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row" className="border border-border-strong px-3 py-2 text-left font-bold text-foreground">{row.label}</th>
              {row.values.map((value, i) => (
                <td key={i} className="border border-border-strong px-3 py-2 text-right tabular-nums text-foreground">
                  {typeof value === "number" ? fmt(value) : value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TableToggle(props: Parameters<typeof DataTable>[0]) {
  return (
    <details className="mt-3 border-t border-dashed border-border pt-3">
      <summary className="cursor-pointer text-sm font-bold text-link">Show the data as a table</summary>
      <div className="mt-3">
        <DataTable {...props} />
      </div>
    </details>
  );
}

/* ── Line & bar (one y-axis) ── */

const W = 560;
const H = 300;
const PAD = { left: 52, right: 100, top: 16, bottom: 40 };

function YAxis({ yMax, yStep, unit, xEnd = W - PAD.right }: { yMax: number; yStep: number; unit: string; xEnd?: number }) {
  const ticks: number[] = [];
  for (let v = 0; v <= yMax; v += yStep) ticks.push(v);
  const plotH = H - PAD.top - PAD.bottom;
  return (
    <g>
      {ticks.map((v) => {
        const y = PAD.top + plotH - (v / yMax) * plotH;
        return (
          <g key={v}>
            <line x1={PAD.left} x2={xEnd} y1={y} y2={y} style={{ stroke: v === 0 ? "var(--chart-axis)" : "var(--chart-grid)" }} strokeWidth={v === 0 ? 1.5 : 1} />
            <text x={PAD.left - 8} y={y + 4} textAnchor="end" fontSize="12" style={{ fill: "var(--chart-axis)" }}>
              {fmt(v)}
            </text>
          </g>
        );
      })}
      <text x={12} y={PAD.top + plotH / 2} fontSize="12" textAnchor="middle" transform={`rotate(-90 12 ${PAD.top + plotH / 2})`} style={{ fill: "var(--chart-axis)" }}>
        {unit}
      </text>
    </g>
  );
}

function LineChart({ visual }: { visual: Extract<Visual, { kind: "line" }> }) {
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (i / (visual.categories.length - 1)) * plotW;
  const y = (v: number) => PAD.top + plotH - (v / visual.yMax) * plotH;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${visual.title}. Line graph in ${visual.unit}. The data table is available below.`}>
      <YAxis yMax={visual.yMax} yStep={visual.yStep} unit={visual.unit} />
      {visual.categories.map((c, i) => (
        <text key={c} x={x(i)} y={H - PAD.bottom + 20} textAnchor="middle" fontSize="12" style={{ fill: "var(--chart-axis)" }}>{c}</text>
      ))}
      {visual.series.map((s, si) => (
        <g key={s.name}>
          <polyline points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" strokeWidth={2.5} strokeLinejoin="round" style={{ stroke: SERIES[si] }} />
          {s.values.map((v, i) => (
            <circle key={i} cx={x(i)} cy={y(v)} r={4.5} strokeWidth={2} style={{ fill: SERIES[si], stroke: "var(--color-surface)" }}>
              <title>{`${s.name}, ${visual.categories[i]}: ${fmt(v)} ${visual.unit}`}</title>
            </circle>
          ))}
          <text x={x(visual.categories.length - 1) + 10} y={y(s.values.at(-1)!) + 4} fontSize="12" fontWeight="700" style={{ fill: "var(--color-foreground)" }}>
            {s.name}
          </text>
        </g>
      ))}
    </svg>
  );
}

function BarChart({ visual }: { visual: Extract<Visual, { kind: "bar" }> }) {
  const xEnd = W - 24; // no end labels on bars, so the plot can be wider
  const plotW = xEnd - PAD.left;
  const plotH = H - PAD.top - PAD.bottom;
  const group = plotW / visual.categories.length;
  const barW = Math.min(34, (group * 0.7) / visual.series.length);
  const y = (v: number) => PAD.top + plotH - (v / visual.yMax) * plotH;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${visual.title}. Bar chart in ${visual.unit}. The data table is available below.`}>
      <YAxis yMax={visual.yMax} yStep={visual.yStep} unit={visual.unit} xEnd={xEnd} />
      {visual.categories.map((c, ci) => {
        const start = PAD.left + ci * group + (group - barW * visual.series.length - 2 * (visual.series.length - 1)) / 2;
        return (
          <g key={c}>
            {visual.series.map((s, si) => {
              const v = s.values[ci];
              return (
                <rect key={s.name} x={start + si * (barW + 2)} y={y(v)} width={barW} height={y(0) - y(v)} style={{ fill: SERIES[si] }}>
                  <title>{`${c}, ${s.name}: ${fmt(v)}${visual.unit}`}</title>
                </rect>
              );
            })}
            <text x={PAD.left + ci * group + group / 2} y={H - PAD.bottom + 20} textAnchor="middle" fontSize="12" style={{ fill: "var(--chart-axis)" }}>{c}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ── Pie ── */

function PieChart({ label, slices }: { label: string; slices: { name: string; value: number }[] }) {
  const R = 80;
  const C = 100;
  // Start/end angle of each slice, clockwise from 12 o'clock.
  const ends = slices.reduce<number[]>((acc, slice) => [...acc, (acc.at(-1) ?? 0) + (slice.value / 100) * Math.PI * 2], []);
  return (
    <figure className="flex flex-col items-center">
      <svg viewBox="0 0 200 200" className="h-auto w-full max-w-60" role="img" aria-label={`${label}: ${slices.map((s) => `${s.name} ${s.value}%`).join(", ")}`}>
        {slices.map((slice, i) => {
          const a0 = -Math.PI / 2 + (i === 0 ? 0 : ends[i - 1]);
          const a1 = -Math.PI / 2 + ends[i];
          const sweep = a1 - a0;
          const large = sweep > Math.PI ? 1 : 0;
          const path = `M${C},${C} L${C + R * Math.cos(a0)},${C + R * Math.sin(a0)} A${R},${R} 0 ${large} 1 ${C + R * Math.cos(a1)},${C + R * Math.sin(a1)} Z`;
          const mid = (a0 + a1) / 2;
          const inside = slice.value >= 10;
          const lr = inside ? R * 0.62 : R + 13;
          return (
            <g key={slice.name}>
              <path d={path} strokeWidth={2} style={{ fill: SERIES[i], stroke: "var(--color-surface)" }}>
                <title>{`${label}, ${slice.name}: ${slice.value}%`}</title>
              </path>
              <text
                x={C + lr * Math.cos(mid)}
                y={C + lr * Math.sin(mid) + 4}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                style={{ fill: inside ? "var(--color-surface)" : "var(--color-foreground)" }}
              >
                {slice.value}%
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-1 font-pixel text-pixel-sm text-foreground">{label}</figcaption>
    </figure>
  );
}

/* ── Process ── */

function Process({ visual }: { visual: Extract<Visual, { kind: "process" }> }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label={`${visual.title}: ${visual.steps.length} stages`}>
      {visual.steps.map((step, i) => (
        <li key={step.title} className="relative flex gap-2.5 border-2 border-outline bg-paper p-3">
          <span className="grid size-8 shrink-0 place-items-center border-2 border-outline bg-primary font-pixel text-pixel-sm text-on-primary" aria-hidden="true">
            {i + 1}
          </span>
          <div>
            <p className="font-extrabold text-foreground"><span className="sr-only">Stage {i + 1}: </span>{step.title}</p>
            <p className="text-sm leading-snug text-muted-foreground">{step.detail}</p>
          </div>
          {i < visual.steps.length - 1 && (
            <ArrowRight size={18} strokeWidth={3} aria-hidden="true" className="absolute -bottom-3 left-1/2 z-10 -translate-x-1/2 rotate-90 bg-surface text-foreground sm:-right-3 sm:bottom-auto sm:left-auto sm:top-1/2 sm:-translate-y-1/2 sm:translate-x-0 sm:rotate-0" />
          )}
        </li>
      ))}
    </ol>
  );
}

/* ── Map ── */

const MAP_FILL: Record<MapFeatureKind, string> = {
  houses: "var(--map-roof)",
  road: "var(--chart-axis)",
  trees: "var(--map-canopy)",
  field: "var(--map-meadow)",
  "car-park": "var(--map-stone-shade)",
  shops: "var(--chart-2)",
  hotel: "var(--chart-3)",
  harbour: "var(--map-wood)",
  beach: "var(--map-sand)",
  school: "var(--map-lighthouse)",
  sea: "var(--map-ocean-shallow)",
};
const DARK_LABEL = new Set<MapFeatureKind>(["field", "beach", "sea", "car-park"]);

function compass(x: number, y: number, cols: number, rows: number): string {
  const ns = y < rows / 3 ? "north" : y >= (rows * 2) / 3 ? "south" : "";
  const ew = x < cols / 3 ? "west" : x >= (cols * 2) / 3 ? "east" : "";
  return ns && ew ? `${ns}-${ew}` : ns || ew || "centre";
}

function VillageMap({ label, features, cols, rows }: { label: string; features: Extract<Visual, { kind: "map" }>["maps"][number]["features"]; cols: number; rows: number }) {
  const S = 20;
  return (
    <figure className="flex flex-col">
      <figcaption className="mb-2 font-pixel text-pixel-sm text-foreground">{label}</figcaption>
      <svg viewBox={`0 0 ${cols * S} ${rows * S}`} className="h-auto w-full border-2 border-outline" shapeRendering="crispEdges" role="img" aria-label={`Map of the village, ${label}. A text description is available below.`}>
        <rect width={cols * S} height={rows * S} style={{ fill: "var(--map-grass)" }} />
        {features.map((f) => (
          <g key={f.name}>
            <rect x={f.x * S} y={f.y * S} width={f.w * S} height={f.h * S} strokeWidth={1} style={{ fill: MAP_FILL[f.kind], stroke: "var(--color-outline)" }}>
              <title>{f.name}</title>
            </rect>
            {f.kind === "houses" &&
              Array.from({ length: f.w * f.h }, (_, i) => (
                <rect key={i} x={(f.x + (i % f.w)) * S + 5} y={(f.y + Math.floor(i / f.w)) * S + 5} width={10} height={10} style={{ fill: "var(--map-stone)" }} />
              ))}
            {f.kind === "trees" &&
              Array.from({ length: f.w * f.h }, (_, i) => (
                <rect key={i} x={(f.x + (i % f.w)) * S + 6} y={(f.y + Math.floor(i / f.w)) * S + 4} width={8} height={8} style={{ fill: "var(--map-canopy-light)" }} />
              ))}
            {(() => {
              // Long names that don't fit their block go on two lines.
              const fontSize = f.w <= 2 ? 7.5 : 9;
              const lines = f.name.length * fontSize * 0.58 > f.w * S - 4 && f.name.includes(" ") ? f.name.split(" ") : [f.name];
              const cy = (f.y + f.h / 2) * S + 3 - ((lines.length - 1) * fontSize) / 2;
              return (
                <text
                  textAnchor="middle"
                  fontSize={fontSize}
                  fontWeight="800"
                  style={{ fill: DARK_LABEL.has(f.kind) ? "var(--color-foreground)" : "var(--color-surface)" }}
                >
                  {lines.map((line, i) => (
                    <tspan key={line} x={(f.x + f.w / 2) * S} y={cy + i * fontSize}>
                      {line}
                    </tspan>
                  ))}
                </text>
              );
            })()}
          </g>
        ))}
      </svg>
    </figure>
  );
}

/** The visual for an Academic Task 1 exercise, with an accessible text/table alternative. */
export function TaskVisual({ visual }: { visual: Visual }) {
  let body: ReactNode;
  switch (visual.kind) {
    case "line":
    case "bar":
      body = (
        <>
          <Legend names={visual.series.map((s) => s.name)} />
          {/* Keeps axis text legible on phones; the chart scrolls inside its frame, never the page. */}
          <div className="mt-2 overflow-x-auto">
            <div className="min-w-[30rem]">{visual.kind === "line" ? <LineChart visual={visual} /> : <BarChart visual={visual} />}</div>
          </div>
          <TableToggle
            caption={visual.title}
            unit={visual.unit}
            columns={visual.kind === "line" ? visual.categories : visual.series.map((s) => s.name)}
            rows={
              visual.kind === "line"
                ? visual.series.map((s) => ({ label: s.name, values: s.values }))
                : visual.categories.map((c, ci) => ({ label: c, values: visual.series.map((s) => s.values[ci]) }))
            }
          />
        </>
      );
      break;
    case "pie":
      body = (
        <>
          <Legend names={visual.charts[0].slices.map((s) => s.name)} />
          <div className="mt-3 grid grid-cols-2 gap-4">
            {visual.charts.map((chart) => (
              <PieChart key={chart.label} label={chart.label} slices={chart.slices} />
            ))}
          </div>
          <TableToggle
            caption={visual.title}
            unit="%"
            columns={visual.charts.map((c) => c.label)}
            rows={visual.charts[0].slices.map((slice, i) => ({ label: slice.name, values: visual.charts.map((c) => c.slices[i].value) }))}
          />
        </>
      );
      break;
    case "table":
      body = <DataTable caption={visual.title} unit={visual.unit} columns={visual.columns} rows={visual.rows} />;
      break;
    case "process":
      body = <Process visual={visual} />;
      break;
    case "map":
      body = (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {visual.maps.map((map) => (
              <VillageMap key={map.label} label={map.label} features={map.features} cols={visual.cols} rows={visual.rows} />
            ))}
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Compass size={15} aria-hidden="true" /> North is at the top of both maps.
          </p>
          <details className="mt-3 border-t border-dashed border-border pt-3">
            <summary className="cursor-pointer text-sm font-bold text-link">Describe the maps in text</summary>
            <div className="mt-2 grid gap-3 text-sm text-foreground sm:grid-cols-2">
              {visual.maps.map((map) => (
                <div key={map.label}>
                  <p className="font-bold">{map.label}</p>
                  <ul className="mt-1 list-disc pl-5">
                    {map.features.map((f) => (
                      <li key={f.name}>{f.name} — {compass(f.x + f.w / 2 - 0.5, f.y + f.h / 2 - 0.5, visual.cols, visual.rows)}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>
        </>
      );
      break;
  }

  return (
    <figure className="border-2 border-outline bg-surface p-3 sm:p-4">
      <figcaption className="mb-3 font-extrabold text-foreground">{visual.title}</figcaption>
      {body}
    </figure>
  );
}
