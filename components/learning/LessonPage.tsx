"use client";

import { useState } from "react";
import { ArrowLeft, Lock } from "lucide-react";
import { completeLesson, type ExerciseResult, type LessonOutcome } from "@/lib/learning-actions";
import { useGameProfile, useHydrated } from "@/lib/use-game-profile";
import { getLessonContext } from "@/data/curriculum";
import { PixelLink } from "@/components/ui/PixelButton";
import { LessonResult } from "./LessonResult";
import { LessonRunner } from "./LessonRunner";
import { usePathStates } from "./LearningPath";

/** /learn/[lessonId]: plays the lesson if it's unlocked, then shows the result. */
export function LessonPage({ lessonId }: { lessonId: string }) {
  const context = getLessonContext(lessonId)!;
  const { lesson, unit } = context;
  const profile = useGameProfile();
  const ready = useHydrated();
  const { states } = usePathStates(profile);
  const [attempt, setAttempt] = useState(0);
  const [done, setDone] = useState<{ outcome: LessonOutcome; results: ExerciseResult[] } | null>(null);

  if (!ready) {
    return <main id="content" className="grid min-h-dvh place-items-center text-muted-foreground">Loading lesson…</main>;
  }

  if (states.get(lessonId) === "locked") {
    return (
      <main id="content" className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-4 px-4 text-center">
        <span className="grid size-16 place-items-center border-3 border-outline bg-sunken text-foreground shadow-pixel-offset" aria-hidden="true">
          <Lock size={28} />
        </span>
        <h1 className="font-pixel text-pixel-lg leading-relaxed text-foreground">LESSON LOCKED</h1>
        <p className="text-base text-foreground-strong">
          “{lesson.title}” opens after you finish the lesson before it. Lessons unlock by learning, not by XP.
        </p>
        <PixelLink href="/" icon={ArrowLeft} iconPosition="start">Back to the path</PixelLink>
      </main>
    );
  }

  if (done) {
    const { outcome, results } = done;
    return (
      <LessonResult
        title={`Level ${unit.number} · ${lesson.title}`}
        accuracy={outcome.accuracy}
        stars={outcome.stars}
        passed={outcome.passed}
        results={results}
        xpLines={outcome.xpLines}
        earnedXP={outcome.earnedXP}
        levelUp={outcome.levelAfter > outcome.levelBefore ? outcome.levelAfter : null}
        streak={outcome.streak}
        note={outcome.passed ? "You already earned XP for this lesson — practising again improves your stars and review schedule." : undefined}
        continueHref="/"
        continueLabel="Back to the path"
        onRetry={() => {
          setDone(null);
          setAttempt((n) => n + 1);
        }}
      />
    );
  }

  return (
    <LessonRunner
      key={attempt}
      lesson={lesson}
      exitHref="/"
      onFinish={(results, seconds) => setDone({ outcome: completeLesson(lesson, results, seconds), results })}
    />
  );
}
