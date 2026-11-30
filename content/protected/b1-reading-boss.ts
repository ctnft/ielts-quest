import "server-only";
import type { AssessmentForm } from "@/lib/assessment/schema";
import { item, TFNG, words } from "./build";

/**
 * MAIN QUEST · B1 Unit 1 Boss — Reading. Original passage; IELTS Academic-style formats.
 * Tests the unit's competencies: recognising paraphrase, paragraph main ideas, TRUE/FALSE/NOT GIVEN.
 */
const PASSAGE = [
  "For much of the twentieth century, overnight trains were a normal way to cross Europe. Passengers boarded in the evening, slept in a small cabin and woke up in another country. By the early 2000s, however, many of these services had disappeared. Cheap flights were faster, and rail companies found sleeper carriages expensive to run because each one carried fewer passengers than an ordinary seated carriage.",
  "In the last decade, the night train has made a surprising return. Several new routes have opened, and some companies report that tickets for popular dates sell out weeks in advance. Surveys suggest that many travellers choose the train because they are worried about the environmental impact of flying, while others simply like arriving in a city centre without the stress of airport security.",
  "The revival has not been easy. Modern sleeper carriages are costly to build, and only a handful of factories still make them. Operators must also pay a fee every time a train uses another country's tracks, and these fees vary widely. As a result, a journey that crosses three borders can involve three separate sets of charges, which makes tickets more expensive than many passengers expect.",
  "Supporters argue that governments could do more. They suggest reducing track fees for overnight services or helping companies to share the cost of new carriages. Critics reply that public money should go to commuter trains, which carry far more people every day. What seems certain is that the night train's future will depend less on nostalgia than on whether the numbers can be made to add up.",
];

const HEADINGS = [
  "i. A decline caused by competition and cost",
  "ii. Why travellers are coming back",
  "iii. The financial obstacles facing operators",
  "iv. A debate about who should pay",
  "v. The engineering of modern cabins",
  "vi. Record profits for rail companies",
];

const c = { pool: "main_quest", cefr: "B1", testType: "academic", skill: "reading", topic: "Transport" } as const;
const P = "mq-b1-u1-boss";

export const B1_READING_BOSS: AssessmentForm = {
  id: "boss-b1-u1-reading-a",
  assessmentId: "boss-b1-u1-reading",
  form: "A",
  kind: "unit-boss",
  pool: "main_quest",
  title: "Unit Boss: The Return of the Night Train",
  skill: "reading",
  cefr: "B1",
  testType: "academic",
  minutes: 12,
  passPercent: 60,
  stimuli: [{ id: `${P}-passage`, kind: "passage", title: "The Return of the Night Train", paragraphs: PASSAGE, wordCount: words(PASSAGE) }],
  sections: [
    { stimulusId: `${P}-passage`, heading: "Questions 1–4 · Matching headings", itemIds: [`${P}-01`, `${P}-02`, `${P}-03`, `${P}-04`] },
    { stimulusId: `${P}-passage`, heading: "Questions 5–7 · TRUE / FALSE / NOT GIVEN", itemIds: [`${P}-05`, `${P}-06`, `${P}-07`] },
    { stimulusId: `${P}-passage`, heading: "Questions 8–9 · Sentence completion", itemIds: [`${P}-08`, `${P}-09`] },
    { stimulusId: `${P}-passage`, heading: "Question 10 · Multiple choice", itemIds: [`${P}-10`] },
  ],
  items: [
    item(c, P, 1, { format: "matching-headings", objective: "Identify the main idea of a paragraph", difficulty: 2, prompt: "Paragraph A", options: HEADINGS, key: { option: 0, explanation: "A explains why the trains disappeared: cheap flights were faster (competition) and sleeper carriages were expensive (cost).", distractorRationale: "v and vi use words from the text area (cabins, rail companies) but no paragraph is about engineering or profits." } }),
    item(c, P, 2, { format: "matching-headings", objective: "Identify the main idea of a paragraph", difficulty: 2, prompt: "Paragraph B", options: HEADINGS, key: { option: 1, explanation: "B gives the reasons for the return: environmental concerns and avoiding airport stress." } }),
    item(c, P, 3, { format: "matching-headings", objective: "Identify the main idea of a paragraph", difficulty: 3, prompt: "Paragraph C", options: HEADINGS, key: { option: 2, explanation: "C lists costs for operators: expensive carriages and track fees in each country." } }),
    item(c, P, 4, { format: "matching-headings", objective: "Identify the main idea of a paragraph", difficulty: 3, prompt: "Paragraph D", options: HEADINGS, key: { option: 3, explanation: "D presents both sides: supporters want government help, critics want the money spent on commuter trains." } }),
    item(c, P, 5, { format: "true-false-not-given", objective: "Recognise contradiction of a paraphrased statement", difficulty: 2, prompt: "Sleeper carriages carry more passengers than seated carriages.", options: TFNG, key: { option: 1, explanation: "Paragraph A says each sleeper carriage carried fewer passengers — the opposite, so FALSE." } }),
    item(c, P, 6, { format: "true-false-not-given", objective: "Recognise agreement with a paraphrased statement", difficulty: 2, prompt: "Some night train tickets are sold out several weeks before travel.", options: TFNG, key: { option: 0, explanation: "“…tickets for popular dates sell out weeks in advance” — same meaning, so TRUE." } }),
    item(c, P, 7, { format: "true-false-not-given", objective: "Distinguish missing information from contradiction", difficulty: 3, prompt: "Most passengers on new night trains are business travellers.", options: TFNG, key: { option: 2, explanation: "The passage never says what kind of travellers use the trains, so NOT GIVEN." } }),
    item(c, P, 8, { format: "sentence-completion", objective: "Locate a detail using a paraphrase", difficulty: 3, wordLimit: 2, prompt: "Many travellers prefer the train because they are concerned about the __________ of flying.", key: { accept: ["environmental impact", "impact"], explanation: "“worried about the environmental impact of flying” — worried = concerned." } }),
    item(c, P, 9, { format: "sentence-completion", objective: "Locate a detail using a paraphrase", difficulty: 2, wordLimit: 1, prompt: "Operators are charged a __________ whenever their trains run on another country's tracks.", key: { accept: ["fee"], explanation: "“pay a fee every time a train uses another country's tracks”." } }),
    item(c, P, 10, { format: "multiple-choice", objective: "Identify the writer's overall conclusion", difficulty: 4, prompt: "What is the writer's main conclusion?", options: ["Governments should stop funding commuter trains.", "Night trains are now cheaper than flights.", "Night trains will succeed only if they are financially workable.", "Nostalgia is the main reason for the revival."], key: { option: 2, explanation: "The last sentence: the future depends “on whether the numbers can be made to add up” — on finances, not nostalgia.", distractorRationale: "Nostalgia is mentioned only to be rejected; the critics' view about commuter trains is reported, not the writer's conclusion." } }),
  ],
};
