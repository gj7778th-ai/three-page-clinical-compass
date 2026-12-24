import { presentationChapters } from "./chapters";
/** Shared clinical Steps 5–9. Partition source rows without changing their words or objects. */
export const STEP5_TITLE = "Immediate & Bedside Office Tests";
export const STEP6_TITLE = "Clinical Risk Stratification & Scoring Tools";
export const STEP7_TITLE = "Further Investigations & Outpatient Workup";
export const STEP8_TITLE = "Pathology – Positive Results & Diagnostic Cutoffs";
export const STEP9_TITLE = "Imaging – Positive Signs & Radiological Findings";
export const INVESTIGATION_STEPS = [5, 6, 7, 8, 9] as const;
export const FURTHER_SETTING_NOTE = "Includes urgent hospital and specialist investigations when indicated. Follow the urgency stated below; do not delay emergency escalation for office tests or an outpatient appointment.";
export const RISK_SETTING_NOTE = "Use each tool only in its intended population and setting, with all required results available. A score does not replace emergency assessment or exclude serious illness by itself.";
export type InvestigationRow = { test: string; detail: string; positive?: string };
export type TestPlace = "office" | "further" | "assessment";

/** Always a laboratory, imaging, specialist or hospital test, even when an office word also appears. */
const FURTHER = /holter|ambulatory|24[- ]hour|event monitor|loop recorder|stress|exercise (ecg|test)|echocardio|angiogra|tomogra|\bct\b|\bmri\b|magnetic|x-?ray|radiogra|radiolog|ultraso|imaging|\bscan|doppler|nuclear|scintigra|\bdexa\b|densitometry|mammogra|endoscop|gastroscop|colonoscop|cystoscop|bronchoscop|laryngoscop|nasendoscop|colposcop|hysteroscop|biops|histolog|histopath|cytolog|culture|serolog|\bpcr\b|polymerase|microbiolog|patholog|\bbloods\b|blood (test|count|film|examination|gas)|serum|plasma|\bfbc\b|\bfbe\b|\buec\b|\blfts?\b|\btfts?\b|\bcrp\b|\besr\b|hba1c|troponin|d-dimer|lipid|ferritin|iron stud|thyroid|hormone|renal function|liver function|electrolyte|creatin|coagul|\binr\b|vitamin|\bb12\b|folate|antibod|genetic|karyotyp|tumour marker|drug level|toxicolog|drug screen|drug test|semen|faecal|stool|sputum|lumbar puncture|aspirat|nerve conduction|electromyogra|\bemg\b|electroencephal|\beeg\b|polysomnogra|sleep study|formal audiolog|patch test|specialist|laborator|\bmsu\b|mid-?stream|screening test|sti (screen|test)|cervical screening|swab|scraping/i;
/** Result available at the bedside or in the practice during the consultation. */
const OFFICE = /\becg\b|electrocardiogra|12-?lead|pulse oximetry|oximetry|spo2|vital signs|observations|blood pressure|temperature|capillary|finger-?prick|bedside|point[- ]of[- ]care|\bbgl\b|blood glucose|glucometer|ketone|urinalysis|dipstick|urine pregnancy|pregnancy test|peak (expiratory )?flow|spirometry|visual acuity|fluorescein|dermoscop|dermatoscop|wood'?s lamp|otoscop|tympanometry|audiometry|tuning fork|ankle[- ]brachial|bladder scan|rapid antigen|breath alcohol|weight|body mass index|\bbmi\b|waist|growth chart|monofilament|questionnaire|screening tool|cognitive screen|\bscale\b|\bscore\b|symptom diary|sleep diary|clinical (assessment|diagnosis|tests?|investigations)|capacity assessment|functional assessment|mental health (screening|assessment)|psychological screening|medication (reconciliation|review)|medicine review|record review/i;
/** Explicit bedside ultrasound differs from formal imaging; no equipment or operator availability is implied. */
const BEDSIDE_IMAGING = /\bpocus\b|point[- ]of[- ]care ultrasound|bedside (?:aortic |abdominal |lung |cardiac )?(?:ultrasound|scan)|\bfast\b.*(?:scan|ultrasound)|bladder scan/i;
const ASSESSMENT = /questionnaire|screening tool|cognitive screen|\bscale\b|\bscore\b|capacity assessment|functional assessment|mental health (screening|assessment)|psychological screening/i;
const nameOf = (test: string) => test.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
const EXPLICIT_OFFICE = /point[- ]of[- ]care|\bpoct\b|\bpocus\b|\bbedside\b|\bcapillary\b|finger[- ]?prick/i;
const FORMAL = /holter|ambulatory|stress|exercise (?:ecg|test)|angiogra|tomogra|\bct\b|\bmri\b|radiogra|x-?ray|biops|histolog|culture|laborator|specialist/i;
const COMBINED = /\band\b|\+|;/i;
export function placeOfTest(test: string): TestPlace {
  const name = nameOf(test);
  if (EXPLICIT_OFFICE.test(test) && !FORMAL.test(name) && !COMBINED.test(name)) return "office";
  if (ASSESSMENT.test(name) && !FURTHER.test(name)) return "assessment";
  if (BEDSIDE_IMAGING.test(name) && !/\band\b|\+|;/i.test(name)) return "office";
  if (FURTHER.test(name)) return "further";
  return OFFICE.test(name) ? "office" : "further";
}
/** Combined or unrecognised names require review; source rows remain intact in the further-test section. */
export const isUnrecognisedTest = (test: string) => { const name = nameOf(test); return !EXPLICIT_OFFICE.test(test) && !BEDSIDE_IMAGING.test(name) && !FURTHER.test(name) && !OFFICE.test(name) && !ASSESSMENT.test(name); };
export const isAmbiguousTest = (test: string) => /\band\b|\+|;/i.test(nameOf(test)) && OFFICE.test(nameOf(test)) && FURTHER.test(nameOf(test));
export function splitInvestigations<T extends { test: string }>(rows: readonly T[] | undefined): { office: T[]; further: T[]; assessments: T[] } {
  const office: T[] = [], further: T[] = [], assessments: T[] = [];
  for (const r of rows ?? []) if (r && typeof r.test === "string") {
    const place = placeOfTest(r.test);
    (place === "assessment" ? assessments : place === "office" ? office : further).push(r);
  }
  return { office, further, assessments };
}
const ECG_NAME = /\becg\b|electrocardiogra/i;
export const isEcgTest = (test: string) => ECG_NAME.test(test) && placeOfTest(test) === "office";

/** Owner 23 Dec 2026: an ECG belongs only on very unwell, chest pain and cardiac rhythm, fainting and collapse, poisoning and overdose or toxicity, drowning, hypothermia and hyperthermia, and electrolyte sheets. */
const ECG_TOPIC = /chest (pain|tight|discomfort|pressure)|angina|heart attack|myocard|coronary|palpitat|arrhythm|fibrillat|\bflutter|tachycardi|bradycardi|heart (block|rate|beat|rhythm|racing|flutter|failure)|heart beats|irregular (pulse|heart)|racing heart|pacemaker|faint|syncop|collaps|black(ed|ing)?[ -]?out|passed out|loss of consciousness|unconscious(?! bias)|unresponsive|cardiac arrest|\bshock\b|very (unwell|ill|sick)|seriously (unwell|ill)|critically (unwell|ill)|poison|overdos|\btoxic|envenom|drown|submersion|hypotherm|hypertherm|heat ?stroke|heat exhaustion|heat illness|electrolyte|blood salts|potassium|hyperkal|hypokal|\bsodium\b|hyponatr|hypernatr|\bcalcium\b|hypercalc|hypocalc|magnesium|electric(al)? (shock|injur)|lightning/i;
export const isEcgTopic = (title: string | undefined) => !!title && ECG_TOPIC.test(title);

/** Owner 24 Dec 2026: every sheet in the Cardiovascular System chapter shows the ECG that fits its symptom; membership comes from the chapter list, not title words. */
const CARDIOVASCULAR = new Set((presentationChapters.find((c) => c.name === "Cardiovascular System")?.items ?? []).map((i) => i.n));
export const isCardiovascularSheet = (n: number | undefined) => n !== undefined && CARDIOVASCULAR.has(n);

/** ECG tracings show in Step 5 on an ECG topic or a Cardiovascular chapter sheet whose sheet itself holds ECG content: an ECG row, ECG findings or named patterns. Sheet text is never deleted; an ECG test row stays in the test table. */
export function ecgIndicated(p: { number?: number; title?: string; investigations?: readonly { test: string }[]; positiveFindings?: { ecg?: unknown[] } | null; ecgPatterns?: unknown[] }): boolean {
  if (!isEcgTopic(p.title) && !isCardiovascularSheet(p.number)) return false;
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
  { band: "Intermediate", when: "Stable, but a not-to-be-missed diagnosis in Step 11 is not yet excluded, or a Step 5 result is abnormal.", action: "Arrange the indicated further investigations the same day or discuss with the relevant service; set a definite review time." },
  { band: "Low", when: "Well, no emergency features and no worrying office findings.", action: "Investigate only as indicated, review as planned and give the Step 18 safety-net advice." },
];
