import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PATHWAYS } from "@/lib/pathways";
import { tabFor } from "@/lib/tabColors";

export const Route = createFileRoute("/pathways/")({
  head: () => ({ meta: [{ title: "200 Clinical Decision Pathways – GP Atlas" }, { name: "description", content: "Step-by-step GP decision pathways across 12 systems." }] }),
  component: PathwayIndex,
});

function PathwayIndex() {
  const [written, setWritten] = useState<Set<string> | null>(null);
  const [q, setQ] = useState("");
  useEffect(() => {
    fetch("/pathways/index.json").then((r) => (r.ok ? r.json() : { written: [] })).then((j: { written: string[] }) => setWritten(new Set(j.written))).catch(() => setWritten(new Set()));
  }, []);
  const term = q.trim().toLowerCase();
  const list = PATHWAYS.filter((p) => !term || `${p.title} ${p.brief} ${p.system}`.toLowerCase().includes(term));
  const allSystems = [...new Set(PATHWAYS.map((p) => p.system))];
  const systems = [...new Set(list.map((p) => p.system))];
  const ordered = allSystems.flatMap((s) => PATHWAYS.filter((p) => p.system === s));
  const num = (slug: string) => ordered.findIndex((p) => p.slug === slug) + 1;
  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <Link to="/book" className="text-sm underline">← Book contents</Link>
      <h1 className="my-2 rounded-md bg-primary px-4 py-2 font-display text-2xl font-bold text-primary-foreground">Clinical Decision Pathways</h1>
            <Link to="/guide/$slug" params={{ slug: "clinical-pathways" }} className="mb-3 block rounded-md border bg-card p-3 font-medium hover:bg-secondary">📘 Introduction: Clinical Decision Pathways</Link>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pathways" aria-label="Search pathways" className="mb-3 w-full rounded-md border bg-card px-3 py-2" />
      {!list.length && <p>No pathway matches that search.</p>}
      <nav aria-label="Pathway groups" className="mb-4 flex flex-wrap gap-2">{allSystems.map((s, i) => (
        <a key={s} href={`#grp-${i + 1}`} className={`${tabFor(i)} tab-chip rounded-full px-3 py-1 text-sm font-semibold`}>{i + 1}. {s}</a>
      ))}</nav>
      {systems.map((s) => { const gi = allSystems.indexOf(s); return (
        <section key={s} id={`grp-${gi + 1}`} className={`${tabFor(gi)} mb-4 scroll-mt-4 overflow-hidden rounded-lg border`}><h2 className="tab-head px-4 py-2 font-display text-lg font-bold">Chapter {gi + 1}. {s}</h2>
          <ul className="grid gap-2 p-3 sm:grid-cols-2">{list.filter((p) => p.system === s).map((p) => (
            <li key={p.slug}>{written?.has(p.slug)
              ? <Link to="/pathways/$slug" params={{ slug: p.slug }} className="tab-card block rounded-md border bg-card p-3 hover:bg-secondary"><span className="font-medium"><span className="tab-chip mr-2 rounded px-1.5 py-0.5 font-mono text-xs">PW{num(p.slug)}</span>{p.title}</span></Link>
              : <div aria-disabled className="block rounded-md border bg-muted p-3 font-medium opacity-50"><span className="mr-2 rounded px-1.5 py-0.5 font-mono text-xs">PW{num(p.slug)}</span>{p.title}</div>}
            </li>
          ))}</ul>
        </section>
      ); })}
    </main>
  );
}
