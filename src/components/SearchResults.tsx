import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { searchTerms, searchIndex, type SearchIndex } from "@/lib/searchSuggestions";

// Owner 12 Dec 2026: a condition word brings up presentations, exam sheets, atlas plates, guides and Exam Studio questions.
const GROUPS: { k: string; title: string }[] = [
  { k: "p", title: "Presentations" }, { k: "e", title: "Physical examination sheets" }, { k: "pl", title: "Atlas and clinical plates" },
  { k: "g", title: "Clinical guides" }, { k: "c", title: "Care plans" }, { k: "m", title: "Emergencies" }, { k: "a", title: "GP Aids" },
];
const FMT: Record<string, string> = { mcq: "MCQ", emq: "EMQ", kfp: "KFP", cce: "CCE", osce: "OSCE (clinical)", stamps: "StAMPS" };
const cls = "block rounded-md border bg-card px-3 py-2 text-sm hover:border-primary hover:bg-secondary";

function DocLink({ k, l, t }: { k: string; l: string; t: string }) {
  if (k === "p") return <Link to="/p/$num" params={{ num: l }} className={cls}>{t}</Link>;
  if (k === "e") return <Link to="/exam/$slug" params={{ slug: l }} className={cls}>{t}</Link>;
  if (k === "g") return <Link to="/guide/$slug" params={{ slug: l }} className={cls}>{t}</Link>;
  if (k === "c") return <Link to="/care-plan/$slug" params={{ slug: l }} className={cls}>{t}</Link>;
  if (k === "m") return <Link to="/emergency/$id" params={{ id: l }} className={cls}>{t}</Link>;
  if (k === "a") return <Link to="/gp-aids/$slug" params={{ slug: l }} className={cls}>{t}</Link>;
  return <Link to="/clinical-plates" search={{ group: l }} className={cls}>{t}</Link>;
}

export function SearchResults({ q }: { q: string }) {
  const [idx, setIdx] = useState<SearchIndex | null>(null);
  const [all, setAll] = useState<string | null>(null);
  useEffect(() => { if (q.trim().length >= 3 && !idx) void searchIndex().then(setIdx).catch(() => {}); }, [q, idx]);
  const res = useMemo(() => {
    const terms = searchTerms(q); if (!idx || !terms.length || q.trim().length < 3) return null;
    const hit = (x: string) => terms.some((t) => x.includes(t));
    const docs = idx.docs.filter((d) => hit(d.x)).sort((a, b) => Number(hit(b.t.toLowerCase())) - Number(hit(a.t.toLowerCase())));
    const exam = Object.entries(idx.exam).map(([f, xs]) => [f, xs.filter(hit).length] as const).filter(([, n]) => n > 0);
    return { docs, exam };
  }, [idx, q]);
  if (q.trim().length < 3) return null;
  if (!res) return <p className="mb-4 text-sm text-muted-foreground">Searching everything in Part 1…</p>;
  if (!res.docs.length && !res.exam.length) return <p className="mb-4 text-sm text-muted-foreground">Nothing found for "{q}".</p>;
  return (
    <section aria-label="Search results" className="mb-6 rounded-lg border bg-card p-4">
      <h2 className="font-display text-xl font-bold">Everything on "{q}"</h2>
      {GROUPS.map(({ k, title }) => { const xs = res.docs.filter((d) => d.k === k); if (!xs.length) return null; const open = all === k; return (
        <div key={k} className="mt-3">
          <h3 className="font-semibold">{title} <span className="text-sm font-normal text-muted-foreground">({xs.length})</span></h3>
          <ul className="mt-1 grid gap-1 sm:grid-cols-2">{(open ? xs : xs.slice(0, 10)).map((d) => <li key={d.k + d.l + d.t}><DocLink {...d} /></li>)}</ul>
          {xs.length > 10 && <button onClick={() => setAll(open ? null : k)} className="mt-1 text-sm text-primary underline">{open ? "Show fewer" : `Show all ${xs.length}`}</button>}
        </div>); })}
      {res.exam.length > 0 && <div className="mt-3"><h3 className="font-semibold">Exam Studio questions</h3><div className="mt-1 flex flex-wrap gap-2">{res.exam.map(([f, n]) => <Link key={f} to="/exam-studio" search={{ fmt: f, q }} className="rounded-md border px-3 py-1 text-sm hover:bg-secondary">{FMT[f] ?? f}: {n}</Link>)}</div></div>}
    </section>
  );
}
