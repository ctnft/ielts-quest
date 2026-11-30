import type { Exercise, Lesson, LessonKind, Unit } from "@/lib/curriculum-engine";

/**
 * WORLD 03 — DISCOVERY HARBOR · CEFR B1 · Main Quest Unit 1 "Reading for Meaning".
 * Original practice content. The Unit Boss is a protected assessment (content/protected/b1-reading-boss.ts):
 * only its public identity is referenced here, and its passage and questions never appear in these lessons.
 * Competencies: recognise paraphrase, identify paragraph main ideas, separate FALSE from NOT GIVEN.
 */

type Draft = Exercise extends infer E ? (E extends Exercise ? Omit<E, "id"> : never) : never;

function lesson(unitId: string, n: number, title: string, objective: string, kind: LessonKind, exercises: Draft[], minutes = 5): Lesson {
  const id = `${unitId}-l${n}`;
  return { id, unitId, title, objective, kind, minutes, exercises: exercises.map((exercise, i) => ({ ...exercise, id: `${id}-${i + 1}` }) as Exercise) };
}

const U = "u16";

const BIKE_SCHEME =
  "When the city introduced shared bicycles in 2019, many people doubted that anyone would use them. Within two years, however, the scheme had over 40,000 regular members. Most journeys are short: the average trip lasts just twelve minutes.";

const MARKET_TEXT = [
  "A. The covered market on Bridge Street was built in 1885 to give farmers a dry place to sell their food. For almost a century it was the busiest place in town.",
  "B. In the 1980s, large supermarkets opened on the edge of town. Shoppers could park easily and buy everything in one place, and the market slowly lost its customers.",
  "C. Ten years ago, a group of young traders took over the empty stalls. Today the market sells street food, crafts and second-hand clothes, and it is busy again at weekends.",
].join("\n\n");

const SLEEP_TEXT =
  "Researchers at a sleep centre asked 200 teenagers to stop using their phones one hour before bed for a month. By the end of the study, most of the teenagers were falling asleep about twenty minutes earlier. They also said they felt less tired during morning lessons. The researchers now plan a larger study with adults.";

export const B1_HARBOR_UNIT: Unit = {
  id: U,
  number: 16,
  title: "Reading for Meaning",
  description: "Spot paraphrases, find the main idea of each paragraph and tell FALSE from NOT GIVEN — then face the Unit Boss.",
  chest: true,
  boss: {
    assessmentId: "boss-b1-u1-reading",
    formId: "boss-b1-u1-reading-a",
    title: "Unit Boss: The Return of the Night Train",
    skill: "Reading",
    minutes: 12,
    passPercent: 60,
  },
  lessons: [
    lesson(U, 1, "Same Meaning, New Words", "Recognise paraphrases — the key skill behind most IELTS Reading questions.", "vocabulary", [
      { type: "match-pairs", topic: "B1 Paraphrase", skill: "vocabulary", prompt: "Match each word to a word with a similar meaning.", pairs: [["purchase", "buy"], ["reduce", "cut"], ["approximately", "about"], ["obtain", "get"]], explain: "IELTS questions rarely repeat the passage's words — they use synonyms like these." },
      { type: "multiple-choice", topic: "B1 Paraphrase", skill: "reading", prompt: "Text: “The museum attracts nearly a million visitors annually.” Which sentence has the same meaning?", options: ["Almost a million people visit the museum every year.", "The museum has exactly a million visitors.", "A million people work at the museum.", "Visitor numbers are falling every year."], answer: 0, explain: "nearly = almost; annually = every year." },
      { type: "reading-comprehension", topic: "B1 Paraphrase", skill: "reading", passage: BIKE_SCHEME, question: "Which statement matches the text?", options: ["Most bike trips are quite brief.", "Few people joined the scheme.", "Trips usually last over an hour.", "The scheme started in 2021."], answer: 0, explain: "“Most journeys are short” = most trips are quite brief." },
      { type: "fill-blank", topic: "B1 Paraphrase", skill: "grammar", sentence: "Many people were ___ that anyone would use the bikes. (= they doubted it)", options: ["unsure", "certain", "happy", "angry"], answer: 0, explain: "To doubt something = to be unsure about it." },
      { type: "listen-choose", topic: "B1 Paraphrase", skill: "listening", prompt: "Which sentence means the same as what you hear?", audio: "The library will be shut for repairs until the end of March.", options: ["The library is closed while it is being fixed.", "The library opens in March for the first time.", "The library is moving to a new building.", "The library is open late in March."], answer: 0, explain: "shut = closed; repairs = being fixed." },
    ]),
    lesson(U, 2, "Main Ideas in Paragraphs", "Find what a whole paragraph is about, not just one detail — practice for matching headings.", "reading", [
      { type: "reading-comprehension", topic: "B1 Main ideas", skill: "reading", passage: MARKET_TEXT, question: "Which heading best fits paragraph B?", options: ["Losing customers to new competition", "How the market was built", "A new generation of traders", "The best food in town"], answer: 0, explain: "B is about supermarkets taking the market's customers. A single detail (parking) is not the main idea." },
      { type: "reading-comprehension", topic: "B1 Main ideas", skill: "reading", passage: MARKET_TEXT, question: "Which heading best fits paragraph C?", options: ["A second life for the market", "Why farmers needed a roof", "The problem with supermarkets", "Free parking for shoppers"], answer: 0, explain: "C describes young traders bringing the market back to life." },
      { type: "multiple-choice", topic: "B1 Main ideas", skill: "reading", prompt: "A heading should describe…", options: ["the main idea of the whole paragraph", "the longest sentence in the paragraph", "a number that appears in the paragraph", "the first word of the paragraph"], answer: 0, explain: "Headings summarise the whole paragraph. Distractor headings often match just one detail." },
      { type: "speak-response", topic: "B1 Main ideas", skill: "speaking", question: "Describe a place in your town that has changed. What was it like before, and what is it like now?", sample: "There's a shopping street near my home. Ten years ago it had small family shops, but now most of them are cafés, and it's much busier in the evening.", checklist: ["I described the place before.", "I described it now.", "I used a time phrase (ten years ago, now)."], explain: "Before → now: a useful structure for IELTS Speaking Part 2." },
      { type: "short-write", topic: "B1 Main ideas", skill: "writing", prompt: "Write one sentence that gives the main idea of paragraph A of the market text.", minWords: 8, anyOf: ["built", "farmers", "busiest", "1885"], sample: "The market was built in 1885 for farmers and became the busiest place in town.", explain: "A main-idea sentence covers the whole paragraph in your own words." },
    ]),
    lesson(U, 3, "TRUE, FALSE or NOT GIVEN", "Decide whether a statement agrees with, contradicts or is not mentioned in a text.", "reading", [
      { type: "reading-comprehension", topic: "B1 TRUE/FALSE/NOT GIVEN", skill: "reading", passage: SLEEP_TEXT, question: "“The teenagers stopped using phones before bed for four weeks.”", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 0, explain: "“for a month” ≈ four weeks — the statement agrees, so TRUE." },
      { type: "reading-comprehension", topic: "B1 TRUE/FALSE/NOT GIVEN", skill: "reading", passage: SLEEP_TEXT, question: "“The teenagers fell asleep later at the end of the study.”", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 1, explain: "They fell asleep earlier — the text says the opposite, so FALSE." },
      { type: "reading-comprehension", topic: "B1 TRUE/FALSE/NOT GIVEN", skill: "reading", passage: SLEEP_TEXT, question: "“The teenagers' exam results improved.”", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 2, explain: "They felt less tired, but exam results are never mentioned — NOT GIVEN." },
      { type: "multiple-choice", topic: "B1 TRUE/FALSE/NOT GIVEN", skill: "reading", prompt: "When should you choose NOT GIVEN?", options: ["When the text has no information to agree or disagree with the statement", "When the statement uses different words from the text", "When the statement is about a number", "When you can't find the answer quickly"], answer: 0, explain: "Different words can still be TRUE (paraphrase). NOT GIVEN means the information is missing." },
      { type: "sentence-completion", topic: "B1 TRUE/FALSE/NOT GIVEN", skill: "writing", before: "The researchers want to repeat the study with", after: "next. (ONE WORD)", accept: ["adults"], explain: "“The researchers now plan a larger study with adults.”" },
    ]),
    lesson(U, 4, "Checkpoint: Harbor Lookout", "Mixed practice of the unit's skills before the Unit Boss.", "checkpoint", [
      { type: "translation", topic: "B1 Paraphrase", skill: "vocabulary", english: "The price has risen considerably.", options: ["Harganya naik cukup banyak.", "Harganya turun sedikit.", "Harganya tetap sama.", "Harganya belum diketahui."], answer: 0, explain: "risen considerably = naik cukup banyak." },
      { type: "reading-comprehension", topic: "B1 TRUE/FALSE/NOT GIVEN", skill: "reading", passage: BIKE_SCHEME, question: "“The bike scheme is free for students.”", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 2, explain: "Prices and students are not mentioned — NOT GIVEN." },
      { type: "reading-comprehension", topic: "B1 Main ideas", skill: "reading", passage: BIKE_SCHEME, question: "What is the main idea of the text?", options: ["A doubted bike scheme became popular.", "Cycling is good for your health.", "The city has too much traffic.", "Bikes are expensive to repair."], answer: 0, explain: "The text moves from doubt to success — that is the main idea." },
      { type: "dictation", topic: "B1 Paraphrase", skill: "listening", audio: "The results were better than expected.", accept: ["The results were better than expected.", "the results were better than expected"], explain: "better than expected = a common phrase in reports." },
      { type: "word-order", topic: "B1 Paraphrase", skill: "grammar", prompt: "Put the words in order.", answer: "Most journeys last less than fifteen minutes", explain: "Subject (most journeys) + verb (last) + time phrase." },
    ]),
  ],
};
