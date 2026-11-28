export const MISSING: string;
export function parseDraft(md: string): { heading: string; nodes: { label: string; text: string; children: { label: string; text: string }[] }[] };
export function parseHeading(h: string): { kind: string; display: number; catalogue: number | null; title: string } | null;
export function titlesMatch(a: string, b: string): boolean;
export function convertPresentation(md: string, o: { number: number; title: string }): { sheet: any; missing: string[] };
export function convertCondition(md: string, o: { n: number; title: string; system: string }): { sheet: any; missing: string[] };
export function convertAll(root: string, o?: { write?: boolean }): { converted: { file: string; out: string; n: number; missing: string[] }[]; needsEdit: { file: string; n: number; reason: string }[]; skipped: { file: string; reason: string }[] };
