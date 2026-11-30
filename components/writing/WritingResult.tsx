"use client";

import type { Ref } from "react";
import { ArrowLeft, ChevronsUp, Coins, Feather, PenLine, Star, Target } from "lucide-react";
import { ACHIEVEMENTS, WRITING_RULES, type WritingSubmission } from "@/lib/game-store";
import type { WritingExercise } from "@/lib/writing";
import { updateHistoryChecklist, type WritingHistoryEntry } from "@/lib/writing-drafts";
import { useWritingStore } from "@/lib/use-game-profile";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { PixelButton, PixelLink } from "@/components/ui/PixelButton";
import { ACHIEVEMENT_ICONS } from "@/components/game/achievement-icons";
import { WritingAssessment } from "./WritingAssessment";

const minutes = (ms: number) => `${Math.floor(ms / 60_000)} min ${Math.floor((ms % 60_000) / 1000)} s`;
const dateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export type WritingResultProps = {
  exercise: WritingExercise;
  submission: WritingSubmission;
  entry: WritingHistoryEntry;
  onKeepEditing: () => void;
  headingRef?: Ref<HTMLHeadingElement>;
};

/** After submitting: what was saved, any reward, the self-assessment and the draft history. */
export function WritingResult({ exercise, submission, entry, onKeepEditing, headingRef }: WritingResultProps) {
  const store = useWritingStore();
  const history = store.history[exercise.id] ?? [];
  const current = history.find((item) => item.id === entry.id) ?? entry;
  const { minWords } = WRITING_RULES[exercise.task];
  const complete = submission.check.status === "complete";

  const kicker = complete ? (submission.firstClear ? "TASK COMPLETED" : "PRACTICE SAVED") : "PRACTICE SAVED";
  const message = complete
    ? submission.firstClear
      ? `You completed this task for the first time and earned ${submission.earnedXP} XP (10 XP practice + 20 XP first-clear bonus).`
      : "You already completed this task before, so this submission doesn't award XP. It's saved in your history."
    : `Saved as practice. Reach ${minWords} words to complete the task and earn XP.`;

  return (
    <section aria-labelledby="writing-result-title" className="flex flex-col gap-5 border-3 border-outline bg-surface p-4 shadow-pixel-lg sm:p-6">
      <div className="text-center">
        <span className="mx-auto grid size-16 place-items-center border-3 border-outline bg-xp-soft text-xp shadow-pixel-offset motion-safe:animate-reward-pop" aria-hidden="true">
          {complete ? <Feather size={32} /> : <Target size={32} />}
        </span>
        <p className="mt-3 font-pixel text-pixel-xs leading-relaxed text-muted-foreground">{kicker}</p>
        <h2 id="writing-result-title" ref={headingRef} tabIndex={-1} className="mt-1 font-pixel text-pixel-lg leading-relaxed text-foreground">
          {submission.check.words} WORDS
        </h2>
        <p className="mx-auto mt-1 max-w-lg text-base leading-relaxed text-muted-foreground">{message}</p>
      </div>

      <dl className="grid grid-cols-3 gap-2.5">
        {[
          { label: "MINIMUM", value: <>{minWords}</> },
          { label: "TIME SPENT", value: <span className="text-pixel-sm">{minutes(entry.elapsedMs)}</span> },
          { label: "XP EARNED", value: <AnimatedNumber value={submission.earnedXP} initialFrom={0} prefix="+" /> },
        ].map((stat) => (
          <div key={stat.label} className="flex flex-col items-center gap-2 border-2 border-border-strong bg-sunken px-2 py-3 text-center">
            <dt className="font-pixel text-pixel-xs leading-relaxed text-muted-foreground">{stat.label}</dt>
            <dd className="font-pixel text-pixel-md text-foreground">{stat.value}</dd>
          </div>
        ))}
      </dl>

      {(submission.newAchievements.length > 0 || submission.levelAfter > submission.levelBefore) && (
        <ul className="flex flex-col gap-2" aria-label="Rewards">
          {submission.newAchievements.map((id) => {
            const Icon = ACHIEVEMENT_ICONS[id];
            return (
              <li key={id} className="flex items-center gap-3 border-2 border-outline bg-xp-soft p-3 motion-safe:animate-reward-pop">
                <span className="grid size-10 shrink-0 place-items-center border-2 border-outline bg-primary text-on-primary" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-pixel text-pixel-xs leading-relaxed text-xp">ACHIEVEMENT UNLOCKED</span>
                  <span className="block font-extrabold text-foreground">{ACHIEVEMENTS[id].title}</span>
                  <span className="block text-sm text-muted-foreground">{ACHIEVEMENTS[id].description}</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-xp">
                  <Coins size={15} aria-hidden="true" /> +{ACHIEVEMENTS[id].coins}
                </span>
              </li>
            );
          })}
          {submission.levelAfter > submission.levelBefore && (
            <li className="flex items-center gap-2 border-2 border-outline bg-success-soft p-3 font-bold text-success">
              <ChevronsUp size={18} aria-hidden="true" /> Level up! You reached level {submission.levelAfter}.
            </li>
          )}
        </ul>
      )}

      <div className="flex flex-col justify-center gap-3 sm:flex-row">
        <PixelButton variant="secondary" icon={PenLine} iconPosition="start" onClick={onKeepEditing}>Keep editing</PixelButton>
        <PixelLink href="/writing" icon={ArrowLeft} iconPosition="start">Writing Kingdom</PixelLink>
      </div>

      <div className="border-t-2 border-dashed border-border pt-5">
        <WritingAssessment
          task={exercise.task}
          checked={current.checked}
          onChange={(checked) => updateHistoryChecklist(exercise.id, current.id, checked)}
        />
      </div>

      <section aria-labelledby="history-title" className="border-t-2 border-dashed border-border pt-5">
        <h3 id="history-title" className="font-pixel text-pixel-sm leading-relaxed text-foreground">DRAFT HISTORY</h3>
        <p className="mt-1 text-sm text-muted-foreground">Your last {history.length} submissions for this task (up to 5 are kept on this device).</p>
        <ol className="mt-3 flex flex-col gap-2">
          {history.map((item) => (
            <li key={item.id}>
              <details className="border-2 border-border-strong bg-surface">
                <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm">
                  <span className="font-bold text-foreground">{dateTime(item.submittedAt)}</span>
                  <span className="text-muted-foreground">{item.words} words</span>
                  <span className={item.status === "complete" ? "font-bold text-success" : "font-bold text-warning"}>
                    {item.status === "complete" ? "Met the minimum" : "Below the minimum"}
                  </span>
                  {item.id === current.id && (
                    <span className="inline-flex items-center gap-1 text-xp">
                      <Star size={13} aria-hidden="true" /> This submission
                    </span>
                  )}
                </summary>
                <p className="whitespace-pre-wrap border-t border-border bg-paper px-3 py-3 text-base leading-relaxed text-foreground">{item.text}</p>
              </details>
            </li>
          ))}
        </ol>
      </section>
    </section>
  );
}
