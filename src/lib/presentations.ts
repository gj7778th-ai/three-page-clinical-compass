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
  investigations: { test: string; detail: string }[];
  riskTool: { name: string; columns: string[]; rows: string[][]; actions: { band: string; action: string }[] };
  pathway: string[];
  differentials: { common: string[]; lessCommon: string[]; rare: string[] };
  conditionMgmt: { condition: string; medicines: string; sideEffects: string; contraindications: string; monitoring: string }[];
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
  /** Cascading discriminating history: cause → key question → positive answer → next probe. */
  discriminators?: { cause: string; question: string; positive: string; followUp: string }[];
  positiveFindings?: {
    exam: { sign: string; suggests: string }[];
    ecg: { finding: string; suggests: string }[];
    bloods: { test: string; result: string; suggests: string }[];
    imaging?: { modality: string; finding: string; suggests: string }[];
  };
  /** Keys from ECG_PATTERNS; "normal" is always shown first. */
  ecgPatterns?: string[];
  homeRemedies?: string[];
  homeCare?: string[];
  procedures?: { procedure: string; indication: string }[];
  /** Australian GP domains: MBS health checks, care plans, immunisation, screening, GP aids. */
  gpDomains?: { healthChecks: string[]; carePlan: string[]; immunisations: string[]; screening: string[]; gpAids: string[] };
}

const mods = import.meta.glob<{ default: Presentation }>("../data/cardio/*.json", { eager: true });

export const presentations: Presentation[] = Object.values(mods)
  .map((m) => m.default)
  .sort((a, b) => a.number - b.number);

export const systems = [{ key: "cardiovascular", name: "Cardiovascular", range: "26–55", items: presentations }];

export const getPresentation = (n: number) => presentations.find((p) => p.number === n);
