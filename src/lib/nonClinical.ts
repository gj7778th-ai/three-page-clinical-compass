import catalogue from "@/data/catalogue.json";

type Item = { n: number; t: string; s?: string };
const items: Item[] = (Array.isArray(catalogue) ? catalogue : (catalogue as { items: Item[] }).items) as Item[];
const chapterOf = new Map(items.map((i) => [i.n, i.s ?? ""]));

const CHAPTER = /dilemma|ethic|certificat|work capacity|insurance|medicolegal/i;
const CLINICAL = /injur|wound|pain|bleed|assault|accident|burn|exposure|exposed|pregnan|abuse|violence|unwell|symptom|fever|bite|sting|overdose|suicid/i;
const TITLE = /\b(form|forms|certificate|cert|report|letter|paperwork|insurance|insurer|centrelink|workcover|work ?cover|compensation|complain|complaint|chat|ethic|ethical|employ|employer|employment|pre-employment|fitness for work|fit for work|return to work|licen[cs]e|medicolegal|medico-legal|court|coroner|subpoena|medicare investigation|professional review|confidentiality|advance directive|advance care|dnr|power of attorney|guardianship|disability support|ndis|malinger|impaired colleague|abusive patient|threatening)\b/i;

/**
 * Administrative, paperwork, general-chat, complaint, ethical, employment/work
 * and insurance consultations: no ABCDE triage, emergency alarms or
 * discriminating-question boxes.
 */
export function isNonClinical(n: number, title: string): boolean {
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
