import type { World } from "@/lib/curriculum-engine";
import { B1_HARBOR_UNIT } from "./b1-harbor";

/**
 * Planned worlds for intermediate learners (curriculum levels 11–25). Units here are outlines:
 * they appear on the path as previews and get lessons in a later update, using the same engine.
 */
export const KNOWLEDGE_FOREST: World = {
  id: "w02",
  number: 2,
  cefr: "A2",
  name: "Knowledge Forest",
  stage: "Developing English",
  levelRange: "Player levels 11–20",
  description: "Longer texts, main ideas, and speaking with reasons and examples.",
  units: [],
  planned: [
    { title: "Level 11 · Main Ideas", focus: ["Skimming short articles", "Topic sentences", "Listening for gist"] },
    { title: "Level 12 · Scan for Details", focus: ["Scanning for names and numbers", "Form completion", "Spelling in listening"] },
    { title: "Level 13 · Same Meaning, New Words", focus: ["Paraphrasing", "Synonyms", "Word families"] },
    { title: "Level 14 · Reasons & Examples", focus: ["because / so / for example", "Speaking with reasons", "Short paragraphs"] },
    { title: "Level 15 · Past Adventures", focus: ["Past simple and continuous", "Telling a story", "Listening to anecdotes"] },
  ],
};

export const DISCOVERY_HARBOR: World = {
  id: "w03",
  number: 3,
  cefr: "B1",
  name: "Discovery Harbor",
  stage: "Intermediate English",
  levelRange: "Player levels 21–30",
  description: "CEFR B1 — longer passages, paraphrase, main ideas and IELTS-style question types.",
  units: [B1_HARBOR_UNIT],
  planned: [
    { title: "Level 17–18 · Reading Passages", focus: ["Longer passages", "Note completion", "Summary completion"] },
    { title: "Level 19–21 · Everyday Listening", focus: ["Conversations (IELTS Section 1–2 style)", "Maps and plans", "Multiple choice"] },
    { title: "Level 22–25 · Paragraph Writing", focus: ["Topic and supporting sentences", "Describing simple data", "Linking words"] },
  ],
};
