"use client";

import Link from "next/link";
import { ArrowRight, Map, Star } from "lucide-react";
import { getWritingProgress, isQuestCompleted, levelInfo, LISTENING_QUEST_ID, READING_QUEST_ID } from "@/lib/game-store";
import { useGameProfile, useHydrated } from "@/lib/use-game-profile";
import { WORLDS } from "@/data/curriculum";
import { AppShell } from "@/components/navigation/LearningNavigation";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SkillProgress } from "@/components/progress/SkillProgress";

/** PROGRESS — two separate systems: player level (XP) and learning-path progress (lessons). */
export default function ProgressPage() {
  const profile = useGameProfile();
  const ready = useHydrated();
  const info = levelInfo(profile.xp);
  const world = WORLDS[0];
  const lessons = world.units.flatMap((unit) => unit.lessons);
  const passed = lessons.filter((lesson) => profile.learning.lessons[lesson.id]?.passedOn).length;
  const stars = lessons.reduce((sum, lesson) => sum + (profile.learning.lessons[lesson.id]?.stars ?? 0), 0);
  const writing = getWritingProgress(profile);

  return (
    <AppShell>
      <h1 className="font-pixel text-pixel-lg leading-relaxed text-foreground">PROGRESS</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="player-level" className="border-3 border-outline bg-surface p-4 shadow-pixel-lg sm:p-5">
          <h2 id="player-level" className="font-pixel text-pixel-sm leading-relaxed text-foreground">PLAYER LEVEL</h2>
          <p className="mt-2 text-3xl font-extrabold text-foreground">Level {ready ? info.level : "–"}</p>
          <ProgressBar className="mt-3" tone="xp" value={ready ? info.intoLevel : 0} max={info.needed} label={`XP to level ${info.level + 1}`} valueText={ready ? `${info.intoLevel} / ${info.needed} XP` : "—"} showLabel />
          <p className="mt-3 text-sm text-muted-foreground">
            Total XP: {ready ? profile.xp.toLocaleString("en") : "–"}. Your player level is a game level from XP — it is not an IELTS band score, and XP never unlocks lessons.
          </p>
        </section>

        <section aria-labelledby="path-progress" className="border-3 border-outline bg-surface p-4 shadow-pixel-lg sm:p-5">
          <h2 id="path-progress" className="font-pixel text-pixel-sm leading-relaxed text-foreground">LEARNING PATH</h2>
          <p className="mt-2 text-lg font-extrabold text-foreground">World 01 · {world.name}</p>
          <ProgressBar className="mt-3" value={ready ? passed : 0} max={lessons.length} label="Lessons completed" valueText={ready ? `${passed} / ${lessons.length} lessons` : "—"} showLabel />
          <p className="mt-2 flex items-center gap-1 text-sm font-bold text-foreground-strong">
            <Star size={15} aria-hidden="true" className="text-xp" fill="currentColor" /> {ready ? stars : "–"} / {lessons.length * 3} stars
          </p>
          <ul className="mt-4 grid grid-cols-5 gap-1.5" aria-label="Levels">
            {world.units.map((unit) => {
              const done = unit.lessons.every((lesson) => profile.learning.lessons[lesson.id]?.passedOn);
              const some = unit.lessons.some((lesson) => profile.learning.lessons[lesson.id]?.passedOn);
              return (
                <li key={unit.id} title={unit.title} className={`grid h-10 place-items-center border-2 border-outline font-pixel text-pixel-xs ${ready && done ? "bg-success text-on-secondary" : ready && some ? "bg-primary text-on-primary" : "bg-sunken text-muted-foreground"}`}>
                  {String(unit.number).padStart(2, "0")}
                  <span className="sr-only">{unit.title}: {ready && done ? "complete" : ready && some ? "in progress" : "not started"}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-sm text-muted-foreground">Lessons unlock in order as you pass them (60% or more).</p>
        </section>
      </div>

      <div className="mt-6"><SkillProgress profile={profile} /></div>

      <section aria-labelledby="exam-progress" className="mt-6 border-3 border-outline bg-surface p-4 shadow-pixel-lg sm:p-5">
        <h2 id="exam-progress" className="font-pixel text-pixel-sm leading-relaxed text-foreground">EXAM LAB RESULTS</h2>
        <ul className="mt-3 grid gap-2 text-base sm:grid-cols-3">
          <li className="border-2 border-border-strong p-3"><b>Reading test:</b> {ready && isQuestCompleted(profile, READING_QUEST_ID) ? `cleared (best ${profile.questRecords[READING_QUEST_ID]?.bestCorrect ?? "–"}/5)` : "not cleared yet"}</li>
          <li className="border-2 border-border-strong p-3"><b>Listening test:</b> {ready && isQuestCompleted(profile, LISTENING_QUEST_ID) ? `cleared (best ${profile.questRecords[LISTENING_QUEST_ID]?.bestCorrect ?? "–"}/5)` : "not cleared yet"}</li>
          <li className="border-2 border-border-strong p-3"><b>Writing tasks:</b> {ready ? writing.completed : "–"} / {writing.total} completed</li>
        </ul>
        <div className="mt-4 flex flex-wrap gap-4">
          <Link href="/exam-lab" className="inline-flex min-h-11 items-center gap-1.5 font-bold text-link">Open the Exam Lab <ArrowRight size={16} aria-hidden="true" /></Link>
          <Link href="/map" className="inline-flex min-h-11 items-center gap-1.5 font-bold text-link"><Map size={16} aria-hidden="true" /> Explore the Adventure Map</Link>
        </div>
      </section>
    </AppShell>
  );
}
