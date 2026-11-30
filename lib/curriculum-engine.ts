/**
 * Curriculum model and lesson engine (pure logic, no UI).
 * Content lives in data/curriculum/*. Progress lives in the game profile (lib/game-store.ts).
 */

export type Skill = "vocabulary" | "grammar" | "reading" | "listening" | "speaking" | "writing";

export type LessonKind =
  | "vocabulary"
  | "sentence"
  | "listening"
  | "reading"
  | "speaking"
  | "writing"
  | "story"
  | "review"
  | "checkpoint";

type Base = {
  id: string;
  /** Review topic (human-readable, e.g. "Greetings"). Mistakes are scheduled for review by topic. */
  topic: string;
  skill: Skill;
  hint?: string;
  /** Short explanation shown after checking. */
  explain: string;
};

export type ChoiceOption = string | { label: string; icon: string };

export type Exercise =
  | (Base & { type: "multiple-choice"; prompt: string; options: string[]; answer: number })
  | (Base & { type: "image-select"; prompt: string; options: { label: string; icon: string }[]; answer: number })
  | (Base & { type: "match-pairs"; prompt: string; pairs: [string, string][] })
  | (Base & { type: "listen-choose"; prompt: string; audio: string; options: string[]; answer: number })
  | (Base & { type: "fill-blank"; sentence: string; options: string[]; answer: number })
  | (Base & { type: "word-order"; prompt: string; answer: string })
  | (Base & { type: "sentence-building"; prompt: string; answer: string; distractors: string[] })
  | (Base & { type: "translation"; english: string; options: string[]; answer: number })
  | (Base & { type: "reading-comprehension"; passage: string; question: string; options: string[]; answer: number })
  | (Base & { type: "read-match"; prompt: string; pairs: [string, string][] })
  | (Base & { type: "dictation"; audio: string; accept: string[] })
  | (Base & { type: "sentence-completion"; before: string; after: string; accept: string[] })
  | (Base & { type: "listen-repeat"; text: string })
  | (Base & { type: "speak-response"; question: string; sample: string; checklist: string[] })
  | (Base & {
      type: "short-write";
      prompt: string;
      minWords: number;
      /** Every one of these must appear. */
      mustInclude?: string[];
      /** At least one of these must appear. */
      anyOf?: string[];
      sample: string;
    });

export type ExerciseType = Exercise["type"];

export type Lesson = {
  id: string;
  unitId: string;
  title: string;
  objective: string;
  kind: LessonKind;
  minutes: number;
  exercises: Exercise[];
};

export type Unit = {
  id: string;
  /** Curriculum level shown to learners, e.g. 1 → "LEVEL 01". */
  number: number;
  title: string;
  description: string;
  lessons: Lesson[];
  /** Unit chest at the end of the unit. */
  chest: boolean;
  /**
   * Main Quest Unit Boss: a protected, server-scored assessment (content/protected). Only its
   * public identity lives here — never its questions or answer keys.
   */
  boss?: { assessmentId: string; formId: string; title: string; skill: string; minutes: number; passPercent: number };
};

export type World = {
  id: string;
  number: number;
  /** CEFR level this world teaches (app mapping, not an official curriculum). */
  cefr: "A1" | "A2" | "B1" | "B2" | "C1";
  name: string;
  stage: string;
  description: string;
  levelRange: string;
  units: Unit[];
  /** Planned units shown as previews only (no playable lessons yet). */
  planned: { title: string; focus: string[] }[];
};

/* ───────────── Answers ───────────── */

export type MatchAnswer = { done: boolean; mistakes: number };
export type SpeakAnswer = { done: boolean; transcript?: string; selfCheck?: boolean };
export type Answer = number | string | string[] | MatchAnswer | SpeakAnswer | null;

const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9:' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export const countWords = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);

/** Word-level similarity (0–1) between what was heard and the target sentence. */
export function similarity(heard: string, target: string): number {
  const a = normalize(heard).split(" ").filter(Boolean);
  const b = normalize(target).split(" ").filter(Boolean);
  if (!b.length) return 0;
  const pool = [...a];
  let hits = 0;
  for (const word of b) {
    const i = pool.indexOf(word);
    if (i >= 0) {
      hits += 1;
      pool.splice(i, 1);
    }
  }
  return hits / b.length;
}

/** Can the learner press Check yet? */
export function isAnswerReady(exercise: Exercise, answer: Answer): boolean {
  if (answer === null || answer === undefined) return false;
  switch (exercise.type) {
    case "word-order":
    case "sentence-building":
      return Array.isArray(answer) && answer.length > 0;
    case "match-pairs":
    case "read-match":
      return typeof answer === "object" && !Array.isArray(answer) && (answer as MatchAnswer).done;
    case "listen-repeat":
    case "speak-response":
      return typeof answer === "object" && !Array.isArray(answer) && (answer as SpeakAnswer).done;
    case "dictation":
    case "sentence-completion":
    case "short-write":
      return typeof answer === "string" && answer.trim().length > 0;
    default:
      return typeof answer === "number";
  }
}

export type CheckResult = { correct: boolean; expected: string };

/** Checks one answer. Speaking is self-checked or compared with speech recognition when available. */
export function checkAnswer(exercise: Exercise, answer: Answer): CheckResult {
  switch (exercise.type) {
    case "multiple-choice":
    case "listen-choose":
    case "translation":
    case "reading-comprehension":
    case "fill-blank":
      return { correct: answer === exercise.answer, expected: exercise.options[exercise.answer] };
    case "image-select":
      return { correct: answer === exercise.answer, expected: exercise.options[exercise.answer].label };
    case "word-order":
    case "sentence-building": {
      const built = Array.isArray(answer) ? answer.join(" ") : "";
      return { correct: normalize(built) === normalize(exercise.answer), expected: exercise.answer };
    }
    case "match-pairs":
    case "read-match": {
      const result = answer as MatchAnswer | null;
      return {
        correct: Boolean(result?.done && result.mistakes === 0),
        expected: exercise.pairs.map(([a, b]) => `${a} → ${b}`).join(" · "),
      };
    }
    case "dictation":
    case "sentence-completion": {
      const given = normalize(typeof answer === "string" ? answer : "");
      return { correct: exercise.accept.some((option) => normalize(option) === given), expected: exercise.accept[0] };
    }
    case "listen-repeat": {
      const result = answer as SpeakAnswer | null;
      const heardOk = result?.transcript ? similarity(result.transcript, exercise.text) >= 0.7 : false;
      return { correct: Boolean(result?.done && (heardOk || result.selfCheck)), expected: exercise.text };
    }
    case "speak-response": {
      const result = answer as SpeakAnswer | null;
      return { correct: Boolean(result?.done), expected: exercise.sample };
    }
    case "short-write": {
      const text = typeof answer === "string" ? answer : "";
      const enough = countWords(text) >= exercise.minWords;
      const t = ` ${normalize(text)} `;
      const has = (word: string) => t.includes(` ${normalize(word)} `) || (word.includes(" ") && t.includes(normalize(word)));
      const includes = (exercise.mustInclude ?? []).every(has);
      const anyOk = !exercise.anyOf?.length || exercise.anyOf.some((word) => has(word) || t.includes(normalize(word)));
      return { correct: enough && includes && anyOk, expected: exercise.sample };
    }
  }
}

/** Accuracy in percent (0–100) from per-exercise results. */
export function accuracyOf(results: boolean[]): number {
  return results.length ? Math.round((results.filter(Boolean).length / results.length) * 100) : 0;
}

/* ───────────── Learning path ───────────── */

export type PathNode =
  | { kind: "lesson"; id: string; lesson: Lesson; unit: Unit; world: World }
  | { kind: "chest"; id: string; unit: Unit; world: World }
  | { kind: "boss"; id: string; unit: Unit; world: World; boss: NonNullable<Unit["boss"]> };

export type NodeState = "completed" | "current" | "available" | "locked";

/** The whole path in order: every unit's lessons, its boss, then its chest. */
export function flattenPath(worlds: World[]): PathNode[] {
  const nodes: PathNode[] = [];
  for (const world of worlds) {
    for (const unit of world.units) {
      for (const lesson of unit.lessons) nodes.push({ kind: "lesson", id: lesson.id, lesson, unit, world });
      if (unit.boss) nodes.push({ kind: "boss", id: `boss:${unit.id}`, unit, world, boss: unit.boss });
      if (unit.chest) nodes.push({ kind: "chest", id: `chest:${unit.id}`, unit, world });
    }
  }
  return nodes;
}

export type PathProgress = {
  /** Lesson IDs passed at least once (≥ 60%). */
  passedLessons: Set<string>;
  /** Unit IDs whose chest has been opened. */
  openedChests: Set<string>;
  /** Assessment IDs passed (Unit Bosses). */
  passedAssessments?: Set<string>;
  /**
   * World IDs open by CEFR evidence (placement or gates). When given, the first lesson of a world
   * opens only if the world is open, and an open world can be started without finishing earlier worlds.
   */
  openWorlds?: Set<string>;
};

/**
 * Unlock rules (independent from XP):
 * - Lessons unlock in order; a lesson opens when the previous lesson is passed.
 * - The first lesson of a unit opens when every lesson of the previous unit is passed.
 * - A chest opens for claiming when every lesson of its unit is passed; it never blocks the path.
 * - A Unit Boss opens when every lesson of its unit is passed; the next unit waits for the boss.
 * - With `openWorlds`, each world starts open or locked by CEFR evidence (never by XP).
 * The first unlocked lesson that isn't passed is "current"; other unlocked ones are "available".
 */
export function computeNodeStates(nodes: PathNode[], progress: PathProgress): Map<string, NodeState> {
  const states = new Map<string, NodeState>();
  let previousLessonPassed = true;
  let currentAssigned = false;
  // The "frontier" is the first unlocked, unfinished node. Without openWorlds there is one for the
  // whole path; with openWorlds each open world has its own (the first one overall is "current").
  let frontierAssigned = false;
  let world: string | null = null;
  const openFrontier = (): NodeState => {
    const state: NodeState = currentAssigned ? "available" : "current";
    currentAssigned = true;
    frontierAssigned = true;
    return state;
  };
  for (const node of nodes) {
    if (node.world.id !== world) {
      world = node.world.id;
      if (progress.openWorlds) {
        previousLessonPassed = progress.openWorlds.has(world);
        frontierAssigned = false;
      }
    }
    if (node.kind === "boss") {
      const unitDone = node.unit.lessons.every((lesson) => progress.passedLessons.has(lesson.id));
      const bossPassed = progress.passedAssessments?.has(node.boss.assessmentId) ?? false;
      if (bossPassed) states.set(node.id, "completed");
      else if (unitDone && previousLessonPassed && !frontierAssigned) states.set(node.id, openFrontier());
      else states.set(node.id, "locked");
      previousLessonPassed = bossPassed;
      continue;
    }
    if (node.kind === "chest") {
      const unitDone = node.unit.lessons.every((lesson) => progress.passedLessons.has(lesson.id));
      states.set(node.id, progress.openedChests.has(node.unit.id) ? "completed" : unitDone ? "available" : "locked");
      continue;
    }
    const passed = progress.passedLessons.has(node.id);
    if (passed) states.set(node.id, "completed");
    else if (previousLessonPassed && !frontierAssigned) states.set(node.id, openFrontier());
    else states.set(node.id, "locked");
    previousLessonPassed = passed;
  }
  return states;
}

/** Deterministic pseudo-random pick (stable across renders and devices). */
export function seededPick<T>(items: T[], count: number, seed: string): T[] {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const scored = items.map((item, i) => {
    h = Math.imul(h ^ (i + 1), 2654435761) >>> 0;
    return { item, score: h };
  });
  return scored.sort((a, b) => a.score - b.score).slice(0, count).map((entry) => entry.item);
}

/** A unit review lesson: one exercise from each authored lesson plus extras, re-identified for the review. */
export function buildUnitReview(unit: Pick<Unit, "id" | "title">, lessons: Lesson[], id: string): Lesson {
  const pool = lessons.flatMap((lesson) => lesson.exercises);
  const firsts = lessons.map((lesson) => seededPick(lesson.exercises, 1, `${id}:${lesson.id}`)[0]);
  const rest = seededPick(pool.filter((exercise) => !firsts.includes(exercise)), Math.max(0, 5 - firsts.length), id);
  const exercises = [...firsts, ...rest].slice(0, 5).map((exercise, i) => ({ ...exercise, id: `${id}-${i + 1}` }));
  return {
    id,
    unitId: unit.id,
    title: "Unit Review",
    objective: `Review the key words and sentences from “${unit.title}”.`,
    kind: "review",
    minutes: 3,
    exercises,
  };
}
