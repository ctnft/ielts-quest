import {
  LISTENING_QUEST_ID,
  QUESTS,
  READING_QUEST_ID,
  isQuestAttempted,
  isQuestCompleted,
  getWritingProgress,
  isWritingUnlocked,
  maxQuestXP,
  type GameProfile,
  type ScoredQuestId,
} from "./game-store";

export type WorldId =
  | "starter-meadow"
  | "reading-forest"
  | "listening-island"
  | "writing-castle"
  | "speaking-arena";

/** Statuses shown on the map. "start" is the journey origin, not a quest. */
export type WorldStatus = "start" | "available" | "in-progress" | "completed" | "locked" | "coming-soon";

export type TilePoint = { x: number; y: number };

export type WorldDef = {
  id: WorldId;
  number: string;
  name: string;
  skill: string | null;
  tagline: string;
  description: string;
  /** Tile coordinate of the quest marker on the 30×17 map grid. */
  tile: TilePoint;
  /** Route to open, only for worlds that actually exist. */
  href?: string;
  /** The playable quest in this world, if any. */
  questId?: ScoredQuestId;
  /** Show the hover tooltip below the marker (for markers near the top edge). */
  tooltipBelow?: boolean;
};

/** Number of questions in the existing Reading quest (app/reading/page.tsx). */
export const READING_QUEST_QUESTIONS = QUESTS[READING_QUEST_ID].questionCount;
export const READING_MAX_XP = maxQuestXP(READING_QUEST_ID);

export const MAP_COLS = 30;
export const MAP_ROWS = 17;

export const WORLDS: WorldDef[] = [
  {
    id: "starter-meadow",
    number: "01",
    name: "Starter Meadow",
    skill: null,
    tagline: "Where every adventurer begins",
    description: "Your journey through the English Realm starts here. Follow the path east to reach your first quest.",
    tile: { x: 5, y: 11 },
  },
  {
    id: "reading-forest",
    number: "02",
    name: "Reading Forest",
    skill: "Reading",
    tagline: "The Knowledge Quest",
    description: "Read “The Rooftop Garden Project” and answer 5 IELTS-style questions: multiple choice and True / False / Not Given.",
    tile: { x: 9, y: 5 },
    href: "/reading",
    questId: READING_QUEST_ID,
    tooltipBelow: true,
  },
  {
    id: "listening-island",
    number: "03",
    name: "Listening Island",
    skill: "Listening",
    tagline: "The Audio Adventure",
    description: "Listen to a phone call at Seabright Harbour and answer 5 IELTS-style questions: multiple choice, form, time and sentence completion, and matching.",
    tile: { x: 17, y: 12 },
    href: "/listening",
    questId: LISTENING_QUEST_ID,
  },
  {
    id: "writing-castle",
    number: "04",
    name: "Writing Castle",
    skill: "Writing",
    tagline: "The Castle Library",
    description: "Practise IELTS Writing: Academic and General Training Task 1, and Task 2 essays, with a timed editor and self-assessment.",
    tile: { x: 23, y: 4 },
    href: "/writing",
    tooltipBelow: true,
  },
  {
    id: "speaking-arena",
    number: "05",
    name: "Speaking Arena",
    skill: "Speaking",
    tagline: "The Voice Challenge",
    description: "Talk with characters and prove your fluency across the three speaking parts.",
    tile: { x: 25, y: 9 },
  },
];

export function getWorld(id: WorldId): WorldDef {
  const world = WORLDS.find((item) => item.id === id);
  if (!world) throw new Error(`Unknown world: ${id}`);
  return world;
}

/** Derives a world's status from saved progress only — never from clicks. */
export function getWorldStatus(id: WorldId, profile: GameProfile): WorldStatus {
  switch (id) {
    case "starter-meadow":
      return "start";
    case "reading-forest":
    case "listening-island": {
      // Completed only after a passing score (3/5); attempted but not passed = in progress.
      const questId = getWorld(id).questId!;
      if (isQuestCompleted(profile, questId)) return "completed";
      return isQuestAttempted(profile, questId) ? "in-progress" : "available";
    }
    case "writing-castle": {
      // Opens after the Reading Forest is cleared. Cleared with one Task 1 + one Task 2.
      if (!isWritingUnlocked(profile)) return "locked";
      const writing = getWritingProgress(profile);
      if (writing.castleCleared) return "completed";
      return writing.completed > 0 || writing.practised ? "in-progress" : "available";
    }
    case "speaking-arena":
      return "locked";
  }
}

/** Where the player sprite stands — the saved player position. */
export function getCurrentWorldId(profile: GameProfile): WorldId {
  return profile.playerPosition;
}

/** Index of a world along the travel path. */
export function worldIndex(id: WorldId): number {
  return WORLDS.findIndex((world) => world.id === id);
}

/** Path points (tile coordinates) walked when travelling from one world to another. */
export function travelRoute(from: WorldId, to: WorldId): TilePoint[] {
  const a = worldIndex(from);
  const b = worldIndex(to);
  if (a === b || a < 0 || b < 0) return [];
  const [lo, hi] = a < b ? [a, b] : [b, a];
  const points: TilePoint[] = [];
  for (let leg = lo; leg < hi; leg++) {
    const legPoints = PATH_LEGS[leg];
    points.push(...(points.length ? legPoints.slice(1) : legPoints));
  }
  return a < b ? points : points.reverse();
}

/** The world the panel shows first: the next playable quest, else the current location. */
export function getDefaultSelectedWorldId(profile: GameProfile): WorldId {
  return getNextQuestWorld(profile)?.id ?? getCurrentWorldId(profile);
}

/** The next world with a quest still to clear (available or in progress). */
export function getNextQuestWorld(profile: GameProfile): WorldDef | null {
  return (
    WORLDS.find((world) => {
      const status = getWorldStatus(world.id, profile);
      return status === "available" || status === "in-progress";
    }) ?? null
  );
}

export const STATUS_LABEL: Record<WorldStatus, string> = {
  start: "Start",
  available: "Available",
  "in-progress": "In Progress",
  completed: "Completed",
  locked: "Locked",
  "coming-soon": "Coming Soon",
};

/**
 * Orthogonal path segments between consecutive worlds (tile coordinates).
 * Each list starts at a world marker and ends at the next one.
 */
export const PATH_LEGS: TilePoint[][] = [
  [{ x: 5, y: 11 }, { x: 10, y: 11 }, { x: 10, y: 7 }, { x: 9, y: 7 }, { x: 9, y: 5 }],
  [{ x: 9, y: 5 }, { x: 11, y: 5 }, { x: 11, y: 10 }, { x: 15, y: 10 }, { x: 15, y: 12 }, { x: 17, y: 12 }],
  [{ x: 17, y: 12 }, { x: 19, y: 12 }, { x: 19, y: 6 }, { x: 23, y: 6 }, { x: 23, y: 4 }],
  [{ x: 23, y: 4 }, { x: 25, y: 4 }, { x: 25, y: 9 }],
];

/**
 * Terrain, one character per 32px tile:
 * ~ ocean · s sand · g grass · G meadow · f forest · m mountain · r river
 */
export const TERRAIN: string[] = [
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~sssss~~~~~~~~~~~sssssss~~~~",
  "~~sgggffffs~~~~~~~sgmmmmmmss~~",
  "~sggggfffffs~~~~~sgmmmmmmmmgs~",
  "~sgggffffffs~~~~~sggmmmmmmggs~",
  "~srrgfffffffs~~~~sgggmmmgggggs",
  "~sgrrgffffffs~~~~~sggggggggggs",
  "~sggrrgffffggs~~~~sgggggggggs~",
  "~sGGgrrggggggs~~~~~ssgggggggs~",
  "~sGGGGrrgggggs~~~~~~~ssggggss~",
  "~sGGGGGrrgggs~~sssss~~~ssss~~~",
  "~sGGGGGGrrgs~~sggggss~~~~~~~~~",
  "~sGGGGGGGrrs~sgggfggs~~~~sss~~",
  "~~sGGGGGGGrr~sggggggs~~~sgggs~",
  "~~~sssssss~~~~sssssss~~~~sss~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
];
