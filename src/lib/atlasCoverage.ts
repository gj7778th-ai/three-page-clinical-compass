import { presentationChapters } from "@/lib/chapters";
import type { Condition } from "@/lib/conditionCatalog";
import manifest from "@/data/sheet-manifest.json";

export type CoverageRow = { id: number; label: string; title: string; chapter: string; available: boolean; kind: "presentations" | "conditions" };

/** Availability is not clinical review: count only catalogue records with packaged assets. */
export function buildCoverage(
  rows: Omit<CoverageRow, "available">[],
  paths: { presentations: Record<string, string>; conditions: Record<string, string> },
): CoverageRow[] {
  return rows.map((row) => ({ ...row, available: Boolean(paths[row.kind][String(row.id)]) }));
}

export const atlasCoverage = buildCoverage([
  ...presentationChapters.flatMap((chapter) => chapter.items.map((item) => ({
    id: item.n, label: `P${item.seq}`, title: item.t, chapter: chapter.name, kind: "presentations" as const,
  }))),
], manifest);

/** Condition rows come from the locked catalogue, loaded only for the owner and editors. */
export function conditionCoverage(conditions: Condition[]): CoverageRow[] {
  return buildCoverage(conditions.map((item) => ({ id: item.n, label: `C${item.n}`, title: item.t, chapter: item.sys, kind: "conditions" as const })), manifest);
}

export function filterCoverage(rows: CoverageRow[], query: string, chapter: string, status: string) {
  const term = query.trim().toLocaleLowerCase("en-AU");
  const identifier = /^[pc]\d+$|^\d+$/.test(term);
  return rows.filter((row) => (chapter === "all" || row.chapter === chapter)
    && (status === "all" || row.available === (status === "available"))
    && (!term || (identifier
      ? row.label.toLowerCase() === term || String(row.id) === term
      : `${row.title} ${row.chapter}`.toLocaleLowerCase("en-AU").includes(term))));
}