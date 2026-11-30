"use client";

import Link from "next/link";
import { Compass, ShieldCheck, Sparkles } from "lucide-react";
import { weakestSkill } from "@/lib/assessment/cefr-engine";
import type { AssessedSkill } from "@/lib/assessment/schema";
import type { GameProfile } from "@/lib/game-store";
import { recommendSideQuest } from "@/data/side-quests";
import { PixelLink } from "@/components/ui/PixelButton";

const SHORT: Record<AssessedSkill, string> = { listening: "L", reading: "R", writing: "W", speaking: "S" };

/** Learn-page summary: CEFR per skill, the next step, and a side quest for the weakest skill. */
export function CefrSummaryCard({ profile }: { profile: GameProfile }) {
  const { cefr } = profile;
  if (!cefr.placementDone || !cefr.skills) {
    return (
      <section className="flex flex-col gap-3 border-3 border-outline bg-accent-soft p-4 shadow-pixel-lg sm:flex-row sm:items-center" aria-label="CEFR placement">
        <p className="flex-1 text-base font-bold text-foreground">Find your CEFR level (A1–C1) per skill with a short placement test, and start in the right world.</p>
        <PixelLink href="/placement" size="sm" icon={Compass}>Placement test</PixelLink>
      </section>
    );
  }
  const weak = weakestSkill(cefr);
  const side = recommendSideQuest(weak);
  return (
    <section className="flex flex-col gap-3 border-3 border-outline bg-surface p-4 shadow-pixel-lg" aria-label="Your CEFR profile">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-pixel text-pixel-xs text-link">CEFR</span>
        {(Object.keys(SHORT) as AssessedSkill[]).map((skill) => (
          <span key={skill} className="border-2 border-outline bg-paper px-2 py-1 text-sm font-extrabold text-foreground" title={skill}>
            <span className="sr-only">{skill} </span><span aria-hidden="true">{SHORT[skill]} </span>{cefr.skills![skill].level}
          </span>
        ))}
        <Link href="/cefr" className="ml-auto flex items-center gap-1 text-sm font-bold text-link underline"><ShieldCheck size={16} aria-hidden="true" /> CEFR Journey</Link>
      </div>
      <Link href={`/side-quests/${side.id}`} className="flex items-center gap-2 text-sm font-bold text-foreground-strong hover:underline">
        <Sparkles size={16} aria-hidden="true" className="text-link" /> Side quest for you: {side.title}
      </Link>
    </section>
  );
}
