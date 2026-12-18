import type { Presentation } from "./presentations";
import { classifyPresentation, presentationModules } from "./presentationClassification";
import { isNonClinical, isRequestPresentation, isRoutineMentalHealth } from "./nonClinical";
import { KEEP_ORIGINAL } from "./keepOriginal";

/** The existing bespoke P1 block remains unchanged; other eligible sheets use the shared reader. */
export function eligibleForMasterTemplate(p: Presentation): boolean {
  const title = p.presentation ?? p.title ?? "";
  return usesMasterTemplate(p.number) && !KEEP_ORIGINAL.has(p.number) && !p.mentalHealthAssessment &&
    classifyPresentation(p) === "A" && !isNonClinical(p.number, title) &&
    !isRequestPresentation(p.number, title) && !isRoutineMentalHealth(p.number, title) &&
    presentationModules(p).includes("triage");
}

/** P1 plus batch 001: 200 additional structurally screened clinical sheets, selected by stable P-number order.
 * This is a layout rollout, not a clinical validation or publication approval. */
export const MASTER_TEMPLATE_SHEETS: ReadonlySet<number> = new Set([
  26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39,
  40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53,
  1870, 1989, 2097, 2098, 2099, 2173, 2777, 2778, 2779, 2831, 2832, 2833, 2834, 2835,
  2836, 2837, 2838, 2839, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65,
  66, 67, 68, 69, 70, 71, 72, 73, 75, 76, 78, 79, 1839, 1961,
  1986, 2514, 2780, 2781, 2782, 2866, 81, 82, 83, 84, 85, 86, 87, 88,
  89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102,
  103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 1842, 1990, 1999,
  2002, 2015, 2016, 2045, 2061, 2083, 2783, 2784, 2785, 2786, 2787, 2788, 2789, 2828,
  2829, 2830, 2864, 116, 117, 118, 119, 120, 123, 124, 125, 126, 127, 128,
  129, 130, 131, 132, 133, 134, 135, 136, 137, 139, 141, 142, 143, 144,
  145, 146, 148, 149, 150, 1847, 1963, 2019, 2539, 2790, 2843, 2844, 121, 122,
  138, 140, 147, 178, 190, 195, 512, 677, 773, 846, 1846, 216, 217, 218,
  219, 220, 221, 222, 223, 224, 225, 226, 227, 228, 229, 230, 231, 232,
  233, 234, 235, 236, 237,
]);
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
