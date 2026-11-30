import type { WritingExercise } from "@/lib/writing";

const MIN_150 = ["You should spend about 20 minutes on this task.", "Write at least 150 words.", "You do NOT need to write any addresses."];

/** General Training Writing Task 1 — original letter tasks (formal, semi-formal, informal). */
export const GENERAL_TASK_1: WritingExercise[] = [
  {
    id: "writing-gt1-formal",
    task: "general-task-1",
    typeLabel: "Formal letter",
    title: "A Disappointing Weekend Course",
    prompt: [
      "You recently attended a weekend photography course at a local college, but several things were different from what the college had advertised.",
      "Write a letter to the course director. In your letter",
    ],
    bullets: [
      "describe the course you attended",
      "explain what problems there were",
      "say what you would like the college to do",
    ],
    instructions: ["Begin your letter as follows:", "Dear Sir or Madam,", ...MIN_150],
    tips: [
      "Formal tone: no contractions or slang. End with “Yours faithfully,”.",
      "Give each bullet point its own paragraph.",
      "Be specific: dates, what was promised and what actually happened.",
    ],
  },
  {
    id: "writing-gt1-semi-formal",
    task: "general-task-1",
    typeLabel: "Semi-formal letter",
    title: "Away for Two Weeks",
    prompt: [
      "You are going to be away from your flat for two weeks. You know your neighbour a little but not very well.",
      "Write a letter to your neighbour. In your letter",
    ],
    bullets: [
      "explain why you are going away",
      "ask them to do something for you while you are away",
      "offer something in return",
    ],
    instructions: ["Begin your letter as follows:", "Dear Mr / Ms ...,", ...MIN_150],
    tips: [
      "Polite but friendly: “I was wondering if you could…”.",
      "Make the request clear and easy to agree to.",
      "End with “Kind regards,” or “Best wishes,” and your full name.",
    ],
  },
  {
    id: "writing-gt1-informal",
    task: "general-task-1",
    typeLabel: "Informal letter",
    title: "A Friend Comes to Visit",
    prompt: [
      "A friend from another country is coming to stay in your town for a few days next month.",
      "Write a letter to your friend. In your letter",
    ],
    bullets: [
      "suggest some places you could visit together",
      "tell them what they should bring",
      "arrange where and when you will meet them",
    ],
    instructions: ["Begin your letter as follows:", "Dear ...,", ...MIN_150],
    tips: [
      "Informal tone: contractions and friendly phrases are fine.",
      "Give a reason for each suggestion so it sounds natural.",
      "End warmly, e.g. “Can't wait to see you!” and your first name.",
    ],
  },
];
