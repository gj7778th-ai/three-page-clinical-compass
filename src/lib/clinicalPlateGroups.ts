/** Original archive divisions mapped to existing clinical chapters. */
export const CLINICAL_PLATE_GROUPS = [
  { key: "01_Radiology_and_Ultrasound", title: "Radiology and ultrasound", guides: ["radiology-album", "diagnostic-imaging", "imaging-test-selection"] },
  { key: "02_Dermatology_and_Dermoscopy", title: "Dermatology and dermoscopy", guides: ["dermoscopy"] },
  { key: "04_Neurology_and_Neuroanatomy", title: "Neurology and neuroanatomy", guides: ["neurophysiology-reading"] },
  { key: "05_Ophthalmology_and_ENT", title: "Ophthalmology and ENT", guides: [] },
  { key: "06_Genetics", title: "Genetics", guides: ["genetics-master", "genetic-counselling"] },
  { key: "07_Pathology_and_Laboratory_Medicine", title: "Pathology and laboratory medicine", guides: ["pathology-test-selection"] },
  { key: "08_Clinical_Examination_and_Signs", title: "Clinical examination and signs", guides: [] },
  { key: "09_Mental_Health_and_Telehealth", title: "Mental health and telehealth", guides: ["teleconsultation"] },
  { key: "10_Functional_Medicine_and_Nutrition", title: "Functional medicine and nutrition", guides: ["lifestyle-diet-exercise"] },
  { key: "11_Cardiovascular_and_Respiratory", title: "Cardiovascular and respiratory", guides: ["emergency-ecg"] },
  { key: "12_Paediatrics_Obstetrics_and_Womens_Health", title: "Paediatrics, obstetrics and women’s health", guides: [] },
  { key: "13_Anatomy_and_Other_Clinical_Guides", title: "Anatomy and other clinical guides", guides: [] },
] as const;
export type ClinicalPlate = { sha256: string; title: string; group: string; width: number; height: number; url: string };
export function groupsForGuide(slug: string): string[] {
  if (slug === "clinical-picture-atlas") return CLINICAL_PLATE_GROUPS.map((g) => g.key);
  if (/^cannabis-/.test(slug)) return ["cannabis"];
  return CLINICAL_PLATE_GROUPS.filter((g) => (g.guides as readonly string[]).includes(slug)).map((g) => g.key);
}
export function platesForGroups(plates: ClinicalPlate[], groups: string[]) {
  return plates.filter((p) => groups.includes(p.group) || (groups.includes("cannabis") && /cannab|endocann|\bthc\b|\bcbd\b/i.test(p.title)));
}
