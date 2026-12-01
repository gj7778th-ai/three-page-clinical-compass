import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { builtNumbers } from "@/lib/presentations";
import { useMemo, useState } from "react";
import data from "@/data/refs/contents.json";
import { presentationChapters } from "@/lib/chapters";

type Group = { sys: string; items: { t: string; p: [number, string][] }[] };
const chapterOf = new Map(presentationChapters.flatMap((c) => c.items.map((i) => [i.n, { ch: c.name, seq: i.seq }] as const)));

/** Every symptom with the presentation it opens and that presentation's chapter. */
const SYMPTOMS = (data as unknown as Group[])
  .flatMap((g) => g.items.map((i) => {
    const first = i.p[0]?.[0];
    const info = first != null ? chapterOf.get(first) : undefined;
    return { t: i.t, sys: g.sys, n: first, seq: info?.seq, ch: info?.ch ?? g.sys, more: i.p.slice(1) };
  }))
  .filter((s) => s.n != null)
  .sort((a, b) => a.t.localeCompare(b.t));

export const Route = createFileRoute("/symptoms")({
  head: () => ({
    meta: [
      { title: "Symptoms Panel – GP Desktop Reference" },
      { name: "description", content: "Search any symptom to open its presentation sheet, or browse every symptom A–Z with its chapter." },
      { property: "og:title", content: "Symptoms Panel – GP Desktop Reference" },
      { property: "og:description", content: "Type a symptom, open the right presentation. Full A–Z symptom list with chapters." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Symptoms,
});

function Symptoms() {
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return SYMPTOMS;
    return SYMPTOMS.filter((x) => (x.t + " " + x.ch + " " + x.more.map((m) => m[1]).join(" ")).toLowerCase().includes(s))
      .sort((a, b) => Number(!a.t.toLowerCase().startsWith(s)) - Number(!b.t.toLowerCase().startsWith(s)));
  }, [q]);
  const open = (n: number) => nav({ to: "/p/$num", params: { num: String(n) } });
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link to="/book" className="text-sm underline">← Back to book</Link>
      <h1 className="mt-2 font-display text-3xl font-bold text-primary">Symptoms Panel</h1>
      <p className="mb-4 text-muted-foreground">{SYMPTOMS.length} symptoms. Type and press Enter to open the best-matching presentation.</p>
      <form onSubmit={(e) => { e.preventDefault(); const n = hits[0]?.n; if (n != null) open(n); }}>
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔎 e.g. chest pain, cough, rash…" aria-label="Search symptoms"
          className="w-full rounded-md border bg-card p-3 text-lg" />
      </form>
      {q && hits[0] && (
        <button onClick={() => { const n = hits[0]?.n; if (n != null) open(n); }} className="mt-2 w-full rounded-md border border-primary bg-secondary p-3 text-left">
          Open: <b>{hits[0].t}</b> → P{hits[0].seq} · {hits[0].ch}
        </button>
      )}
      <table className="mt-6 w-full text-sm">
        <thead><tr className="border-b text-left"><th className="py-1">Symptom</th><th>Chapter</th><th>Sheet</th></tr></thead>
        <tbody>
          {hits.map((x) => (
            <tr key={x.sys + x.t} className="border-b align-top">
              <td className="py-1 pr-2">{builtNumbers.has(Number(x.n)) ? <Link to="/p/$num" params={{ num: String(x.n) }} className="font-medium underline hover:text-primary">{x.t}</Link> : <span className="text-muted-foreground opacity-60" title="Coming soon">{x.t}</span>}
                {x.more.length ? <span className="block text-xs text-muted-foreground">also: {x.more.map(([n, t]) => builtNumbers.has(Number(n)) ? <Link key={n} to="/p/$num" params={{ num: String(n) }} className="mr-2 underline">{t}</Link> : <span key={n} className="mr-2 text-muted-foreground opacity-60">{t}</span>)}</span> : null}
              </td>
              <td className="pr-2 text-muted-foreground">{x.ch}</td>
              <td className="whitespace-nowrap">P{x.seq}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
