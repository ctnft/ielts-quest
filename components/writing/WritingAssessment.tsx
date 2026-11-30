"use client";

import { Info } from "lucide-react";
import { cx } from "@/lib/cx";
import type { WritingTask } from "@/lib/game-store";
import { getCriteria } from "@/data/writing/criteria";

export type WritingAssessmentProps = {
  task: WritingTask;
  checked: string[];
  onChange: (checked: string[]) => void;
};

/**
 * Self-assessment against the four IELTS Writing criteria. Guiding questions only —
 * IELTS Quest does not mark writing or produce band scores.
 */
export function WritingAssessment({ task, checked, onChange }: WritingAssessmentProps) {
  const criteria = getCriteria(task);
  const toggle = (id: string) => onChange(checked.includes(id) ? checked.filter((item) => item !== id) : [...checked, id]);

  return (
    <section aria-labelledby="assessment-title">
      <h3 id="assessment-title" className="font-pixel text-pixel-sm leading-relaxed text-foreground">SELF-ASSESSMENT</h3>
      <p className="mt-2 flex gap-2 border-l-4 border-outline bg-accent-soft p-3 text-sm leading-normal text-foreground">
        <Info size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
        <span>
          Read your answer again and tick each question you can honestly answer “yes” to. This is a self-check built on the
          four official IELTS Writing criteria. It is <strong>not</strong> a band score — IELTS Quest has no automatic
          examiner and does not grade your writing.
        </span>
      </p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {criteria.map((criterion) => {
          const done = criterion.questions.filter((q) => checked.includes(q.id)).length;
          return (
            <fieldset key={criterion.id} className="border-2 border-outline bg-surface p-3">
              <legend className="px-1 font-extrabold text-foreground">{criterion.name}</legend>
              <p className="text-sm leading-snug text-muted-foreground">{criterion.summary}</p>
              <p className="mt-2 text-sm font-bold text-foreground">
                {done} / {criterion.questions.length} checked
              </p>
              <ul className="mt-2 flex flex-col gap-1.5">
                {criterion.questions.map((question) => {
                  const on = checked.includes(question.id);
                  return (
                    <li key={question.id}>
                      <label
                        className={cx(
                          "flex min-h-11 cursor-pointer items-start gap-2.5 border-2 p-2 text-sm leading-snug text-foreground",
                          on ? "border-success bg-success-soft" : "border-border-strong bg-surface hover:bg-sunken",
                          "has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
                        )}
                      >
                        <input type="checkbox" checked={on} onChange={() => toggle(question.id)} className="mt-0.5 size-4 shrink-0 accent-[var(--color-success)]" />
                        {question.text}
                      </label>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          );
        })}
      </div>
    </section>
  );
}
