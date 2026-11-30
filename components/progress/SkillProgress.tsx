import type { GameProfile } from "@/lib/game-store";
import { skillAccuracy } from "@/lib/review-engine";
import type { Skill } from "@/lib/curriculum-engine";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SKILL_LABEL } from "@/components/learning/lesson-meta";

const SKILLS: Skill[] = ["vocabulary", "grammar", "reading", "listening", "speaking", "writing"];

/** Accuracy per skill from every lesson answer. Practice accuracy — not an IELTS band. */
export function SkillProgress({ profile }: { profile: GameProfile }) {
  const stats = skillAccuracy(profile.review);
  return (
    <section aria-labelledby="skill-progress" className="border-3 border-outline bg-surface p-4 shadow-pixel-lg sm:p-5">
      <h2 id="skill-progress" className="font-pixel text-pixel-sm leading-relaxed text-foreground">SKILLS</h2>
      <p className="mt-1 text-sm text-muted-foreground">How often you answer correctly in each skill. This is practice accuracy, not an IELTS band score.</p>
      <ul className="mt-4 flex flex-col gap-3">
        {SKILLS.map((skill) => {
          const s = stats[skill];
          const answered = s ? s.correct + s.incorrect : 0;
          return (
            <li key={skill}>
              <ProgressBar
                value={s?.accuracy ?? 0}
                max={100}
                label={SKILL_LABEL[skill]}
                valueText={answered ? `${s!.accuracy}% · ${answered} answers` : "No answers yet"}
                tone={(s?.accuracy ?? 0) >= 80 ? "progress" : "xp"}
                showLabel
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
