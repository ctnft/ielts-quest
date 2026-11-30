"use client";

import { Check, Clock3, Lock, Star, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import type { NodeState } from "@/lib/curriculum-engine";

const STATE_STYLE: Record<NodeState, { tile: string; label: string }> = {
  completed: { tile: "bg-success text-on-secondary", label: "Completed" },
  current: { tile: "bg-primary text-on-primary", label: "Current lesson" },
  available: { tile: "bg-secondary text-on-secondary", label: "Available" },
  locked: { tile: "bg-sunken text-muted-foreground", label: "Locked" },
};

export type LearningNodeProps = {
  id: string;
  title: string;
  kindLabel: string;
  icon: ReactNode;
  state: NodeState;
  stars?: number;
  /** Horizontal offset for the winding path (px). */
  offset: number;
  open: boolean;
  onToggle: () => void;
  /** Details card shown when open. */
  children: ReactNode;
  /** Extra decoration next to the node (e.g. the player sprite on the current lesson). */
  companion?: ReactNode;
};

/** A large, touch-friendly path node. Click to show the lesson card below it. */
export function LearningNode({ id, title, kindLabel, icon, state, stars = 0, offset, open, onToggle, children, companion }: LearningNodeProps) {
  const style = STATE_STYLE[state];
  return (
    <li className="flex flex-col items-center" data-node={id} data-state={state}>
      <div className="relative" style={{ transform: `translateX(${offset}px)` }}>
        {state === "current" && (
          <span className="pointer-events-none absolute left-full top-1/2 z-10 ml-3 -translate-y-1/2 whitespace-nowrap border-2 border-outline bg-surface px-2 py-1 font-pixel text-pixel-xs text-foreground motion-safe:animate-marker-bounce" aria-hidden="true">
            START
          </span>
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${id}-card`}
          aria-label={`${title} — ${kindLabel}. ${style.label}${stars ? `, ${stars} of 3 stars` : ""}.`}
          className={cx(
            "relative grid size-[4.5rem] place-items-center border-3 border-outline shadow-[0_6px_0_var(--color-outline)] sm:size-20",
            "transition-[translate,box-shadow] duration-[var(--duration-fast)] ease-out active:translate-y-1.5 active:shadow-none",
            style.tile,
            state === "current" && "ring-4 ring-[var(--qp-gold-50)] ring-offset-0",
            open && "outline-3 outline-offset-4 outline-dashed outline-outline",
          )}
        >
          {state === "locked" ? <Lock size={28} aria-hidden="true" /> : icon}
          {state === "completed" && (
            <span className="absolute -right-2 -top-2 grid size-6 place-items-center border-2 border-outline bg-surface text-success" aria-hidden="true">
              <Check size={14} strokeWidth={3.5} />
            </span>
          )}
        </button>
        {companion}
        {stars > 0 && (
          <span className="mt-2 flex justify-center gap-0.5" aria-hidden="true">
            {[1, 2, 3].map((i) => (
              <Star key={i} size={15} className={i <= stars ? "text-xp" : "text-border-strong"} fill="currentColor" />
            ))}
          </span>
        )}
      </div>
      <div id={`${id}-card`} hidden={!open} className="z-10 mt-4 w-full max-w-sm">
        {open && children}
      </div>
    </li>
  );
}

/** Details card for a node: what it is, how long, which skill, what it rewards. */
export function NodeCard({
  heading,
  kindLabel,
  objective,
  minutes,
  skills,
  reward,
  action,
}: {
  heading: string;
  kindLabel: string;
  objective: string;
  minutes?: number;
  skills?: string[];
  reward: string;
  action: ReactNode;
}) {
  return (
    <div className="border-3 border-outline bg-surface p-4 shadow-pixel-lg motion-safe:animate-reward-pop">
      <p className="font-pixel text-pixel-xs leading-relaxed text-link">{kindLabel.toUpperCase()}</p>
      <h3 className="mt-1 text-lg font-extrabold leading-snug text-foreground">{heading}</h3>
      <p className="mt-1 text-base text-foreground-strong">{objective}</p>
      <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm font-bold text-foreground-strong">
        {minutes !== undefined && (
          <div className="flex items-center gap-1"><dt><Clock3 size={14} aria-label="Duration" /></dt><dd>About {minutes} min</dd></div>
        )}
        {skills && skills.length > 0 && (
          <div className="flex items-center gap-1"><dt className="sr-only">Skills</dt><dd>{skills.join(" · ")}</dd></div>
        )}
        <div className="flex items-center gap-1 text-xp"><dt><Zap size={14} aria-label="Reward" /></dt><dd>{reward}</dd></div>
      </dl>
      <div className="mt-4">{action}</div>
    </div>
  );
}
