import { BackToChapter } from "@/components/BackToChapter";
import { createFileRoute, Link } from "@tanstack/react-router";
import { builtNumbers } from "@/lib/presentations";
import { useMemo, useState } from "react";
import catalogue from "@/data/catalogue.json";
import { atlasTags, gpDomainRows } from "@/lib/gpAtlas";

type Item = { n: number; t: string; s: string };
const items = (catalogue as Item[]).map((c) => ({ ...c, tag: atlasTags(c.n) })).filter((c) => c.tag);
const cats = [...new Set(items.map((c) => c.tag!.category))].sort();

export const Route = createFileRoute("/gp-domains")({
  head: () => ({
    meta: [
      { title: "GP Domains for 1,800 Presentations – GP Desktop Reference" },
      { name: "description", content: "GP Domains (ask, assess/act, document) tailored to each presentation, for Australian general practice." },
      { property: "og:title", content: "GP Domains for 1,800 Presentations" },
      { property: "og:description", content: "Ask, assess and document checklists for every GP presentation, searchable by category." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GpDomains,
});

function GpDomains() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [page, setPage] = useState(0);
  const list = useMemo(() => { const s = q.toLowerCase(); return items.filter((c) => (!cat || c.tag!.category === cat) && (!s || c.t.toLowerCase().includes(s) || String(c.n) === s)); }, [q, cat]);
  const pages = Math.max(1, Math.ceil(list.length / 5));
  const pg = Math.min(page, pages - 1);
  return (
    <main className="mx-auto max-w-6xl p-4 text-sm"><BackToChapter className="no-print mb-2 inline-block rounded-md bg-navy px-3 py-1.5 text-sm font-bold text-primary-foreground" />
      <Link to="/book" className="text-primary underline print:hidden">← Contents</Link>
      <h1 className="font-display text-2xl font-bold">GP Domains – 1,800 presentations</h1>
      <p className="mb-2 text-muted-foreground">GP Domains per presentation. ★ = focused for that presentation; other rows: consider if relevant. Emergency care comes before screening or paperwork. Rule-assisted first edition – apply clinical judgement.</p>
      <div className="mb-3 flex flex-wrap gap-2 print:hidden">
        <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Search presentation or number" className="flex-1 rounded-md border bg-background px-3 py-2" />
        <select value={cat} onChange={(e) => { setCat(e.target.value); setPage(0); }} className="rounded-md border bg-background px-2"><option value="">All categories</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        <Link to="/book" className="rounded-md border px-3 py-2">Next › Book contents</Link>
      </div>
      <div className="mb-2 flex items-center gap-2 print:hidden">
        <button disabled={pg === 0} onClick={() => setPage(pg - 1)} className="rounded border px-2 disabled:opacity-40">Previous</button>
        <span>Page {pg + 1} of {pages} · {list.length} presentations</span>
        <button disabled={pg >= pages - 1} onClick={() => setPage(pg + 1)} className="rounded border px-2 disabled:opacity-40">Next</button>
      </div>
      {list.slice(pg * 5, pg * 5 + 5).map((c) => (
        <article key={c.n} className="mb-4 rounded-md border bg-card p-3">
          <h2 className="font-semibold">{builtNumbers.has(c.n) ? <Link to="/p/$num" params={{ num: String(c.n) }} className="text-primary underline">#{c.n} – {c.t}</Link> : <span className="text-muted-foreground opacity-60" title="Coming soon">#{c.n} – {c.t} (coming soon)</span>}</h2>
          <div className="mb-1 text-xs text-muted-foreground">{c.tag!.category} · Curriculum: {c.tag!.context}</div>
          <div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr className="text-left"><th>Responsibility</th><th>Ask</th><th>Assess / act</th><th>Document</th></tr></thead><tbody>
            {gpDomainRows(c.n).map((r, i) => <tr key={r.domain} className={`border-t align-top ${r.focused ? "bg-secondary" : ""}`}><td className="pr-2 font-medium">{i + 1}. {r.domain}{r.focused ? " ★" : ""}</td><td className="pr-2">{r.ask}</td><td className="pr-2">{r.assess}{r.act !== r.assess ? <> → <b>{r.act}</b></> : null}</td><td>{r.doc}</td></tr>)}
          </tbody></table></div>
        </article>
      ))}
    </main>
  );
}
