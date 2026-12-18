/**
 * Shared presentation investigation architecture (owner, 18 Dec 2026).
 * Step 5 = immediate / bedside office tests; Step 6 = clinical risk stratification;
 * Step 7 = formal investigations and outpatient workup; Step 8 = pathology interpretation;
 * Step 9 = imaging interpretation. This module classifies investigation orders only:
 * office tests remain in Step 5 and formal pathology/imaging orders remain in Step 7.
 */
export const STEP5_TITLE = "Immediate & Bedside Office Tests";
export const STEP6_TITLE = "Clinical Risk Stratification & Scoring Tools";
export const STEP7_TITLE = "Further Investigations & Outpatient Workup";
export const STEP8_TITLE = "Pathology – Positive Results & Diagnostic Cut-offs";
export const STEP9_TITLE = "Imaging – Positive Signs & Radiological Findings";

export type InvestigationRow = { test: string; detail: string; positive?: string };
export type TestPlace = "office" | "further";

/** Always a laboratory, imaging, specialist or hospital test, even when an office word also appears. */
const FURTHER = /holter|ambulatory|24[- ]hour|event monitor|loop recorder|stress|exercise (ecg|test)|echocardio|angiogra|tomogra|\bct\b|\bmri\b|magnetic|x-?ray|radiogra|radiolog|ultraso|imaging|\bscan|doppler|nuclear|scintigra|\bdexa\b|densitometry|mammogra|endoscop|gastroscop|colonoscop|cystoscop|bronchoscop|laryngoscop|nasendoscop|colposcop|hysteroscop|biops|histolog|histopath|cytolog|culture|serolog|\bpcr\b|polymerase|microbiolog|patholog|\bbloods?\b|blood (test|count|film|examination|gas)|serum|plasma|\bfbc\b|\bfbe\b|\buec\b|\blfts?\b|\btfts?\b|\bcrp\b|\besr\b|hba1c|troponin|d-dimer|lipid|ferritin|iron stud|thyroid|hormone|renal function|liver function|electrolyte|creatin|coagul|\binr\b|vitamin|\bb12\b|folate|antibod|genetic|karyotyp|tumour marker|drug level|toxicolog|drug screen|drug test|semen|faecal|stool|sputum|lumbar puncture|aspirat|nerve conduction|electromyogra|\bemg\b|electroencephal|\beeg\b|polysomnogra|sleep study|formal audiolog|patch test|specialist|laborator|\bmsu\b|mid-?stream|screening test|sti (screen|test)|cervical screening|swab|scraping/i;
/** Result available at the bedside or in the practice during the consultation. */
const OFFICE = /\becg\b|electrocardiogra|12-?lead|pulse oximetry|oximetry|spo2|vital signs|observations|blood pressure|temperature|capillary|finger-?prick|bedside|point[- ]of[- ]care|\bbgl\b|blood glucose|glucometer|ketone|urinalysis|dipstick|urine pregnancy|pregnancy test|peak (expiratory )?flow|spirometry|visual acuity|fluorescein|dermoscop|dermatoscop|wood'?s lamp|otoscop|tympanometry|audiometry|tuning fork|ankle[- ]brachial|bladder scan|rapid antigen|breath alcohol|weight|body mass index|\bbmi\b|waist|growth chart|monofilament|questionnaire|screening tool|cognitive screen|\bscale\b|\bscore\b|symptom diary|sleep diary|clinical (assessment|diagnosis|tests?|investigations)|capacity assessment|functional assessment|mental health (screening|assessment)|psychological screening|medication (reconciliation|review)|medicine review|record review/i;
/** A combined row containing any formal pathology or imaging order belongs in Step 7; separate the bedside test into its own row to keep Step 5 accurate. */
const OFFICE_FIRST = /^(12-?lead |resting )?(ecg|electrocardiogra)|^(urinalysis|urine dipstick|pulse oximetry|bedside|point[- ]of[- ]care|capillary|spirometry|peak)/i;

export function placeOfTest(test: string): TestPlace {
  const name = test.replace(/\s*\(.*$/, "");
  if (/^bedside\s+POCUS\b|^point[- ]of[- ]care\s+ultrasound\b/i.test(name)) return "office";
  if (OFFICE_FIRST.test(name) && !FURTHER.test(name) && !/holter|ambulatory|stress|exercise/i.test(name)) return "office";
  if (FURTHER.test(name)) return "further";
  return OFFICE.test(name) ? "office" : "further";
}
/** True when neither rule set recognises the name, so the row sits in Step 9 by default and needs a human look. */
export const isUnrecognisedTest = (test: string) => { const name = test.replace(/\s*\(.*$/, ""); return !OFFICE_FIRST.test(name) && !FURTHER.test(name) && !OFFICE.test(name); };

export function splitInvestigations<T extends { test: string }>(rows: readonly T[] | undefined): { office: T[]; further: T[] } {
  const office: T[] = [], further: T[] = [];
  for (const r of rows ?? []) if (r && typeof r.test === "string") (placeOfTest(r.test) === "office" ? office : further).push(r);
  return { office, further };
}
const ECG_NAME = /\becg\b|electrocardiogra/i;
export const isEcgTest = (test: string) => ECG_NAME.test(test) && placeOfTest(test) === "office";

/** ECG tracings belong in Step 8 only when the sheet itself calls for an ECG: an ECG row, ECG findings or named patterns. */
export function ecgIndicated(p: { investigations?: readonly { test: string }[]; positiveFindings?: { ecg?: unknown[] } | null; ecgPatterns?: unknown[] }): boolean {
  return !!(p.positiveFindings?.ecg?.length || p.ecgPatterns?.length || (p.investigations ?? []).some((r) => r && typeof r.test === "string" && isEcgTest(r.test)));
}

/** Cardiac risk scores must not appear on sheets that have no cardiac content. */
const CARDIAC_TOOL = /\bheart score\b|\btimi\b|\bgrace\b|\bedacs\b|cha2ds2|has-?bled/i;
const CARDIAC_SHEET = /chest|heart|cardi|angina|palpit|coronary|fibrillation|arrhythm|anticoag|stroke|tia\b|syncop|collapse|breath|dyspn/i;
export const misplacedCardiacTool = (toolName: string | undefined, title: string) => !!toolName && CARDIAC_TOOL.test(toolName) && !CARDIAC_SHEET.test(title);

export type RiskBand = { band: "High" | "Intermediate" | "Low"; when: string; action: string };
/** Non-score risk assessment for clinical sheets without a validated tool: it points to the sheet's own steps and invents no thresholds. */
export const CLINICAL_RISK_BANDS: RiskBand[] = [
  { band: "High", when: "Any emergency feature in Step 1, or an unstable or rapidly worsening patient.", action: "Act as in Step 1B now. Do not wait for office or laboratory tests before urgent escalation." },
  { band: "Intermediate", when: "Stable, but a not-to-be-missed diagnosis in Step 11 is not yet excluded, or a Step 8 result is abnormal.", action: "Arrange the indicated further investigations the same day or discuss with the relevant service; set a definite review time." },
  { band: "Low", when: "Well, no emergency features and no worrying office findings.", action: "Investigate only as indicated, review as planned and give the Step 18 safety-net advice." },
];
