import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL_LESSONS, getLessonContext } from "@/data/curriculum";
import { LessonPage } from "@/components/learning/LessonPage";

type Props = { params: Promise<{ lessonId: string }> };

/** Every lesson has its own static page, e.g. /learn/u01-l1. */
export function generateStaticParams() {
  return ALL_LESSONS.map((lesson) => ({ lessonId: lesson.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lessonId } = await params;
  const context = getLessonContext(lessonId);
  return { title: context ? `${context.lesson.title} · Level ${context.unit.number}` : "Lesson" };
}

export default async function LessonRoute({ params }: Props) {
  const { lessonId } = await params;
  if (!getLessonContext(lessonId)) notFound();
  return <LessonPage lessonId={lessonId} />;
}
