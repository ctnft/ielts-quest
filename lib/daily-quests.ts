/**
 * Daily quests: three per day (Asia/Jakarta date), chosen to reward learning progress —
 * new lessons, specific skills, accuracy and review — never repeated grinding.
 */

export type DailyActivity = {
  /** Seconds of learning time (lessons and reviews, capped per session). */
  seconds: number;
  sessions: number;
  /** Lessons passed for the first time today. */
  newLessons: number;
  listeningLessons: number;
  speakingExercises: number;
  bestAccuracy: number;
  perfectLessons: number;
  reviewItems: number;
};

export const EMPTY_ACTIVITY: DailyActivity = {
  seconds: 0,
  sessions: 0,
  newLessons: 0,
  listeningLessons: 0,
  speakingExercises: 0,
  bestAccuracy: 0,
  perfectLessons: 0,
  reviewItems: 0,
};

export type DailyQuestId = "new-lessons" | "listening" | "accuracy" | "review" | "speaking" | "perfect";

export type DailyQuestDef = {
  id: DailyQuestId;
  title: string;
  target: number;
  measure: (activity: DailyActivity) => number;
};

export const DAILY_QUESTS: Record<DailyQuestId, DailyQuestDef> = {
  "new-lessons": { id: "new-lessons", title: "Complete 2 new lessons", target: 2, measure: (a) => a.newLessons },
  listening: { id: "listening", title: "Complete 1 Listening lesson", target: 1, measure: (a) => a.listeningLessons },
  accuracy: { id: "accuracy", title: "Score at least 80% in a lesson", target: 80, measure: (a) => a.bestAccuracy },
  review: { id: "review", title: "Review 5 items", target: 5, measure: (a) => a.reviewItems },
  speaking: { id: "speaking", title: "Complete 2 speaking exercises", target: 2, measure: (a) => a.speakingExercises },
  perfect: { id: "perfect", title: "Earn 3 stars in a lesson", target: 1, measure: (a) => a.perfectLessons },
};

/** Rotating sets: every day includes one "learn something new" quest. */
const ROTATION: DailyQuestId[][] = [
  ["new-lessons", "accuracy", "review"],
  ["new-lessons", "listening", "speaking"],
  ["new-lessons", "perfect", "review"],
  ["new-lessons", "speaking", "accuracy"],
  ["new-lessons", "listening", "review"],
];

export function questsForDate(dateKey: string): DailyQuestDef[] {
  const [y, m, d] = dateKey.split("-").map(Number);
  const day = Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
  return ROTATION[day % ROTATION.length].map((id) => DAILY_QUESTS[id]);
}

export function questProgress(quest: DailyQuestDef, activity: DailyActivity): { value: number; done: boolean } {
  const value = quest.measure(activity);
  return { value: Math.min(value, quest.target), done: value >= quest.target };
}
