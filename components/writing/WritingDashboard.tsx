"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CalendarCheck, Castle, Check, Clock3, Crown, Feather } from "lucide-react";
import { cx } from "@/lib/cx";
import { WRITING_RULES, getWritingProgress, isWritingUnlocked, studyDateKey } from "@/lib/game-store";
import { useGameProfile, useHydrated, useWritingStore } from "@/lib/use-game-profile";
import { ACADEMIC_TASK_1, GENERAL_TASK_1, TASK_2, TASK_LABEL } from "@/data/writing";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { WritingLocked, WritingShell } from "./WritingShell";
import { WritingScene } from "./WritingScene";
import { WritingTaskSelector } from "./WritingTaskSelector";
import { getDailyMission, submittedOn } from "./writing-status";

type Module = "academic" | "general";

/** Writing Kingdom landing page: progress, module choice, daily mission and all tasks. */
export function WritingDashboard() {
  const profile = useGameProfile();
  const store = useWritingStore();
  const ready = useHydrated();
  const [module, setModule] = useState<Module>("academic");

  if (ready && !isWritingUnlocked(profile)) {
    return (
      <WritingShell crumbs={[{ label: "Writing Kingdom" }]}>
        <WritingLocked />
      </WritingShell>
    );
  }

  const progress = getWritingProgress(profile);
  const task1 = module === "academic" ? ACADEMIC_TASK_1 : GENERAL_TASK_1;
  // The date is read only in the browser (after hydration) so the mission is never frozen at build time.
  const today = ready ? studyDateKey() : null;
  const mission = today ? getDailyMission([...task1, ...TASK_2], today) : null;
  const missionDone = Boolean(today && mission && submittedOn(store, mission.id, today));

  return (
    <WritingShell crumbs={[{ label: "Writing Kingdom" }]}>
      <section aria-labelledby="writing-title" className="grid overflow-hidden border-3 border-outline bg-paper shadow-pixel-lg md:grid-cols-[1fr_320px]">
        <div className="p-5 sm:p-7">
          <p className="font-pixel text-pixel-xs leading-relaxed text-link">WORLD 04 · THE CASTLE LIBRARY</p>
          <h1 id="writing-title" className="mt-3 font-pixel text-pixel-lg leading-[1.7] text-foreground">THE WRITING KINGDOM</h1>
          <p className="mt-2 max-w-xl text-base leading-relaxed text-foreground-strong">
            IELTS Writing has two tasks. <strong>Task 1</strong> (about 20 minutes, at least 150 words) asks you to describe
            a visual in the Academic test or write a letter in General Training. <strong>Task 2</strong> (about 40 minutes,
            at least 250 words) is an essay and counts for more marks.
          </p>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Write in the editor, submit your practice, then check it against the four IELTS criteria. Your writing is not
            graded automatically.
          </p>
        </div>
        <WritingScene className="h-56 w-full border-t-3 border-outline md:h-full md:border-l-3 md:border-t-0" />
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <section aria-labelledby="writing-progress" className="border-3 border-outline bg-surface p-4 shadow-pixel-lg sm:p-5">
          <h2 id="writing-progress" className="font-pixel text-pixel-sm leading-relaxed text-foreground">YOUR WRITING PROGRESS</h2>
          <ProgressBar
            className="mt-3"
            value={ready ? progress.completed : 0}
            max={progress.total}
            label="Writing tasks completed"
            valueText={ready ? `${progress.completed} / ${progress.total} tasks` : "—"}
            showLabel
          />
          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="border-2 border-border-strong bg-sunken p-3">
              <dt className="font-pixel text-pixel-xs leading-relaxed text-muted-foreground">TASK 1</dt>
              <dd className="mt-1 text-lg font-extrabold text-foreground">{ready ? progress.task1Completed : "—"} / {ACADEMIC_TASK_1.length + GENERAL_TASK_1.length}</dd>
            </div>
            <div className="border-2 border-border-strong bg-sunken p-3">
              <dt className="font-pixel text-pixel-xs leading-relaxed text-muted-foreground">TASK 2</dt>
              <dd className="mt-1 text-lg font-extrabold text-foreground">{ready ? progress.task2Completed : "—"} / {TASK_2.length}</dd>
            </div>
            <div className="col-span-2 border-2 border-border-strong bg-sunken p-3 sm:col-span-1">
              <dt className="font-pixel text-pixel-xs leading-relaxed text-muted-foreground">CASTLE</dt>
              <dd className={cx("mt-1 flex items-center gap-1.5 text-base font-extrabold", progress.castleCleared ? "text-success" : "text-foreground")}>
                {ready && progress.castleCleared ? <><Crown size={16} aria-hidden="true" /> Cleared</> : <><Castle size={16} aria-hidden="true" /> Not cleared</>}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-sm text-muted-foreground">
            A task is completed the first time you submit an answer that reaches its minimum word count (+30 XP, once per
            task). Complete one Task 1 and one Task 2 to clear the Writing Castle on the map.
          </p>
        </section>

        <section aria-labelledby="daily-mission" className="flex flex-col border-3 border-outline bg-xp-soft p-4 shadow-pixel-lg sm:p-5">
          <h2 id="daily-mission" className="flex items-center gap-2 font-pixel text-pixel-sm leading-relaxed text-xp">
            <CalendarCheck size={16} aria-hidden="true" /> DAILY WRITING MISSION
          </h2>
          {!mission ? (
            <p className="mt-3 text-sm text-foreground-strong">Loading today&apos;s mission…</p>
          ) : (
          <>
          <p className="mt-3 text-sm font-bold text-foreground-strong">{TASK_LABEL[mission.task]} · {mission.typeLabel}</p>
          <p className="text-lg font-extrabold text-foreground">{mission.title}</p>
          <p className="mt-1 line-clamp-2 text-sm text-foreground-strong">{mission.prompt[0]}</p>
          <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-foreground-strong">
            <Clock3 size={14} aria-hidden="true" /> {WRITING_RULES[mission.task].minutes} minutes · {WRITING_RULES[mission.task].minWords}+ words
          </p>
          <div className="mt-auto pt-4">
            {missionDone ? (
              <p className="flex items-center gap-2 font-bold text-success"><Check size={18} aria-hidden="true" /> Done today — come back tomorrow for a new mission.</p>
            ) : (
              <Link href={`/writing/${mission.id}`} className="inline-flex min-h-11 items-center gap-2 border-2 border-outline bg-primary px-4 font-pixel text-pixel-sm uppercase text-on-primary shadow-[0_4px_0_var(--color-outline)] hover:translate-y-0.5 hover:shadow-[0_2px_0_var(--color-outline)]">
                Start today&apos;s mission <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
            <p className="mt-2 text-sm text-foreground-strong">A new mission every day (Asia/Jakarta date). Missions give the normal task reward, no extra XP.</p>
          </div>
          </>
          )}
        </section>
      </div>

      <section aria-labelledby="module-choice" className="mt-8">
        <h2 id="module-choice" className="font-pixel text-pixel-sm leading-relaxed text-foreground">WHICH TEST ARE YOU TAKING?</h2>
        <div role="radiogroup" aria-labelledby="module-choice" className="mt-3 flex flex-wrap gap-2">
          {([
            { id: "academic", label: "Academic", note: "Task 1: describe a chart, table, process or map" },
            { id: "general", label: "General Training", note: "Task 1: write a letter" },
          ] as const).map((option) => (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={module === option.id}
              onClick={() => setModule(option.id)}
              className={cx(
                "flex min-h-11 flex-col items-start border-2 border-outline px-4 py-2 text-left",
                module === option.id ? "bg-secondary text-on-secondary shadow-[0_3px_0_var(--color-outline)]" : "bg-surface text-foreground",
              )}
            >
              <span className="font-extrabold">{option.label}</span>
              <span className={cx("text-sm", module === option.id ? "text-on-secondary" : "text-muted-foreground")}>{option.note}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          <Feather size={13} aria-hidden="true" className="mr-1 inline" />
          Task 2 essays are the same for both tests. You can practise any task whichever you choose.
        </p>
      </section>

      <WritingTaskSelector
        headingId="task-1-title"
        title={module === "academic" ? "ACADEMIC TASK 1 · REPORTS" : "GENERAL TRAINING TASK 1 · LETTERS"}
        description={
          module === "academic"
            ? "Summarise the main features of a visual and make comparisons. Don't give opinions. 20 minutes, at least 150 words."
            : "Write a letter that covers all three bullet points in the right tone. 20 minutes, at least 150 words."
        }
        exercises={task1}
        profile={profile}
        store={store}
        ready={ready}
      />
      <WritingTaskSelector
        headingId="task-2-title"
        title="TASK 2 · ESSAYS"
        description="Respond to a point of view, argument or problem. 40 minutes, at least 250 words."
        exercises={TASK_2}
        profile={profile}
        store={store}
        ready={ready}
      />
    </WritingShell>
  );
}
