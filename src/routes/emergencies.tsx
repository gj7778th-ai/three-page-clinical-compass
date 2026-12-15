import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { chatGuide } from "@/lib/chatGuides";
import { builtNumbers } from "@/lib/presentations";
import { EMERGENCY_MODULES, emergencyItems } from "@/lib/emergencies";
import { useQuery } from "@tanstack/react-query";
import { EcgChapterLinks } from "@/components/EcgChapterLinks";

type EmgIndex = { id: string; title: string; category: string; written: boolean }[];

export const Route = createFileRoute("/emergencies")({
  head: () => ({
    meta: [
      { title: "Emergencies in Primary Care – GP Atlas" },
      { name: "description", content: "Primary survey, life support, airway, emergency medicines, handover and urgent presentations for general practice." },
      { property: "og:title", content: "Emergencies in Primary Care – GP Atlas" },
      { property: "og:description", content: "Recognise and manage the sick adult and child in general practice." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Emergencies,
});

function Emergencies() {
  const cats = emergencyItems();
  const { data: emg = [], isPending, isError, refetch } = useQuery({ queryKey: ["emergency-index"], queryFn: async () => { const r = await fetch("/emergency/index.json"); if (!r.ok) throw new Error("Emergency index unavailable"); return (await r.json()) as EmgIndex; } });
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [showRelated, setShowRelated] = useState(false);
  const terms = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = (value: string) => terms.every(t => value.toLowerCase().includes(t));
  const results = emg.filter(e => (!category || e.category === category) && matches(e.id + " " + e.title + " " + e.category));
  const groups = [...new Set([...cats.map(c => c.name), ...emg.map(e => e.category)])];
  const written = emg.filter(e => e.written).length;
  const shortcuts = ["EMG-001", "EMG-005", "EMG-007", "EMG-009", "EMG-013", "EMG-021", "EMG-023", "EMG-025", "EMG-027"];

  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6">
      <Link to="/book" className="text-sm text-muted-foreground hover:underline">← Contents</Link>
      <p className="mt-2 font-display text-sm font-bold uppercase tracking-widest text-muted-foreground">Part 2</p>
      <h1 className="font-display text-3xl font-bold">🚑 Emergencies in Primary Care</h1>
      <p className="mt-2 text-muted-foreground">Start here when a patient is unwell: assess with the primary survey, resuscitate if needed, then open the matching presentation sheet. Unstable patients: immediate assessment and stabilisation; stable patients: focused history and assessment.</p>
      <nav aria-label="Emergency chapter sections" className="mt-4 flex flex-wrap gap-2 text-sm font-semibold"><a href="#emergency-finder" className="rounded border px-3 py-2 text-primary">Find emergency</a><a href="#core-modules" className="rounded border px-3 py-2 text-primary">Core modules</a><a href="#emergency-resources" className="rounded border px-3 py-2 text-primary">Retrieval &amp; toxicology</a><a href="#emergency-categories" className="rounded border px-3 py-2 text-primary">All categories</a></nav>
      <section id="emergency-finder" className="mt-5 scroll-mt-24 rounded-lg border bg-card p-4"><h2 className="text-lg font-bold">Rapid emergency finder</h2><p className="mt-1 text-sm text-muted-foreground">Search by presentation, category or EMG number.</p><label htmlFor="emg-search" className="mt-3 block text-sm font-semibold">Search emergency sheets</label><input id="emg-search" type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="e.g. anaphylaxis, stroke, EMG-005" className="mt-1 w-full rounded-md border bg-background p-3" /><label htmlFor="emg-category" className="mt-3 block text-sm font-semibold">Category</label><select id="emg-category" value={category} onChange={e => setCategory(e.target.value)} className="mt-1 w-full rounded-md border bg-background p-2"><option value="">All categories</option>{groups.map(g => <option key={g} value={g}>{g}</option>)}</select><div className="mt-3 flex flex-wrap items-center justify-between gap-2"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showRelated} onChange={e => setShowRelated(e.target.checked)} /> Show related Part 1 presentations</label><button type="button" onClick={() => {setSearch("");setCategory("");setShowRelated(false);}} className="rounded border px-3 py-1 text-sm">Reset</button></div>{isPending ? <p role="status" className="mt-3 text-sm">Loading emergency sheets…</p> : isError ? <p role="alert" className="mt-3 text-sm">Emergency index unavailable. <button type="button" onClick={() => void refetch()} className="underline">Retry</button></p> : <p role="status" className="mt-3 text-sm text-muted-foreground">{results.length} matching entries · {written} written sheets in Part 2</p>}{!isPending && !isError && (search.trim() || category) && <ul className="mt-2 divide-y">{results.map(e => <li key={e.id} className="py-2">{e.written ? <Link to="/emergency/$id" params={{id:e.id}} className="font-semibold text-primary hover:underline">{e.id} · {e.title}</Link> : <span>{e.id} · {e.title} (not yet available)</span>}</li>)}{results.length === 0 && <li className="py-2 text-sm">No emergency matches. Try a broader term.</li>}</ul>}</section>
      {!isPending && !isError && <section className="mt-5"><h2 className="text-lg font-bold">Time-critical quick links</h2><div className="mt-2 grid gap-2 sm:grid-cols-2">{shortcuts.map(id => emg.find(e => e.id === id && e.written)).filter((e): e is EmgIndex[number] => !!e).map(e => <Link key={e.id} to="/emergency/$id" params={{id:e.id}} className="rounded-md border border-destructive/40 bg-card p-3 text-sm font-semibold text-destructive hover:underline">{e.title}</Link>)}</div></section>}
      <h2 id="core-modules" className="mt-6 scroll-mt-24 text-xl font-bold">Core modules</h2>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {EMERGENCY_MODULES.map((slug, i) => (
          <Link key={slug} to="/guide/$slug" params={{ slug }} className="tab-1 tab-head rounded-md p-3 font-semibold shadow hover:opacity-90">
            {i + 1}. {chatGuide(slug)?.title ?? slug}
          </Link>
        ))}
      </div>
      <section id="emergency-resources" className="mt-6 scroll-mt-24 rounded-md border bg-card p-4"><h2 className="text-xl font-bold text-destructive">Rural, remote and toxicology resources</h2><p className="my-2 text-sm">Full source chapters remain intact; emergency and retrieval resources are collected here rather than buried in Clinical Guides.</p><div className="grid gap-2 sm:grid-cols-2">{["rural-remote-medicine", "drug-overdose-antidotes"].map(slug=><Link key={slug} to="/guide/$slug" params={{slug}} className="rounded border p-3 font-bold text-primary">{chatGuide(slug)?.title}</Link>)}</div></section>
      <EcgChapterLinks emergenciesOnly />
      <Link to="/ecg" className="mt-3 inline-block font-semibold text-primary underline">Browse all twelve core rhythm chapters</Link>
      <h2 id="emergency-categories" className="mt-8 scroll-mt-24 text-xl font-bold">Urgent presentations by category</h2>
      <div className="mt-3 space-y-2">
        {groups.map((name, ci) => ({ name, ci, items: cats.find(c => c.name === name)?.items ?? [] })).filter(c => (!category || category === c.name) && (!terms.length || results.some(e => e.category === c.name) || (showRelated && c.items.some(p => matches(p.t))))).map((c) => (
          <details key={c.name} open={search.trim() !== "" || category !== "" ? true : undefined} className="rounded-md border bg-card p-3">
            <summary className="cursor-pointer font-semibold">{EMERGENCY_MODULES.length + c.ci + 1}. {c.name} <span className="text-sm font-normal text-muted-foreground">({emg.filter((e) => e.category === c.name && e.written).length} emergency sheets · {c.items.length} related presentations)</span></summary>
            {emg.some((e) => e.category === c.name) && (
              <ul className="mt-2 space-y-1">
                {results.filter((e) => e.category === c.name).map((e) => (
                  <li key={e.id}>{e.written
                    ? <Link to="/emergency/$id" params={{ id: e.id }} className="font-semibold text-destructive hover:underline">🚨 {e.id} {e.title}</Link>
                    : <span className="text-muted-foreground">{e.id} {e.title} (not yet available)</span>}</li>
                ))}
              </ul>
            )}
            {showRelated && c.items.length ? (
              <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                {c.items.filter(p => matches(p.t)).map((p) => (
                  <li key={p.n}>
                    {builtNumbers.has(p.n)
                      ? <Link to="/p/$num" params={{ num: String(p.n) }} className="text-primary hover:underline">{p.t}</Link>
                      : <span className="text-muted-foreground">{p.t} (not yet written)</span>}
                  </li>
                ))}
              </ul>
            ) : null}
          </details>
        ))}
      </div>
    </main>
  );
}
