import { Pause, Play, RotateCcw, Timer } from "lucide-react";
import { cx } from "@/lib/cx";
import { PixelButton } from "@/components/ui/PixelButton";

const clock = (ms: number) => {
  const total = Math.floor(Math.abs(ms) / 1000);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
};

export type WritingTimerProps = {
  limitMinutes: number;
  elapsedMs: number;
  running: boolean;
  onToggle: () => void;
  onReset: () => void;
};

/**
 * Countdown for the suggested time. When it reaches zero it keeps counting as "over time":
 * it never submits, locks or clears the draft.
 */
export function WritingTimer({ limitMinutes, elapsedMs, running, onToggle, onReset }: WritingTimerProps) {
  const limit = limitMinutes * 60_000;
  const remaining = limit - elapsedMs;
  const phase = remaining <= 0 ? "over" : remaining <= 5 * 60_000 ? "low" : "ok";

  return (
    <div className="flex flex-wrap items-center gap-3 border-2 border-outline bg-paper p-3">
      <span
        className={cx(
          "flex items-center gap-2 font-pixel text-pixel-md tabular-nums",
          phase === "over" ? "text-error" : phase === "low" ? "text-warning" : "text-foreground",
        )}
        aria-hidden="true"
      >
        <Timer size={20} strokeWidth={2.5} />
        {phase === "over" ? `+${clock(remaining)}` : clock(remaining)}
      </span>
      <span className="sr-only">
        {phase === "over" ? `${clock(remaining)} over the suggested time` : `${clock(remaining)} remaining`}
      </span>
      <div className="flex gap-2">
        <PixelButton size="sm" variant="secondary" icon={running ? Pause : Play} iconPosition="start" onClick={onToggle}>
          {running ? "Pause" : elapsedMs > 0 ? "Resume" : "Start timer"}
        </PixelButton>
        <PixelButton size="sm" variant="secondary" icon={RotateCcw} iconPosition="start" onClick={onReset} disabled={elapsedMs === 0}>
          Reset
        </PixelButton>
      </div>
      {/* Announced once per phase change */}
      <p className="w-full text-sm text-muted-foreground" aria-live="polite">
        {phase === "over"
          ? "Suggested time is up. Keep writing if you like — nothing has been submitted or deleted."
          : phase === "low"
            ? "Less than 5 minutes of the suggested time left."
            : `Suggested time: ${limitMinutes} minutes. The timer is a guide only.`}
      </p>
    </div>
  );
}
