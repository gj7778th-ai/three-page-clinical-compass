/** Condition write-up in the MEDCOMPEND sheet layout: Short Notes / Detailed Notes / Questions. */
export type Drug = { drug: string; dose: string; sideEffects: string; contraindications: string; interactions: string; monitoring: string };
/** MEDCOMPEND "Short Notes" labelled bullets. */
export type McBlock = {
  definition: string;
  incidence?: string;
  prevalence?: string;
  age?: string;
  sex?: string;
  riskFactors?: string[];
  classification?: { name: string; items: string[] }[];
};
export type Mcq = { q: string; options: string[]; answer: string; explanation: string };
export type ConditionSheet = {
  n: number;
  title: string;
  system: string;
  mc?: McBlock;
  questions?: Mcq[];
  /** First step: patient's words -> what to ask -> what a yes points to. */
  openingQuestions?: { patientSays: string; ask: string; pointsTo: string }[];
  closingQuestions?: string[];
  /** Differentials by variant (new/acute, chronic, recurrent, red flags, child, older/frail). */
  variantDdx?: { variant: string; ddx: string; clue: string }[];
  short: {
    summary: string;
    keyFeatures: string[];
    redFlags: string[];
    diagnosis: string[];
    firstLine: string[];
    refer: string[];
  };
  long: {
    definition: string;
    epidemiology: string;
    causes: string[];
    pathophysiology: string;
    history: string[];
    examination: string[];
    /** Diagnostic accuracy of the key signs named in `examination`: sensitivity, specificity, likelihood ratio. */
    examNumbers?: { sign: string; sn?: string; sp?: string; lr?: string }[];
    investigations: { test: string; finding: string; sn?: string; sp?: string; lr?: string }[];
    differentials: string[];
    management: { immediate: string[]; nonDrug: string[]; homeCare: string[]; procedures: string[] };
    drugs: Drug[];
    complications: string[];
    referral: string[];
    followUp: string[];
    gpDomains: {
      screening: string[];
      carePlan: string[];
      immunisation: string[];
      /** Recall/registries, program cohorts, equity groups, occupational and environmental exposure. */
      populationHealth?: string[];
      /** Who to screen with which tool, and what a positive triggers. */
      depressionScreening?: string[];
    };
    patientEducation: string[];
    consultScript: string;
    references: string[];
    /** Sensitive-history prompts (drugs, sexual activity) where they matter for this condition. */
    drugSexHistory?: { topic: string; ask: string }[];
  };
};

const loaders = import.meta.glob<{ default: ConditionSheet }>("../data/cond/*.json");
const byNumber = new Map<number, () => Promise<{ default: ConditionSheet }>>();
for (const [path, load] of Object.entries(loaders)) byNumber.set(Number(path.match(/(\d+)\.json$/)![1]), load);
export const builtConditions = new Set(byNumber.keys());
export async function loadCondition(n: number) {
  const l = byNumber.get(n);
  return l ? (await l()).default : undefined;
}
