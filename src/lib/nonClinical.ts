import catalogue from "@/data/catalogue.json";

type Item = { n: number; t: string; s?: string };
const items: Item[] = (Array.isArray(catalogue) ? catalogue : (catalogue as { items: Item[] }).items) as Item[];
const chapterOf = new Map(items.map((i) => [i.n, i.s ?? ""]));

const CHAPTER = /dilemma|ethic|certificat|work capacity|insurance|medicolegal|consent, confidentiality|professional boundaries|family circumstances, custody|non-clinical|practice management/i;
const NON_MEDICAL = /\b(consent|decision-making capacity|incapacity|substitute decision|confidential|disclos|professional boundar|medical records|clinical record|social media|legal authority|guardianship|power of attorney)\b/i;
const CLINICAL = /injur|wound|pain|bleed|assault|accident|burn|exposure|exposed|pregnan|abuse|violence|unwell|symptom|fever|bite|sting|overdose|suicid/i;
const TITLE = /\b(form|forms|certificate|cert|report|letter|paperwork|insurance|insurer|centrelink|workcover|work ?cover|compensation|complain|complaint|chat|ethic|ethical|employ|employer|employment|pre-employment|fitness for work|fit for work|return to work|licen[cs]e|medicolegal|medico-legal|court|coroner|subpoena|medicare investigation|professional review|confidentiality|advance directive|advance care|dnr|power of attorney|guardianship|disability support|ndis|malinger|impaired colleague|abusive patient|threatening)\b/i;

/**
 * Administrative, paperwork, general-chat, complaint, ethical, employment/work
 * and insurance consultations: no ABCDE triage, emergency alarms or
 * discriminating-question boxes.
 */
/** Family violence, abuse, neglect and safeguarding disclosures: psychosocial/legal format, never the disease template. */
export const SAFEGUARDING = /violence|(?<!substance |drug |alcohol )abuse(?!ive patient)|abused|coercive control|non-accidental|harmed or neglected|neglect of|being neglected|mandatory reporting/i;

export function isNonClinical(n: number, title: string): boolean {
  if (SAFEGUARDING.test(title)) return true;
  if (CHAPTER.test(chapterOf.get(n) ?? "") || NON_MEDICAL.test(title)) return true;
  if (STAY_CLINICAL.test(title)) return false;
  if (CLINICAL.test(title) && !/report|certificate|claim|form|evidence/i.test(title)) return false;
  return CHAPTER.test(chapterOf.get(n) ?? "") || TITLE.test(title);
}

const ECG_TITLE = /chest|palpit|heart|dizz|light-?headed|faint|syncop|collapse|blackout|breath|dyspn|wheez|cardi|angina|arrhythm|tachy|brady|pulse|blood pressure|hypertens|hypotens|oedema|swollen (legs|ankles)|fatigue|tired|potassium|electrolyte|overdose|poison|drug toxic|seizure|fit|stroke|hyperkal|hypokal|thyroid|exercise|pre-?op|anaesth|diving|aviation|fly|sudden death|cocaine|amphetamine|eating disorder|anorexia|epigastric|upper abdominal|jaw|arm pain|unwell/i;
const ECG_CHAPTER = /cardio|cvs|heart|circulat/i;

/** ECG panel only where it matters: cardiac chapters and chest pain, dyspnoea, dizziness, palpitations, syncope etc. */
export function needsEcg(n: number, title: string): boolean {
  if (isNonClinical(n, title)) return false;
  return ECG_CHAPTER.test(chapterOf.get(n) ?? "") || ECG_TITLE.test(title);
}

/** Counselling and reproductive topics stay on the clinical format even when worded like a request. */
const STAY_CLINICAL = /pregnan|terminat|abortion|miscarri|stillbirth|prenatal|fetus|grief|reproductive|obstetric|substance use|confirmed skin cancer/i;

export type AdminKind = "certificate" | "forms" | "complaint" | "ethical" | "planning" | "work" | "safeguarding";
const KINDS: [AdminKind, RegExp][] = [
  ["safeguarding", SAFEGUARDING],
  ["planning", /advance care|advance directive|care directive|\bdnr\b|resuscitat|power of attorney|guardianship|future healthcare/i],
  ["complaint", /complain|abusive|threaten|aggressi|demands?\b|insists|requests? a medication|controlled drug|unnecessary test|unlikely to benefit/i],
  ["ethical", /ethic|dilemma|backdate|exaggerat|confidential|consent|capacity|unable to understand|refuses|withhold|not to disclose|colleague|impaired|pharmaceutical|gift|alter a clinical record|error in|court|coroner|subpoena|medicare investigation|professional review|malinger|religious|cultural beliefs|professional judgement|family member outside|requests? a medical certificate/i],
  ["work", /employer|employment|pre-employment|workplace|fit(ness)? for work|work capacity/i],
  ["forms", /centrelink|ndis|disability|insurance|insurer|immigration|compensation|report|form|claim|\bdsp\b|evidence|daily living/i],
  ["certificate", /certificate|\bcert\b|clearance|letter|return to work/i],
];

/** Which administrative sheet format a presentation uses, or null for the clinical format. */
export function adminKind(n: number, title: string): AdminKind | null {
  if (!isNonClinical(n, title)) return null;
  return KINDS.find(([, re]) => re.test(title))?.[0] ?? "ethical";
}

const MH_CHAPTER = /mental health|psychological presentations|bereavement/i;
export const MH_CRISIS = /suicid|self-?harm|overdos|poison|delirium|confus|catatoni|aggress|agitat|violent|psychosis|psychotic|hallucinat|neuroleptic|serotonin|withdrawal|intoxicat|eating disorder|anorexia/i;

/** Routine mental health presentations open with history and MSE, not ABCDE; crisis topics keep ABCDE. */
export function isRoutineMentalHealth(n: number, title: string): boolean {
  return MH_CHAPTER.test(chapterOf.get(n) ?? "") && !MH_CRISIS.test(title);
}

const REQUEST_TITLE = /\b(request|wants?|asking for|would like|need)\b.*\b(test|tests|blood|bloods|scan|x-?ray|imaging|mri|ct|ultrasound|referral|letter|certificate|form|report|repeat)\b|\b(centrelink|workcover|insurance form|medical certificate|referral letter|clearance|medicolegal|court report|ndis|disability support|fitness to (drive|fly|dive|work)|pre-employment|licen[cs]e medical)\b/i;

/** Test/imaging requests, letters, referrals for a known condition, paperwork, legal reports, past-history assessments: no SOCRATES, no medicines. */
export function isRequestPresentation(n: number, title: string): boolean {
  if (STAY_CLINICAL.test(title)) return false;
  if (/\b(pain|bleed|lump|rash|fever|injur|cancer)\b/i.test(title) && !/certificate|report|form|letter|referral/i.test(title)) return false;
  return REQUEST_TITLE.test(title) || adminKind(n, title) === "certificate" || adminKind(n, title) === "forms" || adminKind(n, title) === "work";
}

export type ConsultTemplate = "A" | "B" | "C";
const MIXED = /\b(work ?cover|workers'? comp|compensation|fitness to (drive|fly|dive|work)|pre-employment|return to work|injur(y|ed) at work|work injur|insurance medical|driv(er|ing) licen[cs]e)\b/i;

/** Owner template selection (13 Dec 2026): A clinical, B non-clinical/advisory, C mixed (clinical issue with paperwork/statutory duties). */
export function consultTemplate(n: number, title: string): ConsultTemplate {
  if (MIXED.test(title)) return "C";
  if (isNonClinical(n, title)) return "B";
  return "A";
}
export const TEMPLATE_LABEL: Record<ConsultTemplate, string> = {
  A: "Template A · Clinical presentation",
  B: "Template B · Non-clinical / advisory consultation",
  C: "Template C · Mixed clinical + administrative",
};
