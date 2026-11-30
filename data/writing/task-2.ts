import type { WritingExercise } from "@/lib/writing";

const CLOSING = [
  "You should spend about 40 minutes on this task.",
  "Give reasons for your answer and include any relevant examples from your own knowledge or experience.",
  "Write at least 250 words.",
];

/** Writing Task 2 — original essay questions (shared by Academic and General Training). */
export const TASK_2: WritingExercise[] = [
  {
    id: "writing-t2-opinion",
    task: "task-2",
    typeLabel: "Opinion essay",
    title: "Languages at Primary School",
    prompt: [
      "Some people believe that children should start learning a foreign language at primary school rather than at secondary school.",
      "To what extent do you agree or disagree?",
    ],
    instructions: CLOSING,
    tips: [
      "State your position clearly in the introduction and keep it the same to the end.",
      "Two body paragraphs, each with one main reason and an example.",
      "Your conclusion should restate your opinion, not add new ideas.",
    ],
  },
  {
    id: "writing-t2-discussion",
    task: "task-2",
    typeLabel: "Discussion essay",
    title: "Public Transport or Better Roads?",
    prompt: [
      "Some people think that cities should invest more money in public transport, while others believe that building better roads is more important.",
      "Discuss both these views and give your own opinion.",
    ],
    instructions: CLOSING,
    tips: [
      "Give each view a fair paragraph, even the one you disagree with.",
      "Make your own opinion clear — in the introduction, the conclusion, or both.",
      "Use phrases like “Supporters of… argue that…” and “On the other hand…”.",
    ],
  },
  {
    id: "writing-t2-advantages",
    task: "task-2",
    typeLabel: "Advantages and disadvantages",
    title: "Working From Home",
    prompt: [
      "More and more people are now working from home instead of travelling to an office.",
      "Do the advantages of this development outweigh the disadvantages?",
    ],
    instructions: CLOSING,
    tips: [
      "The question asks you to weigh them — say which side is stronger.",
      "One paragraph for advantages, one for disadvantages, then your judgement.",
      "Think about employees, employers and cities.",
    ],
  },
  {
    id: "writing-t2-problem-solution",
    task: "task-2",
    typeLabel: "Problem and solution",
    title: "Young People and Reading",
    prompt: [
      "In many countries, the number of young people who regularly read books for pleasure is falling.",
      "What are the causes of this problem, and what measures could be taken to solve it?",
    ],
    instructions: CLOSING,
    tips: [
      "Answer both parts: causes AND solutions.",
      "Link each solution to a cause you described.",
      "Solutions should be realistic: who would do it, and how?",
    ],
  },
  {
    id: "writing-t2-two-part",
    task: "task-2",
    typeLabel: "Two-part question",
    title: "Supermarkets and Local Markets",
    prompt: [
      "Many people now buy their food from large supermarkets rather than from local markets.",
      "Why is this happening? Is this a positive or a negative development?",
    ],
    instructions: CLOSING,
    tips: [
      "There are two questions — give each one its own body paragraph.",
      "For the second question, take a clear position.",
      "Use examples from your own town or country.",
    ],
  },
];
