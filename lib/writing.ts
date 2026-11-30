/** Writing Kingdom content types (exercise data lives in data/writing/*). */
import type { WritingQuestId, WritingTask } from "./game-store";

export type ChartSeries = { name: string; values: number[] };

export type MapFeatureKind =
  | "houses"
  | "road"
  | "trees"
  | "field"
  | "car-park"
  | "shops"
  | "hotel"
  | "harbour"
  | "beach"
  | "school"
  | "sea";

export type MapFeature = { name: string; kind: MapFeatureKind; x: number; y: number; w: number; h: number };

export type TaskVisual =
  | { kind: "line"; title: string; unit: string; categories: string[]; series: ChartSeries[]; yMax: number; yStep: number }
  | { kind: "bar"; title: string; unit: string; categories: string[]; series: ChartSeries[]; yMax: number; yStep: number }
  | { kind: "pie"; title: string; unit: "%"; charts: { label: string; slices: { name: string; value: number }[] }[] }
  | { kind: "table"; title: string; unit: string; columns: string[]; rows: { label: string; values: number[] }[] }
  | { kind: "process"; title: string; steps: { title: string; detail: string }[] }
  | { kind: "map"; title: string; cols: number; rows: number; maps: { label: string; features: MapFeature[] }[] };

export type WritingExercise = {
  id: WritingQuestId;
  task: WritingTask;
  /** e.g. "Line graph", "Formal letter", "Opinion essay". */
  typeLabel: string;
  title: string;
  /** The task as printed on the exam paper (excluded from the word count). */
  prompt: string[];
  /** Bullet points (General Training letters). */
  bullets?: string[];
  /** Closing instruction line, e.g. "Write at least 150 words." */
  instructions: string[];
  visual?: TaskVisual;
  /** Short planning tips shown beside the editor. */
  tips: string[];
};

export type CriterionQuestion = { id: string; text: string };
export type Criterion = { id: string; name: string; summary: string; questions: CriterionQuestion[] };
