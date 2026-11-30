"use client";

import Link from "next/link";
import { Check, Compass, Headphones, Library, Lock, Mic, PenLine, ShieldCheck, Swords, X } from "lucide-react";
import { evaluateGate, GATE_B1_B2, nextFormId, openWorlds, recommendedWorld, weakestSkill } from "@/lib/assessment/cefr-engine";
import type { AssessedSkill } from "@/lib/assessment/schema";
import { useGameProfile, useHydrated } from "@/lib/use-game-profile";
import { cx } from "@/lib/cx";
import { WORLDS } from "@/data/curriculum";
import { PixelLink } from "@/components/ui/PixelButton";

export const SKILL_META: Record<AssessedSkill, { label: string; icon: typeof Library }> = {
  reading: { label: "Reading", icon: Library },
  listening: { label: "Listening", icon: Headphones },
  writing: { label: "Writing", icon: PenLine },
  speaking: { label: "Speaking", icon: Mic },
};

const SOURCE_LABEL = { "self-reported": "Self-rated", placement: "Placement", assessment: "Assessment" } as const;

/** CEFR Journey: per-skill estimates, worlds, and the B1 → B2 gate checklist. */
export function CefrJourney() {
  const profile = useGameProfile();
  const ready = useHydrated();
  if (!ready) return <p className="text-muted-foreground">Loading your CEFR profile…</p>;

  const { cefr } = profile;
  const passedLessons = new Set(Object.entries(profile.learning.lessons).filter(([, r]) => r.passedOn).map(([id]) => id));
  const gate = evaluateGate(GATE_B1_B2, passedLessons, cefr.history);
  const open = openWorlds(cefr);
  const weak = weakestSkill(cefr);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="font-pixel text-pixel-lg leading-relaxed text-foreground">CEFR JOURNEY</h1>
        <p className="mt-1 text-base text-foreground-strong">Your level in each skill, measured separately. You move up a CEFR world with evidence from bosses and gates — never with XP, and a strong skill can&apos;t make up for a weak one.</p>
      </div>

      {!cefr.placementDone && (
        <div className="flex flex-col gap-3 border-3 border-outline bg-accent-soft p-4 shadow-pixel-lg sm:flex-row sm:items-center">
          <p className="flex-1 font-bold text-foreground">Take the 10-minute placement test to get Reading and Listening estimates and open the right world.</p>
          <PixelLink href="/placement" icon={Compass}>Start placement</PixelLink>
        </div>
      )}

      <section aria-labelledby="skills-title">
        <h2 id="skills-title" className="font-pixel text-pixel-xs text-link">SKILL ESTIMATES{cefr.testType ? ` · IELTS ${cefr.testType === "academic" ? "ACADEMIC" : "GENERAL TRAINING"}` : ""}</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {(Object.keys(SKILL_META) as AssessedSkill[]).map((skill) => {
            const meta = SKILL_META[skill];
            const est = cefr.skills?.[skill];
            return (
              <li key={skill} className={cx("flex items-center gap-3 border-3 border-outline bg-surface p-4", weak === skill && "outline-3 outline-dashed outline-offset-2 outline-outline")}>
                <span className="grid size-12 shrink-0 place-items-center border-2 border-outline bg-secondary text-on-secondary" aria-hidden="true"><meta.icon size={22} /></span>
                <span className="flex-1">
                  <span className="block font-extrabold text-foreground">{meta.label}</span>
                  <span className="block text-sm text-muted-foreground">
                    {est ? `${SOURCE_LABEL[est.source]} · ${est.confidence} confidence` : "Not measured yet"}
                    {weak === skill ? " · focus skill" : ""}
                  </span>
                </span>
                <span className="font-pixel text-pixel-md text-foreground">{est?.level ?? "—"}</span>
              </li>
            );
          })}
        </ul>
        {cefr.skills && <p className="mt-2 text-sm text-muted-foreground">Recommended world: CEFR {recommendedWorld(cefr)} (the lower of Reading and Listening). Estimates are app practice estimates, not official results.</p>}
      </section>

      <section aria-labelledby="worlds-title">
        <h2 id="worlds-title" className="font-pixel text-pixel-xs text-link">MAIN QUEST WORLDS</h2>
        <ol className="mt-3 grid gap-2">
          {WORLDS.map((world) => {
            const isOpen = open.includes(world.cefr);
            return (
              <li key={world.id} className="flex items-center gap-3 border-2 border-border-strong bg-surface p-3">
                <span className="w-10 font-pixel text-pixel-xs text-link">{world.cefr}</span>
                <span className="flex-1 font-bold text-foreground">{world.name}<span className="block text-sm font-normal text-muted-foreground">{world.units.length ? `${world.units.length} playable unit${world.units.length > 1 ? "s" : ""}` : "In development"}</span></span>
                <span className={cx("flex items-center gap-1 text-sm font-bold", isOpen ? "text-success" : "text-muted-foreground")}>
                  {isOpen ? <Check size={16} aria-hidden="true" /> : <Lock size={16} aria-hidden="true" />}{isOpen ? "Open" : "Locked"}
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="gate-title" className="border-3 border-outline bg-surface p-4 shadow-pixel-lg sm:p-5">
        <h2 id="gate-title" className="flex items-center gap-2 text-xl font-extrabold text-foreground"><ShieldCheck aria-hidden="true" /> Gate: B1 → B2</h2>
        <p className="mt-1 text-sm text-foreground-strong">{gate.metCount} of {gate.statuses.length} requirements met. Every requirement must be met — this is a provisional app rule, not an official standard.</p>
        <ul className="mt-4 flex flex-col gap-3">
          {gate.statuses.map(({ requirement, met, detail }) => {
            const playable = requirement.kind === "assessment" && requirement.available && requirement.formIds?.length;
            const bossLocked = requirement.kind === "assessment" && requirement.assessmentId.startsWith("boss-") && !GATE_B1_B2.requirements.every((r) => r.kind !== "lessons" || r.lessonIds.every((id) => passedLessons.has(id)));
            return (
              <li key={requirement.label} className="flex flex-col gap-2 border-2 border-border-strong bg-paper p-3 sm:flex-row sm:items-center">
                <span className={cx("grid size-8 shrink-0 place-items-center border-2 border-outline", met ? "bg-success text-on-secondary" : "bg-sunken text-muted-foreground")} aria-hidden="true">
                  {met ? <Check size={16} /> : requirement.kind === "assessment" && !requirement.available ? <Lock size={16} /> : <X size={16} />}
                </span>
                <span className="flex-1">
                  <span className="block font-bold text-foreground">{requirement.label}{requirement.kind === "assessment" ? ` · ${SKILL_META[requirement.skill].label}` : ""}</span>
                  <span className="block text-sm text-muted-foreground">{met ? "Met" : "Not met"} · {detail}</span>
                </span>
                {playable && !met && !bossLocked && (
                  <PixelLink size="sm" href={`/assess/${nextFormId(requirement.formIds!, cefr.history)}`} icon={requirement.assessmentId.startsWith("boss-") ? Swords : ShieldCheck}>
                    {requirement.assessmentId.startsWith("boss-") ? "Face boss" : "Take gate"}
                  </PixelLink>
                )}
                {requirement.kind === "lessons" && !met && <Link href="/" className="text-sm font-bold text-link underline">Go to lessons</Link>}
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-sm text-muted-foreground">Writing and Speaking gates need a scoring service that isn&apos;t connected yet, so B2 can&apos;t be unlocked in this version. We show this honestly instead of letting Reading results count for every skill.</p>
      </section>

      {cefr.history.length > 0 && (
        <section aria-labelledby="history-title">
          <h2 id="history-title" className="font-pixel text-pixel-xs text-link">RECENT ASSESSMENTS</h2>
          <ul className="mt-3 flex flex-col gap-2">
            {[...cefr.history].reverse().slice(0, 8).map((h, i) => (
              <li key={`${h.formId}-${i}`} className="flex items-center justify-between gap-3 border-2 border-border-strong bg-surface p-3 text-sm">
                <span className="font-bold text-foreground">{h.formId} <span className="font-normal text-muted-foreground">· {h.date}</span></span>
                <span className={h.passed ? "font-bold text-success" : "text-foreground-strong"}>{h.score}/{h.total} · {h.percent}% {h.passed ? "passed" : ""}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
