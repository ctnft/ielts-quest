import {
  BookOpen,
  Flag,
  Gift,
  Headphones,
  Library,
  MessageCircle,
  Mic,
  PenLine,
  Puzzle,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";
import type { Lesson, LessonKind, Skill } from "@/lib/curriculum-engine";

export const KIND_META: Record<LessonKind | "chest", { label: string; icon: LucideIcon }> = {
  vocabulary: { label: "Vocabulary", icon: BookOpen },
  sentence: { label: "Sentence Building", icon: Puzzle },
  listening: { label: "Listening", icon: Headphones },
  reading: { label: "Reading", icon: Library },
  speaking: { label: "Speaking", icon: Mic },
  writing: { label: "Writing", icon: PenLine },
  story: { label: "Story · Dialogue", icon: MessageCircle },
  review: { label: "Review", icon: RotateCcw },
  checkpoint: { label: "Checkpoint", icon: Flag },
  chest: { label: "Unit Chest", icon: Gift },
};

export const SKILL_LABEL: Record<Skill, string> = {
  vocabulary: "Vocabulary",
  grammar: "Grammar",
  reading: "Reading",
  listening: "Listening",
  speaking: "Speaking",
  writing: "Writing",
};

/** Skills practised in a lesson, most frequent first. */
export function lessonSkills(lesson: Lesson): Skill[] {
  const counts = new Map<Skill, number>();
  for (const exercise of lesson.exercises) counts.set(exercise.skill, (counts.get(exercise.skill) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([skill]) => skill);
}
