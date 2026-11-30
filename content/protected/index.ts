import "server-only";
import { toPublicForm, type AssessmentForm, type PublicForm } from "@/lib/assessment/schema";
import { B1_READING_BOSS } from "./b1-reading-boss";
import { B1_READING_GATE_A, B1_READING_GATE_B } from "./b1-reading-gate";
import { PLACEMENT_LISTENING, PLACEMENT_READING } from "./placement";

/**
 * Protected assessment registry (server only). Client code receives `PublicForm`s only;
 * answer keys stay here and are used by the Server Action in app/actions/assessment.ts.
 */
export const PROTECTED_FORMS: AssessmentForm[] = [PLACEMENT_READING, PLACEMENT_LISTENING, B1_READING_BOSS, B1_READING_GATE_A, B1_READING_GATE_B];

export function getProtectedForm(id: string): AssessmentForm | undefined {
  return PROTECTED_FORMS.find((form) => form.id === id);
}

export function getPublicForm(id: string): PublicForm | undefined {
  const form = getProtectedForm(id);
  return form ? toPublicForm(form) : undefined;
}

/** Forms played on /assess/[formId] (placement has its own flow). */
export const PLAYABLE_FORM_IDS = PROTECTED_FORMS.filter((form) => form.kind !== "placement").map((form) => form.id);
