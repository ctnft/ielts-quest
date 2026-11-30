import { cx } from "@/lib/cx";

type Tone = "progress" | "xp";

export type ProgressBarProps = {
  value: number;
  max?: number;
  /** Accessible name, e.g. "Level progress". Also shown as the visible label when `showLabel`. */
  label: string;
  /** Human-readable value, e.g. "40 / 100 XP". Defaults to "value / max". */
  valueText?: string;
  showLabel?: boolean;
  tone?: Tone;
  size?: "sm" | "md";
  className?: string;
};

const fills: Record<Tone, string> = {
  progress:
    "bg-[repeating-linear-gradient(90deg,var(--color-progress)_0_14px,var(--qp-green-700)_14px_18px)]",
  xp: "bg-[repeating-linear-gradient(90deg,var(--qp-gold-400)_0_14px,var(--qp-gold-500)_14px_18px)]",
};

/** Pixel progress meter. Animates with transform only; durations collapse under reduced motion. */
export function ProgressBar({
  value,
  max = 100,
  label,
  valueText,
  showLabel = false,
  tone = "progress",
  size = "md",
  className,
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 1;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const ratio = clamped / safeMax;
  const text = valueText ?? `${clamped} / ${safeMax}`;

  return (
    <div className={className}>
      {showLabel && (
        <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
          <span className="font-bold text-foreground">{label}</span>
          <span className="font-bold tabular-nums text-muted-foreground">{text}</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        aria-valuetext={text}
        className={cx(
          "overflow-hidden border border-border-strong bg-sunken",
          size === "md" ? "h-3" : "h-2",
        )}
      >
        <div
          className={cx(
            "h-full w-full origin-left transition-transform duration-[var(--duration-slow)] ease-out",
            fills[tone],
          )}
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>
    </div>
  );
}
