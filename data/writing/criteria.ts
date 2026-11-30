import type { WritingTask } from "@/lib/game-store";
import type { Criterion } from "@/lib/writing";

/**
 * Self-assessment checklists built on the four public IELTS Writing criteria.
 * These are guiding questions for the learner — they do not produce a band score.
 */

const COHERENCE: Criterion = {
  id: "cc",
  name: "Coherence and Cohesion",
  summary: "How clearly your ideas are organised and linked, within and between paragraphs.",
  questions: [
    { id: "cc-paragraphs", text: "Does each paragraph have one clear central topic?" },
    { id: "cc-order", text: "Do my ideas follow a logical order that a reader can follow easily?" },
    { id: "cc-linking", text: "Do I link ideas with a range of connectors (however, as a result, whereas) without overusing them?" },
    { id: "cc-reference", text: "Do I use reference words (this, these, which, they) so I don't repeat the same nouns?" },
  ],
};

const LEXICAL: Criterion = {
  id: "lr",
  name: "Lexical Resource",
  summary: "The range and accuracy of your vocabulary.",
  questions: [
    { id: "lr-range", text: "Have I paraphrased the task instead of copying its wording?" },
    { id: "lr-precise", text: "Do I use precise words for the topic, not only general ones (good, bad, thing)?" },
    { id: "lr-collocation", text: "Do my word combinations sound natural (e.g. “a sharp rise”, “raise awareness”)?" },
    { id: "lr-spelling", text: "Have I checked spelling and word forms (economy / economic / economically)?" },
  ],
};

const GRAMMAR: Criterion = {
  id: "gra",
  name: "Grammatical Range and Accuracy",
  summary: "The variety of sentence structures you use and how accurately you use them.",
  questions: [
    { id: "gra-range", text: "Do I mix simple and complex sentences (relative clauses, conditionals, passives)?" },
    { id: "gra-tense", text: "Are my verb tenses correct and consistent?" },
    { id: "gra-agreement", text: "Do subjects and verbs agree, and are articles (a, an, the) used correctly?" },
    { id: "gra-punctuation", text: "Is my punctuation correct, with no run-on sentences?" },
  ],
};

const ACADEMIC_TASK_ACHIEVEMENT: Criterion = {
  id: "ta",
  name: "Task Achievement",
  summary: "How fully and accurately you report the main features of the visual information.",
  questions: [
    { id: "ta-overview", text: "Did I write a clear overview of the main trends or stages?" },
    { id: "ta-key-features", text: "Did I select the key features instead of listing every number?" },
    { id: "ta-data", text: "Are all the figures I quote accurate according to the visual?" },
    { id: "ta-compare", text: "Did I make comparisons where they are relevant?" },
    { id: "ta-objective", text: "Did I avoid giving my own opinion or reasons not shown in the visual?" },
  ],
};

const GENERAL_TASK_ACHIEVEMENT: Criterion = {
  id: "ta",
  name: "Task Achievement",
  summary: "How well your letter covers the situation and all three bullet points with a suitable purpose and tone.",
  questions: [
    { id: "ta-bullets", text: "Did I cover all three bullet points fully?" },
    { id: "ta-purpose", text: "Is the purpose of the letter clear from the first paragraph?" },
    { id: "ta-tone", text: "Is my tone right for the reader (formal, semi-formal or informal) throughout?" },
    { id: "ta-open-close", text: "Do my opening and closing lines match the tone (e.g. “Yours faithfully” for a formal letter)?" },
  ],
};

const TASK_RESPONSE: Criterion = {
  id: "tr",
  name: "Task Response",
  summary: "How fully you answer every part of the question with a clear, developed position.",
  questions: [
    { id: "tr-all-parts", text: "Did I answer every part of the question?" },
    { id: "tr-position", text: "Is my position clear and consistent from the introduction to the conclusion?" },
    { id: "tr-develop", text: "Is each main idea explained and supported with a reason or an example?" },
    { id: "tr-relevant", text: "Are all my ideas relevant to this question, not just to the general topic?" },
  ],
};

export function getCriteria(task: WritingTask): Criterion[] {
  if (task === "task-2") return [TASK_RESPONSE, COHERENCE, LEXICAL, GRAMMAR];
  return [task === "academic-task-1" ? ACADEMIC_TASK_ACHIEVEMENT : GENERAL_TASK_ACHIEVEMENT, COHERENCE, LEXICAL, GRAMMAR];
}
