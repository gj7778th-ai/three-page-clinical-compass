import { sentences } from './caseMaterials';
import { concealLine } from './concealDiagnosis';

/** Standard Patient Summary table (owner, 25 Dec 2026). Every cell is the case's own wording; nothing is added. */
export const SUMMARY_LABELS = ['Patient', 'Setting', 'Presenting complaint', 'Relevant history', 'Medicines', 'Allergies', 'Examination findings', 'Investigation results', 'Other'] as const;
export type SummaryLabel = (typeof SUMMARY_LABELS)[number];
export type SummaryRow = { label: SummaryLabel; value: string; stated: boolean };
export const NOT_STATED = 'Not stated in this case';

const SECRET = /role[- ]?player|(?<![a-z])actor(?![a-z])|simulated patient|examiner|do not (volunteer|reveal)|if asked|marking|model answer/i;
const W = (re: string) => new RegExp(`(?<![A-Za-z])(?:${re})(?![A-Za-z])`, 'i');
const TEST = W('FBC|UEC|U&E|eGFR|creatinine|HbA1c|LFTs?|TSH|CRP|ESR|troponin|lipids?|cholesterol|urinalysis|urine dipstick|ACR|INR|ferritin|haemoglobin|Hb|BGL|glucose|ketones|PSA|D-dimer|pathology|biopsy|histology|swab|culture|spirometry|ECG|electrocardiogram|x-?ray|CXR|CT|CTPA|MRI|ultrasound|echocardiogram|DEXA|mammogram|imaging|radiograph|blood tests?|bloods|stool test\\w*|test results?|mmol/L|µmol/L|g/L');
const RESULT = /\d|\b(normal|abnormal|positive|negative|shows?|showed|reveals?|confirm\w*|elevated|raised|low|unremarkable|result\w*)\b/i;
const OBS = W('BP|blood pressure|HR|heart rate|pulse|RR|respiratory rate|SpO2|oxygen saturation|sats?|temp|temperature|BMI|GCS|weight|height|peak flow');
const EXAM = W('on examination|O/E|examination (shows|reveals|finds|is)|afebrile|febrile|tender\\w*|guarding|auscultat\\w*|palpat\\w*|looks (well|unwell|pale|distressed)|appears (well|unwell|pale|distressed)|alert and orient\\w*|capillary refill|oedema|rash is|murmur|wheeze|crackles|mental state examination');
const ROWS: [SummaryLabel, (s: string) => boolean][] = [
  ['Allergies', (s) => W('allerg\\w*|NKDA|anaphyla\\w* to').test(s)],
  ['Investigation results', (s) => TEST.test(s) && RESULT.test(s)],
  ['Examination findings', (s) => (OBS.test(s) && /\d/.test(s)) || EXAM.test(s)],
  ['Medicines', (s) => W('medications?|medicines?|takes|taking|prescribed|inhaler|tablets?|insulin|\\d+ ?(?:mg|mcg|microgram|units)').test(s)],
  ['Presenting complaint', (s) => W('presents?|presenting|presented|complain\\w*|attends?|attended|comes in|came in|brought in|requests?|requesting|reports?|reporting|consults?|is seen|concerned about|worried about|asks? (you )?(for|about)|wants').test(s)],
  ['Relevant history', (s) => W('history|past|previous\\w*|diagnosed|known|family|mother|father|smok\\w*|alcohol|drinks?|lives?|works?|occupation|retired|pregnan\\w*|gravida|married|partner|wife|husband|children|immunis\\w*|surgery|operation').test(s)],
  ['Setting', (s) => W('rural|remote|clinic|general practice|practice|hospital|emergency department|telehealth|home visit|aged care|nursing home|community|you are (a|an|the)|retrieval|km away').test(s)],
];
const PATIENT = /(?:\b[A-Z][a-z]+(?: [A-Z][a-z]+)?,? (?:is )?an? )?\b\d+[- ](?:year|month|week|day)s?[- ]old(?: (?:[A-Za-z-]+ )?(?:man|woman|boy|girl|male|female|child|infant|baby|gentleman|lady)\b| (?!(?:with|who|presents?|attends?|is|has|comes|reports?|complains?|and|on|in|at)\b)[a-z-]+(?= (?:with|who|presents?|attends?|is|has|comes|reports?|complains?)\b|[,.]))?/;
/** "Alan Mercer, 67, retired electrician": name then age. */
const PATIENT_NAME = /\b[A-Z][a-z]+(?: [A-Z][a-z]+)?,? (?:aged )?\d{1,3}(?=[,.]|\s(?:years|yo)\b)/;
const SETTING_LEAD = /^([A-Z][A-Za-z' -]{3,48}(?:clinic|hospital|practice|unit|service|centre|department|facility|station|community|home|ward)): /;
const SETTING_BIT = /\b(?:an?|the) ((?:(?:small|large|outer[- ]metropolitan|metropolitan|regional|rural|remote|urban|suburban|coastal|inner[- ]city|Aboriginal|community|solo|group|after[- ]hours|bulk[- ]billing) )*(?:general practice|medical cent(?:re|er)|clinic|hospital|emergency department|health service|aged care (?:facility|home)|nursing home|telehealth (?:consult\w*|appointment)))\b/i;

/** Sorts the case's own sentences into the standard rows. A sentence lands in one row; the Patient cell is the age-and-sex phrase. */
export function summaryRows(text: string, concealTitle?: string): SummaryRow[] {
  const cells = new Map<SummaryLabel, string[]>(SUMMARY_LABELS.map((l) => [l, []]));
  const add = (label: SummaryLabel, value: string) => { const list = cells.get(label)!; if (value && !list.includes(value)) list.push(value); };
  const lines = sentences(text).flatMap((s) => s.split(/;\s+/)).map((s) => s.trim()).filter((s) => s && !s.endsWith('?') && !SECRET.test(s));
  for (const s of lines) {
    const who = s.match(PATIENT)?.[0] ?? s.match(PATIENT_NAME)?.[0];
    if (who && !cells.get('Patient')!.length) add('Patient', who.replace(/^[a-z]/, (c) => c.toUpperCase()));
    const found = ROWS.find(([, test]) => test(s))?.[0];
    // The sentence that introduces the patient is the presentation unless it is clearly medicines, findings or results.
    const row = who && (!found || found === 'Setting' || found === 'Relevant history') ? 'Presenting complaint' : found;
    if (row && row !== 'Setting' && !cells.get('Setting')!.length) { const where = s.match(SETTING_LEAD)?.[1] ?? s.match(SETTING_BIT)?.[1]; if (where) add('Setting', where.replace(/^[a-z]/, (c) => c.toUpperCase())); }
    if (row) add(row, s);
    else add('Other', s);
  }
  // A case that never says "presents" still opens with the presentation: its first unsorted sentence takes that row.
  if (!cells.get('Presenting complaint')!.length && cells.get('Other')!.length) add('Presenting complaint', cells.get('Other')!.shift()!);
  return SUMMARY_LABELS.map((label) => {
    const list = cells.get(label)!;
    const value = list.join('\n');
    return { label, stated: list.length > 0, value: list.length ? (concealTitle ? value.split('\n').map((l) => concealLine(l, concealTitle)).join('\n') : value) : NOT_STATED };
  });
}
/** Rows actually filled, for the audit. */
export const statedCount = (rows: SummaryRow[]) => rows.filter((r) => r.stated).length;

const PERSON = /(?<![A-Za-z])(?:patient|\d+[- ](?:year|month|week|day)s?[- ]old|woman|man|boy|girl|child|infant|baby|newborn|neonate|toddler|teenager|adolescent|mother|father|he|she|his|her)(?![A-Za-z])/i;
const NON_PATIENT = /(?<![A-Za-z])(?:colleague|registrar|practice manager|receptionist|staff member|medical student|supervisor|employer|insurer|solicitor|audit|complaint letter|policy)(?![A-Za-z])/i;
const CLINICAL: SummaryLabel[] = ['Patient', 'Medicines', 'Allergies', 'Examination findings', 'Investigation results'];
/** Stations about a colleague, a form or an ethical question with no patient carry no Patient Summary. */
export function hasPatient(text: string): boolean {
  const rows = summaryRows(text);
  return statedCount(rows) > 0 && (PERSON.test(text) || rows.some((r) => r.stated && CLINICAL.includes(r.label)) || !NON_PATIENT.test(text));
}
/** Candidate side: only the rows the case fills. Examiner side: every row, empty ones marked "Not stated in this case". */
export function visibleSummary(text: string, review: boolean, concealTitle?: string): SummaryRow[] {
  return review ? summaryRows(text) : summaryRows(text, concealTitle).filter((r) => r.stated);
}
