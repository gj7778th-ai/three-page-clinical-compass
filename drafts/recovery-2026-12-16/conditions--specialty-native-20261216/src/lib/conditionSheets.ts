import manifest from "@/data/sheet-manifest.json";
import { hiddenSheet } from "@/lib/hiddenSheets";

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
  clinicalImages?: { title: string; kind: string; src: string; source: string; author: string; license: string; licenseUrl: string; caption: string }[];
  clinicalImageLinks?: { title: string; url: string; credit: string }[];
  n: number;
  title: string;
  system: string;
  mc?: McBlock;
  questions?: Mcq[];
  /** First step: patient's words -> what to ask -> what a yes points to. */
  openingQuestions?: { patientSays: string; ask: string; pointsTo: string }[];
  closingQuestions?: string[];
  /** Differentials by variant (new/acute, chronic, recurrent, red flags, child, older/frail). */
  variantDdx?: { variant: string; ddx: string; clue: string; kind?: "age-sex" }[];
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
    examNumbers?: { sign: string; sn?: string; sp?: string; lr?: string; source?: string; context?: string }[];
    investigations: { test: string; finding: string; sn?: string; sp?: string; lr?: string; source?: string; context?: string }[];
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

const paths: Record<string, string> = manifest.conditions;
export const builtConditions = new Set(Object.keys(paths).map(Number));
export async function loadCondition(n: number) {
  if (!Number.isSafeInteger(n) || n < 1) return undefined;
  const path = paths[String(n)];
  return path ? (await hiddenSheet<ConditionSheet>("conditions", String(n))) ?? undefined : undefined;
}
