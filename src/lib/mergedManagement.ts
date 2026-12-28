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

const NEGATED = /\b(?:non|not|no|without|excluded?|pseudo|mimic|versus|vs|history|risk|screening|post|after|contacts?|exposure)\b/i;
const unbracketed = (name: string) => clinicalIdentity(name.replace(/\s*[([][^)\]]*[)\]]\s*/g, " "));
const alternatives = (name: string) => name.replace(/\s*[([][^)\]]*[)\]]\s*/g, " ").split(/\s*\/\s*|\s+or\s+|\s+and\s+|\s*,\s*/i).map(clinicalIdentity).filter(Boolean);
/**
 * Second pass for treatment entries whose name is not identical to a diagnosis (owner 28 Dec 2026: no separate table).
 * A link is made only when exactly one non-masquerade diagnosis qualifies, and the entry keeps its own name in the cell:
 * 1 same name once bracketed qualifiers are removed; 2 the entry is one whole alternative of a combined diagnosis ("A / B");
 * 3 the entry names a more specific form that contains the whole diagnosis name (never the reverse, never a negated name).
 */
export function linkedDiagnosis<T extends DiagnosticRow>(treatment: ManagementDetail, rows: readonly T[]): T | undefined {
  const candidates = rows.filter(r => r.tier !== "masquerade");
  const name = unbracketed(treatment.condition);
  if (!name) return undefined;
  const same = candidates.filter(r => unbracketed(r.condition) === name);
  if (same.length) return same.length === 1 ? same[0] : undefined;
  const part = candidates.filter(r => { const alt = alternatives(r.condition); return alt.length > 1 && alt.includes(name); });
  if (part.length) return part.length === 1 ? part[0] : undefined;
  if (NEGATED.test(treatment.condition)) return undefined;
  const inside = candidates.map(r => [r, unbracketed(r.condition)] as const).filter(([, n]) => n.length >= 5 && n !== name && ` ${name} `.includes(` ${n} `));
  if (!inside.length) return undefined;
  const longest = Math.max(...inside.map(([, n]) => n.length));
  const best = inside.filter(([, n]) => n.length === longest);
  return best.length === 1 ? best[0]![0] : undefined;
}

/** Preserve all supplied treatment text; empty legacy options do not obscure a supplied regimen. Unlinked entries stay in the same table as "scenario" rows. */
export function mergeManagement(rows: readonly DiagnosticRow[], treatments: readonly ManagementDetail[]): { rows: ManagedRow[]; additional: ManagedRow[]; table: ManagedRow[]; missing: string[] } {
  const used = new Set<ManagementDetail>();
  const exact = rows.map(row => { const m = treatments.filter(t => treatmentMatches(t, row.condition)); m.forEach(t => used.add(t)); return m; });
  for (const t of treatments) {
    if (used.has(t)) continue;
    const target = linkedDiagnosis(t, rows);
    if (!target) continue;
    exact[rows.indexOf(target)]!.push(t); used.add(t);
  }
  const supplied = (x: ManagementDetail["rows"][number]) => [x.line, x.drug, x.dose, x.se, x.caution].some(value => value?.trim());
  const merged: ManagedRow[] = rows.map((row, i) => {
    const matches = exact[i]!;
    const hasRegimen = matches.some(t => t.rows.some(supplied));
    return { ...row, treatments: hasRegimen ? matches.map(t => ({ ...t, rows: t.rows.filter(supplied) })) : matches };
  });
  const additional: ManagedRow[] = treatments.filter(t => !used.has(t)).map(t => ({ tier: "scenario", condition: t.condition, treatments: [t], additionalManagement: true }));
  const missing = merged.filter(row => row.tier !== "masquerade" && !row.management?.trim() && !row.treatments?.some(t => t.rows.some(x => x.dose.trim() || x.drug.trim()))).map(row => row.condition);
  return { rows: merged, additional, table: [...merged, ...additional], missing };
}
