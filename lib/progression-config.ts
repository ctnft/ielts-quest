/**
 * Player-level progression. totalXP is the only source of truth; the level is always derived.
 * The player level is a game level only — it does not represent an IELTS band score,
 * and it never unlocks learning content (lesson progress does that).
 */

export type XPBand = { fromLevel: number; base: number; step: number };

/** XP needed to go from `level` to `level + 1` = base + step × (level − fromLevel). */
export const XP_CURVE: XPBand[] = [
  { fromLevel: 1, base: 40, step: 5 },
  { fromLevel: 10, base: 120, step: 10 },
  { fromLevel: 25, base: 300, step: 25 },
  { fromLevel: 40, base: 700, step: 50 },
];

export function xpToNextLevel(level: number): number {
  const band = [...XP_CURVE].reverse().find((item) => level >= item.fromLevel) ?? XP_CURVE[0];
  return band.base + band.step * (level - band.fromLevel);
}

/** Total XP needed to reach `level` from 0 XP. */
export function totalXPForLevel(level: number): number {
  let total = 0;
  for (let l = 1; l < level; l++) total += xpToNextLevel(l);
  return total;
}

export type LevelInfo = {
  level: number;
  /** XP earned inside the current level. */
  intoLevel: number;
  /** XP needed for the whole current level. */
  needed: number;
  /** XP still missing to level up. */
  remaining: number;
};

export function levelInfo(totalXP: number): LevelInfo {
  const xp = Math.max(0, Math.floor(totalXP));
  let level = 1;
  let floor = 0;
  while (xp >= floor + xpToNextLevel(level)) {
    floor += xpToNextLevel(level);
    level += 1;
  }
  const needed = xpToNextLevel(level);
  return { level, intoLevel: xp - floor, needed, remaining: needed - (xp - floor) };
}

/** Player-level ranges shown for each world of the learning path (descriptive only). */
export const WORLD_LEVEL_RANGES = [
  { world: 1, from: 1, to: 10 },
  { world: 2, from: 11, to: 20 },
  { world: 3, from: 21, to: 30 },
  { world: 4, from: 31, to: 40 },
  { world: 5, from: 41, to: null },
] as const;

/** Learning rewards (XP). Replays never repeat first-clear rewards. */
export const LEARNING_REWARDS = {
  lessonFirstClear: 10,
  firstAttemptAccuracyBonus: 5,
  firstAttemptAccuracyThreshold: 80,
  unitChest: 20,
  dailyQuest: 10,
  dailyReview: 5,
} as const;

/** Lesson mastery: accuracy (0–100) → stars. Below 60% the lesson is not passed. */
export function starsFor(accuracy: number): 0 | 1 | 2 | 3 {
  if (accuracy >= 100) return 3;
  if (accuracy >= 80) return 2;
  if (accuracy >= 60) return 1;
  return 0;
}

export const PASS_ACCURACY = 60;
export const DAILY_GOAL_OPTIONS = [5, 10, 15, 20] as const;
export type DailyGoalMinutes = (typeof DAILY_GOAL_OPTIONS)[number];
