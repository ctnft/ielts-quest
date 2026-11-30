"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CircleCheck, CircleX, Lightbulb, X } from "lucide-react";
import { cx } from "@/lib/cx";
import { checkAnswer, isAnswerReady, type Answer, type CheckResult, type Lesson } from "@/lib/curriculum-engine";
import type { ExerciseResult } from "@/lib/learning-actions";
import { stopSpeaking } from "@/lib/speech";
import { ExerciseRenderer } from "./ExerciseRenderer";

export type LessonRunnerProps = {
  lesson: Lesson;
  exitHref: string;
  /** Called once with every exercise result and the active time in seconds. */
  onFinish: (results: ExerciseResult[], seconds: number) => void;
};

/**
 * Plays a lesson one exercise at a time: answer → Check → immediate feedback with an
 * explanation → Continue. Mistakes never cost anything; they go to the review queue.
 */
export function LessonRunner({ lesson, exitHref, onFinish }: LessonRunnerProps) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<Answer>(null);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [results, setResults] = useState<ExerciseResult[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const startedAt = useRef(0);
  const actionRef = useRef<HTMLButtonElement>(null);

  const exercise = lesson.exercises[index];
  const ready = isAnswerReady(exercise, answer);
  const total = lesson.exercises.length;

  useEffect(() => {
    startedAt.current = Date.now();
    return () => stopSpeaking();
  }, []);

  function check() {
    if (!ready || result) return;
    const checked = checkAnswer(exercise, answer);
    setResult(checked);
    setResults((list) => [...list, { exercise, correct: checked.correct }]);
    requestAnimationFrame(() => actionRef.current?.focus());
  }

  function next() {
    stopSpeaking();
    if (index + 1 >= total) {
      onFinish(results, Math.round((Date.now() - startedAt.current) / 1000));
      return;
    }
    setIndex(index + 1);
    setAnswer(null);
    setResult(null);
    setShowHint(false);
  }

  // Enter = Check / Continue (when not typing in a multi-line answer).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Enter" || event.shiftKey) return;
      if ((event.target as HTMLElement).tagName === "TEXTAREA") return;
      if ((event.target as HTMLElement).tagName === "BUTTON") return;
      event.preventDefault();
      if (result) next();
      else check();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="sticky top-0 z-20 border-b-3 border-outline bg-surface">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <button type="button" onClick={() => setConfirmExit(true)} className="grid size-11 place-items-center border-2 border-outline bg-surface text-foreground" aria-label="Leave lesson">
            <X size={22} aria-hidden="true" />
          </button>
          <div className="flex-1">
            <div className="flex h-4 gap-1" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={results.length} aria-valuetext={`${results.length} of ${total} exercises done`}>
              {lesson.exercises.map((item, i) => (
                <span key={item.id} className={cx("flex-1 border-2 border-outline", i < results.length ? (results[i].correct ? "bg-success" : "bg-error") : i === index ? "bg-primary" : "bg-sunken")} />
              ))}
            </div>
          </div>
          <span className="font-pixel text-pixel-xs text-foreground" aria-hidden="true">{Math.min(index + 1, total)}/{total}</span>
        </div>
        {confirmExit && (
          <div role="alertdialog" aria-labelledby="exit-title" className="mx-auto max-w-3xl border-t-2 border-dashed border-border px-4 py-3">
            <p id="exit-title" className="font-bold text-foreground">Leave this lesson? Your answers so far won&apos;t be saved.</p>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={() => setConfirmExit(false)} className="min-h-11 border-2 border-b-4 border-outline bg-primary px-4 font-bold text-on-primary">Keep learning</button>
              <Link href={exitHref} className="inline-flex min-h-11 items-center border-2 border-b-4 border-border-strong bg-surface px-4 font-bold text-foreground">Leave</Link>
            </div>
          </div>
        )}
      </header>

      <main id="content" className="mx-auto w-full max-w-3xl flex-1 px-4 pb-64 pt-6">
        <p className="text-sm font-bold text-muted-foreground">{lesson.title}</p>
        <section key={exercise.id} aria-label={`Exercise ${index + 1} of ${total}`} className="mt-2">
          <ExerciseRenderer exercise={exercise} answer={answer} setAnswer={setAnswer} result={result} />
        </section>
        {exercise.hint && !result && (
          <div className="mt-5">
            {showHint ? (
              <p className="flex gap-2 border-l-4 border-outline bg-xp-soft p-3 text-base text-foreground" role="note">
                <Lightbulb size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-xp" /> {exercise.hint}
              </p>
            ) : (
              <button type="button" onClick={() => setShowHint(true)} className="inline-flex min-h-11 items-center gap-2 font-bold text-link">
                <Lightbulb size={18} aria-hidden="true" /> Show a hint
              </button>
            )}
          </div>
        )}
      </main>

      <footer
        className={cx(
          "fixed inset-x-0 bottom-0 z-20 border-t-3 border-outline pb-[env(safe-area-inset-bottom)]",
          !result ? "bg-surface" : result.correct ? "bg-success-soft" : "bg-error-soft",
        )}
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div aria-live="polite" className="min-h-0 flex-1">
            {result && (
              <div className="motion-safe:animate-reward-pop">
                <p className={cx("flex items-center gap-2 text-lg font-extrabold", result.correct ? "text-success" : "text-error")}>
                  {result.correct ? <CircleCheck size={22} aria-hidden="true" /> : <CircleX size={22} aria-hidden="true" />}
                  {result.correct ? "Great job!" : "Not quite — here's the answer"}
                </p>
                {!result.correct && <p className="mt-1 text-base font-bold text-foreground">Answer: {result.expected}</p>}
                <p className="mt-1 text-base text-foreground-strong">{exercise.explain}</p>
              </div>
            )}
          </div>
          <button
            ref={actionRef}
            type="button"
            onClick={result ? next : check}
            disabled={!result && !ready}
            className={cx(
              "min-h-12 w-full border-2 border-outline px-6 font-pixel text-pixel-sm uppercase shadow-[0_4px_0_var(--color-outline)] sm:w-auto",
              "disabled:cursor-not-allowed disabled:opacity-45",
              result ? (result.correct ? "bg-success text-on-secondary" : "bg-error text-on-destructive") : "bg-primary text-on-primary",
            )}
          >
            {result ? (index + 1 >= total ? "See results" : "Continue") : "Check"}
          </button>
        </div>
      </footer>
    </div>
  );
}
