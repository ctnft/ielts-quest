import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicForm, PLAYABLE_FORM_IDS } from "@/content/protected";
import { AppShell } from "@/components/navigation/LearningNavigation";
import { AssessmentEntry } from "@/components/assessment/AssessmentEntry";

type Props = { params: Promise<{ formId: string }> };

/**
 * Protected assessments (Unit Bosses, CEFR Gates). This Server Component reads the protected bank
 * and passes only the public projection (no answer keys) to the client.
 */
export function generateStaticParams() {
  return PLAYABLE_FORM_IDS.map((formId) => ({ formId }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { formId } = await params;
  return { title: getPublicForm(formId)?.title ?? "Assessment" };
}

export default async function AssessRoute({ params }: Props) {
  const { formId } = await params;
  const form = getPublicForm(formId);
  if (!form || form.kind === "placement") notFound();
  return (
    <AppShell>
      <AssessmentEntry form={form} />
    </AppShell>
  );
}
