/** Master presentation template (owner, 18 Dec 2026). Chest pain is the model; add a catalogue number here once its sheet carries a `redesign` block. */
export const MASTER_TEMPLATE_SHEETS: ReadonlySet<number> = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 3020]);
export const usesMasterTemplate = (n: number) => MASTER_TEMPLATE_SHEETS.has(n);

export type HistoryAsk = { q?: string; area?: string; clarify?: [string, string][] };
export type TreatmentRow = { line: string; drug: string; dose: string; se: string; caution: string };
export type Redesign = {
  version: string; review?: string; patientReply: string; secondQuestion: string; framework: string;
  history: { group: string; items: HistoryAsk[] }[];
  examLinks?: number[][]; examLimits?: string[]; ecgNormal?: string;
  ddxLinks?: { number: number; label: string; with: string }[];
  treatment: { condition: string; source?: number; covers?: string[]; note?: string; monitoring?: string; evidence?: string; rows: TreatmentRow[] }[];
  keyMeds?: { indication: string; classes: [string, string][] }[];
  medNotes?: [string, string][]; medFootnote?: string;
  pbs?: { drug: string; listing: string; note: string; url: string }[]; pbsChecked?: string; pbsUnverified?: string;
  drugRef?: { drug: string; cls: string; indication: string; se: string; serious: string; interactions: string; monitoring: string }[];
};

/** Generic name without bracketed brand or abbreviation. */
export const genericName = (s: string) => s.replace(/\s*\([^)]*\)/g, "").trim();
/** Every Step 12 medicine must appear in the Step 14 reference (word match on the generic name). */
export function missingFromReference(treatment: Redesign["treatment"], reference: string[]): string[] {
  const ref = reference.join(" | ").toLowerCase();
  const names = new Set(treatment.flatMap((t) => t.rows.flatMap((r) => r.drug.split(/\s+or\s+/))).map((d) => d.replace(/\s*\d.*$/, "").trim().toLowerCase()));
  return [...names].filter((n) => !ref.includes(n));
}
