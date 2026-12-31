/** Original archive divisions mapped to existing clinical chapters. */
export const CLINICAL_PLATE_GROUPS = [
  { key: "01_Radiology_and_Ultrasound", title: "Radiology and ultrasound", guides: ["radiology-album", "diagnostic-imaging", "imaging-test-selection", "radiology-interpretation"], home: "radiology" },
  { key: "02_Dermatology_and_Dermoscopy", title: "Dermatology and dermoscopy", guides: ["dermoscopy"], home: "presentations" },
  { key: "04_Neurology_and_Neuroanatomy", title: "Neurology and neuroanatomy", guides: ["neurophysiology-reading"], home: "exam" },
  { key: "05_Ophthalmology_and_ENT", title: "Ophthalmology and ENT", guides: [], home: "exam" },
  { key: "06_Genetics", title: "Genetics", guides: ["genetics-master", "genetic-counselling", "genetics-genomics-practice"], home: "genetics" },
  { key: "07_Pathology_and_Laboratory_Medicine", title: "Pathology and laboratory medicine", guides: ["pathology-test-selection"], home: "atlas" },
  { key: "08_Clinical_Examination_and_Signs", title: "Clinical examination and signs", guides: ["clinical-signs-compendium"], home: "exam" },
  { key: "09_Mental_Health_and_Telehealth", title: "Mental health and telehealth", guides: ["teleconsultation"], home: "atlas" },
  { key: "10_Functional_Medicine_and_Nutrition", title: "Functional medicine and nutrition", guides: ["functional-integrative-medicine"], home: "functional" },
  { key: "11_Cardiovascular_and_Respiratory", title: "Cardiovascular and respiratory", guides: ["emergency-ecg"], home: "exam" },
  { key: "12_Paediatrics_Obstetrics_and_Womens_Health", title: "Paediatrics, obstetrics and women’s health", guides: [], home: "atlas" },
  { key: "13_Anatomy_and_Other_Clinical_Guides", title: "Anatomy and other clinical guides", guides: [], home: "atlas" },
  // Owner 27 Dec 2026: placements reviewed in scripts/plate-regroup.json.
  { key: "14_History_Taking", title: "History taking", guides: [], home: "history" },
  { key: "15_Airway_Anaesthesia_and_Ventilation", title: "Airway, anaesthesia and ventilation", guides: ["emergency-airway"], home: "emergency" },
  { key: "16_Medicinal_Cannabis", title: "Medicinal cannabis", guides: [], home: "cannabis" },
] as const;
export type ClinicalPlate = { sha256: string; title: string; group: string; width: number; height: number; url: string; bannered?: boolean; also?: string[]; /** Provenance line shown under the caption. */ note?: string };
export function groupsForGuide(slug: string): string[] {
  if (slug === "clinical-picture-atlas") return groupsByHome("atlas");
  if (/^cannabis-/.test(slug)) return ["cannabis", "16_Medicinal_Cannabis"];
  return CLINICAL_PLATE_GROUPS.filter((g) => (g.guides as readonly string[]).includes(slug)).map((g) => g.key);
}
export function platesForGroups(plates: ClinicalPlate[], groups: string[]) {
  return plates.filter((p) => groups.includes(p.group) || (p.also ?? []).some((g) => groups.includes(g)) || (groups.includes("cannabis") && /cannab|endocann|\bthc\b|\bcbd\b/i.test(p.title)));
}
export type PlateHome = (typeof CLINICAL_PLATE_GROUPS)[number]["home"];
/** Where each plate group is shown: physical signs in Physical Examination, skin on presentations, radiology and genetics in their chapters. */
export function groupsByHome(home: PlateHome): string[] {
  return CLINICAL_PLATE_GROUPS.filter((g) => g.home === home).map((g) => g.key);
}
/** Physical signs plates shown on an examination sheet, by body system. */
export function signGroupsForExam(slug: string): string[] {
  if (/^(cns|pns|gait|cerebellar|tremor|facial-nerve|cranial|upper-limb-nerves|gcs|cognitive|proximal-myopathy)/.test(slug)) return ["04_Neurology_and_Neuroanatomy", "08_Clinical_Examination_and_Signs"];
  if (/^(eye|ent|heent|mouth|hearing|vertigo)/.test(slug)) return ["05_Ophthalmology_and_ENT", "08_Clinical_Examination_and_Signs"];
  if (/^(cvs|resp|vascular|arterial|veins|chest|cardiac)/.test(slug)) return ["11_Cardiovascular_and_Respiratory", "08_Clinical_Examination_and_Signs"];
  if (slug === "history") return ["14_History_Taking"];
  if (slug === "amc-stations") return [];
  return ["08_Clinical_Examination_and_Signs"];
}

/** Chapter accent colour (CSS variable) and plate type tag, keyed by group prefix. */
export function plateAccent(group: string): string {
  const n = group.slice(0, 2);
  if (n === "01") return "var(--atlas-imaging)";
  if (n === "07") return "var(--atlas-pathology)";
  return `var(--plate-${n})`;
}
export function plateTag(title: string, group: string): string | null {
  const t = title.toLowerCase();
  if (/\bct\b|computed tomograph/.test(t)) return "CT";
  if (/\bmri\b|magnetic resonance/.test(t)) return "MRI";
  if (/ultrasound|\buss\b|sonograph/.test(t)) return "Ultrasound";
  if (/x-?ray|radiograph/.test(t)) return "X-ray";
  if (/blood film|smear/.test(t)) return "Blood film";
  if (/histolog|biops|stain/.test(t)) return "Histology";
  if (group.startsWith("01")) return "Imaging";
  if (group.startsWith("07")) return "Pathology";
  return null;
}
