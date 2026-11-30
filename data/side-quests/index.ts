import type { AssessedSkill, CefrLevel } from "@/lib/assessment/schema";

/**
 * SIDE QUEST BANK (pool: side_quest). Formative practice with keys on the client — it never shares
 * items, passages or keys with protected Main Quest assessments. tests: isolation.test.ts checks
 * this with exact and near-duplicate detection.
 */
export type SideQuestKind = "reading" | "vocabulary";

export type SideChoiceItem = { id: string; prompt: string; options: string[]; answer: number; explain: string };

export type VocabEntry = { id: string; word: string; partOfSpeech: string; meaning: string; example: string; collocation: string };

export type SideQuest = {
  id: string;
  pool: "side_quest";
  kind: SideQuestKind;
  skill: AssessedSkill | "vocabulary";
  cefr: CefrLevel;
  title: string;
  description: string;
  minutes: number;
  version: number;
  passage?: { title: string; paragraphs: string[] };
  items: SideChoiceItem[];
  vocab?: VocabEntry[];
};

const TFNG = ["TRUE", "FALSE", "NOT GIVEN"];

export const READING_ROOFTOP: SideQuest = {
  id: "sq-read-b1-rooftop",
  pool: "side_quest",
  kind: "reading",
  skill: "reading",
  cefr: "B1",
  title: "Reading Training: Farms on the Roof",
  description: "A short article with TRUE / FALSE / NOT GIVEN and multiple-choice questions. Instant feedback.",
  minutes: 6,
  version: 1,
  passage: {
    title: "Farms on the Roof",
    paragraphs: [
      "On top of an old warehouse in the city centre, rows of tomatoes and lettuce grow where there was once only grey concrete. The rooftop farm was started six years ago by two former restaurant cooks who wanted fresher vegetables for their kitchen.",
      "Today the farm supplies eleven local restaurants. Because the vegetables travel only a few streets, they can be picked in the morning and served the same evening. The owners also say the plants help to keep the building below cooler in summer.",
      "Rooftop farming is not simple, however. Soil and water are heavy, so engineers must first check that a roof is strong enough. Wind is another problem: tall plants such as sunflowers are often damaged, so the farm grows mainly low, leafy crops.",
    ],
  },
  items: [
    { id: "sq-read-b1-rooftop-01", prompt: "The farm was started by people who used to work in restaurants.", options: TFNG, answer: 0, explain: "“two former restaurant cooks” — TRUE." },
    { id: "sq-read-b1-rooftop-02", prompt: "The farm sells its vegetables in supermarkets across the country.", options: TFNG, answer: 1, explain: "It supplies eleven local restaurants, not national supermarkets — FALSE." },
    { id: "sq-read-b1-rooftop-03", prompt: "The farm makes more money than the restaurants it supplies.", options: TFNG, answer: 2, explain: "Income is never compared — NOT GIVEN." },
    { id: "sq-read-b1-rooftop-04", prompt: "Why does the farm grow mostly low, leafy crops?", options: ["They sell for higher prices.", "Tall plants are often damaged by wind.", "Restaurants only want salad.", "They need less water."], answer: 1, explain: "“tall plants such as sunflowers are often damaged”." },
    { id: "sq-read-b1-rooftop-05", prompt: "What must happen before a rooftop farm is built?", options: ["The building must be empty.", "Restaurants must sign a contract.", "Engineers must check the roof's strength.", "The roof must be painted."], answer: 2, explain: "“engineers must first check that a roof is strong enough”." },
  ],
};

const ENV_WORDS: VocabEntry[] = [
  { id: "sq-vocab-env-01", word: "pollution", partOfSpeech: "noun", meaning: "harmful substances in air, water or land", example: "Traffic is the main cause of air pollution in many cities.", collocation: "air / water pollution" },
  { id: "sq-vocab-env-02", word: "renewable", partOfSpeech: "adjective", meaning: "able to be replaced naturally, so it does not run out", example: "Solar and wind power are renewable sources of energy.", collocation: "renewable energy" },
  { id: "sq-vocab-env-03", word: "emissions", partOfSpeech: "noun (plural)", meaning: "gases sent into the air, e.g. from cars or factories", example: "The government plans to cut carbon emissions by half.", collocation: "reduce / cut emissions" },
  { id: "sq-vocab-env-04", word: "conserve", partOfSpeech: "verb", meaning: "to use carefully so that it is not wasted", example: "Turning off lights helps to conserve energy.", collocation: "conserve water / energy" },
  { id: "sq-vocab-env-05", word: "habitat", partOfSpeech: "noun", meaning: "the natural home of an animal or plant", example: "Cutting down forests destroys the habitat of many birds.", collocation: "natural habitat" },
  { id: "sq-vocab-env-06", word: "drought", partOfSpeech: "noun", meaning: "a long period with little or no rain", example: "Farmers lost their crops during the long drought.", collocation: "severe drought" },
  { id: "sq-vocab-env-07", word: "endangered", partOfSpeech: "adjective", meaning: "at risk of disappearing completely", example: "The tiger is an endangered species.", collocation: "endangered species" },
  { id: "sq-vocab-env-08", word: "sustainable", partOfSpeech: "adjective", meaning: "able to continue without harming the environment", example: "We need more sustainable ways to produce food.", collocation: "sustainable development" },
];

export const VOCAB_ENVIRONMENT: SideQuest = {
  id: "sq-vocab-b1-environment",
  pool: "side_quest",
  kind: "vocabulary",
  skill: "vocabulary",
  cefr: "B1",
  title: "Vocabulary: The Environment",
  description: "Eight high-frequency IELTS topic words with collocations. Words you miss come back for spaced review.",
  minutes: 5,
  version: 1,
  vocab: ENV_WORDS,
  items: ENV_WORDS.map((entry, i) => {
    const others = ENV_WORDS.filter((e) => e.id !== entry.id);
    const distractors = [others[i % others.length], others[(i + 2) % others.length], others[(i + 4) % others.length]].map((e) => e.word);
    const options = [entry.word, ...distractors];
    // Rotate so the answer isn't always first.
    const shift = i % options.length;
    const rotated = [...options.slice(shift), ...options.slice(0, shift)];
    return {
      id: `${entry.id}-q`,
      prompt: `Which word means: “${entry.meaning}”?`,
      options: rotated,
      answer: rotated.indexOf(entry.word),
      explain: `${entry.word} (${entry.partOfSpeech}) — ${entry.example}`,
    };
  }),
};

export const SIDE_QUESTS: SideQuest[] = [READING_ROOFTOP, VOCAB_ENVIRONMENT];

export const getSideQuest = (id: string) => SIDE_QUESTS.find((quest) => quest.id === id);

/** Recommended side quest for the learner's weakest skill (falls back to vocabulary). */
export function recommendSideQuest(weakest: AssessedSkill | null): SideQuest {
  return SIDE_QUESTS.find((quest) => quest.skill === weakest) ?? VOCAB_ENVIRONMENT;
}
