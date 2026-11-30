"use server";

import { getProtectedForm } from "@/content/protected";
import { placementLevel, scoreForm, type Answers } from "@/lib/assessment/scoring";
import type { AssessmentResult, CefrLevel } from "@/lib/assessment/schema";

/**
 * Server-side scoring for protected assessments. Answer keys are read here, on the server, and
 * only after the learner submits.
 * - Unit Boss: full feedback (correct answer + explanation per item) — it is a learning event.
 * - CEFR Gate and Placement: score and per-item right/wrong only. Keys stay hidden so a retake
 *   or another form cannot be passed by memorising revealed answers.
 */

const MAX_ANSWER_LENGTH = 80;

function sanitize(raw: unknown, allowedIds: Set<string>): Answers {
  const answers: Answers = {};
  if (!raw || typeof raw !== "object") return answers;
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!allowedIds.has(id)) continue;
    if (typeof value === "number" && Number.isInteger(value) && value >= 0 && value < 20) answers[id] = value;
    else if (typeof value === "string") answers[id] = value.slice(0, MAX_ANSWER_LENGTH);
  }
  return answers;
}

function redact(result: AssessmentResult, objectives: Map<string, string>): AssessmentResult {
  return {
    ...result,
    items: result.items.map((item) => ({
      ...item,
      answer: "",
      explanation: `Skill tested: ${objectives.get(item.id) ?? "comprehension"}.`,
    })),
  };
}

export type SubmitResponse = { ok: true; result: AssessmentResult } | { ok: false; error: string };

export async function submitAssessment(formId: string, rawAnswers: unknown): Promise<SubmitResponse> {
  const form = typeof formId === "string" ? getProtectedForm(formId) : undefined;
  if (!form || form.kind === "placement") return { ok: false, error: "Unknown assessment." };
  const answers = sanitize(rawAnswers, new Set(form.items.map((item) => item.id)));
  const result = scoreForm(form, answers);
  if (form.kind === "cefr-gate") return { ok: true, result: redact(result, new Map(form.items.map((i) => [i.id, i.objective]))) };
  return { ok: true, result };
}

export type PlacementResponse =
  | {
      ok: true;
      reading: { level: CefrLevel; score: number; total: number };
      listening: { level: CefrLevel; score: number; total: number };
    }
  | { ok: false; error: string };

export async function submitPlacement(rawReading: unknown, rawListening: unknown): Promise<PlacementResponse> {
  const readingForm = getProtectedForm("placement-reading");
  const listeningForm = getProtectedForm("placement-listening");
  if (!readingForm || !listeningForm) return { ok: false, error: "Placement test unavailable." };
  const reading = scoreForm(readingForm, sanitize(rawReading, new Set(readingForm.items.map((i) => i.id))));
  const listening = scoreForm(listeningForm, sanitize(rawListening, new Set(listeningForm.items.map((i) => i.id))));
  return {
    ok: true,
    reading: { level: placementLevel(reading.bands ?? {}), score: reading.score, total: reading.total },
    listening: { level: placementLevel(listening.bands ?? {}), score: listening.score, total: listening.total },
  };
}
