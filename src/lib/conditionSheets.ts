/** Condition write-up: a short card (quick reference) + long detailed section, modelled on the user's uploaded guides. */
export type Drug = { drug: string; dose: string; sideEffects: string; contraindications: string; interactions: string; monitoring: string };
export type ConditionSheet = {
  n: number;
  title: string;
  system: string;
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
    investigations: { test: string; finding: string }[];
    differentials: string[];
    management: { immediate: string[]; nonDrug: string[]; homeCare: string[]; procedures: string[] };
    drugs: Drug[];
    complications: string[];
    referral: string[];
    followUp: string[];
    gpDomains: { screening: string[]; carePlan: string[]; immunisation: string[] };
    patientEducation: string[];
    consultScript: string;
    references: string[];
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
