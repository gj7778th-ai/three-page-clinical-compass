import { ContentListItem } from "@/components/ContentListItem";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowRight, BookOpen, Search, X } from "lucide-react";
import { PATHWAYS } from "@/lib/pathways";
import { tabFor } from "@/lib/tabColors";

export const Route = createFileRoute("/pathways/")({
  head: () => ({ meta: [{ title: "Clinical Decision Pathways – GP Atlas" }, { name: "description", content: "Find Australian general practice decision pathways by clinical system or presentation." }] }),
  component: PathwayIndex,
});

const allSystems = [...new Set(PATHWAYS.map((p) => p.system))];
const ordered = allSystems.flatMap((s) => PATHWAYS.filter((p) => p.system === s));
const numbers = new Map(ordered.map((p, i) => [p.slug, i + 1]));
const quickSlugs = ["acute-chest-pain-stratification", "acute-ischaemic-stroke-emergency-window", "adult-anaphylaxis-emergency-management", "acute-adult-asthma-exacerbation-triage", "acute-low-back-pain-red-flag-triage", "suspected-pulmonary-embolism-pe", "acute-scrotal-pain-testicular-torsion-exclusion", "paediatric-sepsis-the-deteriorating-child"];

function PathwayIndex() {
  const [written, setWritten] = useState<Set<string> | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [q, setQ] = useState("");
  const [system, setSystem] = useState("");
  useEffect(() => {
    let active = true;
    fetch("/pathways/index.json")
      .then((r) => { if (!r.ok) throw new Error("Index unavailable"); return r.json(); })
      .then((j: { written: string[] }) => { if (active) setWritten(new Set(j.written)); })
      .catch(() => { if (active) setLoadFailed(true); });
    return () => { active = false; };
  }, []);
  const term = q.trim().toLowerCase();
  const list = useMemo(() => ordered.filter((p) => (!system || p.system === system) && (!term || term.split(/\s+/).every((t) => (p.title + " " + p.slug.replace(/-/g, " ") + " " + p.system + " PW" + numbers.get(p.slug)).toLowerCase().includes(t)))), [system, term]);
  const systems = allSystems.filter((s) => list.some((p) => p.system === s));
  const available = (slug: string) => written === null || written.has(slug);
  const quick = quickSlugs.flatMap((slug) => { const p = ordered.find((item) => item.slug === slug); return p && available(slug) ? [p] : []; });
  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <Link to="/book" className="text-sm font-medium underline">← Book contents</Link>
      <header className="my-4 rounded-2xl bg-primary px-5 py-6 text-primary-foreground sm:px-8">
        <p className="flex items-center gap-2 text-sm font-semibold"><Activity className="h-5 w-5" aria-hidden="true" /> GP Atlas · Clinical reference</p>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Clinical Decision Pathways</h1>
        <p className="mt-2 max-w-2xl text-sm opacity-95">Find a presentation, recognise clinical urgency and open the detailed history, investigations, management and safety-netting pathway.</p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm"><span className="rounded-lg border border-current px-3 py-2"><strong>{PATHWAYS.length}</strong> pathways</span><span className="rounded-lg border border-current px-3 py-2"><strong>{allSystems.length}</strong> clinical systems</span>{written && <span className="rounded-lg border border-current px-3 py-2"><strong>{ordered.filter((p) => written.has(p.slug)).length}</strong> available</span>}</div>
      </header>
      <div className="mb-4 flex flex-wrap gap-3">
        <Link to="/guide/$slug" params={{ slug: "clinical-pathways" }} className="inline-flex items-center gap-2 rounded-lg border bg-card px-4 py-3 font-medium hover:bg-secondary"><BookOpen className="h-4 w-4" aria-hidden="true" /> Introduction &amp; decision-making principles</Link>
        <Link to="/guide/$slug" params={{ slug: "clinical-syndromes" }} className="rounded-lg border bg-card px-4 py-3 font-medium hover:bg-secondary">Syndromes &amp; cardinal features</Link>
      </div>
      <p className="mb-5 rounded-lg border border-red-500/40 bg-card p-3 text-sm"><strong className="text-red-700 dark:text-red-300">Clinical safety:</strong> If a patient is unstable or has a time-critical presentation, begin appropriate emergency assessment and treatment and arrange urgent transfer. Do not delay care to browse this library.</p>
      {!term && !system && <section className="mb-6 rounded-xl border bg-card p-4"><h2 className="font-display text-lg font-bold">Rapid access · time-critical presentations</h2><p className="mb-3 text-sm text-muted-foreground">Selected shortcuts, not an exhaustive emergency list.</p><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{quick.map((p) => <Link key={p.slug} to="/pathways/$slug" params={{ slug: p.slug }} className="flex items-center justify-between gap-2 rounded-lg border-l-4 border-l-red-600 bg-secondary/50 p-3 text-sm font-semibold hover:bg-secondary"><span>{p.title}</span><ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Link>)}</div></section>}
      <section aria-label="Search and filter pathways" className="mb-5 rounded-xl border bg-card p-4">
        <div className="grid gap-3 md:grid-cols-[2fr_1fr]">
          <label className="block text-sm font-semibold">Search by condition or PW number<div className="mt-1 flex items-center gap-2 rounded-lg border bg-background px-3"><Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. chest pain, asthma, PW12" className="min-w-0 flex-1 bg-transparent py-3 outline-none focus-visible:ring-2 focus-visible:ring-primary" />{q && <button type="button" onClick={() => setQ("")} className="rounded p-1 hover:bg-secondary" aria-label="Clear search"><X className="h-4 w-4" /></button>}</div></label>
          <label className="block text-sm font-semibold">Clinical system<select value={system} onChange={(e) => setSystem(e.target.value)} className="mt-1 w-full rounded-lg border bg-background px-3 py-3"><option value="">All clinical systems</option>{allSystems.map((s) => <option key={s} value={s}>{s}</option>)}</select></label>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2"><p aria-live="polite" className="text-sm text-muted-foreground">{list.length} matching pathways{loadFailed ? " · Availability index unavailable; links can still be opened." : ""}</p>{(term || system) && <button type="button" className="text-sm font-semibold underline" onClick={() => { setQ(""); setSystem(""); }}>Reset filters</button>}</div>
        <nav aria-label="Matching pathway groups" className="mt-3 flex flex-wrap gap-2">{systems.map((s) => <a key={s} href={"#grp-" + (allSystems.indexOf(s) + 1)} className={tabFor(allSystems.indexOf(s)) + " tab-chip rounded-lg px-3 py-1.5 text-xs font-semibold"}>{s} ({list.filter((p) => p.system === s).length})</a>)}</nav>
      </section>
      {!list.length && <p className="rounded-xl border bg-card p-5">No pathway matches your search. Try a shorter term or reset the system filter.</p>}
      {systems.map((s) => { const gi = allSystems.indexOf(s); const matches = list.filter((p) => p.system === s); return (
        <section key={s} id={"grp-" + (gi + 1)} className={tabFor(gi) + " mb-5 scroll-mt-4 overflow-hidden rounded-xl border"}><h2 className="tab-head flex flex-wrap items-center justify-between gap-2 px-4 py-3 font-display text-lg font-bold"><span>Chapter {gi + 1}. {s}</span><span className="text-sm font-medium">{matches.length} pathways</span></h2>
          <ul className="grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-3">{matches.map((p) => (
            <li key={p.slug}>{available(p.slug) ? <ContentListItem kind="pathway" id={p.slug}><Link to="/pathways/$slug" params={{ slug: p.slug }} className="tab-card group flex h-full min-w-0 items-start gap-3 rounded-lg border bg-card p-3 hover:bg-secondary focus-visible:ring-2 focus-visible:ring-primary"><span className="tab-chip shrink-0 rounded px-1.5 py-1 font-mono text-xs font-bold">PW{numbers.get(p.slug)}</span><span className="min-w-0 flex-1 font-medium leading-snug">{p.title}</span><ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" /></Link></ContentListItem> : <div className="flex gap-2 rounded-lg border bg-muted p-3 text-sm text-muted-foreground"><span>PW{numbers.get(p.slug)}</span><span>{p.title} · Not available</span></div>}</li>
          ))}</ul>
          <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "auto" }); }} className="mx-3 mb-3 inline-block text-xs font-semibold underline">Back to search ↑</a>
        </section>
      ); })}
    </main>
  );
}
