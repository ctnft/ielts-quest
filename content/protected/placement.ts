import "server-only";
import type { AssessmentForm, BankItem, CefrLevel } from "@/lib/assessment/schema";
import { item } from "./build";

/**
 * PLACEMENT TEST — short diagnostic, two items per CEFR band for Reading and one per band for
 * Listening. It gives a low-confidence starting estimate; gates and bosses refine it later.
 */
type R = { cefr: CefrLevel; text: string; q: string; options: string[]; answer: number; explain: string };

const READING: R[] = [
  { cefr: "A1", text: "OPEN Monday to Friday, 9 a.m. – 5 p.m. CLOSED at weekends.", q: "When is the shop closed?", options: ["Every evening after 9 p.m.", "On Monday", "On Saturday and Sunday", "On Friday afternoon"], answer: 2, explain: "Weekends = Saturday and Sunday." },
  { cefr: "A1", text: "Hi Sam, I'm in the café next to the station. See you at four! — Lea", q: "Where is Lea now?", options: ["In a café", "On a train", "At home", "At school"], answer: 0, explain: "“I'm in the café next to the station.”" },
  { cefr: "A2", text: "Children under 12 visit the museum for free. Adults pay £6, but on the first Sunday of every month entry is free for everyone.", q: "How much does an adult pay on the first Sunday of the month?", options: ["£6", "£3", "Nothing", "£12"], answer: 2, explain: "On the first Sunday, entry is free for everyone." },
  { cefr: "A2", text: "Because of road repairs, the number 7 bus will not stop on King Street this week. Please use the stop on Market Road instead.", q: "What should passengers do this week?", options: ["Take a different bus number", "Wait at the stop on Market Road", "Walk to King Street", "Buy a weekly ticket"], answer: 1, explain: "“Please use the stop on Market Road instead.”" },
  { cefr: "B1", text: "Although the new library has longer opening hours, some residents complain that it is harder to reach than the old one, which was in the town centre.", q: "What is the residents' complaint?", options: ["The opening hours are too short.", "The building is too old.", "It has fewer books.", "It is less convenient to get to."], answer: 3, explain: "“harder to reach” = less convenient to get to." },
  { cefr: "B1", text: "We welcome new volunteers, but everyone must attend a two-hour training session before working with members of the public.", q: "What must new volunteers do first?", options: ["Complete a short training session", "Work with the public", "Pay a registration fee", "Bring a reference"], answer: 0, explain: "Training comes “before working with members of the public”." },
  { cefr: "B2", text: "While the parking charge was intended to reduce traffic, critics point out that it has merely shifted congestion to the surrounding streets.", q: "What do the critics believe?", options: ["Traffic has fallen everywhere.", "The charge moved traffic elsewhere instead of reducing it.", "The charge was never introduced.", "New roads have caused more traffic."], answer: 1, explain: "“merely shifted congestion” = moved it, not reduced it." },
  { cefr: "B2", text: "The study's findings, though striking, rest on a relatively small sample, so the authors caution against drawing firm conclusions.", q: "What do the authors suggest?", options: ["The sample was unusually large.", "The findings are certainly correct.", "The results should be treated with caution.", "The study must be repeated next year."], answer: 2, explain: "“caution against drawing firm conclusions”." },
  { cefr: "C1", text: "Far from being a mere backdrop to economic life, the city's informal markets constitute a sophisticated network through which credit, information and goods circulate.", q: "How does the writer view the informal markets?", options: ["As unimportant background features", "As a threat to formal businesses", "As temporary and disorganised", "As complex systems that support the economy"], answer: 3, explain: "“Far from being a mere backdrop … a sophisticated network”." },
  { cefr: "C1", text: "That the reform has endured is less a testament to its design than to the absence of any politically palatable alternative.", q: "Why, according to the writer, has the reform lasted?", options: ["No acceptable alternative has been proposed.", "It was exceptionally well designed.", "Most voters strongly support it.", "It was inexpensive to introduce."], answer: 0, explain: "“less a testament to its design than to the absence of any … alternative”." },
];

type L = { cefr: CefrLevel; script: string; q: string; options: string[]; answer: number; explain: string };

const LISTENING: L[] = [
  { cefr: "A1", script: "Hello, my name is Tom. I am ten years old, and I live in a small town.", q: "How old is Tom?", options: ["12", "10", "2", "20"], answer: 1, explain: "“I am ten years old.”" },
  { cefr: "A2", script: "The train to Leeds leaves from platform four at twenty past three. Please have your tickets ready.", q: "Which platform does the train leave from?", options: ["Platform 3", "Platform 20", "Platform 4", "Platform 14"], answer: 2, explain: "Platform four; twenty past three is the time." },
  { cefr: "B1", script: "I was going to take the bus, but it was so late that I decided to walk instead — and in the end I actually arrived early.", q: "How did the speaker travel?", options: ["On foot", "By bus", "By taxi", "By bike"], answer: 0, explain: "She planned to take the bus but decided to walk." },
  { cefr: "B2", script: "Just a reminder that the lecture has moved from Thursday to Wednesday. It's still in the same room, but it now starts at ten rather than eleven.", q: "When is the lecture now?", options: ["Thursday at ten", "Wednesday at eleven", "Thursday at eleven", "Wednesday at ten"], answer: 3, explain: "Moved to Wednesday, starting at ten instead of eleven." },
  { cefr: "C1", script: "What struck the researchers wasn't so much that participants forgot the information, but how confidently they recalled details that had never actually been presented.", q: "What surprised the researchers most?", options: ["Participants forgot most of the information.", "Participants confidently remembered things that never happened.", "Participants refused to take part.", "The details were presented twice."], answer: 1, explain: "They recalled “details that had never actually been presented”, with confidence." },
];

const readingItems: BankItem[] = READING.map((r, i) =>
  item({ pool: "placement_test", cefr: r.cefr, testType: "both", skill: "reading", topic: "Placement" }, "pt-r", i + 1, {
    format: "multiple-choice",
    objective: `Reading comprehension at ${r.cefr}`,
    difficulty: 3,
    prompt: `${r.text}\n\n${r.q}`,
    options: r.options,
    key: { option: r.answer, explanation: r.explain },
  }),
);

const listeningItems: BankItem[] = LISTENING.map((l, i) =>
  item({ pool: "placement_test", cefr: l.cefr, testType: "both", skill: "listening", topic: "Placement" }, "pt-l", i + 1, {
    format: "multiple-choice",
    objective: `Listening comprehension at ${l.cefr}`,
    difficulty: 3,
    prompt: l.q,
    options: l.options,
    key: { option: l.answer, explanation: l.explain },
  }),
);

export const PLACEMENT_READING: AssessmentForm = {
  id: "placement-reading",
  assessmentId: "placement-reading",
  form: "A",
  kind: "placement",
  pool: "placement_test",
  title: "Placement · Reading",
  skill: "reading",
  cefr: "A1",
  testType: "both",
  minutes: 8,
  passPercent: 0,
  stimuli: [],
  sections: [{ stimulusId: null, heading: "Read each short text and answer the question.", itemIds: readingItems.map((i) => i.id) }],
  items: readingItems,
};

export const PLACEMENT_LISTENING: AssessmentForm = {
  id: "placement-listening",
  assessmentId: "placement-listening",
  form: "A",
  kind: "placement",
  pool: "placement_test",
  title: "Placement · Listening",
  skill: "listening",
  cefr: "A1",
  testType: "both",
  minutes: 5,
  passPercent: 0,
  // One short audio script per item (played with the browser voice; the text is not shown).
  stimuli: LISTENING.map((l, i) => ({ id: `pt-l-audio-${i + 1}`, kind: "audio-script", title: `Recording ${i + 1}`, paragraphs: [l.script], wordCount: l.script.split(" ").length })),
  sections: listeningItems.map((it, i) => ({ stimulusId: `pt-l-audio-${i + 1}`, heading: `Recording ${i + 1}`, itemIds: [it.id] })),
  items: listeningItems,
};
