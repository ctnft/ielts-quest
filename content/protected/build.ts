import "server-only";
import type { AnswerKey, BankItem, ItemMeta, ObjectiveFormat, PublicItem } from "@/lib/assessment/schema";

type Common = Pick<ItemMeta, "pool" | "cefr" | "testType" | "skill" | "topic">;

const SECONDS: Record<ObjectiveFormat, number> = {
  "multiple-choice": 60,
  "true-false-not-given": 50,
  "yes-no-not-given": 50,
  "matching-headings": 70,
  "matching-information": 60,
  "sentence-completion": 60,
  "short-answer": 60,
  "form-completion": 45,
};

const INSTRUCTIONS: Partial<Record<ObjectiveFormat, string>> = {
  "true-false-not-given": "Do the following statements agree with the information in the passage? Choose TRUE, FALSE or NOT GIVEN.",
  "matching-headings": "Choose the correct heading for the paragraph from the list of headings.",
  "multiple-choice": "Choose the correct answer.",
};

/** Builds a bank item; `n` makes the ID unique within the form. */
export function item(
  common: Common,
  prefix: string,
  n: number,
  spec: {
    format: ObjectiveFormat;
    objective: string;
    difficulty: ItemMeta["difficulty"];
    prompt: string;
    options?: string[];
    wordLimit?: number;
    instructions?: string;
    key: AnswerKey;
  },
): BankItem {
  const id = `${prefix}-${String(n).padStart(2, "0")}`;
  const pub: PublicItem = {
    id,
    format: spec.format,
    instructions:
      spec.instructions ??
      INSTRUCTIONS[spec.format] ??
      (spec.wordLimit ? `Complete the sentence. Write NO MORE THAN ${spec.wordLimit === 1 ? "ONE WORD" : `${["", "ONE", "TWO", "THREE"][spec.wordLimit]} WORDS`} from the passage.` : "Answer the question."),
    prompt: spec.prompt,
    options: spec.options,
    wordLimit: spec.wordLimit,
  };
  return {
    ...common,
    id,
    format: spec.format,
    objective: spec.objective,
    difficulty: spec.difficulty,
    estimatedSeconds: SECONDS[spec.format],
    originality: "original",
    review: "reviewed",
    version: 1,
    public: pub,
    key: spec.key,
  };
}

export const TFNG = ["TRUE", "FALSE", "NOT GIVEN"];
export const words = (paragraphs: string[]) => paragraphs.join(" ").split(/\s+/).length;
