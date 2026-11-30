/**
 * CEFR progression engine. Advancement needs evidence in every skill — XP never counts and a
 * strong skill never compensates for a weak one. Thresholds are provisional product settings,
 * not official IELTS or CEFR certification criteria.
 */
import { CEFR_LEVELS, type AssessedSkill, type CefrLevel } from "./schema";

export type EstimateSource = "self-reported" | "placement" | "assessment";

export type SkillEstimate = {
  level: CefrLevel;
  source: EstimateSource;
  confidence: "low" | "medium" | "high";
  updatedOn: string;
};

export type AssessmentRecord = {
  formId: string;
  assessmentId: string;
  kind: string;
  skill: AssessedSkill;
  cefr: CefrLevel;
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  date: string;
};

export type CefrProfile = {
  testType: "academic" | "general" | null;
  selfRated: CefrLevel | null;
  placementDone: boolean;
  skills: Record<AssessedSkill, SkillEstimate> | null;
  /** CEFR worlds the learner may play (A1 is always open). */
  unlocked: CefrLevel[];
  history: AssessmentRecord[];
};

export const EMPTY_CEFR: CefrProfile = { testType: null, selfRated: null, placementDone: false, skills: null, unlocked: ["A1"], history: [] };

export const levelIndex = (level: CefrLevel) => CEFR_LEVELS.indexOf(level);
export const nextLevel = (level: CefrLevel): CefrLevel | null => CEFR_LEVELS[levelIndex(level) + 1] ?? null;
const minLevel = (a: CefrLevel, b: CefrLevel) => (levelIndex(a) <= levelIndex(b) ? a : b);

/** A requirement for leaving a CEFR world. */
export type GateRequirement =
  | { kind: "lessons"; label: string; lessonIds: string[] }
  | { kind: "assessment"; label: string; assessmentId: string; skill: AssessedSkill; available: boolean; note?: string; formIds?: string[] };

export type GateConfig = { from: CefrLevel; to: CefrLevel; requirements: GateRequirement[] };

export type RequirementStatus = { requirement: GateRequirement; met: boolean; detail: string };

/** Evaluates every requirement independently; eligibility needs all of them. */
export function evaluateGate(config: GateConfig, passedLessons: Set<string>, history: AssessmentRecord[]) {
  const statuses: RequirementStatus[] = config.requirements.map((requirement) => {
    if (requirement.kind === "lessons") {
      const done = requirement.lessonIds.filter((id) => passedLessons.has(id)).length;
      return { requirement, met: done === requirement.lessonIds.length, detail: `${done} / ${requirement.lessonIds.length} lessons` };
    }
    const attempts = history.filter((h) => h.assessmentId === requirement.assessmentId);
    const best = attempts.reduce((max, h) => Math.max(max, h.percent), 0);
    const passed = attempts.some((h) => h.passed);
    const detail = !requirement.available
      ? requirement.note ?? "Not available yet"
      : attempts.length
        ? `Best ${best}% · ${passed ? "passed" : "not passed yet"}`
        : "Not attempted";
    return { requirement, met: requirement.available && passed, detail };
  });
  return { statuses, eligible: statuses.every((s) => s.met), metCount: statuses.filter((s) => s.met).length };
}

/**
 * Updates the estimate for one skill after an assessment.
 * - Passing a gate at level L confirms L (medium confidence) — it does not by itself prove L+1.
 * - Failing a gate at L means "not beyond L yet": an estimate above L comes down to L. It never
 *   drops below L, so the learner keeps access to the world they are studying and can retake.
 */
export function applyAssessmentToSkill(estimate: SkillEstimate | undefined, record: AssessmentRecord, today: string): SkillEstimate {
  const current = estimate?.level ?? record.cefr;
  if (record.kind !== "cefr-gate") return estimate ?? { level: current, source: "self-reported", confidence: "low", updatedOn: today };
  if (record.passed) {
    const level = levelIndex(current) > levelIndex(record.cefr) ? current : record.cefr;
    return { level, source: "assessment", confidence: "medium", updatedOn: today };
  }
  const capped = levelIndex(current) > levelIndex(record.cefr) ? record.cefr : current;
  return { level: capped, source: "assessment", confidence: "medium", updatedOn: today };
}

/**
 * The world to study in: the lower of the two receptive skills (Reading, Listening) from evidence.
 * Writing and Speaking are tracked separately so they don't force easy vocabulary lessons.
 */
export function recommendedWorld(profile: CefrProfile): CefrLevel {
  if (!profile.skills) return "A1";
  return minLevel(profile.skills.reading.level, profile.skills.listening.level);
}

/** Worlds open to play: A1 always, plus every level up to the recommended world, plus gate unlocks. */
export function openWorlds(profile: CefrProfile): CefrLevel[] {
  const upTo = levelIndex(recommendedWorld(profile));
  const set = new Set<CefrLevel>(["A1", ...profile.unlocked, ...CEFR_LEVELS.slice(0, upTo + 1)]);
  return CEFR_LEVELS.filter((l) => set.has(l));
}

/** The weakest skill by estimate (ties: writing, speaking, listening, reading). */
export function weakestSkill(profile: CefrProfile): AssessedSkill | null {
  if (!profile.skills) return null;
  const order: AssessedSkill[] = ["writing", "speaking", "listening", "reading"];
  return order.reduce((weak, skill) => (levelIndex(profile.skills![skill].level) < levelIndex(profile.skills![weak].level) ? skill : weak), order[0]);
}

/* ───────── Configuration (provisional product settings) ───────── */

/**
 * B1 → B2 gate. Every skill needs its own evidence. Writing and Speaking gates stay unavailable
 * until a validated rubric/AI scoring service is connected, so nobody can pass B1 → B2 yet without them —
 * by design, instead of letting Reading compensate.
 */
export const GATE_B1_B2: GateConfig = {
  from: "B1",
  to: "B2",
  requirements: [
    { kind: "lessons", label: "Main Quest Unit 1 lessons (Discovery Harbor)", lessonIds: ["u16-l1", "u16-l2", "u16-l3", "u16-l4"] },
    { kind: "assessment", label: "Unit Boss: The Return of the Night Train", assessmentId: "boss-b1-u1-reading", skill: "reading", available: true, formIds: ["boss-b1-u1-reading-a"] },
    { kind: "assessment", label: "B1 Reading Gate (2 parallel forms)", assessmentId: "gate-b1-reading", skill: "reading", available: true, formIds: ["gate-b1-reading-a", "gate-b1-reading-b"] },
    { kind: "assessment", label: "B1 Listening Gate", assessmentId: "gate-b1-listening", skill: "listening", available: false, note: "Coming next: needs recorded audio for gate-level listening." },
    { kind: "assessment", label: "B1 Writing Gate", assessmentId: "gate-b1-writing", skill: "writing", available: false, note: "Needs a rubric-based scoring service (not connected)." },
    { kind: "assessment", label: "B1 Speaking Gate", assessmentId: "gate-b1-speaking", skill: "speaking", available: false, note: "Needs a speaking assessment service (not connected)." },
  ],
};

export const GATES: GateConfig[] = [GATE_B1_B2];

/* ───────── Profile updates (pure) ───────── */

const SKILL_KEYS: AssessedSkill[] = ["listening", "reading", "writing", "speaking"];
const isLevel = (value: unknown): value is CefrLevel => typeof value === "string" && (CEFR_LEVELS as string[]).includes(value);
const isDate = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
const MAX_HISTORY = 100;

/** Restores a saved CEFR profile; anything invalid falls back to defaults. */
export function parseCefr(raw: unknown): CefrProfile {
  if (!raw || typeof raw !== "object") return { ...EMPTY_CEFR, unlocked: ["A1"], history: [] };
  const data = raw as Record<string, unknown>;
  let skills: CefrProfile["skills"] = null;
  if (data.skills && typeof data.skills === "object") {
    const s = data.skills as Record<string, Record<string, unknown> | undefined>;
    const parsed = SKILL_KEYS.map((key) => {
      const e = s[key];
      if (!e || !isLevel(e.level)) return null;
      const source: EstimateSource = e.source === "placement" || e.source === "assessment" ? e.source : "self-reported";
      const confidence = e.confidence === "medium" || e.confidence === "high" ? e.confidence : "low";
      return [key, { level: e.level, source, confidence, updatedOn: isDate(e.updatedOn) ? e.updatedOn : "1970-01-01" }] as const;
    });
    if (parsed.every(Boolean)) skills = Object.fromEntries(parsed as [AssessedSkill, SkillEstimate][]) as Record<AssessedSkill, SkillEstimate>;
  }
  const history = Array.isArray(data.history)
    ? (data.history as Record<string, unknown>[])
        .filter((h) => h && typeof h.formId === "string" && typeof h.assessmentId === "string" && isLevel(h.cefr) && SKILL_KEYS.includes(h.skill as AssessedSkill) && isDate(h.date))
        .map((h) => ({
          formId: h.formId as string,
          assessmentId: h.assessmentId as string,
          kind: typeof h.kind === "string" ? h.kind : "unit-boss",
          skill: h.skill as AssessedSkill,
          cefr: h.cefr as CefrLevel,
          score: Math.max(0, Math.floor(Number(h.score) || 0)),
          total: Math.max(0, Math.floor(Number(h.total) || 0)),
          percent: Math.min(100, Math.max(0, Math.round(Number(h.percent) || 0))),
          passed: h.passed === true,
          date: h.date as string,
        }))
        .slice(-MAX_HISTORY)
    : [];
  const unlocked = Array.isArray(data.unlocked) ? CEFR_LEVELS.filter((l) => (data.unlocked as unknown[]).includes(l) || l === "A1") : ["A1" as CefrLevel];
  return {
    testType: data.testType === "academic" || data.testType === "general" ? data.testType : null,
    selfRated: isLevel(data.selfRated) ? data.selfRated : null,
    placementDone: data.placementDone === true && skills !== null,
    skills,
    unlocked,
    history,
  };
}

/** Placement result: per-skill estimates for the two measured skills; Writing/Speaking start from self-rating (capped by Reading). */
export function applyPlacement(
  profile: CefrProfile,
  input: { testType: "academic" | "general"; selfRated: CefrLevel; reading: CefrLevel; listening: CefrLevel },
  today: string,
): CefrProfile {
  const productive = minLevel(input.selfRated, input.reading);
  const est = (level: CefrLevel, source: EstimateSource): SkillEstimate => ({ level, source, confidence: "low", updatedOn: today });
  return {
    ...profile,
    testType: input.testType,
    selfRated: input.selfRated,
    placementDone: true,
    skills: {
      reading: est(input.reading, "placement"),
      listening: est(input.listening, "placement"),
      writing: est(productive, "self-reported"),
      speaking: est(productive, "self-reported"),
    },
  };
}

/** Records a scored assessment and updates the matching skill estimate (gates only change estimates). */
export function recordAssessment(profile: CefrProfile, record: AssessmentRecord, today: string): CefrProfile {
  const history = [...profile.history, record].slice(-MAX_HISTORY);
  let skills = profile.skills;
  if (record.kind === "cefr-gate") {
    const base = skills ?? {
      reading: { level: "A1", source: "self-reported", confidence: "low", updatedOn: today },
      listening: { level: "A1", source: "self-reported", confidence: "low", updatedOn: today },
      writing: { level: "A1", source: "self-reported", confidence: "low", updatedOn: today },
      speaking: { level: "A1", source: "self-reported", confidence: "low", updatedOn: today },
    } satisfies Record<AssessedSkill, SkillEstimate>;
    skills = { ...base, [record.skill]: applyAssessmentToSkill(base[record.skill], record, today) };
  }
  // Worlds open only when a whole gate is satisfied (all skills) — see unlockByGates.
  return { ...profile, history, skills };
}

/** Adds the target level of every gate whose requirements are all met. */
export function unlockByGates(profile: CefrProfile, passedLessons: Set<string>, gates: GateConfig[] = GATES): CefrProfile {
  const unlocked = new Set(profile.unlocked);
  for (const gate of gates) if (evaluateGate(gate, passedLessons, profile.history).eligible) unlocked.add(gate.to);
  return { ...profile, unlocked: CEFR_LEVELS.filter((l) => unlocked.has(l)) };
}

/** Which form of an assessment to serve next: the least-attempted form, so retakes rotate through unseen forms. */
export function nextFormId(formIds: string[], history: AssessmentRecord[]): string {
  const counts = formIds.map((id) => history.filter((h) => h.formId === id).length);
  const min = Math.min(...counts);
  return formIds[counts.indexOf(min)];
}
