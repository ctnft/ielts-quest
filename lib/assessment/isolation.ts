/**
 * Content-isolation checks between pools (Main Quest, Side Quest, placement, gates, mocks).
 * Flags exact duplicates and near-duplicates (word 3-gram Jaccard similarity) across pools.
 * Run in tests and before publishing new content.
 */

export type ContentText = { id: string; pool: string; field: string; text: string };

export const normalizeForCompare = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function shingles(text: string, size = 3): Set<string> {
  const words = normalizeForCompare(text).split(" ").filter(Boolean);
  const out = new Set<string>();
  if (words.length < size) {
    if (words.length) out.add(words.join(" "));
    return out;
  }
  for (let i = 0; i <= words.length - size; i++) out.add(words.slice(i, i + size).join(" "));
  return out;
}

export function jaccard(a: string, b: string): number {
  const sa = shingles(a);
  const sb = shingles(b);
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const s of sa) if (sb.has(s)) inter += 1;
  return inter / (sa.size + sb.size - inter);
}

export type IsolationIssue = { kind: "exact" | "similar"; similarity: number; a: ContentText; b: ContentText };

/**
 * Compares every text in different pools. Short texts (< 6 words: options like "TRUE",
 * "NOT GIVEN", single words) are ignored — sharing them is expected and not a leak.
 */
export function findCrossPoolDuplicates(texts: ContentText[], threshold = 0.5): IsolationIssue[] {
  const long = texts.filter((t) => normalizeForCompare(t.text).split(" ").length >= 6);
  const issues: IsolationIssue[] = [];
  for (let i = 0; i < long.length; i++) {
    for (let j = i + 1; j < long.length; j++) {
      const a = long[i];
      const b = long[j];
      if (a.pool === b.pool) continue;
      if (normalizeForCompare(a.text) === normalizeForCompare(b.text)) {
        issues.push({ kind: "exact", similarity: 1, a, b });
        continue;
      }
      const sim = jaccard(a.text, b.text);
      if (sim >= threshold) issues.push({ kind: "similar", similarity: Math.round(sim * 100) / 100, a, b });
    }
  }
  return issues;
}

/** IDs must be unique across every pool. */
export function findDuplicateIds(ids: { id: string; pool: string }[]): string[] {
  const seen = new Map<string, string>();
  const dupes: string[] = [];
  for (const { id, pool } of ids) {
    if (seen.has(id)) dupes.push(`${id} (${seen.get(id)} / ${pool})`);
    else seen.set(id, pool);
  }
  return dupes;
}
