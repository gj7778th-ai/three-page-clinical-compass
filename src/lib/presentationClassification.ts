import { isNonClinical, MH_CRISIS, SAFEGUARDING } from "./nonClinical";

export type PresentationCategory = "A" | "B" | "C";
export const PRESENTATION_MODULES = ["clinical", "triage", "history", "examination", "investigations", "differentials", "medicines", "ethical", "legal", "safeguarding", "functional", "certification", "counselling", "prevention"] as const;
export type PresentationModule = (typeof PRESENTATION_MODULES)[number];
export interface ClassificationInput {
  number: number;
  presentation?: string;
  title?: string;
  presentationCategory?: PresentationCategory;
  activatedModules?: PresentationModule[];
  clinicalEmergency?: boolean;
}
export const CATEGORY_LABELS: Record<PresentationCategory, string> = {
  A: "Clinical", B: "Semi-clinical", C: "Non-clinical",
};
const GUIDE = /\bguide\b|pathway|approach to|how to (conduct|manage|assess)|clinical guide/i;
const PROFESSIONAL = /missed diagnos|delayed diagnos|open disclosure|ahpra|medical board|billing|medicare|records request|\bforms?\b|paperwork|administrat|dispute|custody|family court|police|legal|medicolegal|workcover|workers.? comp|centrelink|\bndis\b|insurance|certificate|letter|report for|sick note|complain|unhappy with|boundar|gift|colleague|confidential|disclos|complaint|backdat|subpoena|coroner|court|ethical|ethics|dilemma|medical records|clinical record|professional boundar|impaired colleague|advance directive|advance care|\bdnr\b|power of attorney|guardianship|consent|decision.making capacity|capacity assessment|malinger|medicare investigation|professional review/i;
const SEMI = /health[ -]?check|check[ -]?up|screening|carrier screen|genetic test|genomic test|risk assessment|review my .*risk|cardiovascular risk|fitness|fit for|return to work|work capacity|functional assessment|pre.employment|eligibility|disability|centrelink|\bndis\b|insurance|medical report|certificate|clearance|blood test.*health|planning a pregnancy|preconception|contracept.*(advice|counsell)|immunis.*(advice|counsell)|vaccin.*(advice|counsell)|travel advice|advice about.*(exercise|smoking|diet|prevention)/i;
const MENTAL = /depress|anxiet|panic|psychos|mental health|suicid|self.harm|thoughts|hallucinat|grief|bipolar|trauma|post.traumatic|obsess|compuls|eating disorder|anorexia|bulimia/i;

/** Title-based classifications are provisional; explicit author/owner fields take priority. */
export function classifyPresentation(p: ClassificationInput): PresentationCategory {
  if (p.presentationCategory && ["A", "B", "C"].includes(p.presentationCategory)) return p.presentationCategory;
  const title = p.presentation || p.title || "";
  if (SAFEGUARDING.test(title)) return "B";
  if (PROFESSIONAL.test(title)) return "C";
  if (GUIDE.test(title)) return "B";
  if (SEMI.test(title)) return "B";
  if (isNonClinical(p.number, title)) return "C";
  return "A";
}

/** Clinical add-ons on B/C require deliberate activation, not populated legacy disease fields. */
export function presentationModules(p: ClassificationInput): PresentationModule[] {
  const category = classifyPresentation(p);
  const title = p.presentation || p.title || "";
  const defaults: PresentationModule[] = category === "A"
    ? ["clinical", "history", "examination", "investigations", "differentials", "medicines", ...(MENTAL.test(title) && !MH_CRISIS.test(title) ? [] : ["triage" as const])]
    : category === "B" ? ["counselling", "functional", "prevention"] : ["ethical", "legal"];
  if (category === "B" && /certificate|report|clearance|centrelink|insurance|\bndis\b/i.test(title)) defaults.push("certification", "legal");
  if (SAFEGUARDING.test(title)) defaults.push("safeguarding", "legal");
  const modules = (p.activatedModules ?? defaults).filter(m => PRESENTATION_MODULES.includes(m));
  return [...new Set([...modules, ...(p.clinicalEmergency ? ["clinical", "triage", "history", "examination", "investigations"] as const : [])])];
}

/** Empty and placeholder-only arrays must not create panels or activate modules. */
export function substantive<T>(rows: T[] | undefined): T[] {
  return (rows ?? []).filter(row => {
    const values = typeof row === "string" ? [row] : Object.values(row as Record<string, unknown>).filter(v => typeof v === "string") as string[];
    return values.some(v => v.trim() && !/^(?:n\/?a|not applicable|none|nil|to be written|not required)[.!\s]*$/i.test(v));
  });
}