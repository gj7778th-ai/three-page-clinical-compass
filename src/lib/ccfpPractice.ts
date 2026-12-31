import { examFetch } from "./examVault";
export type CcfpItem = {
  id: string; format: 'soo' | 'samp'; title: string; scenario: string; instructions?: string;
  concerns?: string[]; patientScript?: string[]; patientOpening?: string; examinerNarrative?: string;
  checklist?: string; prompts?: string[]; task?: string; options?: string[]; answerCount?: number;
  correctIndices?: number[]; explanation?: string; warning: string;
  source: { format: 'cce' | 'osce' | 'kfp' | 'stamps' | 'cbd' | 'isce_osce'; sid: string; file?: string; review?: string; citation?: unknown; sha256?: string; part?: number };
};
export type CcfpBank = { counts: { soo: number; samp: number }; items: CcfpItem[]; warning: string; formatSource: string; limitations: string[] };
export type SupplementalCcfpBank = { items: (Omit<CcfpItem, 'checklist' | 'warning'> & { checklist?: string[]; warning?: string })[]; warning: string };
/** Both existing banks remain byte-preserved; exact IDs/source tasks are included once. */
export function mergeCcfpBanks(primary: CcfpBank, supplemental: SupplementalCcfpBank): CcfpBank {
  const seenIds = new Set<string>(), seenSources = new Set<string>();
  const rows: CcfpItem[] = [...primary.items, ...supplemental.items.map(({ checklist, ...item }) => ({ ...item,
    ...(checklist ? { checklist: checklist.join('\n') } : {}), warning: item.warning ?? supplemental.warning,
  }))];
  const items = rows.filter(item => {
    const source = `${item.format}:${item.source.format}:${item.source.sid}:${item.source.part ?? 0}`;
    if (seenIds.has(item.id) || seenSources.has(source)) return false;
    seenIds.add(item.id); seenSources.add(source); return true;
  });
  return { ...primary, items, counts: { soo: items.filter(i => i.format === 'soo').length, samp: items.filter(i => i.format === 'samp').length },
    limitations: [...primary.limitations, supplemental.warning].filter(Boolean) };
}
export async function loadCcfpBank(): Promise<CcfpBank> {
  const [primary, supplemental, additional] = await Promise.all(['/exam-studio/ccfp-practice.json', '/exam-studio/soo-samp-practice.json', '/exam-studio/ccfp-additional.json'].map(async path => {
    const response = await examFetch(path);
    if (!response.ok) throw new Error('CCFP practice unavailable');
    return response.json();
  }));
  return mergeCcfpBanks(mergeCcfpBanks(primary as CcfpBank, supplemental as SupplementalCcfpBank), additional as SupplementalCcfpBank);
}
/** Practice-only partial credit; too many selections score zero, as stated in each retained source task. */
export function scoreShortMenu(picked: number[], keys: number[], limit: number): number {
  const unique = [...new Set(picked)];
  if (unique.length > limit || !keys.length) return 0;
  return unique.filter(index => keys.includes(index)).length / keys.length;
}

/** Questions 2–4 written for single-question SAMP cases (scripts/build-ccfp-samp4.mjs); absent file means none yet. */
export async function loadSampExtras(): Promise<Record<string, { task: string; options: string[]; answerCount: number; correctIndices: number[]; explanation: string }[]>> {
  try {
    const response = await examFetch('/exam-studio/ccfp-samp4.json');
    if (!response.ok) return {};
    return ((await response.json()) as { cases?: Record<string, never[]> }).cases ?? {};
  } catch { return {}; }
}
