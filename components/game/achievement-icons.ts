import { Anchor, BookCheck, Crown, Ear, Feather, Footprints, ScrollText, Trees, type LucideIcon } from "lucide-react";
import type { AchievementId } from "@/lib/game-store";

export const ACHIEVEMENT_ICONS: Record<AchievementId, LucideIcon> = {
  "first-steps": Footprints,
  "forest-explorer": Trees,
  "perfect-reader": BookCheck,
  "island-navigator": Anchor,
  "perfect-listener": Ear,
  "quill-apprentice": Feather,
  "royal-scribe": Crown,
  "kingdom-chronicler": ScrollText,
};
