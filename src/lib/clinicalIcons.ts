/** One shared icon set for presentation sheets (master template): labels always stay beside the icon. */
import { Activity, BrainCircuit, Zap, Ambulance, Baby, Ban, Bandage, BookOpen, Bone, Brain, Briefcase, CalendarCheck, Cigarette, CircleCheck, ClipboardList, Droplet, Ear, Eye, FileText, Flag, FlaskConical, Footprints, GraduationCap, Heart, HeartPulse, History, Hospital, House, ListChecks, MessageCircle, Microscope, Pill, Plane, Receipt, Route, ScanLine, Scissors, Search, ShieldCheck, Stethoscope, Syringe, Target, TestTubes, Thermometer, TriangleAlert, UserCheck, Users, Utensils, Wind, type LucideIcon } from "lucide-react";

export const CLINICAL_ICONS = {
  well: UserCheck, unwell: Thermometer, emergency: Ambulance, redFlag: Flag, abcde: HeartPulse, normal: CircleCheck, abnormal: TriangleAlert, contraindication: Ban, caution: TriangleAlert,
  history: ClipboardList, clarification: MessageCircle, riskFactors: Target, pastMedical: History, surgical: Scissors, medicines: Pill, allergy: TriangleAlert, family: Users, social: House, occupational: Briefcase, travel: Plane, sexual: Heart, obstetric: Baby, diet: Utensils, substances: Cigarette, psychosocial: Brain, function: Footprints, systemsReview: ListChecks,
  cardiovascular: Heart, respiratory: Wind, gastrointestinal: Utensils, neurological: Brain, musculoskeletal: Bone, renal: Droplet, eye: Eye, ent: Ear, haematological: Droplet, paediatric: Baby, mentalHealth: Brain,
  examination: Stethoscope, ecg: Activity, vitals: HeartPulse, imaging: ScanLine, pathology: Microscope, bloods: TestTubes, pointOfCare: FlaskConical, eeg: BrainCircuit, emg: Zap,
  injection: Syringe, procedure: Scissors, woundCare: Bandage, homeCare: House, monitoring: ListChecks, safetyNet: ShieldCheck, followUp: CalendarCheck, referral: Hospital, education: BookOpen, references: BookOpen, pbs: Receipt, domains: GraduationCap, differential: Search, pathway: Route, document: FileText,
} satisfies Record<string, LucideIcon>;
export type ClinicalIconName = keyof typeof CLINICAL_ICONS;

/** History group title → icon, by keyword. */
export function historyIcon(title: string): LucideIcon {
  const t = title.toLowerCase();
  if (/medicine|drug|allerg/.test(t)) return CLINICAL_ICONS.medicines;
  if (/family/.test(t)) return CLINICAL_ICONS.family;
  if (/occupation|work/.test(t)) return CLINICAL_ICONS.occupational;
  if (/travel/.test(t)) return CLINICAL_ICONS.travel;
  if (/sexual|reproduct|obstet|pregnan/.test(t)) return CLINICAL_ICONS.sexual;
  if (/social|lifestyle|smok|alcohol/.test(t)) return CLINICAL_ICONS.social;
  if (/psycho|mental|mood/.test(t)) return CLINICAL_ICONS.psychosocial;
  if (/system/.test(t)) return CLINICAL_ICONS.systemsReview;
  if (/surg/.test(t) && !/medical/.test(t)) return CLINICAL_ICONS.surgical;
  return CLINICAL_ICONS.pastMedical;
}

/** Body-system symbols for an examination area or systems-review row, by keyword (may return several). */
export function systemIcons(text: string): LucideIcon[] {
  const t = text.toLowerCase(); const out: LucideIcon[] = [];
  const add = (re: RegExp, icon: LucideIcon) => { if (re.test(t) && !out.includes(icon)) out.push(icon); };
  add(/general appearance|vital/, CLINICAL_ICONS.vitals);
  add(/fever|sweat|infection/, CLINICAL_ICONS.unwell);
  add(/cardio|vascular|heart|palpitation/, CLINICAL_ICONS.cardiovascular);
  add(/respir|lung|breath|cough|pleur/, CLINICAL_ICONS.respiratory);
  add(/abdom|gastro|bowel|swallow|\bgi\b/, CLINICAL_ICONS.gastrointestinal);
  add(/renal|bladder|urin|genito|\bgu\b/, CLINICAL_ICONS.renal);
  add(/neuro|headache|weakness|numbness/, CLINICAL_ICONS.neurological);
  add(/musculo|chest wall|joint|spine|limb/, CLINICAL_ICONS.musculoskeletal);
  add(/\beye|vision|ophthal/, CLINICAL_ICONS.eye);
  add(/\bear\b|\bent\b|nose|throat/, CLINICAL_ICONS.ent);
  add(/mental|mood|psych/, CLINICAL_ICONS.mentalHealth);
  return out;
}
/** Test-type symbol: ECG, EEG, EMG, imaging, pathology or bloods, by test name. */
export function investigationIcon(test: string): LucideIcon {
  const t = test.toLowerCase();
  if (/electrocardiogra|\becg\b|holter/.test(t)) return CLINICAL_ICONS.ecg;
  if (/electroencephal|\beeg\b/.test(t)) return CLINICAL_ICONS.eeg;
  if (/electromyogra|\bemg\b|nerve conduction/.test(t)) return CLINICAL_ICONS.emg;
  if (/radiogra|x-ray|tomogra|\bct\b|\bmri\b|magnetic|ultraso|echocardio|angiogra|imaging|scan|doppler/.test(t)) return CLINICAL_ICONS.imaging;
  if (/biopsy|histolog|cytolog|culture|swab|microscop/.test(t)) return CLINICAL_ICONS.pathology;
  if (/urin|point-of-care|dipstick/.test(t)) return CLINICAL_ICONS.pointOfCare;
  return CLINICAL_ICONS.bloods;
}
