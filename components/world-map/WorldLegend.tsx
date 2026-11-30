import { MapPin } from "lucide-react";
import { cx } from "@/lib/cx";
import { STATUS_LABEL, type WorldStatus } from "@/lib/world-map";
import { STATUS_STYLE } from "./status";

const LEGEND: WorldStatus[] = ["available", "in-progress", "completed", "locked", "coming-soon"];

/** Explains marker states with an icon and a label (never colour alone). */
export function WorldLegend({ className }: { className?: string }) {
  return (
    <div className={cx("border-2 border-border-strong bg-surface p-3", className)}>
      <h3 className="font-pixel text-pixel-xs leading-relaxed text-muted-foreground">MAP LEGEND</h3>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2.5">
        {LEGEND.map((status) => {
          const style = STATUS_STYLE[status];
          const Icon = style.badgeIcon;
          return (
            <li key={status} className="flex items-center gap-2 text-sm font-bold text-foreground">
              <span className={cx("grid size-6 place-items-center border-2 border-outline", style.badge)} aria-hidden="true">
                <Icon size={13} strokeWidth={3} />
              </span>
              {STATUS_LABEL[status]}
            </li>
          );
        })}
        <li className="flex items-center gap-2 text-sm font-bold text-foreground">
          <span className="grid size-6 place-items-center border-2 border-outline bg-primary text-on-primary" aria-hidden="true">
            <MapPin size={13} strokeWidth={3} />
          </span>
          You are here
        </li>
      </ul>
    </div>
  );
}
