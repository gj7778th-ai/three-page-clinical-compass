// Owner 12 Dec 2026: exam-specific sub-banks built from the owner's AMC/international exam comparison upload (recommendations reworded).
// A bank is a view over the Exam Studio pool; items and IDs are unchanged.
// Owner 15 Dec 2026: membership comes only from an item's own exam tags and jurisdiction, never from keywords in its text,
// and Australian-referenced items are never presented as UK, New Zealand or Canadian exam content.
import type { Format, Item } from "./examStudio";
import { EXAM_PROFILES, type ExamProfile, type Region } from "./examProfiles";

export type BankPart = { label: string; format: Format; clinical?: boolean; profile: ExamProfile };
export type ExamBank = { parts?: BankPart[]; level?: "entry" | "postgraduate"; id: string; name: string; country: string; format: string; standard: string; formats: Format[]; focus: string[]; recommendations: string[]; region: Region };

export const EXAM_BANKS: ExamBank[] = [
  { id: "amc", name: "AMC (CAT and Clinical)", country: "Australia", format: "CAT: 150 questions in 3.5 hours; Clinical: 16 assessed stations, 2 minutes reading + 8 minutes", standard: "Internship entry", formats: ["mcq", "emq", "osce"],
    focus: ["Adult medicine", "Surgery and emergency", "Women's health", "Paediatrics", "Mental health", "Focused examination", "Ethics and medicolegal", "Unusual presentations of common illness"],
    recommendations: ["Practise history, examination, diagnostic formulation and management/counselling stations.", "Prepare unusual presentations of common diseases, emergencies and ethics, not just diagnoses.", "Use Australian context: interpreters, Aboriginal and Torres Strait Islander health, cultural safety, notifiable diseases."], region: "AU" },
  { id: "plab2", name: "PLAB (PLAB 1 and PLAB 2)", country: "United Kingdom", format: "PLAB 1: 180 questions in 3 hours; PLAB 2: 16 scenarios of 8 minutes", standard: "Foundation Year 2", formats: ["osce", "mcq"],
    focus: ["Communication and safe management", "Acute medicine and surgery", "Early pregnancy", "Dermatology", "Professional integrity", "Prescribing"],
    recommendations: ["Emphasise interpersonal skills, safe prescribing and professional behaviour.", "Include telephone and relative conversations, confidentiality and complaints.", "Use UK pathways (NICE, BNF) when practising; only questions tagged for PLAB that do not rely on Australian-only rules are shown here."], region: "UK" },
  { id: "nac", name: "NAC OSCE", country: "Canada", format: "12 stations of 11 minutes", standard: "Residency entry", formats: ["osce"],
    focus: ["Medicine and surgery", "Psychiatry and addiction", "Ethics and capacity", "Social determinants", "Inclusive care"],
    recommendations: ["Cover capacity, consent, confidentiality and professional boundaries.", "Include social determinants: homelessness, cost of medicines, cannabis-related illness.", "Practise environmental and travel-related presentations."], region: "CA" },
  { id: "mccqe", name: "MCCQE", country: "Canada", format: "230 multiple-choice questions in two sections (the earlier CDM component is historical)", standard: "Residency entry", formats: ["mcq"],
    focus: ["Medicine and surgery", "Psychiatry and addiction", "Ethics and capacity", "Population health"],
    recommendations: ["Practise single-best-answer questions across all disciplines.", "Include ethics, capacity and social determinants of health."], region: "CA" },
  { id: "nzrex", name: "NZREX Clinical", country: "New Zealand", format: "OSCE of 12 stations in 3 hours (not a multiple-choice exam)", standard: "Registration entry", formats: ["osce"],
    focus: ["Communication and professionalism", "Rheumatic fever prevention", "Bronchiectasis", "Leptospirosis and environmental illness", "Māori and Pacific equity"],
    recommendations: ["Assess communication and professionalism in every station.", "Include New Zealand–relevant infections and environmental medicine.", "Practise culturally safe care and respectful discussion of traditional healing."], region: "NZ" },
  { id: "mrcgp", name: "MRCGP (AKT and SCA)", country: "United Kingdom", format: "AKT 160 items in 160 minutes; SCA 12 consultations of 12 minutes", standard: "Independent GP", formats: ["mcq", "cce"],
    focus: ["Chronic illness and multimorbidity", "Undifferentiated illness", "Results and investigations", "Older adults and deprescribing", "Safeguarding"],
    recommendations: ["Build complex consultations: multimorbidity, uncertainty and continuity.", "Include results management, drug monitoring and fitness to drive.", "Cover safeguarding, domestic abuse, advance care planning and asylum-seeker health."], region: "UK" },
  { id: "mrcgp-int", name: "MRCGP International", country: "South Asia and other regions", format: "Set separately by each accredited country; no single worldwide format", standard: "Family physician", formats: ["mcq", "osce"],
    focus: ["Tropical and local infections", "Ramadan and cultural care", "Antimicrobial stewardship", "Women's access to care", "Rabies, polio and public health"],
    recommendations: ["Include tuberculosis, rabies exposure and acute flaccid paralysis.", "Practise diabetes care during fasting and herbal-remedy liver injury.", "Cover family pressure, sex-selection requests and stewardship conversations."], region: "INT" },
  { id: "fracgp", name: "FRACGP (AKT, KFP, CCE)", country: "Australia", format: "AKT; KFP 70 items in 4 hours; CCE 9 cases of 15 minutes plus 5 minutes reading", standard: "Independent GP", formats: ["mcq", "kfp", "cce"],
    focus: ["Chronic disease escalation", "Men's health", "Skin cancer", "Aboriginal health", "Prescribing safety and S8 medicines", "Overdiagnosis and open disclosure"],
    recommendations: ["Individualise treatment, escalate medicines and screen for complications.", "Include S8 prescribing, fitness to drive, open disclosure and VAD requests.", "Use Australian references: Therapeutic Guidelines, Immunisation Handbook, MBS, PBS, Austroads."], region: "AU" },
  { id: "facrrm", name: "FACRRM (MCQ, StAMPS, CBD)", country: "Australia", format: "MCQ; StAMPS 8 scenarios of 10 minutes with 3 questions each; separate CBD", standard: "Rural generalist", formats: ["mcq", "stamps"],
    focus: ["Rural emergencies and retrieval", "Rural obstetrics", "Envenomation and agricultural toxicology", "Q fever and zoonoses", "Aboriginal health"],
    recommendations: ["Practise stabilisation without CT or specialists on site, then retrieval.", "Include PPH, pre-eclampsia, emergency delivery, paediatric trauma and DKA.", "Cover funnel-web bite, organophosphates, hypothermia and Q fever."], region: "AU" },
  { id: "frnzcgp", name: "FRNZCGP (GPEP)", country: "New Zealand", format: "GPEP written and clinical examinations after training year one", standard: "End of GPEP year one (not a final fellowship exam)", formats: ["mcq", "cce"],
    focus: ["Chronic disease", "Child health", "Older patients", "Māori and Pacific health", "Whānau-centred care"],
    recommendations: ["Emphasise equity, Hauora Māori and culturally safe care.", "Include gout with CKD, family meetings and cold-chain failures.", "Practise continuity during disasters and supply interruptions."], region: "NZ" },
  { id: "ccfp", name: "CCFP", country: "Canada", format: "SAMP written exam (moving to MCQ and short-menu questions 2026–27) and separate simulated office orals", standard: "Family physician", formats: ["mcq", "cce", "kfp"],
    focus: ["Patient-centred consultations", "Preventive care", "Mental health", "Chronic disease", "Choosing Wisely"],
    recommendations: ["Practise patient-centred interviewing with the patient's ideas and expectations.", "Include preventive recommendations and avoiding low-value care.", "Cover medical assistance in dying, capacity and family dynamics."], region: "CA" },
];

// Each exam's parts come from the versioned profiles (examProfiles.ts); a part practised on its own page (ACRRM CBD) is not a format tab.
for (const b of EXAM_BANKS) {
  const parts = EXAM_PROFILES.filter((x) => x.bank === b.id && x.id !== "facrrm-cbd").map((x) => ({ label: x.label, format: x.format, ...(x.clinical ? { clinical: true } : {}), profile: x }));
  b.parts = parts; b.level = parts[0]?.profile.level === "licensing" ? "entry" : "postgraduate"; b.formats = [...new Set(parts.map((x) => x.format))];
}
/** Banks offering a format, with the part label shown in that format's exam picker. */
export const banksForFormat = (fmt: Format) => EXAM_BANKS.flatMap((b) => { const part = b.parts?.find((p) => p.format === fmt); return part ? [{ bank: b, part }] : []; });
export const bankById = (id: string) => EXAM_BANKS.find((b) => b.id === id);

const ALIAS: Record<string, string> = { racgp: "fracgp", fracgp: "fracgp", acrrm: "facrrm", facrrm: "facrrm", amc: "amc", plab: "plab2", plab1: "plab2", plab2: "plab2", mrcgp: "mrcgp", "mrcgpint": "mrcgp-int", nac: "nac", mccqe: "mccqe", nzrex: "nzrex", rnzcgp: "frnzcgp", frnzcgp: "frnzcgp", ccfp: "ccfp", cfpc: "ccfp" };
/** Bank ids an item is explicitly tagged for (its own `exams` field; names and ids are both accepted). */
export function examTags(item: Item): string[] {
  const raw = item["exams"]; const list = Array.isArray(raw) ? raw : typeof raw === "string" && raw ? [raw] : [];
  return [...new Set(list.map((x) => ALIAS[String(x).toLowerCase().replace(/[^a-z0-9]/g, "")]).filter((x): x is string => !!x))];
}
const AU_ONLY = /\b(PBS|MBS|Medicare|Centrelink|AHPRA|RACGP|ACRRM|Therapeutic Guidelines|eTG|AMH|Australian|Australia|Aboriginal|Torres Strait|Royal Flying Doctor|RFDS|triple zero|Austroads|NDIS|My Health Record|WorkCover|Queensland|New South Wales|Tasmania|Northern Territory)\b/;
const str = (v: unknown): string => (typeof v === "string" ? v : Array.isArray(v) ? v.map(str).join(" ") : v && typeof v === "object" ? Object.values(v).map(str).join(" ") : "");
/** True when the wording the candidate sees, or the references, rely on Australian-only rules, services or guidelines. Reads named fields only. */
export function australianSpecific(item: Item): boolean {
  return AU_ONLY.test(["scenario", "stem", "brief", "lead_in", "task", "tasks", "candidate_task", "candidate_tasks", "options", "explanation", "citation", "references", "source", "vignettes", "ruralContext"].map((k) => str(item[k])).join(" "));
}
const UK_ONLY = /\b(NHS|NICE|BNF|GMC|MHRA|DVLA|CQC|QOF|Fit note|United Kingdom|UK|England|Scotland|Wales|Northern Ireland|British|999)\b/;
const CA_ONLY = /\b(Canada|Canadian|Ontario|Quebec|British Columbia|Alberta|Manitoba|Saskatchewan|Nova Scotia|CFPC|Health Canada|CPSO|MAID)\b/;
const NZ_ONLY = /\b(New Zealand|Aotearoa|Māori|Maori|Pacific peoples|whānau|Pharmac|Medsafe|Te Whatu Ora|Health NZ|ACC claim|bpac)\b/;
const SEEN = ["scenario", "stem", "brief", "lead_in", "task", "tasks", "candidate_task", "candidate_tasks", "options", "explanation", "vignettes", "ruralContext"];
const ELSEWHERE: Record<Region, RegExp[]> = { AU: [UK_ONLY, CA_ONLY, NZ_ONLY], UK: [CA_ONLY, NZ_ONLY], CA: [UK_ONLY, NZ_ONLY], NZ: [UK_ONLY, CA_ONLY], INT: [CA_ONLY, NZ_ONLY] };
/** True when the wording a candidate reads relies on another country's rules, services or guidelines than this exam's. Reads named fields only. */
export function foreignTo(region: Region, item: Item): boolean {
  if (region !== "AU" && australianSpecific(item)) return true;
  const seen = SEEN.map((k) => str(item[k])).join(" ");
  return ELSEWHERE[region].some((re) => re.test(seen));
}
export type Membership = "exam" | "shared" | null;
/** How an item belongs to an exam's curated list (owner 16 Dec 2026: no exam may open empty):
 *  "exam"   – explicitly tagged for this exam and, for an exam outside Australia, not reliant on Australian-only content;
 *  "shared" – any other question in a format the exam uses whose wording does not rely on another country's rules;
 *  null     – not suitable for this exam (still available with "All exams"). Tags come only from the item's `exams` field, never from keywords. */
export function bankMembership(bank: ExamBank, fmt: Format, item: Item): Membership {
  if (!bank.formats.includes(fmt)) return null;
  if (examTags(item).includes(bank.id)) return bank.region !== "AU" && australianSpecific(item) ? null : "exam";
  return foreignTo(bank.region, item) ? null : "shared";
}
export const inBank = (bank: ExamBank, fmt: Format, item: Item): boolean => bankMembership(bank, fmt, item) !== null;

const stable = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
/** Share of a postgraduate exam's list that is Moderate ("some moderate, mostly difficult and very difficult"). */
export const POSTGRADUATE_MODERATE_SHARE = 0.2;
/** Owner 16 Dec 2026: these postgraduate exams show every suitable Moderate question (no one-fifth limit). */
export const ALL_MODERATE_EXAMS: readonly string[] = ["fracgp", "facrrm"];
/** The curated list for one exam (owner 16 Dec 2026). Entry exams: Moderate and Difficult only. Postgraduate exams: every Difficult and
 *  Very difficult question plus a fixed selection of Moderate ones (exam-tagged first, then by a stable hash of the id) making up one-fifth of the list. */
export function curate(bank: ExamBank, fmt: Format, items: Item[]): Item[] {
  const own = items.filter((i) => inBank(bank, fmt, i));
  if (bank.level === "entry") return own.filter((i) => i.level !== "Very difficult");
  if (ALL_MODERATE_EXAMS.includes(bank.id)) return own;
  const hard = own.filter((i) => i.level !== "Moderate");
  const quota = Math.round((hard.length * POSTGRADUATE_MODERATE_SHARE) / (1 - POSTGRADUATE_MODERATE_SHARE));
  const tagged = (i: Item) => (examTags(i).includes(bank.id) ? 0 : 1);
  const keep = new Set(own.filter((i) => i.level === "Moderate").sort((a, b) => tagged(a) - tagged(b) || stable(a.sid) - stable(b.sid)).slice(0, hard.length ? quota : own.length).map((i) => i.sid));
  return own.filter((i) => i.level !== "Moderate" || keep.has(i.sid));
}
const curatedCache = new WeakMap<Item[], Map<string, Item[]>>();
/** Memoised curate(): the same list object is returned for the same loaded items, exam and format. */
export function curated(bank: ExamBank, fmt: Format, items: Item[]): Item[] {
  let m = curatedCache.get(items); if (!m) { m = new Map(); curatedCache.set(items, m); }
  const k = `${bank.id}:${fmt}`; let out = m.get(k); if (!out) { out = curate(bank, fmt, items); m.set(k, out); }
  return out;
}
