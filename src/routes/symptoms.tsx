import { SearchSuggestions } from "@/components/SearchSuggestions";
import { matchesSearch } from "@/lib/searchSuggestions";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { builtNumbers } from "@/lib/presentations";
import { useMemo } from "react";
import data from "@/data/refs/contents.json";
import { presentationChapters } from "@/lib/chapters";
import { NavPageBar } from "@/components/NavPageBar";
import { titleKeyword } from "@/lib/highlight";

function KW({ t }: { t: string }) { const [a, k, b] = titleKeyword(t); return k ? <>{a}<strong className="font-bold text-sec-teal">{k}</strong>{b}</> : <>{t}</>; }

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
  validateSearch: (s: Record<string, unknown>): { q?: string | undefined } => (typeof s["q"] === "string" ? { q: s["q"] } : {}),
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
  const search = Route.useSearch();
  const q = search.q ?? "";
  const navigate = Route.useNavigate();
  const setQ = (value: string) => { void navigate({ search: (prev) => ({ ...prev, q: value || undefined }), replace: true }); };
  const nav = useNavigate();
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return SYMPTOMS;
    return SYMPTOMS.filter((x) => matchesSearch(x.t + " " + x.ch + " " + x.more.map((m) => m[1]).join(" "), s))
      .sort((a, b) => Number(!a.t.toLowerCase().startsWith(s)) - Number(!b.t.toLowerCase().startsWith(s)));
  }, [q]);
  const open = (n: number) => nav({ to: "/p/$num", params: { num: String(n) } });
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <NavPageBar at={0} />
      <h1 className="mt-2 font-display text-3xl font-bold text-navy">Symptoms Panel</h1>
      <p className="mb-4 text-muted-foreground">{SYMPTOMS.length} symptoms. Type and press Enter to open the best-matching presentation.</p>
      <form onSubmit={(e) => { e.preventDefault(); const n = hits[0]?.n; if (n != null) open(n); }}>
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔎 e.g. chest pain, cough, rash…" aria-label="Search symptoms"
          className="w-full rounded-md border bg-card p-3 text-lg" />
      </form>
      <SearchSuggestions onChoose={setQ} />
      {q && hits[0] && (
        <button onClick={() => { const n = hits[0]?.n; if (n != null) open(n); }} className="mt-2 w-full rounded-md border border-primary bg-secondary p-3 text-left">
          Open: <b>{hits[0].t}</b> → P{hits[0].seq} · {hits[0].ch}
        </button>
      )}
      <ul className="mt-6 grid gap-2 sm:grid-cols-2">
        {hits.map((x) => (
          <li key={x.sys + x.t} className="rounded-md border bg-card p-3">
            <span className="mr-2 font-bold text-navy">P{x.seq}</span>{builtNumbers.has(Number(x.n)) ? <Link to="/p/$num" params={{ num: String(x.n) }} className="font-medium underline hover:text-primary"><KW t={x.t} /></Link> : <span className="text-muted-foreground opacity-60" title="Coming soon"><KW t={x.t} /></span>}
                {x.more.length ? <span className="block text-xs text-muted-foreground">also: {x.more.map(([n, t]) => builtNumbers.has(Number(n)) ? <Link key={n} to="/p/$num" params={{ num: String(n) }} className="mr-2 underline"><KW t={t} /></Link> : <span key={n} className="mr-2 text-muted-foreground opacity-60"><KW t={t} /></span>)}</span> : null}
            <span className="block text-xs text-muted-foreground">{x.ch}</span>
          </li>
        ))}
      </ul>
      <NavPageBar at={0} />
    </main>
  );
}
