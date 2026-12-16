/** ECG strips shown on cardiology decision pathways (by slug) and emergencies (by EMG id). */
export const PATHWAY_ECGS: Record<string, string[]> = {
  "acute-chest-pain-stratification": ["stemi", "stdep", "wellens", "dewinter"],
  "acute-syncope-presyncope-triage": ["brugada", "longqt", "wpw", "chb"],
  "stable-angina-diagnostic-pathway": ["stdep"],
  "atrial-fibrillation-anticoagulation": ["af"],
  "atrial-fibrillation-rate-vs-rhythm-strategy": ["af", "flutter"],
  "suspected-pulmonary-embolism-pe": ["pe"],
  "bradycardia-conduction-block-management": ["brady", "firstdeg", "mobitz1", "mobitz2", "chb"],
  "supraventricular-tachycardia-svt-acute-long-term": ["svt", "wpw"],
};
export const EMERGENCY_ECGS: Record<string, string[]> = {
  "EMG-002": ["vf", "vt", "asystole"],
  "EMG-013": ["stemi", "stdep"],
  "EMG-014": ["brady", "mobitz2", "chb"],
  "EMG-015": ["svt", "af", "vt", "torsades"],
  "EMG-017": ["pe"],
  "EMG-103": ["hyperk"],
};
