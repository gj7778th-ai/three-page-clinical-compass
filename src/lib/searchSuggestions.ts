export const SEARCH_EXAMPLES = ['cough', 'asthma', 'tiredness', 'fever'];
const ALIASES: Record<string, string[]> = {
  tiredness: ['tired', 'fatigue', 'exhaustion'], breathlessness: ['breathless', 'short of breath'],
  asthma: ['asthma', 'wheeze'], fever: ['fever', 'febrile', 'temperature'], cough: ['cough'],
  'heart attack': ['myocardial infarction', 'acute coronary', 'stemi'], 'bell palsy': ['bell', 'facial nerve palsy', 'facial palsy'], "bell's palsy": ['bell', 'facial nerve palsy', 'facial palsy'],
  stroke: ['stroke', 'cerebrovascular', 'tia', 'transient ischaemic'], 'high blood pressure': ['hypertension'], 'sugar': ['diabetes', 'glucose'],
  'blood clot': ['thrombosis', 'embolism', 'dvt'], 'kidney stone': ['renal colic', 'urolithiasis', 'nephrolithiasis'], 'water infection': ['urinary tract infection', 'uti', 'cystitis'],
  'underactive thyroid': ['hypothyroid'], 'overactive thyroid': ['hyperthyroid', 'thyrotoxic'], 'heart failure': ['heart failure', 'cardiac failure'], shingles: ['shingles', 'zoster'],
};
export function searchTerms(query: string): string[] {
  const q = query.trim().toLowerCase();
  return q ? [q, ...(ALIASES[q] ?? [])] : [];
}
export function matchesSearch(text: string, query: string): boolean {
  const terms = searchTerms(query);
  return !terms.length || terms.some((t) => text.toLowerCase().includes(t));
}

export type SearchDoc = { k: string; t: string; l: string; x: string };
export type SearchIndex = { docs: SearchDoc[]; exam: Record<string, string[]> };
let cache: Promise<SearchIndex> | null = null;
/** Part 1 condition search index (public/data/search-index.json, built by scripts/build-search-index.ts), fetched once on first search. */
export const searchIndex = () => (cache ??= fetch("/data/search-index.json").then((r) => { if (!r.ok) throw new Error("search index"); return r.json() as Promise<SearchIndex>; }));
