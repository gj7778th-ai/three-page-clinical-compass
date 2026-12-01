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
  return rows.map((row) => originalItem(row, fmt));
}