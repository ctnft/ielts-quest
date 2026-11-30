"use client";

import { Gift, Sparkles } from "lucide-react";
import { useState } from "react";
import { openUnitChest, type ChestOutcome } from "@/lib/learning-actions";
import type { NodeState, Unit } from "@/lib/curriculum-engine";
import { LEARNING_REWARDS } from "@/lib/progression-config";
import { PixelButton } from "@/components/ui/PixelButton";

/** The unit chest: claimable once, after every lesson of the unit is passed. */
export function UnitReward({ unit, state }: { unit: Unit; state: NodeState }) {
  const [outcome, setOutcome] = useState<ChestOutcome | null>(null);
  if (outcome?.opened) {
    return (
      <div className="border-3 border-outline bg-xp-soft p-4 text-center shadow-pixel-lg motion-safe:animate-reward-pop" role="status">
        <Sparkles size={28} aria-hidden="true" className="mx-auto text-xp" />
        <p className="mt-2 font-pixel text-pixel-sm text-xp">CHEST OPENED!</p>
        <p className="mt-1 text-lg font-extrabold text-foreground">+{outcome.earnedXP} XP</p>
        {outcome.levelAfter > outcome.levelBefore && <p className="mt-1 font-bold text-success">Level up! You reached level {outcome.levelAfter}.</p>}
      </div>
    );
  }
  return (
    <div className="border-3 border-outline bg-surface p-4 shadow-pixel-lg">
      <p className="font-pixel text-pixel-xs leading-relaxed text-link">UNIT CHEST</p>
      <h3 className="mt-1 text-lg font-extrabold text-foreground">Level {unit.number} treasure</h3>
      <p className="mt-1 text-base text-foreground-strong">
        {state === "completed"
          ? "You already opened this chest."
          : state === "available"
            ? `You passed every lesson in “${unit.title}”. Open the chest for ${LEARNING_REWARDS.unitChest} XP!`
            : `Pass every lesson in “${unit.title}” to open this chest (+${LEARNING_REWARDS.unitChest} XP).`}
      </p>
      {state === "available" && (
        <PixelButton
          className="mt-4"
          fullWidth
          icon={Gift}
          iconPosition="start"
          onClick={() => setOutcome(openUnitChest(unit.id, unit.lessons.map((lesson) => lesson.id)))}
        >
          Open chest
        </PixelButton>
      )}
    </div>
  );
}
