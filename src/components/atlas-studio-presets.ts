export type AtlasPart = 1 | 2 | 3 | 4 | 5;
export const atlasStudioPresets: Record<AtlasPart, readonly string[]> = {
  1: ["Differential diagnosis table", "Diagnostic algorithm", "Clinical signs", "ECG schematic"],
  2: ["Emergency pathway", "Management algorithm", "Equipment illustration"],
  3: ["Educational drawing", "Clinical diagram", "Evidence table", "Statistical chart"],
  4: ["Stepwise procedure illustration", "Anatomical landmarks", "Equipment", "Complications algorithm", "Annotated drawing"],
  5: ["Pathophysiology cascade", "Clinical signs", "Histology", "Radiology", "Drug mechanism", "Treatment algorithm"],
};
export function atlasStudioPageKey(part: AtlasPart, pageId: string, sectionId?: string): string {
  if (!pageId.trim()) throw new Error("Stable page ID required");
  return JSON.stringify([part, pageId, sectionId ?? null]);
}
export function atlasStudioPrompt(part: AtlasPart, instruction: string): string {
  return ["GP Atlas Part " + part, "Educational illustration only. Do not invent clinical data or sources. Distinguish generated illustrations from real clinical images. Require clinician approval.", instruction].join("\n");
}
