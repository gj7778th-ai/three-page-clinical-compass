import catalogue from "@/data/catalogue.json";
import conditionsData from "@/data/conditions.json";

/** s = catalogue section, or "@<Chapter name>" for topics added from textbooks; src = source book. */
export type CatItem = { n: number; t: string; s: string; src?: string };
export const catalogueItems = catalogue as CatItem[];

/** Book chapters (user-defined order). `sections` = catalogue section names; `match` = keyword fallback on titles. */
export const CHAPTERS: { name: string; sections?: string[]; match?: RegExp }[] = [
  { name: "Cardiovascular System", sections: ["Cardiovascular presentations"] },
  { name: "Respiratory System", sections: ["Respiratory presentations"] },
  { name: "Digestive System", sections: ["Gastrointestinal and abdominal presentations"] },
  { name: "Central Nervous System", sections: ["Neurological presentations"] },
  { name: "Peripheral Nervous System", match: /numb|tingl|pins and needles|nerve|neuropath|carpal|sciatica/i },
  { name: "Urogenital System", sections: ["Renal and urinary presentations"] },
  { name: "Men's Health", match: /\b(prostate|erect|testic|scrot|penis|vasectomy|men's)\b/i },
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
  { name: "Inflight & Flight Emergencies", sections: ["Inflight medicine and cabin-environment health"] },
  { name: "Travel Medicine", sections: ["Travel medicine and pre-travel consultations"] },
  { name: "Tropical Medicine", sections: ["Tropical medicine and imported infections"] },
  { name: "Diving Medicine", sections: ["Diving and underwater medicine"] },
  { name: "Aviation Medicine", sections: ["Aviation medicine and pilot fitness"] },
  { name: "Occupational Medicine", sections: ["Occupational medicine and workplace health", "Occupational exposure and fitness for hazardous work", "Certificates, Centrelink, work capacity and insurance requests"] },
  { name: "Psychiatry & Mental Health", sections: ["Mental health and psychological presentations", "Sleep, fatigue and functional presentations", "Addiction medicine and substance-use disorders"] },
  { name: "Paediatrics & Adolescents", sections: ["Paediatric presentations", "Child development and neurodevelopmental medicine", "Adolescent medicine and young people's health"] },
  { name: "Gynaecology & Obstetrics", sections: ["Pregnancy, postpartum and maternity care", "Fertility, infertility and preconception medicine", "IVF, assisted reproduction and third-party reproduction", "Pregnancy decisions, pregnancy loss and reproductive ethics"] },
  { name: "Local Anaesthesia & Procedures", match: /anaesth|suture|excision|procedure|wound repair/i },
  { name: "General Anaesthesia & Peri-operative", match: /surgery|operation|pre-?op|anaesthetic/i },
  { name: "Expedition, High-Altitude & Environmental", sections: ["High-altitude and mountain medicine", "Wilderness, expedition and remote-area medicine", "Environmental, occupational and exposure medicine", "Disaster, emergency and mass-casualty medicine"] },
  { name: "Bites & Stings", sections: ["Animal bites, human bites and insect bites", "Stings, envenomation and allergic reactions"] },
  { name: "Blood Diseases", sections: ["Haematology and blood disorders"] },
  { name: "Oncology & Palliative Care", sections: ["Oncology, cancer symptoms and survivorship", "Palliative medicine and end-of-life care"] },
  { name: "Myeloproliferative Disorders", match: /polycythaemia|myelo|thrombocyth|platelet count|leukaemia|haemoglobin is high/i },
  { name: "Older Persons & Disability", sections: ["Geriatrics, falls, frailty and functional decline", "Disability medicine, functional assessment and support services", "Rehabilitation, complex chronic disease and care coordination", "Elder abuse, neglect and safeguarding older adults"] },
  { name: "Preventive Care: Health Checks, Care Plans, Immunisation & Screening", sections: ["Preventive medicine, screening and health optimisation", "Prevention, environmental health and emerging practice needs", "Aboriginal and Torres Strait Islander health"] },
  { name: "Prescribing & Medication Requests", sections: ["Prescription, medication and treatment requests"] },
  { name: "Sports Medicine & Injuries", match: /^$/ },
  { name: "Cannabis Medicine", match: /^$/ },
  { name: "Functional & Integrative Medicine", match: /^$/ },
  { name: "Addiction Medicine", match: /^$/ },
  { name: "Telehealth Consultations", match: /^$/ },
  { name: "Dilemmas in General Practice", match: /^$/ },
  { name: "General & Undifferentiated", sections: ["General, undifferentiated and acute presentations"] },
];

const used = new Set(CHAPTERS.flatMap((c) => c.sections ?? []));
const otherSections = [...new Set(catalogueItems.map((i) => i.s))].filter((s) => !used.has(s) && !s.startsWith("@"));

/** Each presentation is placed in exactly one chapter so numbering is unique:
 *  textbook "@Chapter" tags first, then keyword chapters, then catalogue sections. */
const chapterNames = new Set(CHAPTERS.map((c) => c.name));
const home = new Map<number, string>();
for (const i of catalogueItems) {
  if (i.s.startsWith("@")) home.set(i.n, chapterNames.has(i.s.slice(1)) ? i.s.slice(1) : "General & Undifferentiated");
}
for (const c of CHAPTERS) if (c.match) for (const i of catalogueItems) if (!home.has(i.n) && c.match.test(i.t)) home.set(i.n, c.name);
for (const c of CHAPTERS) if (c.sections) for (const i of catalogueItems) if (!home.has(i.n) && c.sections.includes(i.s)) home.set(i.n, c.name);
for (const i of catalogueItems) if (!home.has(i.n)) home.set(i.n, i.s);

export const chapters = [
  ...CHAPTERS.map((c) => ({ name: c.name, items: catalogueItems.filter((i) => home.get(i.n) === c.name) })),
  ...otherSections.map((s) => ({ name: s, items: catalogueItems.filter((i) => home.get(i.n) === s) })),
];

/** Part 2 numbering: presentations numbered P1… continuously across chapters (book order). */
export const presentationChapters = (() => {
  let seq = 0;
  return chapters.map((c) => ({ ...c, items: c.items.map((i) => ({ ...i, seq: ++seq })) }));
})();

/** Part 3: conditions system-wise (MEDCOMPENDS layout), numbered C1… continuously. */
export type Condition = { n: number; t: string; sys: string; sub: string; src?: string };
export const conditions = conditionsData as Condition[];
export const conditionSystems = (() => {
  const map = new Map<string, Map<string, Condition[]>>();
  for (const c of conditions) {
    if (!map.has(c.sys)) map.set(c.sys, new Map());
    const subs = map.get(c.sys)!;
    if (!subs.has(c.sub)) subs.set(c.sub, []);
    subs.get(c.sub)!.push(c);
  }
  return [...map].map(([name, subs]) => ({ name, subs: [...subs].map(([name, items]) => ({ name, items })) }));
})();

/** Part 1: clinical skills (history, exam, pathology, imaging, ECG, GP aids), numbered S1…. */
export const SKILLS: { name: string; topics: string[]; ref?: { slug: string; label: string } }[] = [
  { name: "History Taking", topics: ["Structure of a GP consultation", "Presenting complaint (SOCRATES / OLD CARTS)", "Past medical, surgical and medication history", "Allergies and adverse reactions", "Family and genetic history", "Social history: smoking, alcohol, drugs, occupation, housing", "Sexual and reproductive history", "Psychiatric history and risk assessment", "Paediatric history and developmental milestones", "Older person history and collateral history", "Travel and exposure history", "Telehealth history taking", "Culturally safe history (Aboriginal and Torres Strait Islander, interpreters)"] },
  { name: "Physical Examination", topics: ["General inspection and vital signs", "Cardiovascular examination", "Respiratory examination", "Abdominal examination", "Neurological examination (upper and lower limb, cranial nerves)", "Musculoskeletal: GALS, spine, shoulder, hip, knee, ankle, hand", "Eye examination and fundoscopy", "ENT and oral examination", "Skin examination and dermoscopy", "Breast examination", "Male genital and rectal examination", "Female pelvic and speculum examination", "Thyroid and neck examination", "Paediatric and newborn examination", "Mental state examination and cognitive screening", "Remote (telehealth) examination"] },
  { name: "Choosing & Interpreting Pathology", ref: { slug: "pathology", label: "Combined Pathology Test Selection Guide (full) + microscopy & biopsy pictures" }, topics: ["Full blood count", "Iron studies, B12 and folate", "Electrolytes, urea and creatinine (eGFR)", "Liver function tests", "Thyroid function tests", "Lipids and HbA1c / glucose", "CRP and ESR", "Coagulation and D-dimer", "Troponin and BNP", "Urinalysis, urine MCS and ACR", "Autoimmune serology (ANA, RF, anti-CCP)", "Tumour markers (PSA, CA-125, CEA)", "STI and blood-borne virus testing", "Microbiology swabs and stool tests", "Vitamin D, calcium and bone markers", "Hormone tests (fertility, menopause, testosterone)", "Therapeutic drug monitoring", "MBS rules and avoiding over-investigation"] },
  { name: "Choosing & Interpreting Imaging", ref: { slug: "radiology", label: "Radiology findings guide (full) + image examples" }, topics: ["Plain X-ray, fluoroscopy, US, CT and MRI principles", "Radiation protection and contrast precautions", "Making a radiology referral", "Which investigation: classic cases", "CXR checklist, anatomy and classic cases", "AXR checklist, anatomy and classic cases", "Extremity, pelvis and face X-ray: anatomy and classic cases", "Fluoroscopy and ultrasound: checklist and classic cases", "CT chest, abdomen and head: anatomy and classic cases", "IVU and CT KUB", "CT and MR angiography", "MRI head and spine classic cases", "Cervical spine imaging", "Interventional radiology", "Nuclear medicine", "Chest X-ray interpretation", "Abdominal X-ray", "Musculoskeletal X-ray and fractures", "Ultrasound: abdomen, pelvis, thyroid, soft tissue", "Obstetric ultrasound", "Doppler and DVT studies", "CT: head, chest (CTPA), abdomen", "MRI: spine, joints, brain", "Mammography and breast ultrasound", "Bone densitometry (DXA)", "Echocardiography and stress testing", "Radiation dose, pregnancy and imaging choice", "Imaging referral rules (Medicare, RANZCR guidance)"] },
  { name: "Genes, Chromosomes & Patterns of Inheritance", topics: ["DNA, genes, chromosomes and karyotype", "Mutations: point, deletion, duplication, copy-number variants", "Autosomal dominant inheritance", "Autosomal recessive inheritance and carrier screening", "X-linked recessive and dominant inheritance", "Mitochondrial (maternal) inheritance", "Trinucleotide repeats and anticipation", "Genomic imprinting and uniparental disomy", "Mosaicism and reduced penetrance", "Multifactorial (polygenic) inheritance", "Drawing and reading a pedigree", "Reproductive carrier screening (Medicare items) and prenatal NIPT", "Newborn bloodspot screening in Australia", "Genetic testing: karyotype, microarray, gene panels, exome", "Pharmacogenomics (e.g. HLA-B*5801, CYP2C19, TPMT)", "Hereditary cancer referral (BRCA, Lynch) and eviQ guidance", "Referral to clinical genetics and genetic counselling", "Ethics, consent, insurance and family disclosure"] },
  { name: "ECG Interpretation", topics: ["Normal ECG and systematic reading", "Rate, rhythm and axis", "Sinus rhythms and sinus arrhythmia", "Atrial fibrillation and flutter", "SVT and WPW", "Ventricular tachycardia and fibrillation", "Heart blocks (1st, 2nd, 3rd degree)", "Bundle branch blocks", "STEMI and its territories", "NSTEMI / ischaemia (ST depression, T inversion)", "Pericarditis", "LVH and strain", "Pulmonary embolism patterns", "Electrolytes: hyperkalaemia, hypokalaemia, calcium", "Long QT and drug effects", "Paediatric and athlete ECG variants", "Pacemaker ECGs"] },
  { name: "GP Aids: Calculators, Questionnaires & Scores", topics: ["Australian CVD risk calculator", "AUSDRISK", "CHA2DS2-VA and HAS-BLED", "Wells (DVT/PE) and PERC", "HEART score", "CURB-65", "eGFR and Cockcroft-Gault", "BMI, waist and growth charts", "K10, PHQ-9 and GAD-7", "EPDS (Edinburgh Postnatal Depression Scale)", "AUDIT-C and alcohol tools", "MMSE, GPCOG and RUDAS", "Ottawa ankle and knee rules", "Canadian C-spine and CT head rules", "FRAX / fracture risk", "Centor / McIsaac", "Asthma control test and COPD CAT", "Paediatric dosing by weight"] },
];
export const skills = (() => {
  let seq = 0;
  return SKILLS.map((c) => ({ name: c.name, ref: c.ref, topics: c.topics.map((t) => ({ t, seq: ++seq })) }));
})();
