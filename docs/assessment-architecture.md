# Assessment & CEFR architecture (vertical slice)

IELTS Quest is an independent practice app. It is not affiliated with IELTS, the British Council, IDP or Cambridge, and it does not give official IELTS bands or CEFR certificates. All passages and questions are original.

## Content pools

| Pool | Where | Keys on the client? | Used for |
|---|---|---|---|
| `main_quest` (assessments) | `content/protected/b1-reading-boss.ts` | No, scored on the server | Unit Boss |
| `cefr_gate` | `content/protected/b1-reading-gate.ts` (forms A/B) | No; results don't reveal them either | CEFR gates |
| `placement_test` | `content/protected/placement.ts` | No; results don't reveal them either | Onboarding diagnostic |
| `main_quest` (lessons) | `data/curriculum/*` | Yes (formative) | Path lessons and checkpoints |
| `side_quest` | `data/side-quests/*` | Yes (formative) | Side Quests |
| `full_mock_test` | (planned) | No | Full mocks |

- Every protected module starts with `import "server-only"`. A client import fails the build.
- Server Components (`app/assess/[formId]`, `app/placement`) pass only `toPublicForm(form)` to the client. That projection has no keys, explanations or rationales.
- Scoring happens in the `app/actions/assessment.ts` Server Action.
  - Unit Boss: full feedback after submission.
  - Gate and Placement: score plus right/wrong per item, with no answers, so forms stay reusable.
- Side Quest modules never import `content/protected`, and a test checks this.
- `lib/assessment/isolation.ts` detects exact and near-duplicate text (word 3-gram Jaccard) across pools. The test suite also scans lessons, side quests and the legacy Exam Lab modules.

## Progression rules (provisional settings, not official standards)

- Per-skill estimates (Listening, Reading, Writing, Speaking) come from three sources: self-rating, placement (low confidence) and gates (medium confidence).
- Worlds map to CEFR: A1 Starter Meadow, A2 Knowledge Forest, B1 Discovery Harbor, B2 Scholar Castle, C1 IELTS Summit. A world opens when the lower of the Reading and Listening estimates reaches its level, or when a whole gate is passed. XP never opens a world.
- Gate B1 → B2 (`GATE_B1_B2` in `lib/assessment/cefr-engine.ts`) needs every requirement. Requirements marked unavailable can never be met, so one skill cannot make up for another.
- Failing a level-L gate caps the skill estimate at L. It never drops below L.
- Pass marks: boss 60%, gate 70%. These are configurable in the form data.

## What is simulated or limited

- **Persistence**: progress and CEFR history live in `localStorage`. There are no accounts and no database, so a user can edit their own record. Server-side keys keep answers secret, but nothing prevents someone from tampering with their own saved results.
- **Boss feedback** reveals that form's answers after submission. Only one boss form exists so far.
- **Listening** in the placement test uses the browser's speech synthesis, not recorded audio. The B1 Listening gate is marked unavailable until recorded audio exists.
- **Writing and Speaking gates** are unavailable. No rubric or AI scoring service is connected, and the app does not fake scores.
- The placement test is short (10 Reading and 5 Listening items). It is a starting estimate, not a validated test.
