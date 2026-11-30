/**
 * Objective scoring with verified answer keys. Pure: called by the Server Action, never shipped
 * with the keys to the client. Short app assessments report raw scores and percentages only —
 * no IELTS band is derived, because there is no validated raw-score conversion for them.
 */
import type { AssessmentForm, AssessmentResult, CefrLevel, ItemResult } from "./schema";

export const normalizeTyped = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(a|an|the) /, "");

const wordCount = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);

export type Answers = Record<string, number | string | null>;

export function scoreForm(form: AssessmentForm, answers: Answers): AssessmentResult {
  const bands: Partial<Record<CefrLevel, { correct: number; total: number }>> = {};
  const items: ItemResult[] = form.items.map((item) => {
    const given = answers[item.id];
    let correct = false;
    let givenText = "No answer";
    let answerText: string;
    if (item.public.options) {
      answerText = item.public.options[item.key.option ?? -1] ?? "";
      if (typeof given === "number" && item.public.options[given] !== undefined) {
        givenText = item.public.options[given];
        correct = given === item.key.option;
      }
    } else {
      answerText = item.key.accept?.[0] ?? "";
      if (typeof given === "string" && given.trim()) {
        givenText = given.trim();
        const withinLimit = !item.public.wordLimit || wordCount(given) <= item.public.wordLimit;
        correct = withinLimit && (item.key.accept ?? []).some((a) => normalizeTyped(a) === normalizeTyped(given));
      }
    }
    const band = (bands[item.cefr] ??= { correct: 0, total: 0 });
    band.total += 1;
    if (correct) band.correct += 1;
    return { id: item.id, correct, given: givenText, answer: answerText, explanation: item.key.explanation };
  });
  const score = items.filter((i) => i.correct).length;
  const percent = items.length ? Math.round((score / items.length) * 100) : 0;
  return {
    formId: form.id,
    assessmentId: form.assessmentId,
    kind: form.kind,
    skill: form.skill,
    cefr: form.cefr,
    score,
    total: items.length,
    percent,
    passed: percent >= form.passPercent,
    passPercent: form.passPercent,
    items,
    bands: form.kind === "placement" ? bands : undefined,
  };
}

/**
 * Placement estimate for one skill: the highest CEFR band reached while every band up to it
 * has at least half its items correct. One short diagnostic → low confidence by design.
 */
export function placementLevel(bands: Partial<Record<CefrLevel, { correct: number; total: number }>>): CefrLevel {
  const order: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1"];
  let level: CefrLevel = "A1";
  for (const l of order) {
    const b = bands[l];
    if (!b || b.total === 0) break;
    if (b.correct * 2 >= b.total) level = l;
    else break;
  }
  return level;
}
