export type Row = Record<string, string>;
export interface Presentation {
  id: string;
  number: number;
  presentation: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  objectives: string[];
  triage: { abcde: { letter: string; label: string; detail: string }[]; call000: string[] };
  history: { mnemonic: string; items: { letter: string; label: string; question: string }[] };
  riskFactors: { group: string; detail: string }[];
  examination: { area: string; detail: string }[];
  investigations: { test: string; detail: string; positive?: string }[];
  riskTool: { name: string; columns: string[]; rows: string[][]; actions: { band: string; action: string }[] };
  pathway: string[];
  differentials: { common: string[]; lessCommon: string[]; rare: string[] };
  conditionMgmt: { condition: string; medicines: string; sideEffects: string; contraindications: string; monitoring: string; evidence?: string }[];
  chronicPrevention: string[];
  drugs: { drug: string; class: string; indication: string; dose: string; sideEffects: string; contraindications: string; interactions: string; monitoring: string; pbs: string }[];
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
  variantDdx?: { variant: string; ddx: string; clue: string }[];
  /** Cascading discriminating history: cause → key question → positive answer → next probe. */
  discriminators?: { cause: string; question: string; positive: string; followUp: string }[];
  positiveFindings?: {
    /** sn/sp/lr = diagnostic accuracy of that sign: sensitivity, specificity, likelihood ratio. */
    exam: { sign: string; suggests: string; sn?: string; sp?: string; lr?: string }[];
    ecg: { finding: string; suggests: string }[];
    bloods: { test: string; result: string; suggests: string }[];
    imaging?: { modality: string; finding: string; suggests: string; sn?: string; sp?: string; lr?: string }[];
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

/** Sheets are loaded on demand (one JSON per presentation) so the book stays fast with 1,800+ sheets. */
const loaders = {
  ...import.meta.glob<{ default: Presentation }>("../data/cardio/*.json"),
  ...import.meta.glob<{ default: Presentation }>("../data/pres/*.json"),
};
const byNumber = new Map<number, () => Promise<{ default: Presentation }>>();
for (const [path, load] of Object.entries(loaders)) byNumber.set(Number(path.match(/(\d+)\.json$/)![1]), load);

export const builtNumbers = new Set(byNumber.keys());
export const sortedBuilt = [...byNumber.keys()].sort((a, b) => a - b);
export async function loadPresentation(n: number): Promise<Presentation | undefined> {
  const l = byNumber.get(n);
  return l ? (await l()).default : undefined;
}
