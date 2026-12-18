export type CcfpItem = {
  id: string; format: 'soo' | 'samp'; title: string; scenario: string; instructions?: string;
  concerns?: string[]; patientScript?: string[]; patientOpening?: string; examinerNarrative?: string;
  checklist?: string; prompts?: string[]; task?: string; options?: string[]; answerCount?: number;
  correctIndices?: number[]; explanation?: string; warning: string;
  source: { format: 'cce' | 'osce' | 'kfp' | 'stamps'; sid: string; file: string; review: string; citation: unknown; sha256: string; part?: number };
};
export type CcfpBank = { counts: { soo: number; samp: number }; items: CcfpItem[]; warning: string; formatSource: string; limitations: string[] };
/** Practice-only partial credit; too many selections score zero, as stated in each retained source task. */
export function scoreShortMenu(picked: number[], keys: number[], limit: number): number {
  const unique = [...new Set(picked)];
  if (unique.length > limit || !keys.length) return 0;
  return unique.filter(index => keys.includes(index)).length / keys.length;
}
