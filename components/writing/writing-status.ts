import { isWritingQuestCompleted, studyDateKey, type GameProfile, type WritingQuestId } from "@/lib/game-store";
import type { WritingStore } from "@/lib/writing-drafts";
import type { WritingExercise } from "@/lib/writing";

export type ExerciseStatus = "completed" | "in-progress" | "not-started";

/** Completed = met the minimum once. In progress = a saved draft or a practice submission. */
export function getExerciseStatus(profile: GameProfile, store: WritingStore, id: WritingQuestId): ExerciseStatus {
  if (isWritingQuestCompleted(profile, id)) return "completed";
  const draft = store.drafts[id];
  if ((draft && draft.text.trim()) || (profile.writingRecords[id]?.submissions ?? 0) > 0) return "in-progress";
  return "not-started";
}

/** Same mission for everyone on a given Asia/Jakarta date, picked from the learner's module. */
export function getDailyMission(pool: WritingExercise[], today: string = studyDateKey()): WritingExercise {
  const [y, m, d] = today.split("-").map(Number);
  const day = Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
  return pool[day % pool.length];
}

export function submittedOn(store: WritingStore, id: string, today: string): boolean {
  return (store.history[id] ?? []).some((entry) => studyDateKey(new Date(entry.submittedAt)) === today);
}
