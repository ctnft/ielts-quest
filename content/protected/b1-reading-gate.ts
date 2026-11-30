import "server-only";
import type { AssessmentForm } from "@/lib/assessment/schema";
import { item, TFNG, words } from "./build";

/**
 * CEFR GATE · B1 → B2 · Reading module, two parallel forms (A and B) with unseen texts.
 * Same competencies and formats, different topics, so a retake is never the same test.
 */
const MANGROVES = [
  "Mangrove forests grow where rivers meet the sea, in warm coastal areas of more than a hundred countries. Their tangled roots slow down waves and hold mud in place, so the land behind them is less likely to be washed away during storms. For coastal villages, this natural barrier can be cheaper to maintain than a concrete sea wall.",
  "Mangroves are also important for fishing. Many young fish shelter among the roots until they are big enough to survive in open water. In some regions, local fishermen say their catches fell sharply after mangroves were cleared to make space for shrimp farms.",
  "In recent years, several countries have started replanting programmes. Results have been mixed. Where young trees were planted in the wrong kind of mud or too far from the tide, most of them died within two years. Projects that asked local communities to choose the planting sites have generally been more successful.",
];

const CITIZEN = [
  "Citizen science projects invite members of the public to help with real scientific research. Volunteers might count birds in their garden, photograph insects or measure rainfall, and then send their results to scientists through a website or an app.",
  "The main advantage is scale. A small research team cannot watch every park or river, but thousands of volunteers can collect information across a whole country at the same time. One long-running butterfly survey, for example, now receives records from more than ten thousand people every summer.",
  "However, scientists must check the quality of the data carefully. Beginners sometimes confuse species that look similar, so many projects ask volunteers to upload a photo with each record. Experts then review a sample of these photos to estimate how accurate the information is.",
];

function gateForm(form: "A" | "B", title: string, topic: string, paragraphs: string[], build: (c: Parameters<typeof item>[0], p: string) => AssessmentForm["items"]): AssessmentForm {
  const P = `gate-b1-r${form.toLowerCase()}`;
  const c = { pool: "cefr_gate", cefr: "B1", testType: "both", skill: "reading", topic } as const;
  const items = build(c, P);
  return {
    id: `gate-b1-reading-${form.toLowerCase()}`,
    assessmentId: "gate-b1-reading",
    form,
    kind: "cefr-gate",
    pool: "cefr_gate",
    title: `B1 Reading Gate · Form ${form}: ${title}`,
    skill: "reading",
    cefr: "B1",
    testType: "both",
    minutes: 12,
    passPercent: 70,
    stimuli: [{ id: `${P}-passage`, kind: "passage", title, paragraphs, wordCount: words(paragraphs) }],
    sections: [
      { stimulusId: `${P}-passage`, heading: "Questions 1–3 · TRUE / FALSE / NOT GIVEN", itemIds: items.slice(0, 3).map((i) => i.id) },
      { stimulusId: `${P}-passage`, heading: "Questions 4–5 · Multiple choice", itemIds: items.slice(3, 5).map((i) => i.id) },
      { stimulusId: `${P}-passage`, heading: "Questions 6–7 · Sentence completion", itemIds: items.slice(5).map((i) => i.id) },
    ],
    items,
  };
}

export const B1_READING_GATE_A = gateForm("A", "The Coast's Living Wall", "Environment", MANGROVES, (c, P) => [
  item(c, P, 1, { format: "true-false-not-given", objective: "Recognise contradiction", difficulty: 2, prompt: "Mangroves grow in only a small number of countries.", options: TFNG, key: { option: 1, explanation: "They grow in “more than a hundred countries” — FALSE." } }),
  item(c, P, 2, { format: "true-false-not-given", objective: "Recognise agreement through paraphrase", difficulty: 2, prompt: "Mangrove roots help to protect land from storm damage.", options: TFNG, key: { option: 0, explanation: "The roots slow waves and hold mud, so land is less likely to be washed away — TRUE." } }),
  item(c, P, 3, { format: "true-false-not-given", objective: "Distinguish missing information", difficulty: 3, prompt: "Shrimp farms earn more money than traditional fishing.", options: TFNG, key: { option: 2, explanation: "The passage does not compare income — NOT GIVEN." } }),
  item(c, P, 4, { format: "multiple-choice", objective: "Understand a reason", difficulty: 2, prompt: "Why do young fish stay among mangrove roots?", options: ["To feed on the mud", "To stay safe until they are larger", "Because the water there is warmer", "To avoid shrimp farms"], key: { option: 1, explanation: "They “shelter among the roots until they are big enough to survive in open water”.", distractorRationale: "Mud, warmth and shrimp farms are all mentioned nearby but not as the reason." } }),
  item(c, P, 5, { format: "multiple-choice", objective: "Identify a supported conclusion", difficulty: 3, prompt: "Which replanting projects have tended to work better?", options: ["Those that planted far from the tide", "Those that used imported trees", "Those where local people chose the sites", "Those that also built sea walls"], key: { option: 2, explanation: "“Projects that asked local communities to choose the planting sites have generally been more successful.”" } }),
  item(c, P, 6, { format: "sentence-completion", objective: "Locate a detail", difficulty: 2, wordLimit: 2, prompt: "For villages, mangroves may cost less to maintain than a concrete __________.", key: { accept: ["sea wall", "wall"], explanation: "“cheaper to maintain than a concrete sea wall”." } }),
  item(c, P, 7, { format: "sentence-completion", objective: "Locate a detail", difficulty: 3, wordLimit: 1, prompt: "Many young trees died because they were planted too far from the __________.", key: { accept: ["tide"], explanation: "“…too far from the tide, most of them died within two years”." } }),
]);

export const B1_READING_GATE_B = gateForm("B", "Science by Everyone", "Science", CITIZEN, (c, P) => [
  item(c, P, 1, { format: "true-false-not-given", objective: "Recognise agreement through paraphrase", difficulty: 2, prompt: "Volunteers pass the information they collect on to scientists.", options: TFNG, key: { option: 0, explanation: "They “send their results to scientists” — TRUE." } }),
  item(c, P, 2, { format: "true-false-not-given", objective: "Recognise contradiction", difficulty: 2, prompt: "A small team of researchers is able to observe every park in a country.", options: TFNG, key: { option: 1, explanation: "“A small research team cannot watch every park or river” — FALSE." } }),
  item(c, P, 3, { format: "true-false-not-given", objective: "Distinguish missing information", difficulty: 3, prompt: "The butterfly survey was the first citizen science project in the country.", options: TFNG, key: { option: 2, explanation: "It is called “long-running”, but nothing says it was the first — NOT GIVEN." } }),
  item(c, P, 4, { format: "multiple-choice", objective: "Identify the writer's main point", difficulty: 3, prompt: "According to the writer, what is the main benefit of citizen science?", options: ["Volunteers are more accurate than experts.", "It uses cheaper equipment.", "Results are published more quickly.", "Data can be gathered over very large areas."], key: { option: 3, explanation: "“The main advantage is scale … across a whole country at the same time.”", distractorRationale: "Accuracy is presented as a problem, not a benefit." } }),
  item(c, P, 5, { format: "multiple-choice", objective: "Understand a purpose", difficulty: 2, prompt: "Why do many projects ask volunteers for photos?", options: ["To make the website more attractive", "So that experts can check the records", "To replace written reports", "To reward the best volunteers"], key: { option: 1, explanation: "Photos let experts “review a sample … to estimate how accurate the information is”." } }),
  item(c, P, 6, { format: "sentence-completion", objective: "Locate a detail", difficulty: 2, wordLimit: 1, prompt: "Beginners may mix up species that look __________.", key: { accept: ["similar"], explanation: "“confuse species that look similar”." } }),
  item(c, P, 7, { format: "sentence-completion", objective: "Locate a detail", difficulty: 3, wordLimit: 1, prompt: "Experts check a __________ of the photos to judge accuracy.", key: { accept: ["sample"], explanation: "“review a sample of these photos”." } }),
]);
