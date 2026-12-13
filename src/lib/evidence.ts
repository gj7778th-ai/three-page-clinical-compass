/** Static evidence grades for common GP treatments (NHMRC levels; TG/AMH, Heart Foundation, RACGP, Cochrane). First match wins. */
const RULES: [RegExp, string][] = [
  [/\b(statin|atorvastatin|rosuvastatin)/i, "Level I (CTT meta-analysis) · Heart Foundation strong"],
  [/\b(aspirin)\b.*(acs|infarct|angina|coronary)|\b(acs|myocardial infarction|nstemi|stemi)\b/i, "Level I (RCTs) · NHFA/CSANZ ACS 2016 strong"],
  [/\b(anticoag|apixaban|rivaroxaban|dabigatran|warfarin)|atrial fibrillation/i, "Level I (RCTs) · NHFA/CSANZ AF 2018 strong"],
  [/heart failure|sacubitril|empagliflozin|dapagliflozin/i, "Level I (RCTs) · NHFA/CSANZ HF 2018 strong"],
  [/hypertension|blood pressure|\b(ace inhibitor|perindopril|ramipril|amlodipine|candesartan|telmisartan)/i, "Level I · Heart Foundation Hypertension 2016"],
  [/\b(dvt|pulmonary embol|venous thrombo)/i, "Level I (RCTs) · TG Cardiovascular"],
  [/asthma|inhaled corticosteroid|budesonide|salbutamol/i, "Level I · Australian Asthma Handbook"],
  [/copd|tiotropium|emphysema/i, "Level I · COPD-X Plan (Lung Foundation)"],
  [/pneumonia|amoxicillin|doxycycline/i, "TG Antibiotic first-line · consensus + RCTs"],
  [/helicobacter|peptic|\b(ppi|omeprazole|pantoprazole|esomeprazole)|reflux|gord/i, "Level I (Cochrane) · TG Gastrointestinal"],
  [/irritable bowel|ibs/i, "Level I–II · TG GI; low-FODMAP RCT evidence"],
  [/constipation|macrogol|laxative/i, "Level I (Cochrane) · TG GI"],
  [/migraine|triptan|sumatriptan/i, "Level I (Cochrane) · TG Neurology"],
  [/depress|ssri|sertraline|escitalopram|cbt/i, "Level I (Cochrane) · RANZCP 2020"],
  [/anxiety|panic/i, "Level I · RANZCP 2018 (CBT/SSRI first-line)"],
  [/insomnia|sleep hygiene|cbt-i/i, "Level I (CBT-I) · RACGP sleep guidance"],
  [/diabet|metformin|sglt2|glp-1|insulin/i, "Level I · RACGP/ADS Diabetes Handbook"],
  [/osteoarth|knee pain|exercise therapy/i, "Level I · RACGP OA Guideline 2018"],
  [/gout|allopurinol|colchicine/i, "Level I–II · TG Rheumatology"],
  [/urinary tract|cystitis|trimethoprim|nitrofurantoin/i, "TG Antibiotic first-line · RCTs"],
  [/smok|nicotine|varenicline/i, "Level I (Cochrane) · RACGP Smoking Cessation"],
  [/alcohol|naltrexone|acamprosate/i, "Level I · Australian Alcohol Guidelines 2021"],
  [/eczema|dermatitis|topical corticosteroid/i, "Level I · TG Dermatology"],
  [/anaphylaxis|adrenaline/i, "ASCIA consensus (observational evidence)"],
];
export function evidenceFor(text: string): string {
  if (/\bpronator(?: teres)? syndrome\b/i.test(text)) return "Clinical review (2024): https://pmc.ncbi.nlm.nih.gov/articles/PMC11764074/";
  if (/\bcarpal tunnel\b/i.test(text)) return "AAOS 2024 CTS guideline: https://www.aaos.org/quality/quality-programs/carpal-tunnel-syndrome/";
  for (const [re, ev] of RULES) if (re.test(text)) return "Unverified reference suggestion — verify specific recommendation: " + ev;
  return "Reference not verified — clinical review required";
}
