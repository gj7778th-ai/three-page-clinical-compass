import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
type Term = { term: string; at: { slug: string; id: string; in: string }[] };
export function EbmTermIndex() {
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState("");
  const terms = useQuery({ queryKey: ["ebm-term-index"], queryFn: async (): Promise<{ terms: Term[] }> => { const r = await fetch("/chat-guides/ebm-term-index.json"); if (!r.ok) throw new Error("Term index unavailable"); return r.json(); }, staleTime: 300_000 });
  const list = (terms.data?.terms ?? []).filter(t => (!letter || t.term.toUpperCase().startsWith(letter)) && t.term.toLowerCase().includes(query.toLowerCase()));
  const jump = (at: Term["at"][number]) => {
    const target = at.slug === "medical-statistics" ? Array.from(document.querySelectorAll<HTMLElement>(".chat-guide h2,.chat-guide h3")).find(h => h.textContent?.replace(/\s+/g, " ").trim() === at.id.replace(/\s+/g, " ").trim()) : document.getElementById(at.id);
    target?.scrollIntoView({ block: "start", behavior: "instant" });
  };
  return <section aria-label="EBM and Statistics term index" className="my-3 rounded-md border bg-card p-3">
    <h2 className="font-display text-xl font-bold text-primary">EBM &amp; Statistics — A–Z terms and fuller explanations</h2>
    <p className="my-2 text-sm">Links open the original explanations in this chapter and its four complete uploaded parts. Myth statements remain labelled by their source section.</p>
    <label className="block text-sm font-semibold">Find an EBM or statistics term<input type="search" value={query} onChange={e => setQuery(e.target.value)} className="mt-1 w-full rounded border bg-background p-2 font-normal" /></label>
    <div className="my-2 flex flex-wrap gap-1"><button type="button" className="rounded border px-2 py-1 text-sm" onClick={() => setLetter("")} aria-pressed={!letter}>All</button>{"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(l => <button type="button" key={l} className="rounded border px-2 py-1 text-sm" aria-pressed={l === letter} onClick={() => setLetter(l)}>{l}</button>)}</div>
    {terms.isError ? <p role="alert">The term index could not load. Reload this chapter.</p> : <details open={!!query || !!letter}><summary className="cursor-pointer font-semibold">{terms.data ? `${list.length} terms and explanation headings` : "Loading terms…"}</summary><ul className="mt-2 grid max-h-[30rem] gap-2 overflow-auto sm:grid-cols-2">{list.map(t => <li key={t.term} className="rounded border p-2 text-sm"><b>{t.term}</b>{t.at.map((at, i) => <a key={`${at.slug}-${at.id}`} href={`#${at.id}`} onClick={e => { e.preventDefault(); jump(at); }} className="mt-1 block text-primary underline">Fuller explanation {t.at.length > 1 ? i + 1 : ""} — {at.in}</a>)}</li>)}</ul></details>}
  </section>;
}