import type { Format, Item } from "./examStudio";
import imageUrls from '@/assets/studio-original/images.json';

/** Keep the complete original object alongside aliases used by the existing bank. */
export function originalItem(row: Record<string, unknown>, fmt: Format): Item {
  const images = imageUrls as Record<string, string>;
  const illustration = row['illustration'] as { src?: string; caption?: string } | null;
  const resolved = { ...row, illustration: illustration?.src ? { ...illustration, src: images[illustration.src] ?? illustration.src } : null };
  return {
    ...resolved, sid: `ORIGINAL-${String(row['id'])}`,
    level: row['difficulty'] === 'Moderate' ? 'Moderate' : row['difficulty'] === 'High' ? 'Difficult' : 'Very difficult',
    originalStation: resolved,
    correct_index: row['correctIndex'], correct_indices: row['correctIndices'],
    lead_in: row['leadIn'] ?? row['instruction'],
    vignettes: fmt === 'emq' && Array.isArray(row['vignettes']) ? row['vignettes'].map((v: Record<string, unknown>) => ({ ...v, answer_index: v['answerIndex'], brief_explanation: v['explanation'] })) : row['vignettes'],
  };
}
export async function loadOriginalFormat(fmt: Format): Promise<Item[]> {
  const response = await fetch(`/studio-original/${fmt}.json`);
  if (!response.ok) throw new Error(`Could not load original ${fmt} content`);
  const rows: Record<string, unknown>[] = await response.json();
  if (fmt === 'stamps') {
    // Owner 11 Dec 2026: rural GP opening and three clear viva questions; the source file stays byte-preserved.
    const rw = await fetch('/exam-studio/stamps-original-rewrite.json').then((r) => (r.ok ? r.json() as Promise<Record<string, { scenario: string; tasks: string[]; marking?: import('./exam-types').RubricItem[] }>> : {})).catch(() => ({}));
    return rows.map((row) => { const o = (rw as Record<string, { scenario: string; tasks: string[]; marking?: import('./exam-types').RubricItem[] }>)[String(row['id'])]; return originalItem(o ? { ...row, ...o, id: row['id'], original_scenario: row['scenario'], scenario: o.scenario, rewriteTasks: o.tasks, rewriteMarking: o.marking } : row, fmt); });
  }
  if (fmt === 'cce') {
    // Authored rubrics preserve the original case identifiers.
    const rw = await fetch('/exam-studio/cce-original-rewrite.json').then(r => r.ok ? r.json() as Promise<Record<string, Record<string, unknown>>> : {}).catch(() => ({}));
    return rows.map(row => {
      const patch = (rw as Record<string, Record<string, unknown>>)[String(row['id'])];
      return originalItem(patch ? { ...row, ...patch, id: row['id'], original_brief: row['brief'] } : row, fmt);
    });
  }
  if (fmt === 'kfp') {
    // Reviewed KFP case and feedback patches preserve the source row and its identifier.
    const rw = await fetch('/exam-studio/kfp-original-rewrite.json').then((r) => (r.ok ? r.json() as Promise<Record<string, Record<string, unknown>>> : {})).catch(() => ({}));
    return rows.map((row) => { const o = (rw as Record<string, Record<string, unknown>>)[String(row['id'])]; return originalItem(o ? { ...row, ...o, id: row['id'], original_scenario: row['scenario'] } : row, fmt); });
  }
  if (fmt === 'osce') {
    // Reviewed expansion drafts are keyed by stable original station ID; preserve raw source and exam tags.
    const rw = await fetch('/exam-studio/osce-scenario-expansions.json').then(r => r.ok ? r.json() as Promise<Record<string, Record<string, unknown>>> : {}).catch(() => ({}));
    return rows.map(row => {
      const patch = (rw as Record<string, Record<string, unknown>>)[String(row['id'])];
      return originalItem(patch ? { ...row, ...patch, id: row['id'], exams: row['exams'], original_scenario: row['scenario'] } : row, fmt);
    });
  }
  if (fmt === 'emq') {
    // 15 Dec 2026: original sets that used one case twice with two keys get one stage sentence per copy; the source file stays byte-preserved.
    const rw = await fetch('/exam-studio/emq-original-rewrite.json').then((r) => (r.ok ? r.json() as Promise<EmqStems> : {})).catch(() => ({}));
    return rows.map((row) => originalItem(withEmqStems(row, (rw as EmqStems)[String(row['id'])]), fmt));
  }
  return rows.map((row) => originalItem(row, fmt));
}
export type EmqStems = Record<string, { stems: Record<string, string> }>;
/** Lay repaired case wording over an original EMQ row by case position; every other field, including keys, is untouched. */
export function withEmqStems(row: Record<string, unknown>, o?: { stems: Record<string, string> }): Record<string, unknown> {
  if (!o || !Array.isArray(row['vignettes'])) return row;
  return { ...row, vignettes: (row['vignettes'] as Record<string, unknown>[]).map((v, i) => { const stem = o.stems[String(i)]; return stem ? { ...v, original_stem: v['stem'], stem } : v; }) };
}