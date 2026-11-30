import type { World } from "@/lib/curriculum-engine";

/** Planned worlds for advanced learners (26–40) and IELTS exam preparation (41+). */
export const SCHOLAR_CASTLE: World = {
  id: "w04",
  number: 4,
  cefr: "B2",
  name: "Scholar Castle",
  stage: "Advanced English",
  levelRange: "Player levels 31–40",
  description: "Full IELTS question types, academic vocabulary and timed tasks.",
  units: [],
  planned: [
    { title: "Level 26–29 · IELTS Reading Types", focus: ["True / False / Not Given", "Matching headings", "Inference and the writer's views"] },
    { title: "Level 30–33 · Listening Sections 3 & 4", focus: ["Academic discussions", "Lectures", "Note completion"] },
    { title: "Level 34–37 · Writing Tasks 1 & 2", focus: ["Describing charts", "Essay structure", "Cohesion"] },
    { title: "Level 38–40 · Speaking Parts 1–3", focus: ["Cue cards (2 minutes)", "Discussion questions", "Timed practice"] },
  ],
};

export const IELTS_SUMMIT: World = {
  id: "w05",
  number: 5,
  cefr: "C1",
  name: "IELTS Summit",
  stage: "IELTS Exam Preparation",
  levelRange: "Player level 41+",
  description: "Full mock tests, Academic and General Training options, and exam strategy.",
  units: [],
  planned: [
    { title: "Full Mock Tests", focus: ["Academic and General Training", "Full-length timing", "Exam strategy"] },
    { title: "Skill Analysis", focus: ["Performance by skill", "Targeted practice", "Self-assessment against the IELTS criteria"] },
  ],
};
