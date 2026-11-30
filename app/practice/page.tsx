"use client";

import Link from "next/link";
import { ArrowRight, FlaskConical } from "lucide-react";
import { studyDateKey } from "@/lib/game-store";
import { useGameProfile, useHydrated } from "@/lib/use-game-profile";
import { AppShell } from "@/components/navigation/LearningNavigation";
import { ReviewPanel } from "@/components/progress/ReviewPanel";
import { SkillProgress } from "@/components/progress/SkillProgress";
import { DailyQuestPanel } from "@/components/quests/DailyQuestPanel";

/** PRACTICE — personalised review and the Exam Lab. */
export default function PracticePage() {
  const profile = useGameProfile();
  const ready = useHydrated();
  return (
    <AppShell aside={<DailyQuestPanel />}>
      <h1 className="font-pixel text-pixel-lg leading-relaxed text-foreground">PRACTICE</h1>
      <p className="mt-1 text-base text-foreground-strong">Strengthen what you&apos;ve learned. Topics you miss come back at the right time: tomorrow, in 3 days, then in a week.</p>
      <div className="mt-6 flex flex-col gap-6">
        {ready ? <ReviewPanel profile={profile} today={studyDateKey()} /> : <p className="text-muted-foreground">Loading your review queue…</p>}
        <SkillProgress profile={profile} />
        <Link href="/exam-lab" className="group flex items-center gap-4 border-3 border-outline bg-paper p-4 shadow-pixel-lg hover:-translate-y-0.5">
          <span className="grid size-12 shrink-0 place-items-center border-2 border-outline bg-secondary text-on-secondary" aria-hidden="true">
            <FlaskConical size={24} />
          </span>
          <span className="flex-1">
            <span className="block font-pixel text-pixel-xs text-link">EXAM LAB</span>
            <span className="block text-lg font-extrabold text-foreground">Full IELTS-style practice</span>
            <span className="block text-sm text-muted-foreground">Reading, Listening and Writing tests for when you&apos;re ready for exam conditions.</span>
          </span>
          <ArrowRight size={20} aria-hidden="true" className="text-link transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </AppShell>
  );
}
