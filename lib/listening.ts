/**
 * Listening quest content types and answer checking.
 * Content lives in data/listening/*; this module has no runtime imports (unit-testable in Node).
 */

export type SpeakerId = string;

export type Speaker = {
  id: SpeakerId;
  name: string;
  role: string;
  /** Voice hints for the browser speech fallback. */
  voice: { pitch: number; rate: number; prefer: "female" | "male" };
};

export type ScriptLine = { speaker: SpeakerId; text: string };

type QuestionBase = {
  id: string;
  /** Short label, e.g. "Multiple choice". */
  typeLabel: string;
  instruction: string;
  explanation: string;
};

export type MultipleChoiceQuestion = QuestionBase & {
  type: "multiple-choice";
  prompt: string;
  options: string[];
  answer: number;
};

/** Gap-fill: form, note, number/time or sentence completion. */
export type CompletionQuestion = QuestionBase & {
  type: "form-completion" | "number-completion" | "sentence-completion";
  /** Text before and after the gap. */
  before: string;
  after: string;
  /** Read-only context rows shown around the gap (e.g. other fields of a form). */
  context?: { label: string; value: string }[];
  /** Label for the gapped field in a form. */
  fieldLabel?: string;
  wordLimit: number;
  allowNumber: boolean;
  /** Accepted answers (compared after normalisation). */
  accept: string[];
  /** The answer shown in the review. */
  display: string;
};

export type MatchingQuestion = QuestionBase & {
  type: "matching";
  prompt: string;
  /** Lettered options, e.g. ["view the cliffs", ...] → A, B, C… */
  options: string[];
  items: { id: string; label: string; answer: number }[];
};

export type ListeningQuestion = MultipleChoiceQuestion | CompletionQuestion | MatchingQuestion;

/** Learner answer: option index, typed text, or item id → option index. */
export type ListeningAnswer = number | string | Record<string, number> | null;

export type ListeningQuest = {
  id: string;
  title: string;
  setting: string;
  /** Locally hosted recording. If the file is missing, the player falls back to speech synthesis. */
  audioSrc?: string;
  speakers: Speaker[];
  script: ScriptLine[];
  questions: ListeningQuestion[];
};

const WORD_NUMBERS: Record<string, string> = {
  zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10",
};

/**
 * Lower-cases and strips punctuation; keeps digits and ":" for times.
 * "10.45 a.m." → "10:45 am", "  A  Warm Jacket! " → "a warm jacket".
 */
export function normalizeAnswer(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/a\.m\.?/g, "am")
    .replace(/p\.m\.?/g, "pm")
    .replace(/(\d)\s*[.:]\s*(\d)/g, "$1:$2")
    .replace(/[^a-z0-9: ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Counts words the way IELTS does: a number such as "10:45" is one word. */
export function countWords(raw: string): number {
  const normalized = normalizeAnswer(raw);
  return normalized ? normalized.split(" ").length : 0;
}

function comparable(raw: string): string {
  return normalizeAnswer(raw)
    .split(" ")
    .map((word) => WORD_NUMBERS[word] ?? word)
    .filter((word, index) => !(index === 0 && (word === "a" || word === "an" || word === "the")))
    .join(" ")
    .replace(/ (am|pm)$/, "$1");
}

export function isAnswered(question: ListeningQuestion, answer: ListeningAnswer): boolean {
  if (answer === null || answer === undefined) return false;
  switch (question.type) {
    case "multiple-choice":
      return typeof answer === "number";
    case "matching":
      return typeof answer === "object" && question.items.every((item) => typeof answer[item.id] === "number");
    default:
      return typeof answer === "string" && answer.trim().length > 0;
  }
}

/** One point per question. Matching needs every item right; completion must respect the word limit. */
export function isAnswerCorrect(question: ListeningQuestion, answer: ListeningAnswer): boolean {
  if (!isAnswered(question, answer)) return false;
  switch (question.type) {
    case "multiple-choice":
      return answer === question.answer;
    case "matching": {
      const map = answer as Record<string, number>;
      return question.items.every((item) => map[item.id] === item.answer);
    }
    default: {
      const text = answer as string;
      if (countWords(text) > question.wordLimit) return false;
      const given = comparable(text);
      return question.accept.some((accepted) => comparable(accepted) === given);
    }
  }
}

export function scoreListening(questions: ListeningQuestion[], answers: ListeningAnswer[]): number {
  return questions.reduce((total, question, index) => total + (isAnswerCorrect(question, answers[index] ?? null) ? 1 : 0), 0);
}

/** Human-readable version of a learner answer for the review. */
export function formatAnswer(question: ListeningQuestion, answer: ListeningAnswer): string {
  if (!isAnswered(question, answer)) return "No answer";
  switch (question.type) {
    case "multiple-choice":
      return `${String.fromCharCode(65 + (answer as number))}. ${question.options[answer as number]}`;
    case "matching": {
      const map = answer as Record<string, number>;
      return question.items.map((item) => `${item.label} → ${String.fromCharCode(65 + map[item.id])}`).join(" · ");
    }
    default:
      return (answer as string).trim();
  }
}

export function formatCorrectAnswer(question: ListeningQuestion): string {
  switch (question.type) {
    case "multiple-choice":
      return `${String.fromCharCode(65 + question.answer)}. ${question.options[question.answer]}`;
    case "matching":
      return question.items
        .map((item) => `${item.label} → ${String.fromCharCode(65 + item.answer)} (${question.options[item.answer]})`)
        .join(" · ");
    default:
      return question.display;
  }
}
