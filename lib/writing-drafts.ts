/**
 * Writing drafts and submission history, stored per writing quest ID.
 * Kept apart from the game profile (lib/game-store.ts) so long texts never touch progress data.
 * No runtime imports: unit-testable in Node.
 */

const STORAGE_KEY = "ielts-quest-writing-v1";
const CHANGE_EVENT = "ielts-quest:writing-change";
export const HISTORY_LIMIT = 5;

export type WritingDraft = {
  text: string;
  /** ISO timestamp of the last save. */
  updatedAt: string;
  /** Time spent on the timer, in milliseconds. */
  elapsedMs: number;
};

export type WritingHistoryEntry = {
  id: string;
  submittedAt: string;
  words: number;
  status: "too-short" | "complete";
  text: string;
  elapsedMs: number;
  /** Self-assessment checklist items ticked by the learner. */
  checked: string[];
};

export type WritingStore = {
  drafts: Record<string, WritingDraft>;
  history: Record<string, WritingHistoryEntry[]>;
};

const EMPTY: WritingStore = Object.freeze({ drafts: Object.freeze({}), history: Object.freeze({}) }) as WritingStore;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function parseWritingStore(raw: string | null): WritingStore {
  if (!raw) return EMPTY;
  try {
    const data = JSON.parse(raw) as Partial<WritingStore>;
    const drafts: WritingStore["drafts"] = {};
    for (const [id, draft] of Object.entries(data.drafts ?? {})) {
      if (draft && typeof draft.text === "string") {
        drafts[id] = {
          text: draft.text,
          updatedAt: typeof draft.updatedAt === "string" ? draft.updatedAt : new Date(0).toISOString(),
          elapsedMs: typeof draft.elapsedMs === "number" && draft.elapsedMs >= 0 ? draft.elapsedMs : 0,
        };
      }
    }
    const history: WritingStore["history"] = {};
    for (const [id, entries] of Object.entries(data.history ?? {})) {
      if (Array.isArray(entries)) {
        history[id] = entries
          .filter((entry) => entry && typeof entry.text === "string" && typeof entry.submittedAt === "string")
          .map((entry) => ({ ...entry, checked: Array.isArray(entry.checked) ? entry.checked : [] }))
          .slice(0, HISTORY_LIMIT);
      }
    }
    return { drafts, history };
  } catch {
    return EMPTY;
  }
}

function write(store: WritingStore) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function loadWritingStore(): WritingStore {
  if (typeof window === "undefined") return EMPTY;
  return parseWritingStore(readRaw());
}

export function getDraft(questId: string): WritingDraft | null {
  return loadWritingStore().drafts[questId] ?? null;
}

/** Saves one task's draft without touching any other task. */
export function saveDraft(questId: string, text: string, elapsedMs: number, now: Date = new Date()): WritingDraft {
  const store = loadWritingStore();
  const draft: WritingDraft = { text, elapsedMs: Math.max(0, Math.round(elapsedMs)), updatedAt: now.toISOString() };
  write({ drafts: { ...store.drafts, [questId]: draft }, history: store.history });
  return draft;
}

/** Deletes one task's draft. Submission history is kept. */
export function clearDraft(questId: string): void {
  const store = loadWritingStore();
  const drafts = { ...store.drafts };
  delete drafts[questId];
  write({ drafts, history: store.history });
}

export function addHistoryEntry(questId: string, entry: Omit<WritingHistoryEntry, "id" | "checked">): WritingHistoryEntry {
  const store = loadWritingStore();
  const full: WritingHistoryEntry = { ...entry, id: `${Date.parse(entry.submittedAt)}`, checked: [] };
  const list = [full, ...(store.history[questId] ?? [])].slice(0, HISTORY_LIMIT);
  write({ drafts: store.drafts, history: { ...store.history, [questId]: list } });
  return full;
}

/** Saves the self-assessment ticks for one submission. */
export function updateHistoryChecklist(questId: string, entryId: string, checked: string[]): void {
  const store = loadWritingStore();
  const list = (store.history[questId] ?? []).map((entry) => (entry.id === entryId ? { ...entry, checked } : entry));
  write({ drafts: store.drafts, history: { ...store.history, [questId]: list } });
}

/* ── External-store bindings ── */

let cachedRaw: string | null | undefined;
let cachedStore: WritingStore = EMPTY;

export function getWritingSnapshot(): WritingStore {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedStore = parseWritingStore(raw);
  }
  return cachedStore;
}

export function getServerWritingSnapshot(): WritingStore {
  return EMPTY;
}

export function subscribeWriting(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) onChange();
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}
