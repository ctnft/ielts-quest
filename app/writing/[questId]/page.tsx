import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL_WRITING_EXERCISES, TASK_LABEL, getWritingExercise } from "@/data/writing";
import { WritingExercisePage } from "@/components/writing/WritingExercisePage";

type Props = { params: Promise<{ questId: string }> };

/** Every writing task gets its own static page, e.g. /writing/writing-t2-opinion. */
export function generateStaticParams() {
  return ALL_WRITING_EXERCISES.map((exercise) => ({ questId: exercise.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { questId } = await params;
  const exercise = getWritingExercise(questId);
  return { title: exercise ? `${exercise.title} · ${TASK_LABEL[exercise.task]}` : "Writing task" };
}

export default async function WritingTaskPage({ params }: Props) {
  const { questId } = await params;
  if (!getWritingExercise(questId)) notFound();
  return <WritingExercisePage questId={questId} />;
}
