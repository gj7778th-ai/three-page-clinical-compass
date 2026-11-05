import catalogue from "@/data/catalogue.json";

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
  { name: "Dilemmas in General Practice", match: /^$/ },
  { name: "General & Undifferentiated", sections: ["General, undifferentiated and acute presentations"] },
  { name: "History Taking", match: /^$/ },
  { name: "Physical Examination", match: /^$/ },
  { name: "Choosing Pathology Tests", match: /blood test|test results|pathology/i },
  { name: "Choosing Imaging", match: /x-?ray|scan|ultrasound|mri|imaging/i },
  { name: "GP Aids: Calculators, Questionnaires & Scores", match: /^$/ },
];

const used = new Set(CHAPTERS.flatMap((c) => c.sections ?? []));
const otherSections = [...new Set(catalogueItems.map((i) => i.s))].filter((s) => !used.has(s) && !s.startsWith("@"));

export const chapters = [
  ...CHAPTERS.map((c) => ({
    name: c.name,
    items: catalogueItems.filter((i) =>
      i.s.startsWith("@")
        ? i.s.slice(1) === c.name
        : c.sections
          ? c.sections.includes(i.s)
          : c.match!.test(i.t),
    ),
  })),
  ...otherSections.map((s) => ({ name: s, items: catalogueItems.filter((i) => i.s === s) })),
];
