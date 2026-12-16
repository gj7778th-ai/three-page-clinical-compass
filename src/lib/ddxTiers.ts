// Splits a flat differential list into "must not miss" and "other" causes.
// Only clearly life- or organ-threatening diagnoses are flagged; nothing is invented or reordered within a tier.
const MUST_NOT_MISS = /dissection|aneurysm|ischaemi|ischemi|infarct|myocardial|coronary syndrome|pulmonary embol|\bPE\b|tamponade|pneumothorax|perforat|obstruct|volvulus|torsion|ectopic|sepsis|septic|meningitis|encephalitis|necrotis|epiglottitis|subarachnoid|haemorrhage|hemorrhage|stroke|cauda equina|spinal cord compression|malignan|cancer|carcinoma|lymphoma|leukaemia|tumour|tumor|anaphyla|diabetic ketoacidosis|\bDKA\b|giant cell arteritis|temporal arteritis|abuse|suicid|pre-eclampsia|eclampsia|placental abruption|testicular torsion|compartment syndrome|toxic shock/i;

export function splitDdx(items: string[] = []) {
  const mustNotMiss: string[] = [], other: string[] = [];
  for (const x of items) (MUST_NOT_MISS.test(x) ? mustNotMiss : other).push(x);
  return { mustNotMiss, other };
}
