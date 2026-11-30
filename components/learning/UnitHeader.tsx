import { Star } from "lucide-react";
import { cx } from "@/lib/cx";
import type { Unit } from "@/lib/curriculum-engine";
import type { GameProfile } from "@/lib/game-store";

/** Level banner on the learning path: number, title, goal and progress. */
export function UnitHeader({ unit, profile, locked }: { unit: Unit; profile: GameProfile; locked: boolean }) {
  const passed = unit.lessons.filter((lesson) => profile.learning.lessons[lesson.id]?.passedOn).length;
  const stars = unit.lessons.reduce((sum, lesson) => sum + (profile.learning.lessons[lesson.id]?.stars ?? 0), 0);
  const done = passed === unit.lessons.length;
  return (
    <section
      aria-labelledby={`${unit.id}-title`}
      className={cx(
        "relative border-3 border-outline p-4 shadow-pixel-lg sm:p-5",
        locked ? "bg-sunken" : done ? "bg-success-soft" : "bg-accent-soft",
      )}
    >
      <p className="font-pixel text-pixel-xs leading-relaxed text-muted-foreground">LEVEL {String(unit.number).padStart(2, "0")}</p>
      <h2 id={`${unit.id}-title`} className="mt-1 text-xl font-extrabold leading-snug text-foreground">{unit.title}</h2>
      <p className="mt-1 text-base text-foreground-strong">{unit.description}</p>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-bold text-foreground-strong">
        <span>{passed} / {unit.lessons.length} lessons</span>
        <span className="inline-flex items-center gap-1">
          <Star size={15} aria-hidden="true" className="text-xp" fill="currentColor" /> {stars} / {unit.lessons.length * 3} stars
        </span>
        {locked && <span>Finish the previous level to open this one.</span>}
      </p>
    </section>
  );
}
