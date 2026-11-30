import Link from "next/link";
import { ArrowRight, Check, Clock3, Feather, PenLine, Zap } from "lucide-react";
import { cx } from "@/lib/cx";
import { FIRST_CLEAR_BONUS, WRITING_PRACTICE_XP, WRITING_RULES, countWritingWords, type GameProfile } from "@/lib/game-store";
import type { WritingExercise } from "@/lib/writing";
import type { WritingStore } from "@/lib/writing-drafts";
import { getExerciseStatus } from "./writing-status";

const STATUS = {
  completed: { label: "Completed", icon: Check, chip: "bg-success-soft text-success" },
  "in-progress": { label: "In progress", icon: PenLine, chip: "bg-accent-soft text-link" },
  "not-started": { label: "Not started", icon: Feather, chip: "bg-sunken text-muted-foreground" },
} as const;

export type WritingTaskSelectorProps = {
  headingId: string;
  title: string;
  description: string;
  exercises: WritingExercise[];
  profile: GameProfile;
  store: WritingStore;
  ready: boolean;
};

/** A section of writing tasks as cards, each linking to its own editor page. */
export function WritingTaskSelector({ headingId, title, description, exercises, profile, store, ready }: WritingTaskSelectorProps) {
  const done = ready ? exercises.filter((exercise) => getExerciseStatus(profile, store, exercise.id) === "completed").length : 0;
  return (
    <section aria-labelledby={headingId} className="mt-8">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id={headingId} className="font-pixel text-pixel-md leading-relaxed text-foreground">{title}</h2>
          <p className="mt-1 max-w-2xl text-base text-muted-foreground">{description}</p>
        </div>
        <span className="font-pixel text-pixel-xs text-muted-foreground">{done} / {exercises.length} COMPLETED</span>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {exercises.map((exercise) => {
          const status = ready ? getExerciseStatus(profile, store, exercise.id) : "not-started";
          const style = STATUS[status];
          const Icon = style.icon;
          const draft = ready ? store.drafts[exercise.id] : undefined;
          const rules = WRITING_RULES[exercise.task];
          return (
            <li key={exercise.id}>
              <Link
                href={`/writing/${exercise.id}`}
                className="group flex h-full flex-col gap-3 border-2 border-outline bg-surface p-4 shadow-pixel-offset transition-[translate,box-shadow] duration-[var(--duration-fast)] hover:-translate-y-0.5 hover:shadow-[4px_5px_0_var(--color-outline)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="border-2 border-outline bg-paper px-2 py-1 font-pixel text-pixel-xs leading-none text-foreground">
                    {exercise.typeLabel.toUpperCase()}
                  </span>
                  <span className={cx("inline-flex items-center gap-1 px-2 py-1 text-sm font-bold", style.chip)}>
                    <Icon size={14} aria-hidden="true" /> {style.label}
                  </span>
                </div>
                <p className="text-lg font-extrabold leading-snug text-foreground">{exercise.title}</p>
                <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">{exercise.prompt[0]}</p>
                <p className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-bold text-foreground-strong">
                  <span className="inline-flex items-center gap-1"><Clock3 size={14} aria-hidden="true" /> {rules.minutes} min</span>
                  <span>{rules.minWords}+ words</span>
                  {status !== "completed" && (
                    <span className="inline-flex items-center gap-1 text-xp">
                      <Zap size={14} aria-hidden="true" /> {WRITING_PRACTICE_XP + FIRST_CLEAR_BONUS} XP
                    </span>
                  )}
                  {draft && draft.text.trim() && <span className="text-link">Draft: {countWritingWords(draft.text)} words</span>}
                </p>
                <span className="inline-flex items-center gap-1.5 font-pixel text-pixel-xs text-link">
                  {status === "completed" ? "PRACTISE AGAIN" : status === "in-progress" ? "CONTINUE" : "START"}
                  <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
