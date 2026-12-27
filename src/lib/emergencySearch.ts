/** Emergency finder search: matches the EMG number, title and category, and understands common bedside terms
 * and abbreviations (static list, no AI). Each typed word must match the entry, either directly or through an alias. */
export type EmgEntry = { id: string; title: string; category: string; written: boolean; seeAlso?: string[] };

/** Sheets the owner has hidden (saved page settings, key emergency-EMG-###) are left out for readers; the owner still sees them to bring them back. */
export function visibleEmergencies<T extends { id: string }>(entries: T[], overrides: readonly { key: string; deleted: boolean }[] | undefined, owner: boolean): T[] {
  if (owner || !overrides) return entries;
  const hidden = new Set(overrides.filter((o) => o.deleted).map((o) => o.key));
  return entries.filter((e) => !hidden.has(`emergency-${e.id}`));
}

/** Phrases typed by clinicians, rewritten to a single key before matching. */
const PHRASES: [RegExp, string][] = [
  [/heart attack/g, "mi"], [/low (blood )?sugar/g, "hypo"], [/high (blood )?sugar/g, "hyperglycaemia"],
  [/short(ness)? of breath/g, "sob"], [/can'?t breathe/g, "sob"], [/blood clot/g, "pe"], [/allergic reaction/g, "allergy"],
  [/passed out/g, "collapse"], [/nose ?bleed/g, "epistaxis"], [/blood pressure/g, "shock"], [/self[ -]?harm/g, "suicide"],
  [/locked (?:open )?jaw/g, "temporomandibular"], [/hip replacement/g, "prosthetic hip"], [/broken bone/g, "fracture"],
  [/car (crash|accident)/g, "mvc"], [/road (crash|accident|trauma)/g, "mvc"], [/motor vehicle (accident|crash)/g, "mvc"], [/foreign body in (the )?eye/g, "corneal"], [/corneal fb/g, "corneal"], [/something in (my |the )?eye/g, "corneal"], [/scratched eye/g, "corneal"],
];

/** Typed word → words that count as a match in the sheet title or category. */
const ALIASES: Record<string, string[]> = {
  mvc: ["motor vehicle", "major trauma"], mva: ["motor vehicle", "major trauma"], crash: ["motor vehicle", "major trauma"], whiplash: ["motor vehicle"], cut: ["laceration", "wound"], gash: ["laceration", "wound"], stitches: ["laceration"], suture: ["laceration"],
  mi: ["coronary", "stemi", "chest pain"], ami: ["coronary", "stemi"], acs: ["coronary", "stemi"], angina: ["coronary", "chest pain"],
  cva: ["stroke"], tia: ["transient ischaemic", "tia"], sah: ["subarachnoid"], fit: ["seizure", "convuls", "epilepticus"], fits: ["seizure", "convuls", "epilepticus"], fitting: ["seizure", "convuls", "epilepticus"],
  convulsion: ["seizure", "convuls", "epilepticus"], epilepsy: ["seizure", "epilepticus"],
  hypo: ["hypoglyc"], dka: ["ketoacidosis"], hhs: ["hyperosmolar"], hyperglycaemia: ["ketoacidosis", "hyperosmolar"], diabetes: ["diabetic", "hypoglyc", "ketoacidosis", "hyperosmolar"],
  sob: ["breath", "asthma", "pulmonary", "pneumothorax", "croup", "bronchiolitis"], wheeze: ["asthma", "bronchiolitis"], copd: ["copd"],
  pe: ["pulmonary embolism"], aaa: ["aortic aneurysm"], gi: ["gastrointestinal", "gi bleed"], bleed: ["bleed", "haemorrhage", "epistaxis"], bleeding: ["bleed", "haemorrhage", "epistaxis"],
  pph: ["postpartum haemorrhage"], aph: ["antepartum"], od: ["overdose", "poisoning", "toxicity"], poison: ["poisoning", "overdose", "toxicity", "ingestion"],
  arrest: ["arrest", "unresponsive", "not breathing"], cpr: ["arrest", "unresponsive", "not breathing"], collapse: ["collapse", "arrest", "unresponsive"], unconscious: ["unresponsive", "collapse", "arrest"],
  allergy: ["anaphylaxis", "angioedema", "allerg"], epipen: ["anaphylaxis"], adrenaline: ["anaphylaxis"], fb: ["foreign body", "choking", "ingestion"],
  baby: ["infant", "newborn", "neonatal", "baby"], kid: ["child", "infant", "toddler"], paediatric: ["child", "infant", "toddler", "newborn", "paediatric"], pregnancy: ["pregnan", "obstetric", "partum", "eclampsia", "fetal"], pregnant: ["pregnan", "obstetric", "partum", "eclampsia", "fetal"],
  suicide: ["suicid"], suicidal: ["suicid"], psych: ["psychosis", "mental health", "mania", "suicid"], dv: ["partner violence", "family violence"], ipv: ["partner violence"],
  svt: ["supraventricular"], af: ["atrial fibrillation"], vt: ["tachycardia", "vt"], vf: ["vf", "cardiac arrest"], afib: ["atrial fibrillation"],
  nai: ["non-accidental"], meningitis: ["meningococcal", "non-blanching"], sting: ["sting", "envenomation", "jellyfish"], bite: ["bite", "envenomation"],
  eye: ["eye", "glaucoma", "retinal", "orbital", "vision"], tooth: ["tooth", "dental"], heat: ["heat stroke"], cold: ["hypotherm"],
  jaw: ["temporomandibular"], tmj: ["temporomandibular"], prosthesis: ["prosthetic"], patella: ["patellar"],
  backslab: ["fracture", "dislocation"], splint: ["fracture", "dislocation", "compartment"], cast: ["fracture", "compartment"],
};

export function emergencySearch(entries: EmgEntry[], query: string, category = ""): EmgEntry[] {
  let q = query.toLowerCase().trim();
  // "5", "emg5", "EMG 005" → the sheet with that number.
  const num = /^(?:emg[\s-]*)?(\d{1,3})$/.exec(q);
  if (num?.[1]) q = "emg-" + num[1].padStart(3, "0");
  for (const [re, key] of PHRASES) q = q.replace(re, key);
  const terms = q.split(/\s+/).filter(Boolean);
  return entries.filter((e) => {
    if (category && e.category !== category) return false;
    const hay = `${e.id} ${e.title} ${e.category}`.toLowerCase();
    return terms.every((t) => hay.includes(t) || (ALIASES[t] ?? []).some((a) => hay.includes(a)));
  });
}

/** Resuscitation and time-critical sheets shown as one-tap shortcuts at the top of the Emergencies page. */
export const RESUS_SHORTCUTS: { id: string; label: string }[] = [
  { id: "EMG-002", label: "Adult cardiac arrest" }, { id: "EMG-003", label: "Child not breathing" }, { id: "EMG-004", label: "Newborn not breathing" },
  { id: "EMG-005", label: "Anaphylaxis" }, { id: "EMG-007", label: "Choking adult" }, { id: "EMG-008", label: "Choking infant or child" },
  { id: "EMG-009", label: "Severe asthma – adult" }, { id: "EMG-010", label: "Severe asthma – child" }, { id: "EMG-013", label: "Chest pain / coronary syndrome" },
  { id: "EMG-019", label: "Major haemorrhage" }, { id: "EMG-021", label: "Sepsis" }, { id: "EMG-023", label: "Stroke" },
  { id: "EMG-025", label: "Status epilepticus" }, { id: "EMG-027", label: "Severe hypoglycaemia" }, { id: "EMG-037", label: "Opioid overdose" },
];
