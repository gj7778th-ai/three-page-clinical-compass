/**
 * Assessment-type visits (owner, 23 Dec 2026): the patient has come for an assessment, clearance or advice,
 * not with a symptom ("Doctor, I have come for a travel medical assessment"). They use the assessment layout
 * (MixedSheet) from their own fields, never the symptom layout. Hand-checked catalogue numbers; symptom
 * presentations in the same chapters (fever after travel, pain after diving) are deliberately not listed.
 */
export const ASSESSMENT_GROUPS: Record<string, readonly number[]> = {
  "Travel health assessment and advice": [602, 607, 608, 609, 611, 612, 613, 614, 615, 616, 686, 695, 696, 697, 699, 1349, 1522, 1523],
  "Vaccination assessment and advice": [490, 539, 603, 604, 605, 748, 1200, 1550],
  "Fitness to fly and aviation medical assessment": [628, 629, 632, 644, 645, 646, 647, 648, 649, 654, 655, 661, 662, 663],
  "Diving medical assessment": [666, 667, 668, 683, 684],
  "Occupational, sport and activity medical assessment": [531, 541, 542, 544, 546, 549, 700, 702, 976, 988, 1162, 1163, 1193, 2713],
  "Health assessment": [893, 991, 1196, 1197, 1252, 1262, 1601, 1623, 1625],
  "Functional, mobility and support assessment": [742, 743, 1005, 1007, 1008, 1010, 1020, 1048],
};
const BY_NUMBER = new Map(Object.entries(ASSESSMENT_GROUPS).flatMap(([g, ns]) => ns.map((n) => [n, g] as const)));
export const assessmentGroup = (n: number): string | null => BY_NUMBER.get(n) ?? null;
export const isAssessmentVisit = (n: number): boolean => BY_NUMBER.has(n);
