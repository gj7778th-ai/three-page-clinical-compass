import catalogue from "@/data/catalogue.json";
import presentationNumbers from "@/data/presentation-numbers.json";
import { appendStandaloneChapters } from "@/lib/guideChapters";

/** s = catalogue section, or "@<Chapter name>" for topics added from textbooks; src = source book. */
export type CatItem = { n: number; t: string; s: string; src?: string };
export const catalogueItems = catalogue as CatItem[];

/** Book chapters (user-defined order). `sections` = catalogue section names; `match` = keyword fallback on titles. */
export const CHAPTERS: { name: string; sections?: string[]; match?: RegExp }[] = [
  { name: "Cardiovascular System", sections: ["Cardiovascular presentations"] },
  { name: "Respiratory System", sections: ["Respiratory presentations"] },
  { name: "Digestive System", sections: ["Gastrointestinal and abdominal presentations"] },
  { name: "Central Nervous System", sections: ["Neurological presentations"] },
  { name: "Peripheral Nervous System", match: /\b(?:numb(?:ness)?|tingl\w*|pins and needles|nerve|neuropath\w*|carpal|sciatica)\b/i },
  { name: "Urogenital System", sections: ["Renal and urinary presentations"] },
  { name: "Men's Health", match: /\b(prostat|erecti|testic|testosterone|androgen|anabolic|scrot|penis|penile|vasectom|ejaculat|foreskin|phimosis|paraphimosis|peyronie|hypospad|circumcis|men's|male infertil)/i },
  { name: "Women's Health", sections: ["Reproductive, sexual and genitourinary health"] },
  { name: "Musculoskeletal System & Spine", sections: ["Musculoskeletal and rheumatological presentations", "Sports and exercise medicine"] },
  { name: "Endocrine & Metabolic", sections: ["Endocrine, diabetes and metabolic presentations"] },
  { name: "Eyes", sections: ["Eye and vision presentations"] },
  { name: "Ears, Nose, Neck & Face", sections: ["Ear, nose, throat and oral presentations"] },
  { name: "Mouth & Throat", sections: ["Mouth and throat presentations"] },
  { name: "Skin", sections: ["Dermatology, hair and nail presentations", "Skin diseases and inflammatory dermatoses", "Skin infections, wounds and ulceration", "Skin cancers and suspicious lesions", "Lumps, bumps, cysts and soft-tissue masses"] },
  { name: "STIs & Sexual Health", sections: ["Sexual health medicine and sexually transmitted infections"] },
  { name: "Infections & Immunology", sections: ["Infectious diseases, allergies and immunology"] },
  { name: "Parasites & Infestations", sections: ["Infestations and parasitic skin conditions"] },
  { name: "Travel Medicine", sections: ["Travel medicine and pre-travel consultations", "Refugee, migrant and culturally responsive medicine"] },
  { name: "Tropical Medicine", sections: ["Tropical medicine and imported infections"] },
  { name: "Diving Medicine", sections: ["Diving and underwater medicine"] },
  { name: "Aviation Medicine", sections: ["Aviation medicine and pilot fitness", "Inflight medicine and cabin-environment health"] },
  { name: "Occupational Medicine", sections: ["Occupational medicine and workplace health", "Occupational exposure and fitness for hazardous work", "Veterans’ health and military service", "Military medicine and operational health"] },
  { name: "Psychiatry & Mental Health", sections: ["Mental health and psychological presentations", "Bereavement-related clinical assessment and follow-up"] },
  { name: "Sleep Medicine", sections: ["Sleep, fatigue and functional presentations"], match: /\b(snor|sleep apn|insomnia|narcolep|parasomn|sleepwalk|night terror|microsleep|restless leg)/i },
  { name: "Paediatrics & Adolescents", sections: ["Paediatric presentations", "Child development and neurodevelopmental medicine", "Adolescent medicine and young people's health"] },
  { name: "Gynaecology & Obstetrics", sections: ["Pregnancy, postpartum and maternity care", "Fertility, infertility and preconception medicine", "IVF, assisted reproduction and third-party reproduction", "Pregnancy decisions, pregnancy loss and reproductive ethics"] },
  { name: "Local Anaesthesia & Procedures", match: /\b(?:local anaesth\w*|sutur\w*|excision|procedure|wound repair)\b/i },
  { name: "General Anaesthesia & Peri-operative", match: /\b(?:surgery|operations?|operative|pre-?op(?:erative)?|post-?op(?:erative)?|general anaesth\w*)\b/i },
  { name: "Expedition, High-Altitude & Environmental", sections: ["High-altitude and mountain medicine", "Wilderness, expedition and remote-area medicine", "Environmental, occupational and exposure medicine", "Disaster, emergency and mass-casualty medicine"] },
  { name: "Bites & Stings", sections: ["Animal bites, human bites and insect bites", "Stings, envenomation and allergic reactions"] },
  { name: "Blood & Bone Marrow (incl. Myeloproliferative & Lymphomas)", sections: ["Haematology and blood disorders"], match: /polycythaemia|myelo|thrombocyth|platelet count|leukaemia|haemoglobin is high|lymphoma|hodgkin|waldenstr|mastocyt|macroglobulin/i },
  { name: "Oncology & Palliative Care", sections: ["Oncology, cancer symptoms and survivorship", "Palliative medicine and end-of-life care", "Organ donation, transplantation and living donors"] },
  { name: "Older Persons & Disability", sections: ["Geriatrics, falls, frailty and functional decline", "Disability medicine, functional assessment and support services", "Rehabilitation, complex chronic disease and care coordination", "Elder abuse, neglect and safeguarding older adults"] },
  { name: "Preventive Care: Health Checks, Care Plans, Immunisation & Screening", sections: ["Preventive medicine, screening and health optimisation", "Prevention, environmental health and emerging practice needs", "Aboriginal and Torres Strait Islander health"] },
  { name: "Prescribing & Medication Requests", sections: ["Prescription, medication and treatment requests"] },
  { name: "Sports Medicine & Injuries", match: /^$/ },
  { name: "Cannabis Medicine", match: /^$/ },
  { name: "Functional & Integrative Medicine", match: /^$/ },
  { name: "Addiction Medicine", sections: ["Addiction medicine and substance-use disorders"] },
  { name: "Telehealth Consultations", match: /^$/ },
  { name: "Domestic Violence & Abuse", sections: ["Domestic and family violence", "Adult abuse, neglect and coercive control"], match: /\b(domestic violence|family violence|intimate partner|child abuse|elder abuse|sexual abuse|physical abuse|strangl|coercive)/i },
  { name: "Rural & Remote Medicine", sections: ["Rural, remote and resource-limited practice"], match: /^$/ },
  { name: "Trauma & Initial Management", match: /^$/ },
  { name: "Dilemmas in General Practice", sections: ["Ethical dilemmas in everyday general practice", "Consent, confidentiality, capacity and professional boundaries", "Death certification, family communication and ethical dilemmas", "Family circumstances, custody and child-related requests", "Missed diagnosis, delayed diagnosis and diagnostic error"], match: /^$/ },
  { name: "Everyday Non-Clinical Scenarios", sections: ["Certificates, Centrelink, work capacity and insurance requests", "Practice access, continuity, referrals and difficult consultations", "Practice systems, clinical governance and health technology"] },
  { name: "Miscellaneous", match: /^$/, sections: ["Public health, evidence-based practice and quality improvement", "Doctors' health, professional conduct and reflective practice", "Forensic medicine, safeguarding and interpersonal violence", "Gaol, prison and correctional medicine"] },
  { name: "History Taking", match: /^$/ },
  { name: "Physical Examination", match: /^$/ },
  { name: "Choosing & Interpreting Pathology", match: /^$/ },
];

const used = new Set(CHAPTERS.flatMap((c) => c.sections ?? []));
const otherSections = [...new Set(catalogueItems.map((i) => i.s))].filter((s) => !used.has(s) && !s.startsWith("@"));

/** Explicit textbook tags and catalogue sections outrank title-keyword fallback. */
const chapterNames = new Set(CHAPTERS.map((c) => c.name));
const CHAPTER_ALIASES: Record<string, string> = {
  "Blood Diseases": "Blood & Bone Marrow (incl. Myeloproliferative & Lymphomas)",
  "Choosing Pathology Tests": "Choosing & Interpreting Pathology",
};
export function chapterFor(i: CatItem): string {
  // Owner-confirmed home for P318; do not move the other sports catalogue items.
  if (i.n === 1168) return "Sports Medicine & Injuries";
  if (i.s.startsWith("@")) {
    const name = CHAPTER_ALIASES[i.s.slice(1)] ?? i.s.slice(1);
    return chapterNames.has(name) ? name : "Miscellaneous";
  }
  const section = CHAPTERS.find((c) => c.sections?.includes(i.s));
  if (section) return section.name;
  // An official section without a consolidated chapter still owns its topics.
  if (i.s.trim()) return i.s;
  return CHAPTERS.find((c) => c.match?.test(i.t))?.name ?? "Miscellaneous";
}
/** Merged presentations: the old catalogue ID opens the sheet it was merged into (numbers kept). */
/** 1862 "I have workplace injury" and 525 "modified duties while recovering" duplicate 501 and 524 (owner, 24 Dec 2026). */
export const MERGED_INTO: Record<number, number> = { 1980: 2029, 1862: 501, 525: 524 };
const home = new Map<number, string>();
for (const i of catalogueItems) if (!MERGED_INTO[i.n]) home.set(i.n, chapterFor(i));

export const chapters = [
  ...CHAPTERS.map((c) => ({ name: c.name, items: catalogueItems.filter((i) => home.get(i.n) === c.name) })),
  ...otherSections.map((s) => ({ name: s, items: catalogueItems.filter((i) => home.get(i.n) === s) })),
];

/** Preserve published P identifiers when correcting chapter placements; append new ones. */
export const presentationChapters = (() => {
  const numbers: Record<string, number> = presentationNumbers;
  let seq = Math.max(0, ...Object.values(numbers));
  return chapters.map((c) => ({ ...c, items: c.items.map((i) => ({ ...i, seq: numbers[String(i.n)] ?? ++seq })).sort((a, b) => a.seq - b.seq) }));
})();

export type { Condition } from "./conditionCatalog";

/** Part 1: clinical skills (history, exam, pathology, imaging, ECG, GP aids), numbered S1…. */
export const SKILLS: { name: string; topics: string[]; ref?: { slug: string; label: string } }[] = [
  { name: "History Taking", topics: ["Structure of a GP consultation", "Presenting complaint (SOCRATES / OLD CARTS)", "Past medical, surgical and medication history", "Allergies and adverse reactions", "Family and genetic history", "Social history: smoking, alcohol, drugs, occupation, housing", "Sexual and reproductive history", "Psychiatric history and risk assessment", "Paediatric history and developmental milestones", "Older person history and collateral history", "Travel and exposure history", "Telehealth history taking", "Culturally safe history (Aboriginal and Torres Strait Islander, interpreters)"] },
  { name: "Physical Examination", topics: ["General inspection and vital signs", "Cardiovascular examination", "Respiratory examination", "Abdominal examination", "Neurological examination (upper and lower limb, cranial nerves)", "Musculoskeletal: GALS, spine, shoulder, hip, knee, ankle, hand", "Eye examination and fundoscopy", "ENT and oral examination", "Skin examination and dermoscopy", "Breast examination", "Male genital and rectal examination", "Female pelvic and speculum examination", "Thyroid and neck examination", "Paediatric and newborn examination", "Mental state examination and cognitive screening", "Remote (telehealth) examination"] },
  { name: "Choosing & Interpreting Pathology", ref: { slug: "pathology", label: "Combined Pathology Test Selection Guide (full) + microscopy & biopsy pictures" }, topics: ["Full blood count", "Iron studies, B12 and folate", "Electrolytes, urea and creatinine (eGFR)", "Liver function tests", "Thyroid function tests", "Lipids and HbA1c / glucose", "CRP and ESR", "Coagulation and D-dimer", "Troponin and BNP", "Urinalysis, urine MCS and ACR", "Autoimmune serology (ANA, RF, anti-CCP)", "Tumour markers (PSA, CA-125, CEA)", "STI and blood-borne virus testing", "Microbiology swabs and stool tests", "Vitamin D, calcium and bone markers", "Hormone tests (fertility, menopause, testosterone)", "Therapeutic drug monitoring", "MBS rules and avoiding over-investigation"] },
  { name: "Choosing & Interpreting Imaging", ref: { slug: "radiology", label: "Radiology findings guide (full) + image examples" }, topics: ["Plain X-ray, fluoroscopy, US, CT and MRI principles", "Radiation protection and contrast precautions", "Making a radiology referral", "Which investigation: classic cases", "CXR checklist, anatomy and classic cases", "AXR checklist, anatomy and classic cases", "Extremity, pelvis and face X-ray: anatomy and classic cases", "Fluoroscopy and ultrasound: checklist and classic cases", "CT chest, abdomen and head: anatomy and classic cases", "IVU and CT KUB", "CT and MR angiography", "MRI head and spine classic cases", "Cervical spine imaging", "Interventional radiology", "Nuclear medicine", "Chest X-ray interpretation", "Abdominal X-ray", "Musculoskeletal X-ray and fractures", "Ultrasound: abdomen, pelvis, thyroid, soft tissue", "Obstetric ultrasound", "Doppler and DVT studies", "CT: head, chest (CTPA), abdomen", "MRI: spine, joints, brain", "Mammography and breast ultrasound", "Bone densitometry (DXA)", "Echocardiography and stress testing", "Radiation dose, pregnancy and imaging choice", "Imaging referral rules (Medicare, RANZCR guidance)"] },
  { name: "Genes, Chromosomes & Patterns of Inheritance", topics: ["DNA, genes, chromosomes and karyotype", "Mutations: point, deletion, duplication, copy-number variants", "Autosomal dominant inheritance", "Autosomal recessive inheritance and carrier screening", "X-linked recessive and dominant inheritance", "Mitochondrial (maternal) inheritance", "Trinucleotide repeats and anticipation", "Genomic imprinting and uniparental disomy", "Mosaicism and reduced penetrance", "Multifactorial (polygenic) inheritance", "Drawing and reading a pedigree", "Reproductive carrier screening (Medicare items) and prenatal NIPT", "Newborn bloodspot screening in Australia", "Genetic testing: karyotype, microarray, gene panels, exome", "Pharmacogenomics (e.g. HLA-B*5801, CYP2C19, TPMT)", "Hereditary cancer referral (BRCA, Lynch) and eviQ guidance", "Referral to clinical genetics and genetic counselling", "Ethics, consent, insurance and family disclosure"] },
  { name: "ECG Interpretation", topics: ["Normal ECG and systematic reading", "Rate, rhythm and axis", "Sinus rhythms and sinus arrhythmia", "Atrial fibrillation and flutter", "SVT and WPW", "Ventricular tachycardia and fibrillation", "Heart blocks (1st, 2nd, 3rd degree)", "Bundle branch blocks", "STEMI and its territories", "NSTEMI / ischaemia (ST depression, T inversion)", "Pericarditis", "LVH and strain", "Pulmonary embolism patterns", "Electrolytes: hyperkalaemia, hypokalaemia, calcium", "Long QT and drug effects", "Paediatric and athlete ECG variants", "Pacemaker ECGs"] },
  { name: "GP Aids: Calculators, Questionnaires & Scores", topics: ["Australian CVD risk calculator", "AUSDRISK", "CHA2DS2-VA and HAS-BLED", "Wells (DVT/PE) and PERC", "HEART score", "CURB-65", "eGFR and Cockcroft-Gault", "BMI, waist and growth charts", "K10, PHQ-9 and GAD-7", "EPDS (Edinburgh Postnatal Depression Scale)", "AUDIT-C and alcohol tools", "MMSE, GPCOG and RUDAS", "Ottawa ankle and knee rules", "Canadian C-spine and CT head rules", "FRAX / fracture risk", "Centor / McIsaac", "Asthma control test and COPD CAT", "Paediatric dosing by weight", "Sleep: STOP-BANG and Epworth", "Mallampati airway score", "GCS and AVPU", "IPSS prostate symptom score", "DASS-21", "Functional assessment: ADL, IADL, Barthel, TUG", "Disability: WHODAS, Barthel, IADL, Rankin, Frailty, ECOG", "ABG analysis", "AQ-10 autism screen (adults)", "Murtagh PROMPT diagnostic model"] },
  { name: "Teleconsultation", ref: { slug: "teleconsultation", label: "Teleconsultation guide (full): steps, privacy and confidentiality, ICE, suitable vs unsuitable presentations" }, topics: ["Steps in a teleconsultation: prepare → open → assess → plan → wrap up → document", "Calling the patient: identity, location, call-back number and consent", "Greetings and opening the call", "Sign posting: narrating the structure of the call", "ICE by phone: ideas, concerns and expectations", "History taking when you cannot examine", "Guided self-examination and home devices (BP cuff, peak flow, pulse oximeter)", "Privacy and confidentiality (Australian Privacy Principles, recordings, third parties)", "Safety netting when you are not in the room", "Wrapping up: summarising and teach-back", "Indicating you are wrapping up and saying goodbye", "Documentation checklist for every teleconsultation", "Limitations of teleconsultation", "Presentations suitable for teleconsultation", "Presentations NOT suitable — bring in face-to-face"] },
  { name: "Fitness to Fly", ref: { slug: "fitness-to-fly", label: "Fitness to fly (full guide): Qantas, IATA, BTS" }, topics: ["Cabin environment and physiology", "Qantas medical clearance", "Condition-by-condition waiting times", "Pregnancy and newborn travel", "Oxygen, equipment and medicines", "Travel-related VTE prevention", "Ear, sinus and motion sickness", "Other guidelines (IATA, BTS, AsMA, CASA)", "GP documentation checklist"] },
  { name: "Bariatrics, Diet & Exercise", ref: { slug: "bariatrics", label: "Bariatrics, diet & exercise (full guide)" }, topics: ["Obesity assessment: BMI, waist, Edmonton staging, secondary causes", "The weight conversation: 5As and motivational interviewing", "Dietary approaches: ADG, Mediterranean, VLED, fasting, low-carb", "Special diets: diabetes, heart, CKD, FODMAP, coeliac, pregnancy, elderly", "Exercise prescription: FITT, guidelines by age, condition-specific", "Weight-loss medicines: doses, side effects, monitoring", "Bariatric surgery: criteria, procedures, GP work-up", "Post-bariatric care: supplements, bloods, dumping, red flags", "Children and adolescent weight management", "Care planning and MBS items", "GP aids: BMI, diaries, handouts"] },
  { name: "Adolescent Health (incl. Gender Dysphoria)", topics: ["HEEADSSS psychosocial assessment", "Confidentiality and mature minor (Gillick) consent", "Adolescent mental health and self-harm", "Puberty: normal, early and delayed", "Contraception and sexual health in teens", "Eating disorders in adolescents", "Substance use in young people", "School refusal and bullying", "Transition to adult care", "Gender dysphoria: Gender identity terms and inclusive practice", "Gender dysphoria: Assessing gender dysphoria / incongruence", "Gender dysphoria: Children and adolescents: referral pathways", "Gender dysphoria: Informed-consent model of hormone therapy", "Gender dysphoria: Feminising hormone therapy: dosing and monitoring", "Gender dysphoria: Masculinising hormone therapy: dosing and monitoring", "Gender dysphoria: Mental health support and minority stress", "Gender dysphoria: Fertility preservation and surgery referral", "Gender dysphoria: Screening and preventive care for trans and gender-diverse people"] },
  { name: "Immunisations by Age Group", ref: { slug: "immunisations", label: "Immunisations by Age Group (full guide)" }, topics: ["NIP schedule with Australian brand names, catch-up, special groups, side effects, contraindications and pre-vaccination checklist."] },
  { name: "Therapeutics", ref: { slug: "therapeutics", label: "Therapeutics (full guide)" }, topics: ["How drugs work, pharmacokinetics, drug classes by system with doses, side effects, contraindications and interactions."] },
  { name: "Polypharmacy & Medication Review", ref: { slug: "polypharmacy", label: "Polypharmacy & Medication Review (full guide)" }, topics: ["Deprescribing, 10-step review, worked examples and review template."] },
  { name: "Aboriginal & Torres Strait Islander Health", ref: { slug: "indigenous-health", label: "Aboriginal & Torres Strait Islander Health (full guide)" }, topics: ["Cultural safety, MBS 715, key conditions and presentations, preventive extras."] },
  { name: "Health Assessments & Care Plans", ref: { slug: "care-plans", label: "Health Assessments & Care Plans (full guide)" }, topics: ["Health assessments by age/group, chronic condition plans, mental health plans and FPS worked examples."] },
  { name: "Rural & Remote Medicine", ref: { slug: "rural-medicine", label: "Rural & Remote Medicine (full guide)" }, topics: ["Constraints, typical presentations, retrieval and packaging of casualties."] },
  { name: "Trauma & Initial Management", ref: { slug: "trauma", label: "Trauma & Initial Management (full guide)" }, topics: ["(C)ABCDE, secondary survey, specific injuries, tetanus prophylaxis and transfer."] },
  { name: "Domestic Violence, Child & Elder Abuse", ref: { slug: "abuse", label: "Domestic Violence, Child & Elder Abuse (full guide)" }, topics: ["Recognition, asking, safety planning, mandatory reporting and workplace abuse."] },
  { name: "Sleep Medicine", ref: { slug: "sleep-medicine", label: "Sleep Medicine (full guide)" }, topics: ["OSA, insomnia, microsleeps, narcolepsy, parasomnias, restless legs and paediatric sleep."] },
  { name: "Older Adults, Capacity & Palliative Care", ref: { slug: "older-adults", label: "Older Adults, Capacity & Palliative Care (full guide)" }, topics: ["Geriatric presentations, memory testing, capacity, advance directives, DNR, palliative care, driving over 70."] },
  { name: "Latest Drug Releases & New Protocols", ref: { slug: "new-drugs", label: "Latest Drug Releases & New Protocols (full guide)" }, topics: ["Recent medicines, procedures and screening programs."] },
  { name: "Occupational Medicine Essentials", ref: { slug: "occupational", label: "Occupational Medicine Essentials (full guide)" }, topics: ["Work-relatedness decisions, zoonoses, injection injuries, burns, falls, whiplash, work stress."] },
  { name: "Ramadan Fasting with Diabetes", ref: { slug: "ramadan-diabetes", label: "Ramadan Fasting with Diabetes (full guide)" }, topics: ["Risk category, medicine and insulin changes, glucose testing, when to break the fast."] },
  { name: "Specialty Quick Guides", ref: { slug: "specialties", label: "Specialty quick guides (full): military, diving, altitude, aviation, marine, HIV/BBV, regenerative, functional, metabolic, dietetics, sports, allergy" }, topics: ["Military and veterans' medicine", "Diving medicine", "Wilderness and high altitude", "Aviation medicine", "Marine medicine", "HIV and blood-borne viruses", "Regenerative medicine", "Functional and integrative medicine", "Metabolic medicine", "Dietetics and weight-loss diets", "Sports and exercise medicine", "Allergy and immunology"] },
  { name: "30 Domains of a GP Consultation", ref: { slug: "consult-domains", label: "30 consultation domains (full guide): ICE, shared decisions, safety-netting, cascading approach, 10-point safety check" }, topics: ["Clinical assessment and diagnostic reasoning (domains 1–10)", "Patient-centred care and communication incl. ICE (11–16)", "Prevention and long-term health (17–22)", "Safety, ethical and professional responsibilities (23–26)", "Coordination, follow-up and safety-netting (27–29)", "Closure and documentation (30)", "Cascading consultation worked example", "10-point consultation safety check"] },
  { name: "System History & Examination Posters", ref: { slug: "posters", label: "System posters: history questions, systematic exam with pictures, findings & interpretation" }, topics: ["Cardiovascular", "Respiratory", "Abdomen & GI"] },
  { name: "Domains of Australian General Practice", ref: { slug: "domains", label: "Domains of Australian General Practice (full guide): RACGP five domains + Aboriginal & Torres Strait Islander Health and Rural Health units" }, topics: ["Domain 1 – Communication skills and the patient-doctor relationship", "Domain 2 – Applied professional knowledge and skills", "Domain 3 – Population health and the context of general practice", "Domain 4 – Professional and ethical role", "Domain 5 – Organisational and legal dimensions", "Aboriginal and Torres Strait Islander Health unit", "Rural Health unit", "Key contextual focus areas (mental health, cardiovascular, child and youth, palliative)", "How the GP-domain blocks on each sheet map to the RACGP domains"] },
  { name: "RACGP & ACRRM Exam and Consultation Domains", ref: { slug: "exam-domains", label: "RACGP & ACRRM domains tested in exams and consultations (full guide)" }, topics: ["RACGP five domains", "ACRRM eight domains", "Clinical subject areas assessed in both fellowships", "How the domains are examined (AKT, KFP, CCE, MCQ, StAMPS, CBD, MiniCEX, MSF)", "Exam preparation program", "Consultation framework: face-to-face", "Consultation framework: telehealth", "Consultation framework: examination station"] },
];
export const skills = (() => {
  let seq = 0;
  return appendStandaloneChapters(SKILLS).map((c) => ({ name: c.name, ref: c.ref, topics: c.topics.map((t) => ({ t, seq: ++seq })) }));
})();

/** Specialty guide chapters shown inside their Part 1 specialty chapter (S numbers unchanged; keyed by guide chapter name). */
export const GUIDE_HOME: Record<string, string> = {
  "Fitness to Fly": "Aviation Medicine",
  "Bariatrics, Diet & Exercise": "Endocrine & Metabolic",
  "Ramadan Fasting with Diabetes": "Endocrine & Metabolic",
  "Adolescent Health (incl. Gender Dysphoria)": "Paediatrics & Adolescents",
  "Immunisations by Age Group": "Preventive Care: Health Checks, Care Plans, Immunisation & Screening",
  "Aboriginal & Torres Strait Islander Health": "Preventive Care: Health Checks, Care Plans, Immunisation & Screening",
  "Polypharmacy & Medication Review": "Prescribing & Medication Requests",
  "New Medicines & Protocol Appraisal": "Prescribing & Medication Requests",
  "Sleep Medicine": "Sleep Medicine",
  "Rural & Remote Medicine": "Rural & Remote Medicine",
  "Remote & Rural Emergency Care (PCCM)": "Rural & Remote Medicine",
  "Trauma & Initial Management": "Trauma & Initial Management",
  "Domestic Violence, Child & Elder Abuse": "Domestic Violence & Abuse",
  "Occupational & Insurance Medicine": "Occupational Medicine",
  "Fitness to Drive": "Occupational Medicine",
  "Centrelink DSP & NDIS Documentation": "Everyday Non-Clinical Scenarios",
  "Older Adults, Capacity & Palliative Care": "Older Persons & Disability",
  "Focused Psychological Strategies": "Psychiatry & Mental Health",
  "Teleconsultation": "Telehealth Consultations",
  "Dermatology Consultation Scheme": "Skin",
  "Health Assessments & Care Plans": "Preventive Care: Health Checks, Care Plans, Immunisation & Screening",
  "Latest Drug Releases & New Protocols": "Prescribing & Medication Requests",
  "Occupational Medicine Essentials": "Occupational Medicine",
  "Therapeutics": "Prescribing & Medication Requests",
  "System History & Examination Posters": "Physical Examination",
  "Diagnostic Panels & Investigation Stewardship": "Choosing & Interpreting Pathology",
};
/** Display-only names preserve all existing S identifiers and reference URLs. */
export function chapterLabel(name: string): string {
  const labels: Record<string, string> = {
    "Choosing & Interpreting Pathology": "Combined Pathology and Imaging – Test Selection & Interpretation",
    "Choosing & Interpreting Imaging": "Combined Pathology and Imaging – Diagnostic Imaging & Interpretation",
    "Genes, Chromosomes & Patterns of Inheritance": "Genetics, Genomics & Genetic Counselling",
    "Physical Signs: Recognition & Interpretation": "Atlas",
    "Miscellaneous": "Public Health, Professional Practice & Forensic Medicine",
  };
  return labels[name] ?? name;
}
export const guidesByChapter = (name: string) => skills.filter((c) => GUIDE_HOME[c.name] === name);

/** Part 3: practical procedures and practice-based topics, numbered PR1…. */
export const PROCEDURES: { name: string; topics: string[] }[] = [
  { name: "Cardiorespiratory Tests", topics: ["Recording a 12-lead ECG (lead placement, artefact)", "Spirometry with bronchodilator response", "Peak flow measurement and diary", "Ankle-brachial index (ABI) with Doppler", "24-hour ambulatory blood pressure monitoring (ABPM) and orthostatic BP recording", "Holter monitor fitting, event diary and trace-quality checks (24-hour to 7-day)", "Pulse oximetry and home oxygen assessment", "Setting up CPAP and troubleshooting", "Ventilator basics: modes, settings and alarms", "Nebuliser and spacer technique"] },
  { name: "Splints, Casts & Plasters", topics: ["Principles of splinting", "Volar wrist (cock-up) splint", "Scaphoid / thumb spica", "Ulnar gutter and buddy strapping", "Below-knee backslab and walking cast", "Above-elbow backslab", "Collar and cuff, broad arm sling", "Cast checks and complications (compartment syndrome)"] },
  { name: "Injections, IV & Phlebotomy", topics: ["IM, subcut and intradermal injections", "Joint and soft-tissue injections (shoulder, knee, trigger finger, tennis elbow)", "Vitamin B12 and iron infusion", "IV cannulation", "IV infusion set-up and fluid rates", "Phlebotomy (venepuncture) and tube order", "Paediatric blood collection", "Implanon insertion/removal and Mirena/IUD insertion", "Intralesional cortisone into keloid and hypertrophic scars", "Intralesional cortisone into scalp (alopecia areata)", "Androgen (testosterone) replacement injections and monitoring"] },
  { name: "Wounds & Minor Surgery", topics: ["Local anaesthesia and digital nerve block", "Wound assessment and cleaning", "Wound suturing: simple, mattress, subcuticular", "Glue and steri-strips", "Foreign body removal: skin, eye, ear, nose", "Lipoma excision", "Sebaceous (epidermoid) cyst excision", "Ingrown toenail wedge resection", "Incision and drainage of abscess", "Cryotherapy", "Skin flaps (advancement, rotation, transposition)", "Skin grafts (split and full thickness)", "Tongue-tie (frenotomy) release in clinic", "Fish-hook removal (push-through, string-yank, needle-cover)", "Ring removal (string wrap, ring cutter)", "Nasal foreign body removal (parent's kiss, suction, hook)", "Corneal foreign body removal and rust ring", "Neonatal and adult circumcision", "No-scalpel vasectomy", "Dermal (contraceptive and cosmetic) implants: insertion and removal", "Check tetanus (ADT) status in every injury"] },
  { name: "Skin Diagnostics & Biopsies", topics: ["Dermoscopy: technique and patterns", "Shave biopsy", "Punch biopsy", "Excision biopsy and margins", "KOH test for fungal infection", "Skin scrapings and nail clippings", "Wood's lamp examination"] },
  { name: "Reductions & Relocations", topics: ["Pulled (nursemaid's) elbow reduction", "Anterior shoulder dislocation reduction", "Hip dislocation: assessment and referral", "Patellar dislocation reduction", "Knee dislocation: vascular check and referral", "Ankle fracture-dislocation: realignment", "Finger and toe dislocation reduction", "Reducing phimosis (stretching, topical steroid)", "Reducing paraphimosis"] },
  { name: "Women's Health Procedures", topics: ["Cervical screening test (clinician- and self-collected)", "Speculum examination and swabs", "Pessary fitting", "Breast examination technique"] },
  { name: "Eye Procedures", topics: ["Slit lamp examination", "Tonometry (Goldmann, iCare, non-contact)", "Perimetry (visual fields: confrontation and automated)", "Fluorescein staining", "Corneal foreign body removal and rust ring", "Eversion of the eyelid"] },
  { name: "Child Health Procedures", topics: ["Assessing developmental milestones (0–5 years)", "Plotting paediatric growth charts (WHO/CDC)", "Head circumference and percentile tracking", "Healthy Kids Check (4-year-old)", "Hearing and vision screening in children"] },
  { name: "Diagnostic Monitoring & Audiology", topics: ["Pure-tone audiometry: air and bone conduction, masking and threshold recording", "Impedance audiometry (tympanometry): probe checks, tympanogram acquisition and limitations"] },
  { name: "Aesthetic Procedures", topics: ["Aesthetic consultation, consent and patient selection", "Botulinum toxin injection for facial lines", "Dermal filler injection and vascular occlusion emergency", "Chemical peels", "Microneedling", "Laser and intense pulsed light (IPL) basics", "Sclerotherapy for spider veins", "Removal of skin tags, seborrhoeic keratoses and milia", "Tattoo removal principles", "Management of aesthetic complications"] },
];
/** Part 5: standalone specialty domains (now empty: adolescent health incl. gender dysphoria moved into Part 3). */
export const SPECIALTIES: { name: string; topics: string[] }[] = [
];
export const specialties = (() => {
  let seq = 0;
  return SPECIALTIES.map((c) => ({ name: c.name, topics: c.topics.map((t) => ({ t, seq: ++seq })) }));
})();
export const procedures = (() => {
  let seq = 0;
  return PROCEDURES.map((c) => ({ name: c.name, topics: c.topics.map((t) => ({ t, seq: ++seq })) }));
})();

/** Only explicit guide requests may substitute a reference; symptoms never do. */
const GUIDE_MAP: [RegExp, string][] = [
  [/^Ramadan fasting (?:guide|with diabetes)$/i, "ramadan-diabetes"],
  [/^(?:Immunisation|Vaccination) (?:guide|schedule)$/i, "immunisations"],
  [/^Polypharmacy (?:and |& )medication review guide$/i, "polypharmacy"],
];
export const guideFor = (t: string) => GUIDE_MAP.find(([r]) => r.test(t))?.[1];

/** "P123" (display number) → catalogue ID, so links typed with the P number open the right sheet. */
export function catalogueIdForP(param: string): number | undefined {
  const m = /^p(\d+)$/i.exec(param.trim()); if (!m) return undefined;
  const seq = Number(m[1]);
  return presentationChapters.flatMap((c) => c.items).find((i) => i.seq === seq)?.n;
}
