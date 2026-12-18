/**
 * Step 8 / Step 9 split (owner, 18 Dec 2026). Step 8 "Immediate and Office Investigations" holds tests whose
 * result is available at the bedside or in the practice; Step 9 "Further Investigations and Risk Stratification"
 * holds laboratory, imaging and specialist or hospital tests plus the risk assessment. Rows are moved, never copied
 * or rewritten; names the rules do not recognise go to Step 9 and are listed by scripts/audit-step8-9.mjs.
 */
export const STEP8_TITLE = "Immediate and Office Investigations";
export const STEP9_TITLE = "Further Investigations and Risk Stratification";

export type InvestigationRow = { test: string; detail: string; positive?: string };
export type TestPlace = "office" | "further";

/** Always a laboratory, imaging, specialist or hospital test, even when an office word also appears. */
const FURTHER = /bronchial provocation|provocative testing|rhythm monitoring|specialist dilated peripheral retinal examination|holter|ambulatory|24[- ]hour|event monitor|loop recorder|stress|exercise (ecg|test)|echocardio|angiogra|tomogra|\bct\b|\bmri\b|magnetic|x-?ray|radiogra|\bcxr\b|\bctpa\b|\bv\/q\b|radiolog|ultraso|imaging|\bscan|doppler|nuclear|scintigra|\bdexa\b|densitometry|mammogra|endoscop|gastroscop|colonoscop|cystoscop|bronchoscop|laryngoscop|nasendoscop|colposcop|hysteroscop|biops|histolog|histopath|cytolog|culture|serolog|\bpcr\b|polymerase|microbiolog|patholog|\bbloods?\b|blood (test|count|film|examination|gas)|serum|plasma|\bfbc\b|\bfbe\b|\buec\b|\blfts?\b|\btfts?\b|\bcrp\b|\besr\b|hba1c|troponin|d-dimer|lipid|ferritin|iron stud|thyroid|hormone|renal function|liver function|electrolyte|creatin|coagul|\binr\b|vitamin|\bb12\b|folate|antibod|genetic|karyotyp|tumour marker|drug level|toxicolog|drug screen|drug test|semen|faecal|stool|sputum|lumbar puncture|aspirat|nerve conduction|electromyogra|\bemg\b|electroencephal|\beeg\b|polysomnogra|sleep study|formal audiolog|patch test|specialist|laborator|\bmsu\b|mid-?stream|screening test|sti (screen|test)|cervical screening|swab|scraping/i;
/** Result available at the bedside or in the practice during the consultation. */
const OFFICE = /\becg\b|electrocardiogra|12-?lead|pulse oximetry|oximetry|spo2|vital signs|observations|blood pressure|temperature|capillary|finger-?prick|bedside|point[- ]of[- ]care|\bbgl\b|blood glucose|glucometer|ketone|urinalysis|dipstick|urine pregnancy|pregnancy test|peak (expiratory )?flow|spirometry|visual acuity|fluorescein|dermoscop|dermatoscop|wood'?s lamp|otoscop|tympanometry|audiometry|tuning fork|ankle[- ]brachial|bladder scan|rapid antigen|breath alcohol|weight|body mass index|\bbmi\b|waist|growth chart|monofilament|questionnaire|screening tool|cognitive screen|\bscale\b|\bscore\b|symptom diary|sleep diary|clinical (assessment|diagnosis|tests?|investigations)|capacity assessment|functional assessment|mental health (screening|assessment)|psychological screening|medication (reconciliation|review)|medicine review|record review/i;
/** Office tests named together with a laboratory test still count as office when the office test comes first. */
const OFFICE_FIRST = /^(12-?lead |resting )?(ecg|electrocardiogra)|^(urinalysis|urine dipstick|pulse oximetry|bedside|point[- ]of[- ]care|capillary|spirometry|peak)/i;

export function placeOfTest(test: string): TestPlace {
  const name = test.trim();
  if (/^(blood pressure and observations|vital sign interpretation|clinical examination and review|usually clinical|wood[’\']s light examination|minor starch[- ]iodine test|bedside ultrasound|scat6 \/ child scat6|scat6 \/ crt6|ottawa ankle\/knee rules|ottawa knee rule|bladder scan \(post-void residual\)|retinal photography|tonometry \(gp\/optom\)|point[- ]of[- ]care bgl and blood ketones|vaginal ph|voiding diary|elbow extension test|ottawa (ankle|knee) rules|capillary (blood )?glucose|finger-?prick glucose|point[- ]of[- ]care glucose|bladder scan|urine pregnancy test|urine (beta[- ]?)?hcg|urine dipstick|urinalysis|post[- ]void residual(?: \(pvr\))?|bladder diary|blood glucose log|headache diary(?: \(.*\))?|comprehensive headache diary|validated scales|covid-19 rat|abi \/ tbi|(?:child )?scat6)$/i.test(name)) return "office";
  if (FURTHER.test(name)) return "further";
  if (OFFICE_FIRST.test(name)) return "office";
  return OFFICE.test(name) ? "office" : "further";
}
/** True when neither rule set recognises the name, so the row sits in Step 9 by default and needs a human look. */
export const isUnrecognisedTest = (test: string) => { const name = test.trim(); return !OFFICE_FIRST.test(name) && !FURTHER.test(name) && !OFFICE.test(name); };

export function splitInvestigations<T extends { test: string }>(rows: readonly T[] | undefined): { office: T[]; further: T[] } {
  const office: T[] = [], further: T[] = [];
  for (const r of Array.isArray(rows) ? rows : []) if (r && typeof r.test === "string") (placeOfTest(r.test) === "office" ? office : further).push(r);
  return { office, further };
}
const ECG_NAME = /\becg\b|electrocardiogra/i;
export const isEcgTest = (test: string) => ECG_NAME.test(test) && placeOfTest(test) === "office";

/** ECG tracings belong in Step 8 only when the sheet itself calls for an ECG: an ECG row, ECG findings or named patterns. */
export function ecgIndicated(p: { investigations?: readonly { test: string }[]; positiveFindings?: { ecg?: unknown[] } | null; ecgPatterns?: unknown[] }): boolean {
  return !!(p.positiveFindings?.ecg?.length || p.ecgPatterns?.length || (Array.isArray(p.investigations) ? p.investigations : []).some((r) => r && typeof r.test === "string" && isEcgTest(r.test)));
}

/** Cardiac risk scores must not appear on sheets that have no cardiac content. */
const CARDIAC_TOOL = /\bheart score\b|\btimi\b|\bgrace\b|\bedacs\b|cha2ds2|has-?bled/i;
const CARDIAC_SHEET = /chest|heart|cardi|angina|palpit|coronary|fibrillation|arrhythm|anticoag|stroke|tia\b|syncop|collapse|breath|dyspn/i;
export const misplacedCardiacTool = (toolName: string | undefined, title: string) => !!toolName && CARDIAC_TOOL.test(toolName) && !CARDIAC_SHEET.test(title);

export type RiskBand = { band: "High" | "Intermediate" | "Low"; when: string; action: string };
/** Non-score risk assessment for clinical sheets without a validated tool: it points to the sheet's own steps and invents no thresholds. */
export const CLINICAL_RISK_BANDS: RiskBand[] = [
  { band: "High", when: "Any emergency feature in Step 1, or an unstable or rapidly worsening patient.", action: "Act as in Step 1B now. Do not wait for office or laboratory tests before urgent escalation." },
  { band: "Intermediate", when: "Stable, but a serious diagnosis is still possible or important results are abnormal.", action: "Determine urgency using the presentation-specific pathway; emergency referral may still be required. Do not delay escalation for tests." },
  { band: "Low", when: "Only after clinical assessment has reasonably excluded time-critical causes.", action: "Use presentation-specific management, follow-up and safety-netting. Normal office tests alone do not establish low risk." },
];

/** ECG decision guidance for Step 8. Display even if no original tracing is present; never invent one. */
export function ecgContext(title: string, chapter = ""): string | undefined {
  const s = title.toLowerCase();
  if (/cardiac arrest|pulseless|not breathing|ventricular fibrillation/.test(s)) return "During cardiac arrest, follow ANZCOR resuscitation and use AED/monitor rhythm analysis without delaying CPR or defibrillation. Obtain a 12-lead ECG after return of spontaneous circulation when feasible.";
  if (/food poisoning|foodborne illness|food-borne illness/.test(s)) return "ECG if severe illness, suspected electrolyte disturbance, syncope, arrhythmia or cardiotoxic exposure; not routinely for uncomplicated gastroenteritis.";
  if (/poison|overdose|toxic ingestion|drug toxicity|intoxication|toxic exposure|envenom|carbon monoxide/.test(s)) return "Obtain a 12-lead ECG promptly in suspected clinically significant poisoning or overdose; assess rate, rhythm, PR, QRS and QTc. Repeat ECG and use continuous cardiac monitoring when indicated by the substance, symptoms or abnormalities. Do not delay resuscitation or transfer; seek Poisons Information Centre advice (Australia: 13 11 26).";
  if (/electrolyte|hyperkal|hypokal|hypercal|hypocal|hypermag|hypomag|hypernatr|hyponatr|potassium|magnesium|sodium (is )?(low|high)|low sodium|high sodium/.test(s)) return "Obtain ECG promptly for clinically important or symptomatic electrolyte disturbances, especially potassium, calcium or magnesium disorders. Monitor rhythm if severe or ECG abnormal; normal ECG does not exclude dangerous electrolyte derangement.";
  if (/chest (pain|tightness|pressure|discomfort|heaviness)|angina|palpitat|arrhythm|heart (attack|failure)|acute coronary|myocardial infarct/.test(s)) return "12-lead ECG promptly when acute cardiac disease is suspected. Consider serial ECGs and cardiac monitoring according to findings and urgency. A normal initial ECG does not rule out acute coronary syndrome; do not delay emergency transfer.";
  // Stroke Foundation Emergency Department Clinical Guidelines Summary (June 2025) and NSW ACI First Seizure in Adults.
  if (/stroke|\btia\b|one side of my body suddenly|brief episode of weakness, numbness or speech trouble/.test(s)) return "For suspected stroke/TIA, ECG is part of cardiac assessment (including detecting atrial fibrillation), but must not delay immediate escalation or time-critical imaging and treatment. For TIA obtain ECG during initial assessment and consider prolonged monitoring as indicated.";
  if (/seizure|\bfit\b/.test(s)) return "In first suspected seizure or unexplained transient loss of consciousness obtain a 12-lead ECG when feasible, assessing rhythm and QT interval; consider a cardiac mimic. Do not delay emergency treatment. Routine repeat ECG is not required for every stable known seizure.";
  if (/collapse|syncope|faint|presyncope|pre-syncope|unconscious|blackout|los[st] (of )?consciousness|dizz|vertigo|light.head|shortness of breath|breathless|dyspn/.test(s)) return "Include ECG in immediate assessment when syncope, cardiac cause, unexplained acute breathlessness, haemodynamic compromise or arrhythmia is possible. Consider monitoring if high risk; do not delay ABCDE or emergency transfer. ECG need not be routine for a clear benign non-cardiac cause.";
  if (/kidney.*(not working|abnormal|reduced urine|disease)|renal (failure|impairment)|muscle cramps|anabolic steroids/.test(s)) return "Include ECG when clinically significant electrolyte disturbance, arrhythmia, cardiac symptoms or relevant drug toxicity is suspected; do not delay urgent treatment or escalation. ECG is not routine for a stable uncomplicated review.";
  if (/heat illness|exercising in hot weather|dehydration after training|overactive thyroid|thyroid (is )?overactive|thyrotoxicosis|hyperthyroid|heat intolerance|adrenal problem|tremor.*thyroid/.test(s)) return "Consider ECG for tachycardia, palpitations, suspected arrhythmia, significant electrolyte disturbance or clinically concerning cardiac symptoms; do not delay emergency assessment. No routine ECG is required for an uncomplicated stable non-cardiac presentation.";
  if (/jaw pain|facial flushing|excessive sweating/.test(s)) return "ECG if cardiac ischaemia, arrhythmia, syncope or other cardiac cause is suspected. For uncomplicated mechanical jaw symptoms, benign flushing or primary hyperhidrosis, routine ECG is not required; do not delay emergency assessment when acute cardiac disease is possible.";
  if (/cardiovascular|circulatory/i.test(chapter)) return "Include ECG assessment: obtain a 12-lead ECG for suspected cardiac symptoms, arrhythmia or relevant clinical indication. For uncomplicated peripheral vascular complaints or asymptomatic risk review, perform ECG only when indicated; do not use a routine ECG to exclude cardiovascular disease.";
  return undefined;
}
