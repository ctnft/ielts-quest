"use client";

import { ArrowLeft, Lock } from "lucide-react";
import type { PublicForm } from "@/lib/assessment/schema";
import { useGameProfile, useHydrated } from "@/lib/use-game-profile";
import { ALL_UNITS } from "@/data/curriculum";
import { PixelLink } from "@/components/ui/PixelButton";
import { AssessmentRunner } from "./AssessmentRunner";

/** Checks Main Quest prerequisites before a boss (a Unit Boss opens after its unit's lessons). */
export function AssessmentEntry({ form }: { form: PublicForm }) {
  const profile = useGameProfile();
  const ready = useHydrated();
  const unit = ALL_UNITS.find((u) => u.boss?.assessmentId === form.assessmentId);
  const backHref = form.kind === "cefr-gate" ? "/cefr" : "/";
  if (!ready) return <p className="text-muted-foreground">Loading…</p>;
  const missing = unit ? unit.lessons.filter((lesson) => !profile.learning.lessons[lesson.id]?.passedOn) : [];
  if (missing.length > 0) {
    return (
      <section className="mx-auto flex max-w-xl flex-col gap-4 border-3 border-outline bg-surface p-5 shadow-pixel-lg">
        <h1 className="flex items-center gap-2 text-xl font-extrabold text-foreground"><Lock aria-hidden="true" /> {form.title}</h1>
        <p className="text-base text-foreground-strong">The Unit Boss opens when you pass every lesson of Level {unit!.number}. Still to do:</p>
        <ul className="list-disc pl-6 text-foreground-strong">{missing.map((l) => <li key={l.id}>{l.title}</li>)}</ul>
        <PixelLink href="/" icon={ArrowLeft} iconPosition="start">Back to the path</PixelLink>
      </section>
    );
  }
  return <AssessmentRunner form={form} backHref={backHref} />;
}
