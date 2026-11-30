/**
 * IELTS Quest game state — the single source of truth for progression.
 *
 * Persistence: localStorage. v0.2.1 writes `ielts-quest-profile-v2`; data saved by
 * v0.1/v0.2 under `ielts-quest-profile-v1` is migrated on read and left untouched
 * as a backup. All rules (XP, coins, achievements, streak, player position) live here.
 *
 * This module has no runtime imports so it can be unit-tested with plain Node.
 */
import type { WorldId } from "./world-map";
import type { DailyActivity } from "./daily-quests";
import type { ReviewItem } from "./review-engine";
import { levelInfo, type DailyGoalMinutes } from "./progression-config";
import { parseCefr, type CefrProfile } from "./assessment/cefr-engine";

/* ───────────────────────── Types ───────────────────────── */

/** Quests scored by correct answers (Reading, Listening). */
export type ScoredQuestId = "reading-forest-01" | "listening-island-01";

/** Writing Kingdom tasks. Content lives in data/writing; rules live here. */
export type WritingTask = "academic-task-1" | "general-task-1" | "task-2";
export const WRITING_QUESTS = [
  { id: "writing-ac1-line-graph", task: "academic-task-1" },
  { id: "writing-ac1-bar-chart", task: "academic-task-1" },
  { id: "writing-ac1-pie-chart", task: "academic-task-1" },
  { id: "writing-ac1-table", task: "academic-task-1" },
  { id: "writing-ac1-process", task: "academic-task-1" },
  { id: "writing-ac1-map", task: "academic-task-1" },
  { id: "writing-gt1-formal", task: "general-task-1" },
  { id: "writing-gt1-semi-formal", task: "general-task-1" },
  { id: "writing-gt1-informal", task: "general-task-1" },
  { id: "writing-t2-opinion", task: "task-2" },
  { id: "writing-t2-discussion", task: "task-2" },
  { id: "writing-t2-advantages", task: "task-2" },
  { id: "writing-t2-problem-solution", task: "task-2" },
  { id: "writing-t2-two-part", task: "task-2" },
] as const satisfies readonly { id: string; task: WritingTask }[];
export type WritingQuestId = (typeof WRITING_QUESTS)[number]["id"];

export type QuestId = ScoredQuestId | WritingQuestId;
export type AchievementId =
  | "first-steps"
  | "forest-explorer"
  | "perfect-reader"
  | "island-navigator"
  | "perfect-listener"
  | "quill-apprentice"
  | "royal-scribe"
  | "kingdom-chronicler";
export type QuestSkill = "reading" | "listening";

export type QuestRecord = {
  attempts: number;
  /** Best number of correct answers, or null when unknown (cleared before v0.2.1). */
  bestCorrect: number | null;
  lastCorrect: number | null;
  total: number;
  /** Study date (Asia/Jakarta, YYYY-MM-DD) of the first clear. */
  firstClearedOn: string | null;
};

export type WritingRecord = {
  /** Accepted submissions (non-empty, not repetitive). */
  submissions: number;
  /** Study date of the first submission that met the minimum word count. */
  completedOn: string | null;
  lastWordCount: number;
  bestWordCount: number;
};

/** Rewards and movement waiting to be celebrated on the world map. */
export type PendingMapEvent = {
  questId: QuestId;
  from: WorldId;
  to: WorldId;
  xpGained: number;
  coinsGained: number;
  achievements: AchievementId[];
};

/** Lesson-path progress (learning content). Separate from XP: XP never unlocks lessons. */
export type LessonRecord = {
  attempts: number;
  /** Best accuracy (0–100). */
  bestAccuracy: number;
  stars: 0 | 1 | 2 | 3;
  /** Date of the first passing attempt (≥ 60%), or null if never passed. */
  passedOn: string | null;
  /** Accuracy of the very first attempt. */
  firstAttemptAccuracy: number | null;
};

export type LearningState = {
  onboarded: boolean;
  dailyGoalMinutes: DailyGoalMinutes;
  lessons: Record<string, LessonRecord>;
  /** unitId → date the chest was opened. */
  chests: Record<string, string>;
  /** date → activity (last 30 days kept). */
  activity: Record<string, DailyActivity>;
  /** date → claimed daily quest ids. */
  questsClaimed: Record<string, string[]>;
  /** Dates when the daily review reward was given (last 30 kept). */
  reviewRewards: string[];
};

export type GameProfile = {
  version: 3;
  xp: number;
  coins: number;
  /** Consecutive study days as of `lastStudyDate`. Use getEffectiveStreak() for display. */
  streak: number;
  lastStudyDate: string | null;
  completedQuests: QuestId[];
  questRecords: Partial<Record<ScoredQuestId, QuestRecord>>;
  /** Writing practice per task: submissions and first completion. Drafts are stored separately. */
  writingRecords: Partial<Record<WritingQuestId, WritingRecord>>;
  /** Unlocked achievements with their unlock date. */
  achievements: Partial<Record<AchievementId, string>>;
  playerPosition: WorldId;
  pendingMapEvent: PendingMapEvent | null;
  /** Mirrors completedQuests for the Reading quest (kept for v0.1 compatibility). */
  readingCleared: boolean;
  learning: LearningState;
  /** Spaced-repetition items by topic key. */
  review: Record<string, ReviewItem>;
  /** CEFR placement, per-skill estimates and assessment history (independent from XP). */
  cefr: CefrProfile;
};

/* ───────────────────────── Rules ───────────────────────── */

/** Journey order on the map. Must match WORLDS in world-map.ts. */
export const WORLD_ORDER: WorldId[] = [
  "starter-meadow",
  "reading-forest",
  "listening-island",
  "writing-castle",
  "speaking-arena",
];

export const XP_PER_CORRECT = 10;
export const FIRST_CLEAR_BONUS = 20;

export type QuestDef = {
  id: ScoredQuestId;
  worldId: WorldId;
  skill: QuestSkill;
  title: string;
  difficulty: string;
  questionCount: number;
  /** Minimum correct answers to clear. */
  passingScore: number;
  /** Rough time to finish, in minutes. */
  minutes: number;
};

export const QUESTS: Record<ScoredQuestId, QuestDef> = {
  "reading-forest-01": {
    id: "reading-forest-01",
    worldId: "reading-forest",
    skill: "reading",
    title: "The Rooftop Garden Mystery",
    difficulty: "Starter · Band 4.5–5.5",
    questionCount: 5,
    passingScore: 3,
    minutes: 8,
  },
  "listening-island-01": {
    id: "listening-island-01",
    worldId: "listening-island",
    skill: "listening",
    title: "The Harbour Boat Trip",
    difficulty: "Starter · Band 4.5–5.5",
    questionCount: 5,
    passingScore: 3,
    minutes: 6,
  },
};

export const READING_QUEST_ID: ScoredQuestId = "reading-forest-01";
export const LISTENING_QUEST_ID: ScoredQuestId = "listening-island-01";

/** not-passed: below the passing score · passed: cleared · perfect: every answer correct. */
export type QuestOutcome = "not-passed" | "passed" | "perfect";

export function getQuestOutcome(questId: ScoredQuestId, correct: number): QuestOutcome {
  const quest = QUESTS[questId];
  if (correct >= quest.questionCount) return "perfect";
  return correct >= quest.passingScore ? "passed" : "not-passed";
}

export function maxQuestXP(questId: ScoredQuestId): number {
  return QUESTS[questId].questionCount * XP_PER_CORRECT + FIRST_CLEAR_BONUS;
}

export const ACHIEVEMENTS: Record<AchievementId, { id: AchievementId; title: string; description: string; coins: number }> = {
  "first-steps": {
    id: "first-steps",
    title: "First Steps",
    description: "Complete your first quest.",
    coins: 10,
  },
  "forest-explorer": {
    id: "forest-explorer",
    title: "Forest Explorer",
    description: "Clear every quest in the Reading Forest.",
    coins: 20,
  },
  "perfect-reader": {
    id: "perfect-reader",
    title: "Perfect Reader",
    description: "Answer every question in a reading quest correctly.",
    coins: 30,
  },
  "island-navigator": {
    id: "island-navigator",
    title: "Island Navigator",
    description: "Clear every quest on Listening Island.",
    coins: 20,
  },
  "perfect-listener": {
    id: "perfect-listener",
    title: "Perfect Listener",
    description: "Answer every question in a listening quest correctly.",
    coins: 30,
  },
  "quill-apprentice": {
    id: "quill-apprentice",
    title: "Quill Apprentice",
    description: "Complete your first writing task in the Writing Kingdom.",
    coins: 10,
  },
  "royal-scribe": {
    id: "royal-scribe",
    title: "Royal Scribe",
    description: "Complete one Task 1 and one Task 2 to clear the Writing Castle.",
    coins: 20,
  },
  "kingdom-chronicler": {
    id: "kingdom-chronicler",
    title: "Kingdom Chronicler",
    description: "Complete every writing task in the Writing Kingdom.",
    coins: 50,
  },
};

export const ACHIEVEMENT_IDS = Object.keys(ACHIEVEMENTS) as AchievementId[];
const SCORED_QUEST_IDS = Object.keys(QUESTS) as ScoredQuestId[];
export const WRITING_QUEST_IDS: WritingQuestId[] = WRITING_QUESTS.map((quest) => quest.id);
const QUEST_IDS: QuestId[] = [...SCORED_QUEST_IDS, ...WRITING_QUEST_IDS];

export function isWritingQuestId(id: unknown): id is WritingQuestId {
  return WRITING_QUEST_IDS.includes(id as WritingQuestId);
}

export function getWritingTask(id: WritingQuestId): WritingTask {
  return WRITING_QUESTS.find((quest) => quest.id === id)!.task;
}

/** The world a quest belongs to. */
export function questWorld(id: QuestId): WorldId {
  return isWritingQuestId(id) ? "writing-castle" : QUESTS[id].worldId;
}

/* ───────────────────────── Study dates (Asia/Jakarta) ───────────────────────── */

export const STUDY_TIME_ZONE = "Asia/Jakarta";

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: STUDY_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Calendar date in Asia/Jakarta as YYYY-MM-DD. */
export function studyDateKey(date: Date = new Date()): string {
  return dateFormatter.format(date);
}

export function previousDateKey(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d) - 86_400_000).toISOString().slice(0, 10);
}

const isDateKey = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

/**
 * The streak as it stands today: kept if the player studied today or yesterday,
 * otherwise broken (0). Opening the app never changes it — only completing a quest does.
 */
export function getEffectiveStreak(profile: GameProfile, today: string = studyDateKey()): number {
  if (!profile.lastStudyDate) return 0;
  if (profile.lastStudyDate === today || profile.lastStudyDate === previousDateKey(today)) return profile.streak;
  return 0;
}

export type StreakState = "studied-today" | "keep-it-alive" | "none";

export function getStreakState(profile: GameProfile, today: string = studyDateKey()): StreakState {
  if (profile.lastStudyDate === today) return "studied-today";
  if (profile.lastStudyDate === previousDateKey(today) && profile.streak > 0) return "keep-it-alive";
  return "none";
}

/* ───────────────────────── Derived values ───────────────────────── */

/** Player level from total XP (curve in lib/progression-config.ts). */
export function getLevel(xp: number): number {
  return levelInfo(xp).level;
}

/** XP earned inside the current level. */
export function getLevelProgress(xp: number): number {
  return levelInfo(xp).intoLevel;
}

export { levelInfo };

export function isQuestCompleted(profile: GameProfile, questId: QuestId): boolean {
  return profile.completedQuests.includes(questId);
}

/** Attempted at least once (passed or not). */
export function isQuestAttempted(profile: GameProfile, questId: ScoredQuestId): boolean {
  return (profile.questRecords[questId]?.attempts ?? 0) > 0;
}

/** Snapshot of the shared game state, with level and streak derived from saved data. */
export function getGameState(profile: GameProfile, today: string = studyDateKey()) {
  return {
    xp: profile.xp,
    level: getLevel(profile.xp),
    streak: getEffectiveStreak(profile, today),
    coins: profile.coins,
    currentWorld: profile.playerPosition,
    playerPosition: profile.playerPosition,
    completedQuests: profile.completedQuests,
    readingCleared: profile.readingCleared,
    achievements: profile.achievements,
  };
}

/** The furthest world the player may stand on: the last world with a completed quest. */
function furthestReachedWorld(completedQuests: QuestId[]): WorldId {
  let index = 0;
  for (const questId of completedQuests) {
    index = Math.max(index, WORLD_ORDER.indexOf(questWorld(questId)));
  }
  return WORLD_ORDER[index];
}

/** `context.skill` is the skill of the quest just finished (if any) for "perfect" achievements. */
function newlyUnlockedAchievements(
  profile: GameProfile,
  context: { perfect: boolean; skill?: QuestSkill },
): AchievementId[] {
  const earned: AchievementId[] = [];
  const has = (id: AchievementId) => Boolean(profile.achievements[id]);
  if (!has("first-steps") && profile.completedQuests.length > 0) earned.push("first-steps");
  const forestQuests = SCORED_QUEST_IDS.filter((id) => QUESTS[id].worldId === "reading-forest");
  if (!has("forest-explorer") && forestQuests.every((id) => profile.completedQuests.includes(id))) {
    earned.push("forest-explorer");
  }
  const islandQuests = SCORED_QUEST_IDS.filter((id) => QUESTS[id].worldId === "listening-island");
  if (!has("island-navigator") && islandQuests.every((id) => profile.completedQuests.includes(id))) {
    earned.push("island-navigator");
  }
  if (!has("perfect-reader") && context.perfect && context.skill === "reading") earned.push("perfect-reader");
  if (!has("perfect-listener") && context.perfect && context.skill === "listening") earned.push("perfect-listener");
  const writing = getWritingProgress(profile);
  if (!has("quill-apprentice") && writing.completed > 0) earned.push("quill-apprentice");
  if (!has("royal-scribe") && writing.castleCleared) earned.push("royal-scribe");
  if (!has("kingdom-chronicler") && writing.completed === writing.total) earned.push("kingdom-chronicler");
  return earned;
}

/* ───────────────────────── Parsing & migration ───────────────────────── */

const STORAGE_KEY = "ielts-quest-profile-v3";
const V2_STORAGE_KEY = "ielts-quest-profile-v2";
const LEGACY_STORAGE_KEY = "ielts-quest-profile-v1";
/** Fired on the window after saveProfile() so open views re-read the profile. */
const PROFILE_CHANGE_EVENT = "ielts-quest:profile-change";

/** A fresh, mutable default profile (new nested objects every call). */
function createLearningState(): LearningState {
  return { onboarded: false, dailyGoalMinutes: 10, lessons: {}, chests: {}, activity: {}, questsClaimed: {}, reviewRewards: [] };
}

function createDefaultProfile(): GameProfile {
  return {
    version: 3,
    xp: 0,
    coins: 0,
    streak: 0,
    lastStudyDate: null,
    completedQuests: [],
    questRecords: {},
    writingRecords: {},
    achievements: {},
    playerPosition: "starter-meadow",
    pendingMapEvent: null,
    readingCleared: false,
    learning: createLearningState(),
    review: {},
    cefr: parseCefr(null),
  };
}

/** Shared read-only default. Deep-frozen so it can never be mutated by accident. */
export const DEFAULT_PROFILE: GameProfile = (() => {
  const profile = createDefaultProfile();
  Object.freeze(profile.completedQuests);
  Object.freeze(profile.questRecords);
  Object.freeze(profile.writingRecords);
  Object.freeze(profile.review);
  Object.freeze(profile.cefr.unlocked);
  Object.freeze(profile.cefr.history);
  Object.freeze(profile.cefr);
  Object.freeze(profile.learning.lessons);
  Object.freeze(profile.learning.chests);
  Object.freeze(profile.learning.activity);
  Object.freeze(profile.learning.questsClaimed);
  Object.freeze(profile.learning.reviewRewards);
  Object.freeze(profile.learning);
  Object.freeze(profile.achievements);
  return Object.freeze(profile);
})();

const toCount = (value: unknown): number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;

const isWorldId = (value: unknown): value is WorldId => WORLD_ORDER.includes(value as WorldId);
const isQuestId = (value: unknown): value is QuestId => QUEST_IDS.includes(value as QuestId);
const isScoredQuestId = (value: unknown): value is ScoredQuestId => SCORED_QUEST_IDS.includes(value as ScoredQuestId);
const isAchievementId = (value: unknown): value is AchievementId => ACHIEVEMENT_IDS.includes(value as AchievementId);

/** Keeps derived fields consistent: readingCleared and a reachable player position. */
function normalize(profile: GameProfile): GameProfile {
  const completedQuests = [...new Set(profile.completedQuests.filter(isQuestId))];
  const furthest = furthestReachedWorld(completedQuests);
  const position =
    WORLD_ORDER.indexOf(profile.playerPosition) <= WORLD_ORDER.indexOf(furthest) ? profile.playerPosition : furthest;
  return {
    ...profile,
    completedQuests,
    playerPosition: position,
    readingCleared: completedQuests.includes(READING_QUEST_ID),
  };
}

function parseQuestRecord(value: unknown, questId: ScoredQuestId): QuestRecord | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Partial<QuestRecord>;
  const total = QUESTS[questId].questionCount;
  const score = (n: unknown) => (typeof n === "number" ? Math.min(toCount(n), total) : null);
  return {
    attempts: toCount(record.attempts),
    bestCorrect: score(record.bestCorrect),
    lastCorrect: score(record.lastCorrect),
    total,
    firstClearedOn: isDateKey(record.firstClearedOn) ? record.firstClearedOn : null,
  };
}

const isObject = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const GOALS = [5, 10, 15, 20];

/** Learning-path data (v3). Anything missing or invalid falls back to defaults. */
function parseLearning(value: unknown): LearningState {
  const state = createLearningState();
  if (!isObject(value)) return state;
  state.onboarded = value.onboarded === true;
  if (GOALS.includes(value.dailyGoalMinutes as number)) state.dailyGoalMinutes = value.dailyGoalMinutes as DailyGoalMinutes;
  if (isObject(value.lessons)) {
    for (const [id, raw] of Object.entries(value.lessons)) {
      if (!isObject(raw)) continue;
      const stars = toCount(raw.stars);
      state.lessons[id] = {
        attempts: toCount(raw.attempts),
        bestAccuracy: Math.min(100, toCount(raw.bestAccuracy)),
        stars: (stars > 3 ? 3 : stars) as LessonRecord["stars"],
        passedOn: isDateKey(raw.passedOn) ? raw.passedOn : null,
        firstAttemptAccuracy: typeof raw.firstAttemptAccuracy === "number" ? Math.min(100, toCount(raw.firstAttemptAccuracy)) : null,
      };
    }
  }
  if (isObject(value.chests)) for (const [id, date] of Object.entries(value.chests)) if (isDateKey(date)) state.chests[id] = date;
  if (isObject(value.activity)) {
    for (const [date, raw] of Object.entries(value.activity)) {
      if (!isDateKey(date) || !isObject(raw)) continue;
      state.activity[date] = {
        seconds: toCount(raw.seconds),
        sessions: toCount(raw.sessions),
        newLessons: toCount(raw.newLessons),
        listeningLessons: toCount(raw.listeningLessons),
        speakingExercises: toCount(raw.speakingExercises),
        bestAccuracy: Math.min(100, toCount(raw.bestAccuracy)),
        perfectLessons: toCount(raw.perfectLessons),
        reviewItems: toCount(raw.reviewItems),
      };
    }
  }
  if (isObject(value.questsClaimed)) {
    for (const [date, ids] of Object.entries(value.questsClaimed)) {
      if (isDateKey(date) && Array.isArray(ids)) state.questsClaimed[date] = ids.filter((id): id is string => typeof id === "string");
    }
  }
  if (Array.isArray(value.reviewRewards)) state.reviewRewards = value.reviewRewards.filter(isDateKey);
  return state;
}

function parseReview(value: unknown): Record<string, ReviewItem> {
  const out: Record<string, ReviewItem> = {};
  if (!isObject(value)) return out;
  for (const [key, raw] of Object.entries(value)) {
    if (!isObject(raw) || typeof raw.topic !== "string" || typeof raw.skill !== "string") continue;
    const mastery = raw.mastery === "weak" || raw.mastery === "mastered" ? raw.mastery : "learning";
    out[key] = {
      topic: raw.topic,
      skill: raw.skill,
      correct: toCount(raw.correct),
      incorrect: toCount(raw.incorrect),
      lastPracticed: isDateKey(raw.lastPracticed) ? raw.lastPracticed : studyDateKey(),
      nextReview: isDateKey(raw.nextReview) ? raw.nextReview : null,
      intervalDays: toCount(raw.intervalDays),
      mastery,
    };
  }
  return out;
}

function parseV2(data: Record<string, unknown>): GameProfile {
  const questRecords: GameProfile["questRecords"] = {};
  if (data.questRecords && typeof data.questRecords === "object") {
    for (const [id, value] of Object.entries(data.questRecords)) {
      if (isScoredQuestId(id)) {
        const record = parseQuestRecord(value, id);
        if (record) questRecords[id] = record;
      }
    }
  }

  const writingRecords: GameProfile["writingRecords"] = {};
  if (data.writingRecords && typeof data.writingRecords === "object") {
    for (const [id, value] of Object.entries(data.writingRecords)) {
      if (!isWritingQuestId(id) || !value || typeof value !== "object") continue;
      const record = value as Partial<WritingRecord>;
      writingRecords[id] = {
        submissions: toCount(record.submissions),
        completedOn: isDateKey(record.completedOn) ? record.completedOn : null,
        lastWordCount: toCount(record.lastWordCount),
        bestWordCount: toCount(record.bestWordCount),
      };
    }
  }

  const achievements: GameProfile["achievements"] = {};
  if (data.achievements && typeof data.achievements === "object") {
    for (const [id, date] of Object.entries(data.achievements)) {
      if (isAchievementId(id) && isDateKey(date)) achievements[id] = date;
    }
  }

  let pendingMapEvent: PendingMapEvent | null = null;
  const event = data.pendingMapEvent as Partial<PendingMapEvent> | null | undefined;
  if (event && isQuestId(event.questId) && isWorldId(event.from) && isWorldId(event.to)) {
    pendingMapEvent = {
      questId: event.questId,
      from: event.from,
      to: event.to,
      xpGained: toCount(event.xpGained),
      coinsGained: toCount(event.coinsGained),
      achievements: Array.isArray(event.achievements) ? event.achievements.filter(isAchievementId) : [],
    };
  }

  return normalize({
    version: 3,
    xp: toCount(data.xp),
    coins: toCount(data.coins),
    streak: toCount(data.streak),
    lastStudyDate: isDateKey(data.lastStudyDate) ? data.lastStudyDate : null,
    completedQuests: Array.isArray(data.completedQuests) ? data.completedQuests.filter(isQuestId) : [],
    questRecords,
    writingRecords,
    achievements,
    playerPosition: isWorldId(data.playerPosition) ? data.playerPosition : "starter-meadow",
    pendingMapEvent,
    readingCleared: false, // recomputed by normalize()
    // v2 data has no learning path yet: defaults. v3 data carries it.
    learning: parseLearning(data.learning),
    review: parseReview(data.review),
    cefr: parseCefr(data.cefr),
  });
}

/**
 * v0.1 profile: { xp, streak, readingCleared, lastStudyDate }.
 * Quest completion, position and the achievements it implies are reconstructed;
 * scores were never saved, so they stay unknown (null). Coins match the achievements granted.
 */
export function migrateV1(data: Record<string, unknown>): GameProfile {
  const cleared = data.readingCleared === true;
  const lastStudyDate = isDateKey(data.lastStudyDate) ? data.lastStudyDate : null;
  const profile: GameProfile = {
    ...createDefaultProfile(),
    xp: toCount(data.xp),
    streak: toCount(data.streak),
    lastStudyDate,
    completedQuests: cleared ? [READING_QUEST_ID] : [],
    questRecords: cleared
      ? {
          [READING_QUEST_ID]: {
            attempts: 1,
            bestCorrect: null,
            lastCorrect: null,
            total: QUESTS[READING_QUEST_ID].questionCount,
            firstClearedOn: lastStudyDate,
          },
        }
      : {},
    playerPosition: cleared ? "reading-forest" : "starter-meadow",
  };
  const unlockedOn = lastStudyDate ?? studyDateKey();
  for (const id of newlyUnlockedAchievements(normalize(profile), { perfect: false })) {
    profile.achievements[id] = unlockedOn;
    profile.coins += ACHIEVEMENTS[id].coins;
  }
  return normalize(profile);
}

function parseJSON(raw: string | null): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/**
 * Reads v3 data; otherwise migrates v2 (adds an empty learning path) or v1; else the default profile.
 * Older keys are never modified, so they remain as a backup.
 */
export function parseStoredProfile(rawV3: string | null, rawV2: string | null, rawV1: string | null = null): GameProfile {
  const v3 = parseJSON(rawV3);
  if (v3 && v3.version === 3) return parseV2(v3);
  const v2 = parseJSON(rawV2);
  if (v2 && v2.version === 2) return parseV2(v2);
  const v1 = parseJSON(rawV1);
  if (v1) return migrateV1(v1);
  return DEFAULT_PROFILE;
}

/* ───────────────────────── Storage ───────────────────────── */

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function loadProfile(): GameProfile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  return parseStoredProfile(readRaw(STORAGE_KEY), readRaw(V2_STORAGE_KEY), readRaw(LEGACY_STORAGE_KEY));
}

export function saveProfile(profile: GameProfile): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalize(profile)));
  window.dispatchEvent(new Event(PROFILE_CHANGE_EVENT));
}

/* ── External-store bindings (for React's useSyncExternalStore) ── */

let cachedKey: string | undefined;
let cachedProfile: GameProfile = DEFAULT_PROFILE;

/** Returns a referentially stable profile until the stored value changes. */
export function getProfileSnapshot(): GameProfile {
  const rawV3 = readRaw(STORAGE_KEY);
  const rawV2 = rawV3 ? null : readRaw(V2_STORAGE_KEY);
  const rawV1 = rawV3 || rawV2 ? null : readRaw(LEGACY_STORAGE_KEY);
  const key = `${rawV3}\u0000${rawV2}\u0000${rawV1}`;
  if (key !== cachedKey) {
    cachedKey = key;
    cachedProfile = parseStoredProfile(rawV3, rawV2, rawV1);
  }
  return cachedProfile;
}

export function getServerProfileSnapshot(): GameProfile {
  return DEFAULT_PROFILE;
}

/** Notifies on saves in this tab and on storage changes from other tabs. */
export function subscribeProfile(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY || event.key === V2_STORAGE_KEY || event.key === LEGACY_STORAGE_KEY) onChange();
  };
  window.addEventListener(PROFILE_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(PROFILE_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/* ───────────────────────── Actions ───────────────────────── */

/* Shared session helpers — used by scored quests and writing tasks alike. */

export function nextStreakValue(current: GameProfile, today: string): number {
  if (current.lastStudyDate === today) return Math.max(current.streak, 1);
  if (current.lastStudyDate === previousDateKey(today)) return current.streak + 1;
  return 1;
}

function moveToward(position: WorldId, world: WorldId, advance: boolean): WorldId {
  return advance && WORLD_ORDER.indexOf(world) > WORLD_ORDER.indexOf(position) ? world : position;
}

/** Unlocks newly earned achievements on `next` and adds their coins. */
function grantAchievements(next: GameProfile, context: { perfect: boolean; skill?: QuestSkill }, today: string) {
  const newAchievements = newlyUnlockedAchievements(next, context);
  const earnedCoins = newAchievements.reduce((sum, id) => sum + ACHIEVEMENTS[id].coins, 0);
  const achievements = { ...next.achievements };
  for (const id of newAchievements) achievements[id] = today;
  return { profile: { ...next, achievements, coins: next.coins + earnedCoins }, newAchievements, earnedCoins };
}

/** Queues a map celebration when something changed, merged with one not yet shown. */
function queueMapEvent(
  current: GameProfile,
  next: GameProfile,
  change: {
    questId: QuestId;
    movedFrom: WorldId;
    movedTo: WorldId;
    earnedXP: number;
    earnedCoins: number;
    newAchievements: AchievementId[];
  },
): GameProfile {
  if (change.earnedXP === 0 && change.earnedCoins === 0 && change.movedTo === change.movedFrom) return next;
  const pending = current.pendingMapEvent;
  return {
    ...next,
    pendingMapEvent: {
      questId: change.questId,
      from: pending?.from ?? change.movedFrom,
      to: change.movedTo,
      xpGained: (pending?.xpGained ?? 0) + change.earnedXP,
      coinsGained: (pending?.coinsGained ?? 0) + change.earnedCoins,
      achievements: [...(pending?.achievements ?? []), ...change.newAchievements],
    },
  };
}

export type QuestCompletion = {
  profile: GameProfile;
  questId: ScoredQuestId;
  correct: number;
  total: number;
  passingScore: number;
  outcome: QuestOutcome;
  /** Reached the passing score in this session. */
  passed: boolean;
  perfect: boolean;
  /** Passed for the first time in this session (the only time XP is awarded). */
  firstClear: boolean;
  earnedXP: number;
  earnedCoins: number;
  newAchievements: AchievementId[];
  levelBefore: number;
  levelAfter: number;
  movedFrom: WorldId;
  movedTo: WorldId;
  streak: number;
};

/**
 * Records a finished quest session. Call once, when the last question has been answered.
 * - Passing: at least `passingScore` correct (3/5). Below that the quest is not completed,
 *   the player does not move and no XP or completion achievements are given.
 * - XP: 10 per correct answer + 20 first-clear bonus, only on the first passing session (max 70).
 *   Failed sessions and replays give 0 XP. Completions saved before the pass mark existed are kept.
 * - Coins: only from achievements, each unlocked once.
 * - Streak: one study day per Asia/Jakarta date; replays count as study.
 * - Position: the player moves to the quest's world if it is further along the path.
 */
export function completeQuest(questId: ScoredQuestId, correctAnswers: number, now: Date = new Date()): QuestCompletion {
  const quest = QUESTS[questId];
  const total = quest.questionCount;
  const correct = Math.min(Math.max(Math.floor(Number.isFinite(correctAnswers) ? correctAnswers : 0), 0), total);
  const outcome = getQuestOutcome(questId, correct);
  const passed = outcome !== "not-passed";
  const perfect = outcome === "perfect";

  const current = loadProfile();
  const today = studyDateKey(now);

  const firstClear = passed && !current.completedQuests.includes(questId);
  const earnedXP = firstClear ? correct * XP_PER_CORRECT + FIRST_CLEAR_BONUS : 0;
  const streak = nextStreakValue(current, today);

  const previousRecord = current.questRecords[questId];
  const record: QuestRecord = {
    attempts: (previousRecord?.attempts ?? 0) + 1,
    bestCorrect: Math.max(previousRecord?.bestCorrect ?? 0, correct),
    lastCorrect: correct,
    total,
    firstClearedOn: previousRecord?.firstClearedOn ?? (firstClear ? today : null),
  };

  const completedQuests = firstClear ? [...current.completedQuests, questId] : current.completedQuests;
  const movedFrom = current.playerPosition;
  const movedTo = moveToward(movedFrom, quest.worldId, passed);

  const base: GameProfile = normalize({
    ...current,
    xp: current.xp + earnedXP,
    streak,
    lastStudyDate: today,
    completedQuests,
    questRecords: { ...current.questRecords, [questId]: record },
    playerPosition: movedTo,
  });

  const granted = grantAchievements(base, { perfect, skill: quest.skill }, today);
  const { newAchievements, earnedCoins } = granted;
  const next = queueMapEvent(current, granted.profile, { questId, movedFrom, movedTo, earnedXP, earnedCoins, newAchievements });

  saveProfile(next);
  return {
    profile: normalize(next),
    questId,
    correct,
    total,
    passingScore: quest.passingScore,
    outcome,
    passed,
    perfect,
    firstClear,
    earnedXP,
    earnedCoins,
    newAchievements,
    levelBefore: getLevel(current.xp),
    levelAfter: getLevel(next.xp),
    movedFrom,
    movedTo,
    streak,
  };
}

/** Backwards-compatible wrapper used by the Reading quest. */
export function awardReadingXP(correctAnswers: number): QuestCompletion {
  return completeQuest(READING_QUEST_ID, correctAnswers);
}

/* ───────────────────────── Writing Kingdom ───────────────────────── */

export const WRITING_PRACTICE_XP = 10;
export const WRITING_RULES: Record<WritingTask, { minWords: number; minutes: number }> = {
  "academic-task-1": { minWords: 150, minutes: 20 },
  "general-task-1": { minWords: 150, minutes: 20 },
  "task-2": { minWords: 250, minutes: 40 },
};

/** Counts words the way IELTS does: numbers count, hyphenated and apostrophe words count once. */
export function countWritingWords(text: string): number {
  return text.match(/[\p{L}\p{N}]+(?:['’\-.,][\p{L}\p{N}]+)*/gu)?.length ?? 0;
}

export type WritingDraftCheck = {
  words: number;
  distinctWords: number;
  minWords: number;
  /** empty: nothing written · repetitive: not genuine writing · too-short: practice only · complete: counts for the quest. */
  status: "empty" | "repetitive" | "too-short" | "complete";
};

/** Validates a draft. Empty and repetitive drafts are rejected; short ones count as practice only. */
export function checkWritingDraft(text: string, task: WritingTask): WritingDraftCheck {
  const tokens = text.toLowerCase().match(/[\p{L}\p{N}]+(?:['’\-.,][\p{L}\p{N}]+)*/gu) ?? [];
  const words = tokens.length;
  const distinctWords = new Set(tokens).size;
  const { minWords } = WRITING_RULES[task];
  let status: WritingDraftCheck["status"] = "complete";
  if (words === 0) status = "empty";
  else if (words >= 20 && distinctWords < Math.max(10, words * 0.25)) status = "repetitive";
  else if (words < minWords) status = "too-short";
  return { words, distinctWords, minWords, status };
}

export function isWritingQuestCompleted(profile: GameProfile, id: WritingQuestId): boolean {
  return profile.completedQuests.includes(id);
}

/** Writing Castle progress. The castle is cleared with one Task 1 (Academic or General) and one Task 2. */
export function getWritingProgress(profile: GameProfile) {
  const done = WRITING_QUESTS.filter((quest) => profile.completedQuests.includes(quest.id));
  const task1Completed = done.filter((quest) => quest.task !== "task-2").length;
  const task2Completed = done.filter((quest) => quest.task === "task-2").length;
  const practised = WRITING_QUEST_IDS.some((id) => (profile.writingRecords[id]?.submissions ?? 0) > 0);
  return {
    completed: done.length,
    total: WRITING_QUESTS.length,
    task1Completed,
    task2Completed,
    practised,
    castleCleared: task1Completed > 0 && task2Completed > 0,
  };
}

/** Writing Kingdom opens once the Reading Forest is cleared (Listening is not required). */
export function isWritingUnlocked(profile: GameProfile): boolean {
  return profile.completedQuests.includes(READING_QUEST_ID);
}

export type WritingSubmission = {
  accepted: boolean;
  check: WritingDraftCheck;
  profile: GameProfile;
  questId: WritingQuestId;
  /** First submission of this task that met the minimum word count. */
  firstClear: boolean;
  completed: boolean;
  earnedXP: number;
  earnedCoins: number;
  newAchievements: AchievementId[];
  levelBefore: number;
  levelAfter: number;
  movedFrom: WorldId;
  movedTo: WorldId;
  streak: number;
};

/**
 * Submits a writing practice draft.
 * - Empty or repetitive drafts are rejected and change nothing.
 * - Below the minimum word count: saved as practice (counts for the streak), no XP, not completed.
 * - First submission that meets the minimum: 10 XP practice + 20 XP first-clear bonus (30 XP), once per task.
 *   Later submissions of the same task give no XP. The essay itself is never scored.
 */
export function submitWritingQuest(questId: WritingQuestId, text: string, now: Date = new Date()): WritingSubmission {
  const current = loadProfile();
  const task = getWritingTask(questId);
  const check = checkWritingDraft(text, task);
  const level = getLevel(current.xp);
  const rejected: WritingSubmission = {
    accepted: false, check, profile: current, questId, firstClear: false,
    completed: isWritingQuestCompleted(current, questId), earnedXP: 0, earnedCoins: 0, newAchievements: [],
    levelBefore: level, levelAfter: level, movedFrom: current.playerPosition, movedTo: current.playerPosition,
    streak: current.streak,
  };
  if (check.status === "empty" || check.status === "repetitive" || !isWritingUnlocked(current)) return rejected;

  const today = studyDateKey(now);
  const meetsMinimum = check.status === "complete";
  const firstClear = meetsMinimum && !current.completedQuests.includes(questId);
  const earnedXP = firstClear ? WRITING_PRACTICE_XP + FIRST_CLEAR_BONUS : 0;
  const streak = nextStreakValue(current, today);
  const previous = current.writingRecords[questId];
  const record: WritingRecord = {
    submissions: (previous?.submissions ?? 0) + 1,
    completedOn: previous?.completedOn ?? (firstClear ? today : null),
    lastWordCount: check.words,
    bestWordCount: Math.max(previous?.bestWordCount ?? 0, check.words),
  };
  const movedFrom = current.playerPosition;
  const movedTo = moveToward(movedFrom, "writing-castle", meetsMinimum);

  const base = normalize({
    ...current,
    xp: current.xp + earnedXP,
    streak,
    lastStudyDate: today,
    completedQuests: firstClear ? [...current.completedQuests, questId] : current.completedQuests,
    writingRecords: { ...current.writingRecords, [questId]: record },
    playerPosition: movedTo,
  });
  const granted = grantAchievements(base, { perfect: false }, today);
  const { newAchievements, earnedCoins } = granted;
  const next = queueMapEvent(current, granted.profile, { questId, movedFrom, movedTo, earnedXP, earnedCoins, newAchievements });
  saveProfile(next);

  return {
    accepted: true, check, profile: normalize(next), questId, firstClear,
    completed: isWritingQuestCompleted(next, questId), earnedXP, earnedCoins, newAchievements,
    levelBefore: level, levelAfter: getLevel(next.xp), movedFrom, movedTo, streak,
  };
}

/** Marks the pending map celebration as shown. */
export function acknowledgeMapEvent(): void {
  const current = loadProfile();
  if (!current.pendingMapEvent) return;
  saveProfile({ ...current, pendingMapEvent: null });
}
