import { flattenPath, type Exercise, type Lesson, type PathNode, type Unit, type World } from "@/lib/curriculum-engine";
import { IELTS_SUMMIT, SCHOLAR_CASTLE } from "./advanced-levels";
import { BEGINNER_UNITS } from "./beginner-levels";
import { DISCOVERY_HARBOR, KNOWLEDGE_FOREST } from "./intermediate-levels";

export const STARTER_MEADOW: World = {
  id: "w01",
  number: 1,
  cefr: "A1",
  name: "Starter Meadow",
  stage: "Beginner English Foundation",
  levelRange: "Player levels 1–10",
  description: "Your first words, numbers, routines and places — and your first IELTS mission.",
  units: BEGINNER_UNITS,
  planned: [],
};

export const WORLDS: World[] = [STARTER_MEADOW, KNOWLEDGE_FOREST, DISCOVERY_HARBOR, SCHOLAR_CASTLE, IELTS_SUMMIT];
export const PATH: PathNode[] = flattenPath(WORLDS);
export const ALL_UNITS: Unit[] = WORLDS.flatMap((world) => world.units);
export const ALL_LESSONS: Lesson[] = ALL_UNITS.flatMap((unit) => unit.lessons);

export function getLesson(id: string): Lesson | undefined {
  return ALL_LESSONS.find((lesson) => lesson.id === id);
}

export function getUnit(id: string): Unit | undefined {
  return ALL_UNITS.find((unit) => unit.id === id);
}

export function getLessonContext(id: string): { lesson: Lesson; unit: Unit; world: World } | undefined {
  for (const world of WORLDS) {
    for (const unit of world.units) {
      const lesson = unit.lessons.find((item) => item.id === id);
      if (lesson) return { lesson, unit, world };
    }
  }
  return undefined;
}

/** Every exercise from authored lessons (used to build review sessions by topic). */
export const ALL_EXERCISES: { exercise: Exercise; lessonId: string; unitId: string }[] = ALL_LESSONS.filter(
  (lesson) => lesson.kind !== "review",
).flatMap((lesson) => lesson.exercises.map((exercise) => ({ exercise, lessonId: lesson.id, unitId: lesson.unitId })));
