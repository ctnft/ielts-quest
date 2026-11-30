/**
 * CEFR actions on the saved profile. Results come from the server-side scorer; this module only
 * records them. Note: the profile lives in localStorage, so a determined user can edit it — there is
 * no account or database yet (see docs/assessment-architecture.md).
 */
import type { AssessmentResult, CefrLevel } from "./assessment/schema";
import { applyPlacement, recordAssessment, unlockByGates, type AssessmentRecord } from "./assessment/cefr-engine";
import { loadProfile, nextStreakValue, saveProfile, studyDateKey, type GameProfile } from "./game-store";

const passedLessonIds = (profile: GameProfile) =>
  new Set(Object.entries(profile.learning.lessons).filter(([, r]) => r.passedOn).map(([id]) => id));

/** Saves a scored Boss / Gate result. Assessments count as study for the streak, but give no XP. */
export function saveAssessmentResult(result: AssessmentResult, now: Date = new Date()): GameProfile {
  const today = studyDateKey(now);
  const current = loadProfile();
  const record: AssessmentRecord = {
    formId: result.formId,
    assessmentId: result.assessmentId,
    kind: result.kind,
    skill: result.skill,
    cefr: result.cefr,
    score: result.score,
    total: result.total,
    percent: result.percent,
    passed: result.passed,
    date: today,
  };
  const cefr = unlockByGates(recordAssessment(current.cefr, record, today), passedLessonIds(current));
  const next: GameProfile = { ...current, cefr, streak: nextStreakValue(current, today), lastStudyDate: today };
  saveProfile(next);
  return next;
}

export function savePlacement(input: { testType: "academic" | "general"; selfRated: CefrLevel; reading: CefrLevel; listening: CefrLevel }, now: Date = new Date()): GameProfile {
  const today = studyDateKey(now);
  const current = loadProfile();
  const next: GameProfile = { ...current, cefr: applyPlacement(current.cefr, input, today) };
  saveProfile(next);
  return next;
}
