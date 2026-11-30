/**
 * Rule-based spaced repetition by topic (no external AI).
 * A topic enters the review queue when the learner gets it wrong. Correct reviews push the
 * next review further away (1 → 3 → 7 → 14 days); a mistake resets it to tomorrow.
 */

export type Mastery = "weak" | "learning" | "mastered";

export type ReviewItem = {
  topic: string;
  skill: string;
  correct: number;
  incorrect: number;
  /** YYYY-MM-DD (Asia/Jakarta). */
  lastPracticed: string;
  /** YYYY-MM-DD, or null when the topic isn't scheduled (never missed). */
  nextReview: string | null;
  intervalDays: number;
  mastery: Mastery;
};

export const REVIEW_INTERVALS = [1, 3, 7, 14] as const;

export function addDays(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d) + days * 86_400_000).toISOString().slice(0, 10);
}

export const topicKey = (topic: string) => topic.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/**
 * Records one answer for a topic.
 * - Wrong: incorrect +1, review tomorrow, mastery "weak".
 * - Right while scheduled: move to the next interval; mastered once the interval reaches 7 days.
 * - Right and never missed: counted, not scheduled.
 */
export function recordAnswer(
  items: Record<string, ReviewItem>,
  topic: string,
  skill: string,
  correct: boolean,
  today: string,
): Record<string, ReviewItem> {
  const key = topicKey(topic);
  const prev: ReviewItem = items[key] ?? {
    topic,
    skill,
    correct: 0,
    incorrect: 0,
    lastPracticed: today,
    nextReview: null,
    intervalDays: 0,
    mastery: "learning",
  };
  let next: ReviewItem;
  if (!correct) {
    next = { ...prev, incorrect: prev.incorrect + 1, lastPracticed: today, intervalDays: 1, nextReview: addDays(today, 1), mastery: "weak" };
  } else if (prev.nextReview) {
    const step = REVIEW_INTERVALS.find((days) => days > prev.intervalDays) ?? REVIEW_INTERVALS.at(-1)!;
    next = {
      ...prev,
      correct: prev.correct + 1,
      lastPracticed: today,
      intervalDays: step,
      nextReview: addDays(today, step),
      mastery: step >= 7 ? "mastered" : "learning",
    };
  } else {
    next = { ...prev, correct: prev.correct + 1, lastPracticed: today };
  }
  return { ...items, [key]: next };
}

export function accuracy(item: Pick<ReviewItem, "correct" | "incorrect">): number {
  const total = item.correct + item.incorrect;
  return total ? Math.round((item.correct / total) * 100) : 0;
}

/** Topics due today or overdue, most-missed first. */
export function dueItems(items: Record<string, ReviewItem>, today: string): ReviewItem[] {
  return Object.values(items)
    .filter((item) => item.nextReview !== null && item.nextReview <= today)
    .sort((a, b) => b.incorrect - a.incorrect || accuracy(a) - accuracy(b));
}

/** Topics with the lowest accuracy (at least one mistake), for the Practice page. */
export function weakTopics(items: Record<string, ReviewItem>, limit = 6): ReviewItem[] {
  return Object.values(items)
    .filter((item) => item.incorrect > 0 && item.mastery !== "mastered")
    .sort((a, b) => accuracy(a) - accuracy(b) || b.incorrect - a.incorrect)
    .slice(0, limit);
}

/** Accuracy per skill across every recorded answer. */
export function skillAccuracy(items: Record<string, ReviewItem>): Record<string, { correct: number; incorrect: number; accuracy: number }> {
  const out: Record<string, { correct: number; incorrect: number; accuracy: number }> = {};
  for (const item of Object.values(items)) {
    const s = (out[item.skill] ??= { correct: 0, incorrect: 0, accuracy: 0 });
    s.correct += item.correct;
    s.incorrect += item.incorrect;
  }
  for (const s of Object.values(out)) s.accuracy = accuracy(s);
  return out;
}

/**
 * Picks review topics: due ones first, then the weakest, then the lowest-accuracy skill's topics.
 */
export function pickReviewTopics(items: Record<string, ReviewItem>, today: string, count = 5): ReviewItem[] {
  const chosen: ReviewItem[] = [];
  const add = (list: ReviewItem[]) => {
    for (const item of list) if (chosen.length < count && !chosen.includes(item)) chosen.push(item);
  };
  add(dueItems(items, today));
  add(weakTopics(items, count));
  const skills = Object.entries(skillAccuracy(items)).sort((a, b) => a[1].accuracy - b[1].accuracy);
  for (const [skill] of skills) add(Object.values(items).filter((item) => item.skill === skill));
  return chosen;
}
