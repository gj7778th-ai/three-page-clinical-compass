/** Mixed clinical + administrative sheets (owner, 21 Dec 2026): a targeted clinical assessment tied to a document, clearance or eligibility decision. They render via MixedSheet from their own fields. */
import { classifyPresentation } from "./presentationClassification";
import { KEEP_ORIGINAL } from "./keepOriginal";
import { adminKind, SAFEGUARDING } from "./nonClinical";
import { usesMasterTemplate, type MasterSource } from "./masterTemplate";

/** Hand-checked catalogue numbers by group. Ethical dilemmas about certificates or reports and safeguarding sheets are deliberately not listed. */
export const MIXED_GROUPS: Record<string, readonly number[]> = {
  "Driving and transport licence medical": [2589, 2956],
  "Aviation, diving and safety-critical work medical": [651, 652, 657, 665, 685],
  "Workers compensation and work injury": [521, 527, 528, 1247, 1405, 1407, 1410, 1411, 2632],
  "Fitness for work and pre-employment assessment": [523, 540, 543, 1000, 1175, 1863],
  "Centrelink, disability and carer evidence": [1003, 1011, 1025, 1401, 1402, 2590, 2591],
  "Insurance, superannuation and compensation medical": [529, 1413, 1414, 1415, 1416, 1418],
  "Certificate tied to a clinical assessment": [520, 1212, 1404, 1406, 1408, 1409, 1421, 1422, 2821],
};
/** Semi-clinical by title but really safeguarding: they keep their previous layout. */
const NOT_MIXED: ReadonlySet<number> = new Set([1676]);
const LISTED = new Map(Object.entries(MIXED_GROUPS).flatMap(([g, ns]) => ns.map((n) => [n, g] as const)));
export const SEMI_CLINICAL_GROUP = "Assessment, screening and advice";

/** Group label for a mixed sheet, or null when the sheet keeps another layout. Call with the effective (owner-edited) sheet. */
export function mixedGroup(p: MasterSource): string | null {
  const title = p.presentation || p.title || "";
  if (NOT_MIXED.has(p.number) || KEEP_ORIGINAL.has(p.number) || p.mentalHealthAssessment || usesMasterTemplate(p)) return null;
  const listed = LISTED.get(p.number);
  if (listed) return listed;
  if (classifyPresentation(p) !== "B" || SAFEGUARDING.test(title) || adminKind(p.number, title) === "safeguarding") return null;
  return SEMI_CLINICAL_GROUP;
}
export const isMixedSheet = (p: MasterSource) => mixedGroup(p) !== null;
