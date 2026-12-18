/** One shared icon set for presentation sheets (master template): labels always stay beside the icon. */
import { Activity, Ambulance, Baby, Ban, Bandage, BookOpen, Bone, Brain, Briefcase, CalendarCheck, Cigarette, CircleCheck, ClipboardList, Droplet, Ear, Eye, FileText, Flag, FlaskConical, Footprints, GraduationCap, Heart, HeartPulse, History, Hospital, House, ListChecks, MessageCircle, Microscope, Pill, Plane, Receipt, Route, ScanLine, Scissors, Search, ShieldCheck, Stethoscope, Syringe, Target, TestTubes, Thermometer, TriangleAlert, UserCheck, Users, Utensils, Wind, type LucideIcon } from "lucide-react";

export const CLINICAL_ICONS = {
  well: UserCheck, unwell: Thermometer, emergency: Ambulance, redFlag: Flag, abcde: HeartPulse, normal: CircleCheck, abnormal: TriangleAlert, contraindication: Ban, caution: TriangleAlert,
  history: ClipboardList, clarification: MessageCircle, riskFactors: Target, pastMedical: History, surgical: Scissors, medicines: Pill, allergy: TriangleAlert, family: Users, social: House, occupational: Briefcase, travel: Plane, sexual: Heart, obstetric: Baby, diet: Utensils, substances: Cigarette, psychosocial: Brain, function: Footprints, systemsReview: ListChecks,
  cardiovascular: Heart, respiratory: Wind, gastrointestinal: Utensils, neurological: Brain, musculoskeletal: Bone, renal: Droplet, eye: Eye, ent: Ear, haematological: Droplet, paediatric: Baby, mentalHealth: Brain,
  examination: Stethoscope, ecg: Activity, vitals: HeartPulse, imaging: ScanLine, pathology: Microscope, bloods: TestTubes, pointOfCare: FlaskConical,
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
