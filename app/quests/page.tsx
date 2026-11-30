"use client";

import { Flame, Gift } from "lucide-react";
import { getEffectiveStreak, getStreakState } from "@/lib/game-store";
import { useGameProfile, useHydrated } from "@/lib/use-game-profile";
import { ALL_UNITS } from "@/data/curriculum";
import { AppShell } from "@/components/navigation/LearningNavigation";
import { DailyGoalCard, DailyQuestPanel } from "@/components/quests/DailyQuestPanel";
import { AchievementList } from "@/components/game/AchievementList";

/** QUESTS — daily quests, daily goal, streak, chests and achievements. No leaderboards. */
export default function QuestsPage() {
  const profile = useGameProfile();
  const ready = useHydrated();
  const streak = ready ? getEffectiveStreak(profile) : 0;
  const state = ready ? getStreakState(profile) : "none";
  const opened = Object.keys(profile.learning.chests).length;
  return (
    <AppShell>
      <h1 className="font-pixel text-pixel-lg leading-relaxed text-foreground">QUESTS</h1>
      <p className="mt-1 text-base text-foreground-strong">Small goals every day. Quests reward learning something new — not repeating the same lesson.</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <DailyQuestPanel title="TODAY'S QUESTS" />
        <div className="flex flex-col gap-6">
          <DailyGoalCard />
          <section aria-labelledby="streak-title" className="border-3 border-outline bg-surface p-4 shadow-pixel-lg">
            <h2 id="streak-title" className="flex items-center gap-2 font-pixel text-pixel-xs leading-relaxed text-foreground">
              <Flame size={16} aria-hidden="true" className="text-warning" /> STREAK
            </h2>
            <p className="mt-2 text-3xl font-extrabold text-foreground">{ready ? streak : "–"} {streak === 1 ? "day" : "days"}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {state === "studied-today" ? "You studied today — see you tomorrow!" : state === "keep-it-alive" ? "Finish a lesson today to keep your streak." : "Finish a lesson to start a streak."} Days follow Asia/Jakarta time.
            </p>
          </section>
          <section aria-labelledby="chest-title" className="border-3 border-outline bg-surface p-4 shadow-pixel-lg">
            <h2 id="chest-title" className="flex items-center gap-2 font-pixel text-pixel-xs leading-relaxed text-foreground">
              <Gift size={16} aria-hidden="true" className="text-xp" /> UNIT CHESTS
            </h2>
            <p className="mt-2 text-lg font-extrabold text-foreground">{ready ? opened : "–"} / {ALL_UNITS.length} opened</p>
            <p className="mt-1 text-sm text-muted-foreground">Pass every lesson in a level to open its chest on the path (+20 XP).</p>
          </section>
        </div>
      </div>
      <section aria-labelledby="achievements-title" className="mt-8">
        <h2 id="achievements-title" className="font-pixel text-pixel-sm leading-relaxed text-foreground">ACHIEVEMENTS</h2>
        <div className="mt-3"><AchievementList profile={profile} ready={ready} /></div>
      </section>
    </AppShell>
  );
}
