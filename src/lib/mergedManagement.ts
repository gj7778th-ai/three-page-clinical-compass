import { clinicalIdentity } from "./clinicalMatching";
import type { Redesign } from "./masterTemplate";

export type DiagnosticRow = { tier: string; condition: string; aliasOf?: string | undefined; features?: string | undefined; discriminator?: string | undefined; tests?: string | undefined; expected?: string | undefined; management?: string | undefined; disposition?: string | undefined };
export type DdxSupplement = { condition: string; features?: string; discriminator?: string; tests?: string; expected?: string; source?: string };
export type ManagementDetail = Redesign["treatment"][number];
export type ManagedRow = DiagnosticRow & { treatments?: ManagementDetail[]; additionalManagement?: boolean };

/** Only a full clinical identity or an author's explicit covers mapping can join treatment to a diagnosis. */
export function treatmentMatches(treatment: ManagementDetail, condition: string): boolean {
  const name = clinicalIdentity(condition);
  return !!name && [treatment.condition, ...(treatment.covers ?? [])].some(c => clinicalIdentity(c) === name);
}

/** Keep both authored matrix detail and differential-list detail, without silently dropping either path. */
export function completeDiagnosticRows(authored: readonly DiagnosticRow[], listed: readonly DiagnosticRow[]): DiagnosticRow[] {
  const result = authored.map(r => ({ ...r }));
  for (const row of listed) {
    const matches = result.filter(r => clinicalIdentity(r.condition) === clinicalIdentity(row.condition));
    if (matches.length !== 1) { result.push({ ...row }); continue; }
    const target = matches[0]!;
    for (const field of ["features", "discriminator", "tests", "expected", "management", "disposition"] as const) {
      const value = row[field];
      if (value && value !== target[field] && (!target[field] || field !== "disposition")) target[field] = target[field] ? `${target[field]}\n${value}` : value;
    }
  }
  return result;
}

const blank = (value?: string) => !value?.trim() || /^(?:—|-)$/.test(value.trim());
/** Development-time additions fill only cells that are still empty; authored wording always wins. */
export function applySupplement<T extends DiagnosticRow>(rows: readonly T[], supplement: readonly DdxSupplement[] | undefined): T[] {
  if (!supplement?.length) return [...rows];
  const byName = new Map(supplement.map(s => [clinicalIdentity(s.condition), s]));
  return rows.map(row => {
    const extra = byName.get(clinicalIdentity(row.condition));
    if (!extra || row.tier === "masquerade") return row;
    const next = { ...row };
    for (const field of ["features", "discriminator", "tests", "expected"] as const) if (blank(next[field]) && extra[field]?.trim()) next[field] = extra[field];
    return next;
  });
}

/** Preserve all supplied treatment text; empty legacy options do not obscure a supplied regimen. */
export function mergeManagement(rows: readonly DiagnosticRow[], treatments: readonly ManagementDetail[]): { rows: ManagedRow[]; additional: ManagedRow[]; missing: string[] } {
  const used = new Set<ManagementDetail>();
  const merged = rows.map(row => {
    const matches = treatments.filter(t => treatmentMatches(t, row.condition));
    matches.forEach(t => used.add(t));
    const supplied = (x: ManagementDetail["rows"][number]) => [x.line, x.drug, x.dose, x.se, x.caution].some(value => value?.trim());
    const hasRegimen = matches.some(t => t.rows.some(supplied));
    return { ...row, treatments: hasRegimen ? matches.map(t => ({ ...t, rows: t.rows.filter(supplied) })) : matches };
  });
  const additional = treatments.filter(t => !used.has(t)).map(t => ({ tier: "common", condition: t.condition, treatments: [t], additionalManagement: true }));
  const missing = merged.filter(row => row.tier !== "masquerade" && !row.management?.trim() && !row.treatments.some(t => t.rows.some(x => x.dose.trim() || x.drug.trim()))).map(row => row.condition);
  return { rows: merged, additional, missing };
}