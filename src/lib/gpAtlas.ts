import data from "@/data/refs/gpatlas.json";

type Row = [string, string, string, string, string];
type Over = [string, string, string];
type Spec = { name: string; re: string; branches: string[]; tests: string[]; mgmt: string };
const D = data as unknown as { domains: Row[]; catOverrides: Record<string, Over[]>; map: Record<string, [string, string, number]>; admin: Record<string, string[]>; specific: Spec[]; keyQs: Record<string, [string, string, string][]>; essential?: string[] };

export type DomainRow = { domain: string; ask: string; assess: string; act: string; doc: string; focused: boolean };

export type TieredDomains = { essential: DomainRow[]; preferable: DomainRow[] };

/** Splits the 18 rows into Essential (every consultation) and Preferable (triggered/opportunistic) tiers. */
export function tieredDomainRows(n: number): TieredDomains {
  const ess = new Set(D.essential ?? []);
  const rows = gpDomainRows(n);
  return { essential: rows.filter((r) => ess.has(r.domain)), preferable: rows.filter((r) => !ess.has(r.domain)) };
}

/** Curriculum tags for a catalogue presentation (from the GP Atlas 1,800 index). */
export function atlasTags(n: number): { category: string; context: string } | undefined {
  const m = D.map[String(n)];
  return m ? { category: m[0], context: m[1] } : undefined;
}

/** The 18 GP responsibilities (Ask / Assess / Act / Document) tailored to this presentation. */
export function gpDomainRows(n: number): DomainRow[] {
  const m = D.map[String(n)];
  const ov = new Map((m && m[2] ? D.catOverrides[m[0]] ?? [] : []).map((o) => [o[0], o]));
  return D.domains.map(([domain, ask, assess, act, doc]) => {
    const o = ov.get(domain);
    return { domain, ask: o ? o[1] : ask, assess, act: o ? o[2] : act, doc, focused: !!o };
  });
}

/** Presentation-family pattern box: positive answer → diagnosis, test choice, disposition. */
export function familyPattern(title: string): Spec | undefined {
  return D.specific.find((s) => new RegExp(s.re, "i").test(title));
}

const ADMIN_KEYS: [RegExp, string][] = [
  [/telehealth|video|phone|remote/i, "Telehealth and remote consultation"],
  [/workcover|work ?injur|workplace|fitness.for.work|occupational|return to work/i, "WorkCover and occupational medicine"],
  [/prescri|script|repeat|opioid|controlled|medication request|authority/i, "Prescribing and medication governance"],
  [/notif|public health|outbreak|exclusion|quarantine/i, "Public health and regulatory"],
  [/ndis|aged care|carer|care plan|community|home care|my aged/i, "Care coordination and community services"],
  [/court|coroner|legal|ethic|consent|capacity|confidential|complaint|insurance|report|lawyer|police|guardian/i, "Medicolegal and ethical"],
  [/certificat|centrelink|form|letter|document|licen|clearance/i, "Certificates and documentation"],
];

/** Seven-step admin/legal consultation workbook for non-clinical presentations. */
export function adminWorkbook(title: string, section = ""): { group: string; steps: [string, string, string][] } {
  const s = `${title} ${section}`;
  const group = ADMIN_KEYS.find(([r]) => r.test(s))?.[1] ?? "Medicolegal and ethical";
  const a = D.admin[group] ?? ["", "", "", ""];
  return {
    group,
    steps: [
      ["Purpose / patient agenda", "What outcome or document do you need, for whom and by when?", a[0] ?? ""],
      ["Clinical evidence and assessment", "What objective evidence supports this request?", a[1] ?? ""],
      ["Consent / confidentiality", "Who may receive the information and what exactly may be shared?", "Seek informed consent and disclose the minimum necessary, unless a lawful exception applies."],
      ["Legal / regulatory checks", "Which jurisdiction, workplace or agency rules apply?", "Check current federal/state/territory law, Medical Board/Ahpra guidance and scheme requirements."],
      ["What can be done today", "What can be safely and truthfully completed today?", a[2] ?? ""],
      ["Safety and follow-up", "Is there an urgent clinical or safeguarding risk? Who owns the next action?", "Escalate urgent concerns; agree timeframe, results ownership and review."],
      ["Documentation", "What must the consultation record show?", a[3] ?? ""],
    ],
  };
}

const KEYQ_RULES: [RegExp, string][] = [
  [/suicid|mood|depress|anxi|psych|mental|halluc|mania|stress|panic/i, "Mental health"],
  [/baby|infant|child|toddler|elderly|frail|confus|delirium|fall/i, "Paediatric / geriatric"],
  [/chest|palpit|heart|faint|syncope|bp|blood pressure|ankle swell/i, "Cardiovascular / emergency"],
  [/breath|cough|wheez|sputum|asthma|lung/i, "Respiratory"],
  [/abdo|vomit|nause|stool|bowel|diarr|constip|swallow|jaundice|stomach|rectal|liver/i, "Gastrointestinal"],
  [/head|dizz|vertigo|vision|eye|ear|hear|numb|weak|seiz|tremor|speech|memory|smell|taste/i, "Neurology / senses"],
  [/back|neck|joint|knee|hip|shoulder|muscle|bone|ankle|wrist|foot|hand|limb|sprain/i, "Musculoskeletal"],
  [/testic|scrot|penis|penile|vulv|vagin|genital|groin lump/i, "Genitourinary / reproductive"],
  [/rash|skin|itch|mole|lump|spot|blister|hair|nail|wound|ulcer/i, "Dermatology"],
  [/urin|pee|bladder|kidney|testic|penis|vagin|period|pregnan|pelvic|sti|discharge|breast|erect/i, "Genitourinary / reproductive"],
];
/** Key system-level discriminating questions: question, possible positive answer, importance. */
const CHAPTER_KEYQ: [RegExp, string][] = [
  [/psychiatr|mental|addiction/i, "Mental health"],
  [/paediatr|older persons/i, "Paediatric / geriatric"],
  [/cardiovascular/i, "Cardiovascular / emergency"],
  [/respiratory/i, "Respiratory"],
  [/digestive/i, "Gastrointestinal"],
  [/nervous|eyes|ears, nose/i, "Neurology / senses"],
  [/musculoskeletal|sports/i, "Musculoskeletal"],
  [/^skin|parasites/i, "Dermatology"],
  [/urogenital|men's health|women's health|gynaecology|sti/i, "Genitourinary / reproductive"],
];
/** Chapter name first, then title keywords (genital words outrank skin words). */
export function keyQuestions(title: string, category = "", chapter = ""): [string, string, string][] {
  const s = `${title} ${category}`;
  const g = CHAPTER_KEYQ.find(([r]) => r.test(chapter))?.[1] ?? KEYQ_RULES.find(([r]) => r.test(s))?.[1];
  return g ? D.keyQs[g] ?? [] : [];
}
