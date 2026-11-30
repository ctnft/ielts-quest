"use client";

import { useGameProfile, useHydrated } from "@/lib/use-game-profile";
import { AppShell } from "@/components/navigation/LearningNavigation";
import { LearningPath } from "@/components/learning/LearningPath";
import { CefrSummaryCard } from "@/components/assessment/CefrSummaryCard";
import { Onboarding } from "@/components/learning/Onboarding";
import { DailyGoalCard, DailyQuestPanel } from "@/components/quests/DailyQuestPanel";

/** LEARN — the main landing page: the guided learning path. */
export default function LearnPage() {
  const profile = useGameProfile();
  const ready = useHydrated();
  const returning = profile.xp > 0 || profile.completedQuests.length > 0;

  return (
    <AppShell
      aside={
        <div className="sticky top-20 flex flex-col gap-4">
          <DailyGoalCard />
          <DailyQuestPanel />
        </div>
      }
    >
      {ready && !profile.learning.onboarded && <Onboarding returning={returning} />}
      <h1 className="sr-only">Learn — your learning path</h1>
      <div className="mb-6 xl:hidden">
        <DailyGoalCard />
      </div>
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        {ready && <CefrSummaryCard profile={profile} />}
        <LearningPath profile={profile} />
      </div>
    </AppShell>
  );
}
