import { SEARCH_EXAMPLES } from '@/lib/searchSuggestions';
export function SearchSuggestions({ onChoose }: { onChoose: (value: string) => void }) {
  return <nav aria-label="Suggested searches" className="my-2 flex flex-wrap items-center gap-2 text-sm"><span className="text-muted-foreground">Try:</span>{SEARCH_EXAMPLES.map((term) => <button type="button" key={term} onClick={() => onChoose(term)} className="rounded-md border bg-card px-3 py-1 font-bold text-sec-teal hover:bg-secondary">{term}</button>)}</nav>;
}
