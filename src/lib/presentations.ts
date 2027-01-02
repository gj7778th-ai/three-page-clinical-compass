import manifest from "@/data/sheet-manifest.json";
import { fetchSheetAsset } from "@/lib/sheetAssets";
import { classifyPresentation, type PresentationCategory, type PresentationModule } from "@/lib/presentationClassification";

export type Row = Record<string, string>;
export interface Presentation {
  id: string;
  number: number;
  presentation: string;
  title: string;
  shortTitle: string;
  /** A clinical, B semi-clinical, C non-clinical; individual author/owner choice wins. */
  presentationCategory?: PresentationCategory;
  activatedModules?: PresentationModule[];
  clinicalEmergency?: boolean;
  /** Author-supplied Step 11 rows with explicit recognition, tests, management and disposition. */
  ddxSupplement?: import("./mergedManagement").DdxSupplement[];
  /** Development-time differentials missing from the sheet's own lists; appended to Step 11 after every existing row. */
  ddxAdded?: import("./mergedManagement").AddedDifferential[];
  template?: { ddxRows?: { tier: string; condition: string; aliasOf?: string; features?: string; discriminator?: string; tests?: string; expected?: string; management?: string; disposition?: string }[]; [key: string]: unknown };
  professionalSections?: { title: string; items: string[] }[];
  /** Revised tele-consultation overlay (owner, 2 Jan 2027): label shown in place of the type line, revised points for clinical and mixed topics, related pages and sources. */
  layoutLabel?: string;
  revisedSections?: { title: string; items: string[] }[];
  revisedLinks?: { to: string; label: string }[];
  revisedNote?: string;
  revisedSources?: { title: string; url?: string }[];
  /** Structured mental health opening; the previous consultation remains a reading addition. */
  mentalHealthAssessment?: {
    category: "A" | "B";
    introduction: string;
    sections: { title: string; items: string[] }[];
    mentalState: { domain: string; assess: string; interpretation: string }[];
  };
  additionSheet?: Presentation;
  completionChecklist?: string[];
  subtitle: string;
  objectives: string[];
  triage: { abcde: { letter: string; label: string; detail: string }[]; call000: string[] };
  history: { mnemonic: string; items: { letter: string; label: string; question: string }[] };
  riskFactors: { group: string; detail: string }[];
  examination: { area: string; detail: string; findingIndex?: number }[];
  investigations: { test: string; detail: string; positive?: string }[];
  riskTool: { name: string; columns: string[]; rows: string[][]; actions: { band: string; action: string }[] };
  pathway: string[];
  differentials: { common: string[]; lessCommon: string[]; rare: string[] };
  conditionMgmt: { condition: string; rowKey?: string; medicines: string; sideEffects: string; contraindications: string; monitoring: string; evidence?: string; initialManagement?: string; medication?: string; managementSource?: string }[];
  chronicPrevention: string[];
  drugs: { drug: string; class: string; indication: string; dose: string; sideEffects: string; contraindications: string; interactions: string; monitoring: string; pbs: string; brand?: string }[];
  interactionAlerts: string[];
  specialPopulations: { group: string; advice: string }[];
  patientEducation: string[];
  followUp: string[];
  referral: { specialist: string; when: string }[];
  takeHome: string[];
  safetyNet: string[];
  references: string[];
  /** Initial discriminating questions: patient's words -> what to ask -> what a yes points to. */
  openingQuestions?: { patientSays: string; ask: string; pointsTo: string }[];
  /** High-yield closing questions (biggest change, worry, why today...). */
  closingQuestions?: string[];
  /** Differentials by presentation variant (new/acute, chronic, recurrent, red flags, child, older/frail). */
  variantDdx?: { variant: string; ddx: string; clue: string; kind?: "age-sex" }[];
  /** Optional description mnemonics (e.g. PMSPETAL for rashes): [letter, label, detail]. */
  lesionMnemonics?: { name: string; items: [string, string, string][] }[];
  /** Cascading discriminating history: cause → key question → positive answer → next probe. */
  discriminators?: { cause: string; question: string; positive: string; followUp: string }[];
  positiveFindings?: {
    /** sn/sp/lr = diagnostic accuracy of that sign: sensitivity, specificity, likelihood ratio. */
    exam: { sign: string; suggests: string; sn?: string; sp?: string; lr?: string; source?: string; context?: string }[];
    ecg: { finding: string; suggests: string }[];
    bloods: { test: string; result: string; suggests: string }[];
    imaging?: { modality: string; finding: string; suggests: string; sn?: string; sp?: string; lr?: string; source?: string; context?: string }[];
  };
  /** Keys from ECG_PATTERNS; "normal" is always shown first. */
  ecgPatterns?: string[];
  homeRemedies?: string[];
  homeCare?: string[];
  procedures?: { procedure: string; indication: string }[];
  /** Australian GP domains: MBS health checks, care plans, immunisation, screening, GP aids. */
  gpDomains?: {
    healthChecks: string[];
    carePlan: string[];
    immunisations: string[];
    screening: string[];
    gpAids: string[];
    /** Recall/registries, program cohorts, equity groups, occupational and environmental exposure. */
    populationHealth?: string[];
    /** Who to screen with which tool, and what a positive triggers. */
    depressionScreening?: string[];
  };
  /** Murtagh's masquerades – common conditions that hide behind this complaint. */
  masquerades?: { masquerade: string; clue: string }[];
  /** Serious diagnoses that must be actively excluded, and how. */
  notToBeMissed?: { condition: string; why: string; ruleOut: string }[];
  /** Sensitive-history prompts (drugs, sexual activity) for presentations where they matter. */
  drugSexHistory?: { topic: string; ask: string }[];
}

/** Only paths are bundled; clinical sheet contents are fetched individually. */
const paths: Record<string, string> = manifest.presentations;
export const builtNumbers = new Set(Object.keys(paths).map(Number));
export const sortedBuilt = [...builtNumbers].sort((a, b) => a - b);
/** Route identity is canonical, including when an owner body has stale metadata. */
export function withPresentationNumber(p: Presentation, n: number): Presentation {
  return { ...p, number: n, ...(!p.objectives && p.subtitle ? { objectives: [p.subtitle] } : {}) };
}
/** The 26 tele-consultation topics (catalogue 2613–2637 and 3121) carry the owner's revised edition as an overlay built by scripts/build-telehealth-revised.py; sheet files stay unchanged. */
export const isRevisedTelehealth = (n: number) => (n >= 2613 && n <= 2637) || n === 3121;
export type TelehealthOverlay = { number: number; kind: string; presentationCategory: PresentationCategory; activatedModules?: PresentationModule[]; layoutLabel?: string; professionalSections?: { title: string; items: string[] }[]; revisedSections?: { title: string; items: string[] }[]; links?: { to: string; label: string }[]; revised?: string; sources?: { title: string; url?: string }[]; superseded?: string[] };
export function applyTelehealthOverlay(p: Presentation, o: TelehealthOverlay): Presentation {
  const blank = Object.fromEntries((o.superseded ?? []).map((k) => [k, []]));
  return { ...p, ...blank, presentationCategory: o.presentationCategory,
    ...(o.activatedModules ? { activatedModules: o.activatedModules } : {}), ...(o.layoutLabel ? { layoutLabel: o.layoutLabel } : {}),
    ...(o.professionalSections ? { professionalSections: o.professionalSections } : {}), ...(o.revisedSections ? { revisedSections: o.revisedSections } : {}),
    ...(o.links ? { revisedLinks: o.links } : {}), ...(o.revised ? { revisedNote: o.revised } : {}), ...(o.sources ? { revisedSources: o.sources } : {}) } as Presentation;
}
export async function loadPresentation(n: number): Promise<Presentation | undefined> {
  if (!Number.isSafeInteger(n) || n < 1) return undefined;
  const path = paths[String(n)];
  if (!path) return undefined;
  const p = await fetchSheetAsset<Presentation>(path);
  const numbered = withPresentationNumber(p, n);
  const revised = isRevisedTelehealth(n) ? await fetchSheetAsset<TelehealthOverlay>(`/data/telehealth-revised/${n}.json`).catch(() => undefined) : undefined;
  const merged = revised ? applyTelehealthOverlay(numbered, revised) : numbered;
  return { ...merged, presentationCategory: classifyPresentation(merged) };
}
