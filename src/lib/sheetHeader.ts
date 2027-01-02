/**
 * Top-of-sheet wording (owner template, 14 Dec 2026): patient's words in natural first person,
 * the formal clinical title, visit type and alternative phrasings. Deterministic, no AI.
 */
export type VisitType =
  | "symptom" | "pain" | "injury" | "workInjury" | "known" | "review" | "results" | "medication" | "preventive"
  | "child" | "mental" | "procedure" | "admin" | "advice" | "sexual" | "exposure" | "incidental" | "thirdParty" | "function" | "sensation";

const RULES: [VisitType, RegExp][] = [
  ["workInjury", /\b(work(place)? injur|injured (myself )?at work|workcover|workers'? comp)/i],
  ["admin", /\b(certificate|form|letter|report|licen[cs]e|centrelink|insurance|medicolegal|paperwork|fitness to|return[- ]to[- ]work|referral letter|prescription refill|repeat script)/i],
  ["results", /\b(test results?|blood tests? (show|came)|results? (show|came)|abnormal (liver|kidney|thyroid|blood|ecg|lft|psa|scan)|my (lfts?|psa|ferritin|cholesterol) (is|are))/i],
  ["incidental", /\b(incidental|found on (my )?(scan|x-?ray|ct|mri|ultrasound)|something (abnormal )?was found)/i],
  ["thirdParty", /\b(worried about my (husband|wife|partner|parent|mother|father|mum|dad|son|daughter)|my (husband|wife|partner|mother|father|mum|dad) (is|has|keeps))/i],
  ["child", /\b(my (child|baby|son|daughter|toddler|infant|newborn|teen(ager)?)|worried about my (child|baby))/i],
  ["exposure", /\b(exposed|exposure|needle-?stick|bitten|contact with|been in contact)/i],
  ["sexual", /\b(sexual|erect|ejaculat|libido|sti\b|std\b|discharge from (my )?penis|contracept)/i],
  ["procedure", /\b(i need (to have|a|an) (procedure|operation|surgery|biopsy|excision|injection|removal|iud|implant)|removal of|wants? (a|an) (vasectomy|procedure))/i],
  ["medication", /\b(medication|medicine|side[- ]effect|tablets?|drug interaction|my pills)/i],
  ["preventive", /\b(health check|check-?up|screening|vaccin|immunis|travel advice|pre-?pregnancy|well (person|woman|man))/i],
  ["review", /\b(review (of )?my|here for (a )?review|follow[- ]up of|my .* (is|are) (not )?(well )?controlled)/i],
  ["known", /\b(i (have been|was) diagnosed with|i have (known )?(diabetes|asthma|copd|hypertension|epilepsy|cancer|ckd|heart failure|arthritis))/i],
  ["advice", /\b(advice|should i|can i|want to know|information about|thinking about)/i],
  ["mental", /\b(not (been )?feeling (like )?myself|low mood|depress|anxious|anxiety|panic|stress|suicid|hear(ing)? voices|can't cope|grief)/i],
  ["injury", /\b(injur|hurt my|fell|fall on|twisted|sprain|fracture|broke|cut (my|myself)|burn(ed|t)? my|hit my)/i],
  ["pain", /\b(pain|ache|aching|sore|hurts?|tender|cramp|headache|migraine)/i],
  ["function", /\b(difficulty|can'?t (walk|swallow|hear|see|sleep|speak|move|lift)|trouble (with|walking|swallowing)|unable to)/i],
  ["sensation", /^(doctor, )?i feel\b|\b(numb|tingl|dizzy|spinning|faint)/i],
];

export function visitType(title: string): VisitType {
  for (const [t, re] of RULES) if (re.test(title)) return t;
  return "symptom";
}

const STEM = /^(doctor,?\s*)?(i('ve| have)? (got|have|had|noticed|feel|am|keep|need|want|would like)\s+|i'm\s+|i\s+)?/i;

/** The complaint without "Doctor, I have…" and the full stop, first letter capitalised. */
export function complaintOf(title: string): string {
  const t = title.trim().replace(/[.?!]+$/, "");
  const core = t.replace(STEM, "").replace(/^(a|an|some)\s+/i, (m) => m) || t;
  return core.charAt(0).toUpperCase() + core.slice(1);
}

const FIRST_PERSON = /(?<![A-Za-z’'])(?:i|i['’]m|i['’]ve|i['’]d|i['’]ll|my|me|mine|myself|we|our|us)(?![A-Za-z])/i;
const SPOKEN_START = /^(?:doctor\b|he\b|she\b|they\b|it\b|one\b|this\b|these\b|there\b|can\b|could\b|should\b|what\b|why\b|how\b|is\b|are\b|do\b|does\b|will\b)/i;
/** True when the title is something a patient or carer would say (owner, 2 Jan 2027): third-person, ethical, policy, clinician and topic headings are not prefixed with "Doctor,". */
export function isPatientVoice(title: string): boolean {
  const t = title.trim();
  if (/^doctor\b/i.test(t)) return true;
  if (/^(?:a|an|the)\s+(?:patient|gp|doctor|clinician|family|parent|child|young person|competent|substitute|former|pharmaceutical|employer|relative|bereaved|colleague)\b/i.test(t)) return false;
  if (/^[^.?!]{0,40}:\s/.test(t) || /\btelehealth\b/i.test(t) && !FIRST_PERSON.test(t)) return false;
  return FIRST_PERSON.test(t) || SPOKEN_START.test(t);
}

/** Patient's words starting "Doctor, …" with a proper capital I; empty when the title is not in a patient's voice. */
export function patientWords(title: string): string {
  if (!isPatientVoice(title)) return "";
  let t = title.trim().replace(/\s+/g, " ");
  if (!/[.?!]$/.test(t)) t += ".";
  t = t.replace(/^doctor,?\s*/i, "");
  t = t.replace(/\bi\b/g, "I").replace(/\bi'm\b/gi, "I'm").replace(/\bi've\b/gi, "I've");
  return `Doctor, ${t.charAt(0).toLowerCase() === "i" && /^i\b/i.test(t) ? "I" + t.slice(1) : t.charAt(0).toLowerCase() + t.slice(1)}`;
}

const OPENING: Record<VisitType, string> = {
  symptom: "Doctor, I have…", pain: "Doctor, I have pain in…", injury: "Doctor, I have injured my…", workInjury: "Doctor, I have injured myself at work.",
  known: "Doctor, I have been diagnosed with…", review: "Doctor, I am here for a review of my…", results: "Doctor, I am here to discuss my test results.",
  medication: "Doctor, I am having problems with my medication.", preventive: "Doctor, I would like a health check.", child: "Doctor, I am worried about my child.",
  mental: "Doctor, I have not been feeling myself lately.", procedure: "Doctor, I need to have…", admin: "Doctor, I need a medical certificate / form.",
  advice: "Doctor, I would like your advice about…", sexual: "Doctor, I have a concern about my sexual health.", exposure: "Doctor, I have been exposed to…",
  incidental: "Doctor, something abnormal was found on my scan.", thirdParty: "Doctor, I am worried about my husband / wife / parent.",
  function: "Doctor, I am having difficulty with…", sensation: "Doctor, I feel…",
};

export const VISIT_LABEL: Record<VisitType, string> = {
  symptom: "Symptom", pain: "Pain", injury: "Injury", workInjury: "Occupational medicine", known: "Known condition", review: "Chronic disease review",
  results: "Investigation results", medication: "Medication review", preventive: "Preventive care", child: "Parental concern", mental: "Mental health",
  procedure: "Medical procedure", admin: "Administrative", advice: "Counselling / advice", sexual: "Sexual health", exposure: "Exposure",
  incidental: "Incidental finding", thirdParty: "Third-party concern", function: "Functional difficulty", sensation: "Abnormal sensation",
};

/** 2–3 other ways patients commonly put the same visit (the type's standard opening plus plain variants). */
export function otherWordings(title: string): string[] {
  if (!isPatientVoice(title)) return [];
  const v = visitType(title), c = complaintOf(title).toLowerCase();
  const out = new Set<string>([OPENING[v]]);
  if (v === "pain") { out.add(`It really hurts – ${c}.`); out.add(`I can't get comfortable because of this ${c.replace(/^pain (in|on) (my )?/, "")}.`); }
  else if (v === "child") { out.add("My child just isn't right."); out.add("Can you check my child?"); }
  else if (v === "admin") { out.add("I just need the paperwork done today."); out.add("My employer / insurer asked me to see you."); }
  else if (v === "mental") { out.add("I can't cope at the moment."); out.add("Things have been really hard lately."); }
  else if (v === "results" || v === "incidental") { out.add("The hospital / lab told me to see my GP."); out.add("What does this result mean?"); }
  else { out.add(`I've been having ${c}.`); out.add(`Something isn't right – ${c}.`); }
  return [...out].filter((x) => x.toLowerCase() !== patientWords(title).toLowerCase()).slice(0, 3);
}
