// Owner 12 Dec 2026: exam-specific sub-banks built from the owner's AMC/international exam comparison upload (recommendations reworded).
// A bank is a view over the Exam Studio pool: formats that suit the exam plus topic-focus keywords; items and IDs are unchanged.
import type { Format, Item } from "./examStudio";

export type BankPart = { label: string; format: Format; clinical?: boolean };
export type ExamBank = { parts?: BankPart[]; level?: "entry" | "postgraduate"; id: string; name: string; country: string; format: string; standard: string; formats: Format[]; focus: string[]; recommendations: string[]; match: RegExp };

export const EXAM_BANKS: ExamBank[] = [
  { id: "amc", name: "AMC (CAT and Clinical)", country: "Australia", format: "MCQ 150 questions; Clinical 16 stations, 2 min reading + 8 min", standard: "Internship entry", formats: ["mcq", "emq", "osce"],
    focus: ["Adult medicine", "Surgery and emergency", "Women's health", "Paediatrics", "Mental health", "Focused examination", "Ethics and medicolegal", "Unusual presentations of common illness"],
    recommendations: ["Practise history, examination, diagnostic formulation and management/counselling stations.", "Prepare unusual presentations of common diseases, emergencies and ethics, not just diagnoses.", "Use Australian context: interpreters, Aboriginal and Torres Strait Islander health, cultural safety, notifiable diseases."],
    match: /./ },
  { id: "plab2", name: "PLAB (PLAB 1 and PLAB 2)", country: "United Kingdom", format: "16 scenarios, 8 min each", standard: "Foundation Year 2", formats: ["osce", "mcq"],
    focus: ["Communication and safe management", "Acute medicine and surgery", "Early pregnancy", "Dermatology", "Professional integrity", "Prescribing"],
    recommendations: ["Emphasise interpersonal skills, safe prescribing and professional behaviour.", "Include telephone and relative conversations, confidentiality and complaints.", "Use UK-style pathways (NICE, BNF) when practising, while Australian guidance stays the reference here."],
    match: /communicat|confidential|complain|prescrib|ectopic|miscarriage|pre-?eclampsia|fetal movement|melanoma|eczema|psoria|cellulitis|acute abdomen|hernia|retention|post-?op|jaundice|gi bleed|dysphag/i },
  { id: "nac", name: "NAC OSCE", country: "Canada", format: "NAC clinical OSCE", standard: "Residency entry", formats: ["osce"],
    focus: ["Medicine and surgery", "Psychiatry and addiction", "Ethics and capacity", "Social determinants", "Inclusive care"],
    recommendations: ["Cover capacity, consent, confidentiality and professional boundaries.", "Include social determinants: homelessness, cost of medicines, cannabis-related illness.", "Practise environmental and travel-related presentations."],
    match: /capacity|consent|boundar|homeless|afford|cannabis|frostbite|lyme|sickle|gender|suicid|schizo|addict|heart failure|copd|appendic|obstruct/i },
  { id: "mccqe", name: "MCCQE", country: "Canada", format: "MCCQE written MCQ and clinical decision-making", standard: "Residency entry", formats: ["mcq"],
    focus: ["Medicine and surgery", "Psychiatry and addiction", "Ethics and capacity", "Population health"],
    recommendations: ["Practise single-best-answer questions across all disciplines.", "Include ethics, capacity and social determinants of health."],
    match: /capacity|consent|boundar|homeless|afford|cannabis|frostbite|lyme|sickle|gender|suicid|schizo|addict|heart failure|copd|appendic|obstruct/i },
  { id: "nzrex", name: "NZREX Clinical", country: "New Zealand", format: "Clinical OSCE", standard: "Internship entry", formats: ["osce", "mcq"],
    focus: ["Communication and professionalism", "Rheumatic fever prevention", "Bronchiectasis", "Leptospirosis and environmental illness", "Māori and Pacific equity"],
    recommendations: ["Assess communication and professionalism in every station.", "Include New Zealand–relevant infections and environmental medicine.", "Practise culturally safe care and respectful discussion of traditional healing."],
    match: /rheumatic|bronchiect|leptospir|hypotherm|meningococc|genetic|stroke|epilep|neuropath|thyroid|obesity|function/i },
  { id: "mrcgp", name: "MRCGP (AKT and SCA)", country: "United Kingdom", format: "AKT MCQ; SCA 12 consultations, 12 min each", standard: "Independent GP", formats: ["mcq", "cce"],
    focus: ["Chronic illness and multimorbidity", "Undifferentiated illness", "Results and investigations", "Older adults and deprescribing", "Safeguarding"],
    recommendations: ["Build complex consultations: multimorbidity, uncertainty and continuity.", "Include results management, drug monitoring and fitness to drive.", "Cover safeguarding, domestic abuse, advance care planning and asylum-seeker health."],
    match: /multimorb|deprescrib|fall|dementia|ferritin|amiodarone|opioid|fitness to drive|domestic|safeguard|advance care|asylum|fatigue|weight loss|erectile|psa|luts|ckd|hypertension|lipid/i },
  { id: "mrcgp-int", name: "MRCGP International", country: "South Asia and other regions", format: "Region-specific written and clinical assessments incl. OSCE", standard: "Family physician", formats: ["mcq", "osce"],
    focus: ["Tropical and local infections", "Ramadan and cultural care", "Antimicrobial stewardship", "Women's access to care", "Rabies, polio and public health"],
    recommendations: ["Include tuberculosis, rabies exposure and acute flaccid paralysis.", "Practise diabetes care during fasting and herbal-remedy liver injury.", "Cover family pressure, sex-selection requests and stewardship conversations."],
    match: /tubercul|\btb\b|rabies|polio|ramadan|fast|herbal|antibiotic|betel|haemoptysis|infertil|hpv|malaria|typhoid|dengue/i },
  { id: "fracgp", name: "FRACGP (AKT, KFP, CCE)", country: "Australia", format: "AKT MCQ; KFP; CCE 9 cases, 15 min each", standard: "Independent GP", formats: ["mcq", "kfp", "cce"],
    focus: ["Chronic disease escalation", "Men's health", "Skin cancer", "Aboriginal health", "Prescribing safety and S8 medicines", "Overdiagnosis and open disclosure"],
    recommendations: ["Individualise treatment, escalate medicines and screen for complications.", "Include S8 prescribing, fitness to drive, open disclosure and VAD requests.", "Use Australian references: Therapeutic Guidelines, Immunisation Handbook, MBS, PBS, Austroads."],
    match: /./ },
  { id: "facrrm", name: "FACRRM (MCQ, StAMPS, CBD)", country: "Australia", format: "StAMPS 8 scenarios, 10 min, 3 questions; separate CBD", standard: "Rural generalist", formats: ["mcq", "stamps"],
    focus: ["Rural emergencies and retrieval", "Rural obstetrics", "Envenomation and agricultural toxicology", "Q fever and zoonoses", "Aboriginal health"],
    recommendations: ["Practise stabilisation without CT or specialists on site, then retrieval.", "Include PPH, pre-eclampsia, emergency delivery, paediatric trauma and DKA.", "Cover funnel-web bite, organophosphates, hypothermia and Q fever."],
    match: /rural|remote|retriev|envenom|snake|spider|organophosph|q fever|hypotherm|pph|haemorrhage|delivery|dka|trauma|cardiover|measles|heart failure/i },
  { id: "frnzcgp", name: "FRNZCGP (GPEP)", country: "New Zealand", format: "GPEP written and clinical examinations", standard: "GP training and fellowship", formats: ["mcq", "cce"],
    focus: ["Chronic disease", "Child health", "Older patients", "Māori and Pacific health", "Whānau-centred care"],
    recommendations: ["Emphasise equity, Hauora Māori and culturally safe care.", "Include gout with CKD, family meetings and cold-chain failures.", "Practise continuity during disasters and supply interruptions."],
    match: /gout|whānau|whanau|maori|māori|pacific|frailty|polypharm|immunis|vaccin|cold.chain|diabetes|ckd|child/i },
  { id: "ccfp", name: "CCFP", country: "Canada", format: "Simulated office orals (15 min) and written assessment", standard: "Family physician", formats: ["mcq", "cce", "kfp"],
    focus: ["Patient-centred consultations", "Preventive care", "Mental health", "Chronic disease", "Choosing Wisely"],
    recommendations: ["Practise patient-centred interviewing with the patient's ideas and expectations.", "Include preventive recommendations and avoiding low-value care.", "Cover medical assistance in dying, capacity and family dynamics."],
    match: /prevent|screen|depress|anxiety|chronic|choosing wisely|low.value|assisted dying|vad|capacity|family/i },
];

// Owner 12 Dec 2026: each exam's parts are highlighted and drive the per-format exam picker.
const PARTS: Record<string, { level: "entry" | "postgraduate"; parts: BankPart[] }> = {
  amc: { level: "entry", parts: [{ label: "AMC CAT", format: "mcq" }, { label: "AMC Clinical", format: "osce", clinical: true }] },
  plab2: { level: "entry", parts: [{ label: "PLAB 1", format: "mcq" }, { label: "PLAB 2", format: "osce", clinical: true }] },
  nac: { level: "entry", parts: [{ label: "NAC OSCE", format: "osce", clinical: true }] },
  mccqe: { level: "entry", parts: [{ label: "MCCQE", format: "mcq" }] },
  nzrex: { level: "entry", parts: [{ label: "NZREX OSCE", format: "osce", clinical: true }] },
  mrcgp: { level: "postgraduate", parts: [{ label: "AKT", format: "mcq" }, { label: "SCA", format: "cce", clinical: true }] },
  "mrcgp-int": { level: "postgraduate", parts: [{ label: "MRCGP[INT] written", format: "mcq" }, { label: "MRCGP[INT] OSCE", format: "osce", clinical: true }] },
  fracgp: { level: "postgraduate", parts: [{ label: "AKT MCQ", format: "mcq" }, { label: "AKT EMQ", format: "emq" }, { label: "KFP", format: "kfp" }, { label: "CCE", format: "cce", clinical: true }] },
  facrrm: { level: "postgraduate", parts: [{ label: "MCQ", format: "mcq" }, { label: "StAMPS", format: "stamps", clinical: true }] },
  frnzcgp: { level: "postgraduate", parts: [{ label: "GPEP written", format: "mcq" }, { label: "Clinical", format: "cce", clinical: true }] },
  ccfp: { level: "postgraduate", parts: [{ label: "SAMP / written", format: "mcq" }, { label: "KFP-style", format: "kfp" }, { label: "SOO", format: "cce", clinical: true }] },
};
for (const b of EXAM_BANKS) { const p = PARTS[b.id]; if (p) { b.parts = p.parts; b.level = p.level; b.formats = [...new Set(p.parts.map((x) => x.format))]; } }
/** Banks offering a format, with the part label shown in that format's exam picker. */
export const banksForFormat = (fmt: Format) => EXAM_BANKS.flatMap((b) => { const part = b.parts?.find((p) => p.format === fmt); return part ? [{ bank: b, part }] : []; });
export const bankById = (id: string) => EXAM_BANKS.find((b) => b.id === id);
/** Whether an item belongs to the bank: its format suits the exam and its content matches the exam's focus. */
export function inBank(bank: ExamBank, fmt: Format, item: Item): boolean {
  if (!bank.formats.includes(fmt)) return false;
  const exams = item["exams"]; if (Array.isArray(exams) && exams.length) return exams.includes(bank.id);
  return bank.match.test(JSON.stringify(item));
}
