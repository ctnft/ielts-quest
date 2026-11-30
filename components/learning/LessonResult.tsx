"use client";

import { ArrowRight, ChevronsUp, Flame, RotateCcw, Star, Zap } from "lucide-react";
import { cx } from "@/lib/cx";
import type { ExerciseResult, LessonOutcome } from "@/lib/learning-actions";
import { checkAnswer } from "@/lib/curriculum-engine";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { PixelButton, PixelLink } from "@/components/ui/PixelButton";
import { PlayerSprite } from "@/components/world-map/PlayerSprite";

export type LessonResultProps = {
  title: string;
  accuracy: number;
  stars: 0 | 1 | 2 | 3;
  passed: boolean;
  results: ExerciseResult[];
  /** XP breakdown (empty for replays). */
  xpLines: { label: string; xp: number }[];
  earnedXP: number;
  levelUp?: number | null;
  streak: number;
  note?: string;
  continueHref: string;
  continueLabel?: string;
  onRetry: () => void;
};

/** End-of-lesson screen: stars, XP and a friendly review of mistakes. Never punitive. */
export function LessonResult({ title, accuracy, stars, passed, results, xpLines, earnedXP, levelUp, streak, note, continueHref, continueLabel = "Continue", onRetry }: LessonResultProps) {
  const mistakes = results.filter((r) => !r.correct);
  return (
    <main id="content" className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-5 px-4 py-8">
      <section aria-labelledby="result-title" className="border-3 border-outline bg-surface p-5 text-center shadow-pixel-lg sm:p-7">
        <div className="mx-auto w-fit motion-safe:animate-pixel-bob" aria-hidden="true">
          <PlayerSprite className="h-20 w-auto" />
        </div>
        <p className="mt-3 font-pixel text-pixel-xs leading-relaxed text-muted-foreground">{title.toUpperCase()}</p>
        <h1 id="result-title" tabIndex={-1} className="mt-2 font-pixel text-pixel-lg leading-relaxed text-foreground">
          {passed ? (stars === 3 ? "PERFECT!" : "LESSON COMPLETE!") : "SO CLOSE!"}
        </h1>
        <div className="mt-3 flex justify-center gap-2" role="img" aria-label={`${stars} of 3 stars`}>
          {[1, 2, 3].map((i) => (
            <Star
              key={i}
              size={44}
              aria-hidden="true"
              fill="currentColor"
              className={cx(i <= stars ? "text-xp motion-safe:animate-reward-pop" : "text-border-strong")}
              style={{ animationDelay: `${i * 180}ms` }}
            />
          ))}
        </div>
        <p className="mt-3 text-base text-foreground-strong">
          {passed
            ? `You got ${accuracy}% right.`
            : `You got ${accuracy}%. Reach 60% to complete the lesson — your mistakes are saved for review, so try again whenever you're ready.`}
        </p>

        <dl className="mt-5 grid grid-cols-3 gap-2.5">
          <div className="border-2 border-border-strong bg-sunken p-3">
            <dt className="font-pixel text-pixel-xs text-muted-foreground">ACCURACY</dt>
            <dd className="mt-1 font-pixel text-pixel-md text-foreground">{accuracy}%</dd>
          </div>
          <div className="border-2 border-border-strong bg-xp-soft p-3">
            <dt className="font-pixel text-pixel-xs text-xp">XP</dt>
            <dd className="mt-1 font-pixel text-pixel-md text-foreground"><AnimatedNumber value={earnedXP} initialFrom={0} prefix="+" /></dd>
          </div>
          <div className="border-2 border-border-strong bg-sunken p-3">
            <dt className="font-pixel text-pixel-xs text-muted-foreground">STREAK</dt>
            <dd className="mt-1 flex items-center justify-center gap-1 font-pixel text-pixel-md text-foreground"><Flame size={18} aria-hidden="true" className="text-warning" />{streak}</dd>
          </div>
        </dl>

        {xpLines.length > 0 ? (
          <ul className="mt-4 flex flex-col gap-1.5 text-left" aria-label="XP earned">
            {xpLines.map((line) => (
              <li key={line.label} className="flex items-center justify-between border-2 border-outline bg-xp-soft px-3 py-2 font-bold text-foreground motion-safe:animate-reward-pop">
                <span className="flex items-center gap-2"><Zap size={16} aria-hidden="true" className="text-xp" /> {line.label}</span>
                <span className="text-xp">+{line.xp} XP</span>
              </li>
            ))}
          </ul>
        ) : (
          note && <p className="mt-4 text-sm text-muted-foreground">{note}</p>
        )}
        {levelUp && (
          <p className="mt-3 flex items-center justify-center gap-2 border-2 border-outline bg-success-soft p-3 font-bold text-success motion-safe:animate-reward-pop">
            <ChevronsUp size={18} aria-hidden="true" /> Level up! You reached level {levelUp}.
          </p>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <PixelButton variant={passed ? "secondary" : "primary"} icon={RotateCcw} iconPosition="start" onClick={onRetry}>
            {passed ? "Practise again" : "Try again"}
          </PixelButton>
          <PixelLink href={continueHref} variant={passed ? "primary" : "secondary"} icon={ArrowRight}>{continueLabel}</PixelLink>
        </div>
      </section>

      {mistakes.length > 0 && (
        <section aria-labelledby="mistakes-title" className="border-3 border-outline bg-surface p-5 shadow-pixel-lg">
          <h2 id="mistakes-title" className="font-pixel text-pixel-sm leading-relaxed text-foreground">LEARN FROM YOUR MISTAKES</h2>
          <p className="mt-1 text-sm text-muted-foreground">These topics are now in your review queue (Practice).</p>
          <ul className="mt-3 flex flex-col gap-3">
            {mistakes.map(({ exercise }) => (
              <li key={exercise.id} className="border-l-4 border-error bg-error-soft p-3">
                <p className="font-pixel text-pixel-xs leading-relaxed text-error">{exercise.topic.toUpperCase()}</p>
                <p className="mt-1 font-bold text-foreground">Answer: {checkAnswer(exercise, null).expected}</p>
                <p className="mt-1 text-base text-foreground-strong">{exercise.explain}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

export type { LessonOutcome };
