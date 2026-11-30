"use client";

import { useEffect, useRef, useState } from "react";
import { Clock3, Lightbulb, PenLine } from "lucide-react";
import { WRITING_RULES, isWritingUnlocked, type WritingSubmission } from "@/lib/game-store";
import type { WritingHistoryEntry } from "@/lib/writing-drafts";
import { useGameProfile, useHydrated } from "@/lib/use-game-profile";
import { TASK_LABEL, getWritingExercise } from "@/data/writing";
import { TaskVisual } from "./TaskVisual";
import { WritingEditor } from "./WritingEditor";
import { WritingResult } from "./WritingResult";
import { WritingLocked, WritingShell } from "./WritingShell";

/** One writing task: the exam-style question on the left, the editor (or the result) on the right. */
export function WritingExercisePage({ questId }: { questId: string }) {
  const exercise = getWritingExercise(questId)!;
  const profile = useGameProfile();
  const ready = useHydrated();
  const [result, setResult] = useState<{ submission: WritingSubmission; entry: WritingHistoryEntry } | null>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const rules = WRITING_RULES[exercise.task];

  useEffect(() => {
    if (result) resultHeading.current?.focus();
  }, [result]);

  const crumbs = [{ label: "Writing Kingdom", href: "/writing" }, { label: exercise.title }];

  if (ready && !isWritingUnlocked(profile)) {
    return (
      <WritingShell crumbs={crumbs}>
        <WritingLocked />
      </WritingShell>
    );
  }

  return (
    <WritingShell crumbs={crumbs}>
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="border-2 border-outline bg-accent-soft px-2 py-1 font-pixel text-pixel-xs leading-none text-link">
          {TASK_LABEL[exercise.task].toUpperCase()} · {exercise.typeLabel.toUpperCase()}
        </span>
        <span className="flex items-center gap-1.5 text-sm font-bold text-foreground-strong">
          <Clock3 size={14} aria-hidden="true" /> {rules.minutes} minutes · at least {rules.minWords} words
        </span>
      </header>
      <h1 className="mt-3 font-pixel text-pixel-lg leading-[1.7] text-foreground">{exercise.title.toUpperCase()}</h1>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <section aria-labelledby="task-paper" className="flex flex-col gap-4 lg:sticky lg:top-24">
          <div className="border-3 border-outline bg-paper p-4 shadow-pixel-lg sm:p-5">
            <h2 id="task-paper" className="font-pixel text-pixel-xs leading-relaxed text-muted-foreground">
              WRITING {exercise.task === "task-2" ? "TASK 2" : "TASK 1"}
            </h2>
            <div className="mt-3 flex flex-col gap-2 text-base leading-relaxed text-foreground">
              {exercise.prompt.map((paragraph, i) => (
                <p key={i} className={i === exercise.prompt.length - 1 && exercise.task === "task-2" ? "font-bold" : undefined}>
                  {paragraph}
                </p>
              ))}
              {exercise.bullets && (
                <ul className="ml-5 list-disc font-bold">
                  {exercise.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                </ul>
              )}
              <div className="mt-1 border-t border-dashed border-border pt-2 text-sm text-foreground-strong">
                {exercise.instructions.map((line) => <p key={line}>{line}</p>)}
              </div>
            </div>
          </div>
          {exercise.visual && <TaskVisual visual={exercise.visual} />}
          <aside aria-labelledby="tips-title" className="border-2 border-border-strong bg-surface p-4">
            <h2 id="tips-title" className="flex items-center gap-2 font-pixel text-pixel-xs leading-relaxed text-foreground">
              <Lightbulb size={14} aria-hidden="true" /> PLANNING TIPS
            </h2>
            <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-sm leading-snug text-foreground-strong">
              {exercise.tips.map((tip) => <li key={tip}>{tip}</li>)}
            </ul>
          </aside>
        </section>

        <div>
          {!ready ? (
            <div className="flex min-h-[20rem] items-center justify-center gap-2 border-3 border-outline bg-surface text-muted-foreground">
              <PenLine size={18} aria-hidden="true" /> Loading your draft…
            </div>
          ) : result ? (
            <WritingResult
              exercise={exercise}
              submission={result.submission}
              entry={result.entry}
              onKeepEditing={() => setResult(null)}
              headingRef={resultHeading}
            />
          ) : (
            <WritingEditor
              questId={exercise.id}
              task={exercise.task}
              onSubmitted={(submission, entry) => setResult({ submission, entry })}
            />
          )}
        </div>
      </div>
    </WritingShell>
  );
}
