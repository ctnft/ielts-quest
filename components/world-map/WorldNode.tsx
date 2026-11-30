"use client";

import Link from "next/link";
import { useState, type KeyboardEvent } from "react";
import type { LucideIcon } from "lucide-react";
import { Check, MapPin } from "lucide-react";
import { cx } from "@/lib/cx";
import { MAP_COLS, MAP_ROWS, STATUS_LABEL, type WorldDef, type WorldStatus } from "@/lib/world-map";
import { STATUS_STYLE } from "./status";

export type WorldNodeProps = {
  world: WorldDef;
  icon: LucideIcon;
  status: WorldStatus;
  selected: boolean;
  isCurrent: boolean;
  /** Called on click (buttons) or keyboard/pointer focus (quest links). */
  onSelect: (via: "click" | "focus") => void;
  registerRef?: (el: HTMLElement | null) => void;
};

const markerBase =
  "peer relative grid size-12 place-items-center border-3 border-outline shadow-pixel-offset " +
  "transition-[translate,box-shadow] duration-[var(--duration-fast)] ease-out";

/**
 * A quest marker on the map. Playable worlds are links (click opens the quest);
 * other worlds are buttons that show their details in the quest panel.
 * Hover or keyboard focus reveals a tooltip with name, description and status;
 * Escape dismisses it without moving focus (WCAG 1.4.13).
 */
export function WorldNode({ world, icon: Icon, status, selected, isCurrent, onSelect, registerRef }: WorldNodeProps) {
  const [tipDismissed, setTipDismissed] = useState(false);
  const dismissProps = {
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === "Escape") setTipDismissed(true);
    },
    onBlur: () => setTipDismissed(false),
    onMouseLeave: () => setTipDismissed(false),
  };
  const style = STATUS_STYLE[status];
  const BadgeIcon = style.badgeIcon;
  const tooltipId = `world-tip-${world.id}`;
  const playable = Boolean(world.href) && (status === "available" || status === "in-progress" || status === "completed");
  const statusText = STATUS_LABEL[status];
  const where = isCurrent ? " You are here." : "";

  const left = ((world.tile.x + 0.5) / MAP_COLS) * 100;
  const top = ((world.tile.y + 0.5) / MAP_ROWS) * 100;

  const markerClass = cx(
    markerBase,
    style.marker,
    playable && "hover:-translate-y-0.5 hover:shadow-[4px_5px_0_var(--color-outline)]",
    !playable && status !== "start" && "hover:-translate-y-0.5",
    selected && "outline-3 outline-offset-3 outline-dashed outline-outline",
    "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-solid",
  );

  const content = (
    <>
      <Icon size={24} strokeWidth={2.4} aria-hidden="true" />
      <span
        className={cx(
          "absolute -right-2.5 -top-2.5 grid size-6 place-items-center border-2 border-outline",
          style.badge,
        )}
        aria-hidden="true"
      >
        <BadgeIcon size={13} strokeWidth={3} />
      </span>
    </>
  );

  return (
    <div
      // Anchor the 48px marker (not the whole column) on the tile centre.
      className="absolute z-10 flex -translate-x-1/2 -translate-y-6 flex-col items-center focus-within:z-30 hover:z-30"
      style={{ left: `${left}%`, top: `${top}%` }}
    >
      {status === "available" && (
        <span
          className="pointer-events-none absolute -top-9 grid h-7 w-5 place-items-center border-2 border-outline bg-primary font-pixel text-pixel-sm text-on-primary motion-safe:animate-marker-bounce"
          aria-hidden="true"
        >
          !
        </span>
      )}

      {playable ? (
        <Link
          ref={registerRef}
          href={world.href!}
          className={markerClass}
          aria-label={`World ${world.number}, ${world.name}: ${statusText}.${where} Open quest.`}
          aria-describedby={tooltipId}
          onFocus={() => onSelect("focus")}
          {...dismissProps}
        >
          {content}
        </Link>
      ) : (
        <button
          ref={registerRef}
          type="button"
          className={cx(markerClass, "cursor-pointer")}
          aria-label={`World ${world.number}, ${world.name}: ${statusText}.${where} Show details.`}
          aria-describedby={tooltipId}
          aria-pressed={selected}
          onClick={() => onSelect("click")}
          {...dismissProps}
        >
          {content}
        </button>
      )}

      {/* Name plate */}
      <span
        className={cx(
          "pointer-events-none mt-2 flex items-center gap-1 whitespace-nowrap border-2 border-outline px-1.5 py-1 font-pixel text-pixel-xs leading-none shadow-[0_2px_0_var(--color-outline)]",
          isCurrent ? "bg-primary text-on-primary" : "bg-surface text-foreground",
        )}
        aria-hidden="true"
      >
        {isCurrent && <MapPin size={11} strokeWidth={3} />}
        {world.name}
        {status === "completed" && <Check size={11} strokeWidth={3.5} className="text-success" />}
      </span>

      {/* Tooltip: hover or keyboard focus on the marker */}
      <span
        id={tooltipId}
        role="tooltip"
        className={cx(
          "pointer-events-none absolute z-40 hidden w-56 border-2 border-outline bg-surface p-3 text-left shadow-pixel-md",
          tipDismissed ? "hidden!" : "peer-hover:block peer-focus-visible:block",
          world.tooltipBelow ? "top-full mt-2" : "bottom-full mb-3",
          world.tile.x < 8 ? "left-0" : world.tile.x > 21 ? "right-0" : "left-1/2 -translate-x-1/2",
        )}
      >
        <span className="block font-pixel text-pixel-xs leading-relaxed text-muted-foreground">
          WORLD {world.number}
          {world.skill ? ` · ${world.skill.toUpperCase()}` : ""}
        </span>
        <span className="mt-1 block text-base font-extrabold leading-snug text-foreground">{world.name}</span>
        <span className={cx("mt-2 inline-flex items-center gap-1.5 px-2 py-1 text-sm font-bold", style.chip)}>
          <BadgeIcon size={14} strokeWidth={2.5} aria-hidden="true" />
          {statusText}
          {isCurrent ? " · You are here" : ""}
        </span>
        <span className="mt-2 block text-sm leading-normal text-muted-foreground">{world.tagline}</span>
      </span>
    </div>
  );
}
