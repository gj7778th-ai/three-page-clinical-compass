import { clinicalIdentity } from "./clinicalMatching";
import type { Redesign } from "./masterTemplate";

export type DiagnosticRow = { tier: string; condition: string; rowKey?: string; listedMasquerade?: boolean; addedDifferential?: boolean; aliasOf?: string | undefined; features?: string | undefined; discriminator?: string | undefined; tests?: string | undefined; expected?: string | undefined; management?: string | undefined; disposition?: string | undefined };
export type DdxSupplement = { condition: string; rowKey?: string; features?: string; discriminator?: string; tests?: string; expected?: string; source?: string };
export type ManagementDetail = Redesign["treatment"][number];
export type ManagedRow = DiagnosticRow & { treatments?: ManagementDetail[]; additionalManagement?: boolean };

/** Stable within the existing row order; the occurrence number keeps same-name rows independent. */
export function keyDiagnosticRows<T extends DiagnosticRow>(rows: readonly T[]): (T & { rowKey: string })[] {
  const occurrences = new Map<string, number>();
  return rows.map((row, index) => {
    const base = clinicalIdentity(row.condition) || row.condition.trim().toLowerCase() || `row-${index + 1}`;
    const occurrence = (occurrences.get(base) ?? 0) + 1;
    occurrences.set(base, occurrence);
    return { ...row, rowKey: `${base}#${occurrence}` };
  });
}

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
export function applySupplement<T extends DiagnosticRow>(rows: readonly T[], supplement: readonly DdxSupplement[] | undefined): (T & { rowKey: string })[] {
  const keyed = keyDiagnosticRows(rows);
  if (!supplement?.length) return keyed;
  const byKey = new Map<string, DdxSupplement>(), byName = new Map<string, DdxSupplement>();
  for (const item of supplement) {
    if (item.rowKey) { if (!byKey.has(item.rowKey)) byKey.set(item.rowKey, item); }
    else if (!byName.has(clinicalIdentity(item.condition))) byName.set(clinicalIdentity(item.condition), item);
  }
  const nameUsed = new Set<string>();
  return keyed.map(row => {
    // New supplements are occurrence-specific. A legacy name-only supplement fills the first row of that name only, so same-name rows never share wording.
    const id = clinicalIdentity(row.condition);
    const first = !nameUsed.has(id);
    nameUsed.add(id);
    const extra = byKey.get(row.rowKey) ?? (first ? byName.get(id) : undefined);
    if (!extra) return row;
    const next = { ...row };
    for (const field of ["features", "discriminator", "tests", "expected"] as const) if (blank(next[field]) && extra[field]?.trim()) next[field] = extra[field];
    return next;
  });
}

export const MASQUERADE_DISPOSITION = "Treat the underlying cause; review when results return";
export type AddedDifferential = { tier: string; condition: string; features?: string; discriminator?: string; tests?: string; expected?: string; source?: string };
const TIERS = new Set(["common", "uncommon", "rare", "mustNotMiss", "masquerade"]);
/** The sheet's listed masquerades as table rows (name and clue exactly as listed), unless the authored matrix already has masquerade rows. */
export function withMasquerades<T extends DiagnosticRow>(rows: readonly T[], masquerades: readonly { masquerade: string; clue: string }[] | undefined): (T | DiagnosticRow)[] {
  if (!masquerades?.length || rows.some(r => r.tier === "masquerade")) return [...rows];
  return [...rows, ...masquerades.map(m => ({ tier: "masquerade", condition: m.masquerade, features: m.clue, disposition: MASQUERADE_DISPOSITION, listedMasquerade: true }))];
}
/** Development-time differentials missing from the sheet's own list: appended after every existing row, never replacing or renaming one. */
export function addMissingDifferentials<T extends DiagnosticRow>(rows: readonly T[], added: readonly AddedDifferential[] | undefined): (T | DiagnosticRow)[] {
  if (!added?.length) return [...rows];
  const seen = new Set(rows.map(r => clinicalIdentity(r.condition)));
  const out: (T | DiagnosticRow)[] = [...rows];
  for (const a of added) {
    const id = clinicalIdentity(a.condition);
    if (!id || seen.has(id) || !TIERS.has(a.tier)) continue;
    seen.add(id);
    out.push({ tier: a.tier, condition: a.condition, features: a.features, discriminator: a.discriminator, tests: a.tests, expected: a.expected, addedDifferential: true, ...(a.tier === "masquerade" ? { disposition: MASQUERADE_DISPOSITION, listedMasquerade: true } : {}) });
  }
  return out;
}
/** Every Step 11 reader finishes its diagnostic rows the same way: listed masquerades, then added differentials, then empty-cell supplements. */
export function finishDiagnosticRows(rows: readonly DiagnosticRow[], p: { masquerades?: { masquerade: string; clue: string }[] | undefined; ddxSupplement?: DdxSupplement[] | undefined; ddxAdded?: AddedDifferential[] | undefined }): DiagnosticRow[] {
  return applySupplement(addMissingDifferentials(withMasquerades(rows, p.masquerades), p.ddxAdded), p.ddxSupplement);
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
  // Listed masquerades never take a treatment entry (owner rule: no new masquerade treatment); such entries stay in the scenario group as before.
  // A name-only treatment entry joins the first row of that name only (owner 31 Dec 2026: every row filled independently); later same-name rows need their own rowKey entry.
  const exact = rows.map(row => { const m = row.listedMasquerade ? [] : treatments.filter(t => t.rowKey ? t.rowKey === row.rowKey : !used.has(t) && treatmentMatches(t, row.condition)); m.forEach(t => used.add(t)); return m; });
  for (const t of treatments) {
    if (used.has(t) || t.rowKey) continue;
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
