import type { WritingQuestId, WritingTask } from "@/lib/game-store";
import type { WritingExercise } from "@/lib/writing";
import { ACADEMIC_TASK_1 } from "./academic-task-1";
import { GENERAL_TASK_1 } from "./general-task-1";
import { TASK_2 } from "./task-2";

export { ACADEMIC_TASK_1, GENERAL_TASK_1, TASK_2 };

export const ALL_WRITING_EXERCISES: WritingExercise[] = [...ACADEMIC_TASK_1, ...GENERAL_TASK_1, ...TASK_2];

export function getWritingExercise(id: string): WritingExercise | undefined {
  return ALL_WRITING_EXERCISES.find((exercise) => exercise.id === id);
}

export const TASK_LABEL: Record<WritingTask, string> = {
  "academic-task-1": "Academic Task 1",
  "general-task-1": "General Training Task 1",
  "task-2": "Task 2",
};

export type { WritingQuestId };
