import { Check, Clock3, Flag, LockKeyhole, Play, Sparkle, type LucideIcon } from "lucide-react";
import type { WorldStatus } from "@/lib/world-map";

type StatusStyle = {
  /** Small badge icon shown on the marker and in the legend. */
  badgeIcon: LucideIcon;
  /** Marker tile colors. */
  marker: string;
  /** Badge colors. */
  badge: string;
  /** Status chip colors (text ≥4.5:1 on its background). */
  chip: string;
};

export const STATUS_STYLE: Record<WorldStatus, StatusStyle> = {
  start: {
    badgeIcon: Flag,
    marker: "bg-paper text-foreground",
    badge: "bg-surface text-foreground",
    chip: "bg-sunken text-foreground",
  },
  available: {
    badgeIcon: Play,
    marker: "bg-primary text-on-primary",
    badge: "bg-primary text-on-primary",
    chip: "bg-xp-soft text-xp",
  },
  "in-progress": {
    badgeIcon: Sparkle,
    marker: "bg-secondary text-on-secondary",
    badge: "bg-secondary text-on-secondary",
    chip: "bg-accent-soft text-link",
  },
  completed: {
    badgeIcon: Check,
    marker: "bg-success-soft text-success",
    badge: "bg-success text-on-secondary",
    chip: "bg-success-soft text-success",
  },
  locked: {
    badgeIcon: LockKeyhole,
    marker: "bg-sunken text-muted-foreground",
    badge: "bg-surface text-foreground",
    chip: "bg-sunken text-muted-foreground",
  },
  "coming-soon": {
    badgeIcon: Clock3,
    marker: "bg-surface text-muted-foreground",
    badge: "bg-surface text-foreground",
    chip: "bg-warning-soft text-warning",
  },
};
