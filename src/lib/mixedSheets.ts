/** Mixed clinical + administrative sheets (owner, 21 Dec 2026): a targeted clinical assessment tied to a document, clearance or eligibility decision. They render via MixedSheet from their own fields. */
import { classifyPresentation } from "./presentationClassification";
import { KEEP_ORIGINAL } from "./keepOriginal";
import { adminKind, SAFEGUARDING } from "./nonClinical";
import { usesMasterTemplate, type MasterSource } from "./masterTemplate";
import { assessmentGroup } from "./assessmentVisits";
import { workKind, WORK_GROUP } from "./workInjury";

/** Hand-checked catalogue numbers by group. Ethical dilemmas about certificates or reports are deliberately not listed; safeguarding sheets form their own group below. */
export const MIXED_GROUPS: Record<string, readonly number[]> = {
  "Driving and transport licence medical": [2589, 2956],
  "Aviation, diving and safety-critical work medical": [651, 652, 657, 665, 685],
  "Workers compensation and work injury": [521, 527, 528, 1247, 1405, 1407, 1410, 1411, 2632],
  "Fitness for work and pre-employment assessment": [523, 540, 543, 1000, 1014, 1175, 1403, 1420, 1863],
  "Centrelink, disability and carer evidence": [1003, 1004, 1011, 1025, 1401, 1402, 1423, 1424, 2590, 2591],
  "Insurance, superannuation and compensation medical": [529, 1412, 1413, 1414, 1415, 1416, 1418, 1419, 2593],
  "Certificate tied to a clinical assessment": [520, 1212, 1404, 1406, 1408, 1409, 1417, 1421, 1422, 2755, 2821],
};
/** Domestic and family violence and safeguarding sheets (owner, 21 Dec 2026): they need the physical and mental state examination shown, so they use the three-part layout with safety first. */
export const SAFEGUARDING_GROUP = "Domestic, family violence and safeguarding assessment";
/** Safeguarding by content although the title does not say so. */
const SAFEGUARDING_LISTED: ReadonlySet<number> = new Set([1676]);
const LISTED = new Map(Object.entries(MIXED_GROUPS).flatMap(([g, ns]) => ns.map((n) => [n, g] as const)));
export const SEMI_CLINICAL_GROUP = "Assessment, screening and advice";

/** Group label for a mixed sheet, or null when the sheet keeps another layout. Call with the effective (owner-edited) sheet. */
export function mixedGroup(p: MasterSource): string | null {
  const title = p.presentation || p.title || "";
  if (KEEP_ORIGINAL.has(p.number) || p.mentalHealthAssessment || usesMasterTemplate(p)) return null;
  const work = workKind(p.number);
  if (work && work !== "initial") return WORK_GROUP[work];
  const listed = LISTED.get(p.number) ?? assessmentGroup(p.number);
  if (listed) return listed;
  if (classifyPresentation(p) !== "B") return null;
  if (SAFEGUARDING_LISTED.has(p.number) || SAFEGUARDING.test(title) || adminKind(p.number, title) === "safeguarding") return SAFEGUARDING_GROUP;
  return SEMI_CLINICAL_GROUP;
}
export const isMixedSheet = (p: MasterSource) => mixedGroup(p) !== null;
