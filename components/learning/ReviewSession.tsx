"use client";

import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { seededPick, type Exercise, type Lesson } from "@/lib/curriculum-engine";
import { studyDateKey, type GameProfile } from "@/lib/game-store";
import { completeReviewSession, type ExerciseResult, type ReviewOutcome } from "@/lib/learning-actions";
import { pickReviewTopics, topicKey } from "@/lib/review-engine";
import { starsFor } from "@/lib/progression-config";
import { useGameProfile, useHydrated } from "@/lib/use-game-profile";
import { ALL_EXERCISES } from "@/data/curriculum";
import { PixelLink } from "@/components/ui/PixelButton";
import { LessonResult } from "./LessonResult";
import { LessonRunner } from "./LessonRunner";

/** Builds a 5-exercise review from due and weak topics, using exercises from lessons already played. */
export function buildReviewLesson(profile: GameProfile, today: string): Lesson | null {
  const topics = pickReviewTopics(profile.review, today, 5);
  if (!topics.length) return null;
  const played = new Set(Object.keys(profile.learning.lessons));
  const exercises: Exercise[] = [];
  for (const item of topics) {
    const pool = ALL_EXERCISES.filter((x) => played.has(x.lessonId) && topicKey(x.exercise.topic) === topicKey(item.topic)).map((x) => x.exercise);
    const pick = seededPick(pool, 1, `${today}:${item.topic}`)[0];
    if (pick) exercises.push({ ...pick, id: `review-${exercises.length + 1}-${pick.id}` });
  }
  if (!exercises.length) return null;
  return { id: `review-${today}`, unitId: "review", title: "Review Session", objective: "Practise the topics you found hardest.", kind: "review", minutes: 3, exercises };
}

/** /practice/review — spaced-repetition session. */
export function ReviewSession() {
  const profile = useGameProfile();
  const ready = useHydrated();
  const [attempt, setAttempt] = useState(0);
  if (!ready) return <main id="content" className="grid min-h-dvh place-items-center text-muted-foreground">Preparing your review…</main>;
  return <ReviewRound key={attempt} profile={profile} onAgain={() => setAttempt((n) => n + 1)} />;
}

/** One review round. The exercises are chosen once, when the round starts. */
function ReviewRound({ profile, onAgain }: { profile: GameProfile; onAgain: () => void }) {
  const [session] = useState(() => buildReviewLesson(profile, studyDateKey()));
  const [done, setDone] = useState<{ outcome: ReviewOutcome; results: ExerciseResult[] } | null>(null);

  if (!session) {
    return (
      <main id="content" className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="font-pixel text-pixel-lg leading-relaxed text-foreground">NOTHING TO REVIEW YET</h1>
        <p className="text-base text-foreground-strong">Play a few lessons first. Anything you miss will come back here.</p>
        <PixelLink href="/" icon={ArrowLeft} iconPosition="start">Back to the path</PixelLink>
      </main>
    );
  }

  if (done) {
    const { outcome, results } = done;
    return (
      <LessonResult
        title="Review session"
        accuracy={outcome.accuracy}
        stars={starsFor(outcome.accuracy)}
        passed={outcome.accuracy >= 60}
        results={results}
        xpLines={outcome.earnedXP ? [{ label: "Daily review reward", xp: outcome.earnedXP }] : []}
        earnedXP={outcome.earnedXP}
        streak={outcome.streak}
        note={outcome.rewardAlreadyClaimed ? "You already collected today's review reward. Reviewing again still strengthens your memory." : undefined}
        continueHref="/practice"
        continueLabel="Back to Practice"
        onRetry={onAgain}
      />
    );
  }

  return (
    <LessonRunner
      lesson={session}
      exitHref="/practice"
      onFinish={(results, seconds) => setDone({ outcome: completeReviewSession(results, seconds), results })}
    />
  );
}
