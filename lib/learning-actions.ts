/**
 * Learning-path actions. They change the shared game profile (one XP total, one streak),
 * but lesson unlocks depend only on lesson results — never on XP.
 */
import { accuracyOf, type Exercise, type Lesson } from "./curriculum-engine";
import { EMPTY_ACTIVITY, questProgress, questsForDate, type DailyActivity } from "./daily-quests";
import {
  getLevel,
  loadProfile,
  nextStreakValue,
  saveProfile,
  studyDateKey,
  type GameProfile,
  type LessonRecord,
} from "./game-store";
import { LEARNING_REWARDS, PASS_ACCURACY, starsFor, type DailyGoalMinutes } from "./progression-config";
import { addDays, recordAnswer } from "./review-engine";

/** Idle time beyond this per session doesn't count towards the daily goal. */
const MAX_SESSION_SECONDS = 600;
const KEEP_DAYS = 30;

export type XPLine = { label: string; xp: number };

function prune<T>(byDate: Record<string, T>, today: string): Record<string, T> {
  const oldest = addDays(today, -KEEP_DAYS);
  return Object.fromEntries(Object.entries(byDate).filter(([date]) => date >= oldest));
}

function withActivity(profile: GameProfile, today: string, update: (activity: DailyActivity) => DailyActivity): GameProfile {
  const activity = { ...profile.learning.activity, [today]: update(profile.learning.activity[today] ?? EMPTY_ACTIVITY) };
  return { ...profile, learning: { ...profile.learning, activity: prune(activity, today) } };
}

export function todayActivity(profile: GameProfile, today: string = studyDateKey()): DailyActivity {
  return profile.learning.activity[today] ?? EMPTY_ACTIVITY;
}

/* ───────── Lessons ───────── */

export type ExerciseResult = { exercise: Exercise; correct: boolean };

export type LessonOutcome = {
  lessonId: string;
  accuracy: number;
  stars: 0 | 1 | 2 | 3;
  passed: boolean;
  firstPass: boolean;
  earnedXP: number;
  xpLines: XPLine[];
  levelBefore: number;
  levelAfter: number;
  streak: number;
  record: LessonRecord;
  profile: GameProfile;
};

/**
 * Records a finished lesson.
 * - Passed at ≥ 60% → 1–3 stars. Below 60% the lesson stays open; no penalty.
 * - XP: +10 the first time it is passed; +5 if the very first attempt scored ≥ 80%. Replays give 0 XP.
 * - Every answer feeds the review queue; mistakes are scheduled for tomorrow.
 */
export function completeLesson(lesson: Lesson, results: ExerciseResult[], seconds: number, now: Date = new Date()): LessonOutcome {
  const current = loadProfile();
  const today = studyDateKey(now);
  const accuracy = accuracyOf(results.map((r) => r.correct));
  const stars = starsFor(accuracy);
  const passed = accuracy >= PASS_ACCURACY;
  const prev = current.learning.lessons[lesson.id];
  const firstAttempt = !prev || prev.attempts === 0;
  const firstPass = passed && !prev?.passedOn;

  const xpLines: XPLine[] = [];
  if (firstPass) xpLines.push({ label: "Lesson complete", xp: LEARNING_REWARDS.lessonFirstClear });
  if (firstAttempt && accuracy >= LEARNING_REWARDS.firstAttemptAccuracyThreshold) {
    xpLines.push({ label: "First-try accuracy bonus", xp: LEARNING_REWARDS.firstAttemptAccuracyBonus });
  }
  const earnedXP = xpLines.reduce((sum, line) => sum + line.xp, 0);

  const record: LessonRecord = {
    attempts: (prev?.attempts ?? 0) + 1,
    bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
    stars: Math.max(prev?.stars ?? 0, stars) as LessonRecord["stars"],
    passedOn: prev?.passedOn ?? (passed ? today : null),
    firstAttemptAccuracy: prev?.firstAttemptAccuracy ?? accuracy,
  };

  let review = current.review;
  for (const { exercise, correct } of results) review = recordAnswer(review, exercise.topic, exercise.skill, correct, today);

  const streak = nextStreakValue(current, today);
  let next: GameProfile = {
    ...current,
    xp: current.xp + earnedXP,
    streak,
    lastStudyDate: today,
    review,
    learning: { ...current.learning, lessons: { ...current.learning.lessons, [lesson.id]: record } },
  };
  next = withActivity(next, today, (a) => ({
    ...a,
    seconds: a.seconds + Math.min(Math.max(0, Math.round(seconds)), MAX_SESSION_SECONDS),
    sessions: a.sessions + 1,
    newLessons: a.newLessons + (firstPass ? 1 : 0),
    listeningLessons: a.listeningLessons + (passed && lesson.kind === "listening" ? 1 : 0),
    speakingExercises: a.speakingExercises + results.filter((r) => r.exercise.skill === "speaking").length,
    bestAccuracy: Math.max(a.bestAccuracy, accuracy),
    perfectLessons: a.perfectLessons + (stars === 3 ? 1 : 0),
  }));
  saveProfile(next);

  return {
    lessonId: lesson.id,
    accuracy,
    stars,
    passed,
    firstPass,
    earnedXP,
    xpLines,
    levelBefore: getLevel(current.xp),
    levelAfter: getLevel(next.xp),
    streak,
    record,
    profile: next,
  };
}

/* ───────── Unit chests ───────── */

export type ChestOutcome = { opened: boolean; earnedXP: number; levelBefore: number; levelAfter: number };

/** Opens a unit chest once, only when every lesson of the unit has been passed. */
export function openUnitChest(unitId: string, lessonIds: string[], now: Date = new Date()): ChestOutcome {
  const current = loadProfile();
  const level = getLevel(current.xp);
  const allPassed = lessonIds.every((id) => current.learning.lessons[id]?.passedOn);
  if (current.learning.chests[unitId] || !allPassed) return { opened: false, earnedXP: 0, levelBefore: level, levelAfter: level };
  const today = studyDateKey(now);
  const next: GameProfile = {
    ...current,
    xp: current.xp + LEARNING_REWARDS.unitChest,
    learning: { ...current.learning, chests: { ...current.learning.chests, [unitId]: today } },
  };
  saveProfile(next);
  return { opened: true, earnedXP: LEARNING_REWARDS.unitChest, levelBefore: level, levelAfter: getLevel(next.xp) };
}

/* ───────── Daily quests ───────── */

export function claimedQuests(profile: GameProfile, today: string = studyDateKey()): string[] {
  return profile.learning.questsClaimed[today] ?? [];
}

/** Claims a finished daily quest: +10 XP, once per quest per day. */
export function claimDailyQuest(questId: string, now: Date = new Date()): { claimed: boolean; earnedXP: number } {
  const current = loadProfile();
  const today = studyDateKey(now);
  const quest = questsForDate(today).find((q) => q.id === questId);
  const claimed = claimedQuests(current, today);
  if (!quest || claimed.includes(questId) || !questProgress(quest, todayActivity(current, today)).done) {
    return { claimed: false, earnedXP: 0 };
  }
  const questsClaimed = prune({ ...current.learning.questsClaimed, [today]: [...claimed, questId] }, today);
  saveProfile({ ...current, xp: current.xp + LEARNING_REWARDS.dailyQuest, learning: { ...current.learning, questsClaimed } });
  return { claimed: true, earnedXP: LEARNING_REWARDS.dailyQuest };
}

/* ───────── Review sessions ───────── */

export type ReviewOutcome = { accuracy: number; earnedXP: number; rewardAlreadyClaimed: boolean; streak: number };

/** Finishes a review session: reschedules topics; +5 XP for the first review of the day. */
export function completeReviewSession(results: ExerciseResult[], seconds: number, now: Date = new Date()): ReviewOutcome {
  const current = loadProfile();
  const today = studyDateKey(now);
  if (!results.length) return { accuracy: 0, earnedXP: 0, rewardAlreadyClaimed: false, streak: current.streak };
  const alreadyRewarded = current.learning.reviewRewards.includes(today);
  const earnedXP = alreadyRewarded ? 0 : LEARNING_REWARDS.dailyReview;
  let review = current.review;
  for (const { exercise, correct } of results) review = recordAnswer(review, exercise.topic, exercise.skill, correct, today);
  const streak = nextStreakValue(current, today);
  let next: GameProfile = {
    ...current,
    xp: current.xp + earnedXP,
    streak,
    lastStudyDate: today,
    review,
    learning: {
      ...current.learning,
      reviewRewards: alreadyRewarded ? current.learning.reviewRewards : [...current.learning.reviewRewards, today].slice(-KEEP_DAYS),
    },
  };
  next = withActivity(next, today, (a) => ({
    ...a,
    seconds: a.seconds + Math.min(Math.max(0, Math.round(seconds)), MAX_SESSION_SECONDS),
    sessions: a.sessions + 1,
    reviewItems: a.reviewItems + results.length,
    speakingExercises: a.speakingExercises + results.filter((r) => r.exercise.skill === "speaking").length,
  }));
  saveProfile(next);
  return { accuracy: accuracyOf(results.map((r) => r.correct)), earnedXP, rewardAlreadyClaimed: alreadyRewarded, streak };
}

/* ───────── Settings ───────── */

export function setDailyGoal(minutes: DailyGoalMinutes): void {
  const current = loadProfile();
  saveProfile({ ...current, learning: { ...current.learning, dailyGoalMinutes: minutes } });
}

export function completeOnboarding(minutes: DailyGoalMinutes): void {
  const current = loadProfile();
  saveProfile({ ...current, learning: { ...current.learning, dailyGoalMinutes: minutes, onboarded: true } });
}
