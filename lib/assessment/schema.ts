/**
 * Content schema for IELTS Quest assessments and question banks.
 *
 * Content ownership is explicit: every item belongs to exactly one pool. Protected pools
 * (main_quest assessments, placement_test, cefr_gate, full_mock_test) live in `server-only`
 * modules under content/ and are scored by Server Actions — their answer keys never reach
 * the client before submission. Side Quest content is formative and ships with its keys.
 */

export type ContentPool = "main_quest" | "side_quest" | "placement_test" | "cefr_gate" | "full_mock_test";
export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1";
export type TestType = "academic" | "general" | "both";
export type AssessedSkill = "listening" | "reading" | "writing" | "speaking";

export const CEFR_LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1"];
export const ASSESSED_SKILLS: AssessedSkill[] = ["listening", "reading", "writing", "speaking"];

/** IELTS-style objective question formats used in this app. */
export type ObjectiveFormat =
  | "multiple-choice"
  | "true-false-not-given"
  | "yes-no-not-given"
  | "matching-headings"
  | "matching-information"
  | "sentence-completion"
  | "short-answer"
  | "form-completion";

export type ItemMeta = {
  /** Globally unique, stable ID (pool prefix + topic + number). */
  id: string;
  pool: ContentPool;
  cefr: CefrLevel;
  testType: TestType;
  skill: AssessedSkill;
  format: ObjectiveFormat;
  topic: string;
  objective: string;
  /** 1 (easiest) – 5 (hardest) within its CEFR level. */
  difficulty: 1 | 2 | 3 | 4 | 5;
  estimatedSeconds: number;
  originality: "original";
  review: "draft" | "reviewed";
  version: number;
};

/** What the learner sees. Safe to send to the client. */
export type PublicItem = {
  id: string;
  format: ObjectiveFormat;
  instructions: string;
  prompt: string;
  /** Choice formats only. */
  options?: string[];
  /** Typed formats: word limit shown to the learner, e.g. "NO MORE THAN TWO WORDS". */
  wordLimit?: number;
};

/** Server-side answer key. Never import a module containing these into client code. */
export type AnswerKey = {
  /** Option index for choice formats. */
  option?: number;
  /** Accepted answers for typed formats (compared after normalisation). */
  accept?: string[];
  explanation: string;
  /** Why each wrong option is attractive (choice formats). */
  distractorRationale?: string;
};

export type BankItem = ItemMeta & { public: PublicItem; key: AnswerKey };

/** A stimulus (passage or audio script) shared by several items of one assessment form. */
export type Stimulus = {
  id: string;
  kind: "passage" | "audio-script";
  title: string;
  /** Passage paragraphs (lettered A, B, C… when headings are matched) or audio lines. */
  paragraphs: string[];
  /** Speaker labels for audio scripts. */
  speakers?: { id: string; name: string }[];
  wordCount: number;
};

export type AssessmentKind = "unit-boss" | "skill-mini-boss" | "cefr-gate" | "placement" | "checkpoint";

export type AssessmentForm = {
  /** e.g. "gate-b1-reading-a". */
  id: string;
  /** The assessment this form belongs to, e.g. "gate-b1-reading". Forms of one assessment are interchangeable. */
  assessmentId: string;
  form: string;
  kind: AssessmentKind;
  pool: ContentPool;
  title: string;
  skill: AssessedSkill;
  cefr: CefrLevel;
  testType: TestType;
  /** Activity duration (app practice timing — not an official IELTS duration). */
  minutes: number;
  /** Provisional pass mark in percent (configurable; not an official threshold). */
  passPercent: number;
  stimuli: Stimulus[];
  /** Items grouped by stimulus, in order. */
  sections: { stimulusId: string | null; heading: string; itemIds: string[] }[];
  items: BankItem[];
};

/** Client-safe projection of a form: no answer keys, rationales or explanations. */
export type PublicForm = Omit<AssessmentForm, "items"> & { items: PublicItem[] };

export function toPublicForm(form: AssessmentForm): PublicForm {
  return { ...form, items: form.items.map((item) => ({ ...item.public })) };
}

export type ItemResult = { id: string; correct: boolean; given: string; answer: string; explanation: string };

export type AssessmentResult = {
  formId: string;
  assessmentId: string;
  kind: AssessmentKind;
  skill: AssessedSkill;
  cefr: CefrLevel;
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  passPercent: number;
  items: ItemResult[];
  /** Per-CEFR-band accuracy (placement only). */
  bands?: Partial<Record<CefrLevel, { correct: number; total: number }>>;
};
