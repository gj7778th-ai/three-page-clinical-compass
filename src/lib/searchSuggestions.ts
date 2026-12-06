export const SEARCH_EXAMPLES = ['cough', 'asthma', 'tiredness', 'fever'];
const ALIASES: Record<string, string[]> = {
  tiredness: ['tired', 'fatigue', 'exhaustion'], breathlessness: ['breathless', 'short of breath'],
  asthma: ['asthma', 'wheeze'], fever: ['fever', 'febrile', 'temperature'], cough: ['cough'],
};
export function searchTerms(query: string): string[] {
  const q = query.trim().toLowerCase();
  return q ? [q, ...(ALIASES[q] ?? [])] : [];
}
export function matchesSearch(text: string, query: string): boolean {
  const terms = searchTerms(query);
  return !terms.length || terms.some((t) => text.toLowerCase().includes(t));
}
