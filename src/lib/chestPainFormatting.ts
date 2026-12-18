/** Display-only cleanup; never strip an embedded clinical conditional statement. */
export function clinicalMeaning(text: string): string {
  return text.replace(/^\s*(?:if yes\s*[→:–-]*|yes\s*[–—:-])\s*/i, "");
}
/** Empty columns are determined from explicit cells, not medical abbreviations. */
export function emptyColumns(rows: string[][], count: number): number[] {
  return Array.from({ length: count }, (_, i) => i).filter(i => rows.length > 0 && rows.every(row => !(row[i] ?? "").trim()));
}

export type ChestHistoryItem = { area: string; question: string; meaning: string; limitations: string; alternatives: string; original: number[]; discriminators: number[]; links: number[]; sourceQuestion?: string };
type EditableQuestion = { area?: string; q: string; why?: string };
/** Saved canonical questions/meanings win; older full-sheet overrides still have history. */
export function effectiveChestHistory(p: { chestPainHistory?: ChestHistoryItem[]; template?: { historyQuestions?: EditableQuestion[] } }): ChestHistoryItem[] {
  const canonical = p.template?.historyQuestions ?? [];
  const display = p.chestPainHistory ?? [];
  if (!display.length) return canonical.map(h => ({ area: h.area ?? "Focused history", question: h.q, meaning: h.why ?? "", limitations: "An absent feature alone does not exclude serious disease; interpret the complete assessment.", alternatives: "Clarify the patient's description and associated symptoms.", original: [], discriminators: [], links: [] }));
  return display.map(h => {
    const editable = canonical.find(c => c.area === h.area);
    return editable ? { ...h, question: h.sourceQuestion !== undefined && editable.q !== h.sourceQuestion ? editable.q : h.question, meaning: editable.why ?? h.meaning } : h;
  });
}
