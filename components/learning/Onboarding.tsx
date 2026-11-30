"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Compass, Swords } from "lucide-react";
import { cx } from "@/lib/cx";
import { completeOnboarding } from "@/lib/learning-actions";
import { DAILY_GOAL_OPTIONS, type DailyGoalMinutes } from "@/lib/progression-config";
import { PixelButton } from "@/components/ui/PixelButton";
import { PlayerSprite } from "@/components/world-map/PlayerSprite";

const GOAL_NOTE: Record<DailyGoalMinutes, string> = { 5: "Casual", 10: "Regular", 15: "Serious", 20: "Intense" };

/** First-visit welcome: what the path is, and a daily goal. Shown once. */
export function Onboarding({ returning }: { returning: boolean }) {
  const [goal, setGoal] = useState<DailyGoalMinutes>(10);
  const router = useRouter();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[rgb(23_50_77/0.6)] p-4">
      <section role="dialog" aria-modal="true" aria-labelledby="onboarding-title" className="w-full max-w-lg border-3 border-outline bg-surface p-5 shadow-pixel-lg motion-safe:animate-reward-pop sm:p-7">
        <div className="flex items-end gap-3">
          <PlayerSprite className="h-20 w-auto" />
          <p className="mb-2 border-2 border-outline bg-paper px-3 py-2 text-base font-bold text-foreground">
            {returning ? "Welcome back, adventurer! The realm has changed." : "Hi! I'm your guide. Ready for an adventure?"}
          </p>
        </div>
        <h1 id="onboarding-title" ref={heading} tabIndex={-1} className="mt-5 font-pixel text-pixel-lg leading-relaxed text-foreground">
          {returning ? "A NEW PATH OPENS" : "WELCOME TO IELTS QUEST"}
        </h1>
        <p className="mt-2 text-base leading-relaxed text-foreground-strong">
          Learn English one short lesson at a time — words, grammar, reading, listening, speaking and writing, all on one
          path. Each lesson takes 2–4 minutes. Mistakes are fine: they come back later for review.
        </p>
        {returning && (
          <p className="mt-2 text-sm text-muted-foreground">
            Your XP, coins, achievements, exam results and writing drafts are all safe. Full IELTS tests now live in the Exam Lab.
          </p>
        )}
        <fieldset className="mt-5">
          <legend className="font-pixel text-pixel-xs leading-relaxed text-foreground">CHOOSE A DAILY GOAL</legend>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {DAILY_GOAL_OPTIONS.map((minutes) => (
              <label key={minutes} className={cx("flex min-h-16 cursor-pointer flex-col items-center justify-center border-2 border-b-4 p-2 text-center has-focus-visible:outline-3 has-focus-visible:outline-ring", goal === minutes ? "border-secondary bg-accent-soft" : "border-border-strong bg-surface")}>
                <input type="radio" name="goal" className="sr-only" checked={goal === minutes} onChange={() => setGoal(minutes)} />
                <span className="text-lg font-extrabold text-foreground">{minutes} min</span>
                <span className="text-sm text-muted-foreground">{GOAL_NOTE[minutes]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <PixelButton className="mt-6" fullWidth icon={returning ? Swords : ArrowRight} onClick={() => completeOnboarding(goal)}>
          {returning ? "Start the new path" : "Start Level 1"}
        </PixelButton>
        <PixelButton
          className="mt-3"
          variant="secondary"
          fullWidth
          icon={Compass}
          onClick={() => {
            completeOnboarding(goal);
            router.push("/placement");
          }}
        >
          I know some English — take the placement test
        </PixelButton>
        <p className="mt-3 text-center text-sm text-muted-foreground">You can change your goal any time in Profile.</p>
      </section>
    </div>
  );
}
