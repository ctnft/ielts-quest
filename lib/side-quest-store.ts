/**
 * Side Quest progress, stored apart from the Main Quest/CEFR profile (localStorage key below).
 * Side Quests give a little XP but never count as CEFR evidence.
 */
import { loadProfile, nextStreakValue, saveProfile, studyDateKey } from "./game-store";
import { addDays, REVIEW_INTERVALS } from "./review-engine";

export const SIDE_STORAGE_KEY = "ielts-quest-side-quests-v1";
const CHANGE_EVENT = "ielts-quest-side-change";
export const SIDE_QUEST_XP = 10;

export type SideQuestRecord = { attempts: number; best: number; completedOn: string | null };
/** Leitner-style word review: step indexes REVIEW_INTERVALS; due = next review date. */
export type WordReview = { step: number; due: string; misses: number };
export type SideStore = { quests: Record<string, SideQuestRecord>; words: Record<string, WordReview> };

const EMPTY: SideStore = Object.freeze({ quests: Object.freeze({}), words: Object.freeze({}) }) as SideStore;

export function parseSideStore(raw: string | null): SideStore {
  if (!raw) return EMPTY;
  try {
    const data = JSON.parse(raw) as Partial<SideStore>;
    const quests: Record<string, SideQuestRecord> = {};
    for (const [id, r] of Object.entries(data.quests ?? {})) {
      if (!r || typeof r !== "object") continue;
      quests[id] = {
        attempts: Math.max(0, Math.floor(Number(r.attempts) || 0)),
        best: Math.min(100, Math.max(0, Math.round(Number(r.best) || 0))),
        completedOn: typeof r.completedOn === "string" ? r.completedOn : null,
      };
    }
    const words: Record<string, WordReview> = {};
    for (const [id, w] of Object.entries(data.words ?? {})) {
      if (!w || typeof w !== "object" || typeof w.due !== "string") continue;
      words[id] = { step: Math.min(REVIEW_INTERVALS.length - 1, Math.max(0, Math.floor(Number(w.step) || 0))), due: w.due, misses: Math.max(0, Math.floor(Number(w.misses) || 0)) };
    }
    return { quests, words };
  } catch {
    return EMPTY;
  }
}

const read = () => (typeof window === "undefined" ? null : window.localStorage.getItem(SIDE_STORAGE_KEY));

let cachedRaw: string | null | undefined;
let cached: SideStore = EMPTY;
export function getSideSnapshot(): SideStore {
  const raw = read();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parseSideStore(raw);
  }
  return cached;
}
export const getServerSideSnapshot = () => EMPTY;
export function subscribeSide(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === SIDE_STORAGE_KEY) onChange();
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Pure update of word reviews: a miss schedules tomorrow; a hit on a scheduled word moves it up an interval. */
export function updateWords(words: Record<string, WordReview>, results: { id: string; correct: boolean }[], today: string): Record<string, WordReview> {
  const next = { ...words };
  for (const { id, correct } of results) {
    const current = next[id];
    if (!correct) next[id] = { step: 0, due: addDays(today, REVIEW_INTERVALS[0]), misses: (current?.misses ?? 0) + 1 };
    else if (current) {
      const step = Math.min(current.step + 1, REVIEW_INTERVALS.length - 1);
      next[id] = { ...current, step, due: addDays(today, REVIEW_INTERVALS[step]) };
    }
  }
  return next;
}

export type SideCompletion = { percent: number; earnedXP: number };

/** Records a finished side quest. First completion at ≥ 60% gives XP once; replays are free practice. */
export function completeSideQuest(questId: string, results: { id: string; correct: boolean }[], wordIds: Record<string, string> = {}, now: Date = new Date()): SideCompletion {
  const today = studyDateKey(now);
  const store = parseSideStore(read());
  const percent = results.length ? Math.round((results.filter((r) => r.correct).length / results.length) * 100) : 0;
  const previous = store.quests[questId] ?? { attempts: 0, best: 0, completedOn: null };
  const firstClear = !previous.completedOn && percent >= 60;
  const quests = { ...store.quests, [questId]: { attempts: previous.attempts + 1, best: Math.max(previous.best, percent), completedOn: previous.completedOn ?? (percent >= 60 ? today : null) } };
  const wordResults = results.filter((r) => wordIds[r.id]).map((r) => ({ id: wordIds[r.id], correct: r.correct }));
  const words = updateWords(store.words, wordResults, today);
  window.localStorage.setItem(SIDE_STORAGE_KEY, JSON.stringify({ quests, words }));
  window.dispatchEvent(new Event(CHANGE_EVENT));

  const profile = loadProfile();
  const earnedXP = firstClear ? SIDE_QUEST_XP : 0;
  saveProfile({ ...profile, xp: profile.xp + earnedXP, streak: nextStreakValue(profile, today), lastStudyDate: today });
  return { percent, earnedXP };
}

export const dueWords = (store: SideStore, today: string) => Object.entries(store.words).filter(([, w]) => w.due <= today).map(([id]) => id);
