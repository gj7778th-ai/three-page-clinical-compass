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
  const { data: emg = [] } = useQuery({ queryKey: ["emergency-index"], queryFn: async () => { const r = await fetch("/emergency/index.json"); return r.ok ? (await r.json()) as EmgIndex : []; } });
  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6">
      <Link to="/book" className="text-sm text-muted-foreground hover:underline">← Contents</Link>
      <p className="mt-2 font-display text-sm font-bold uppercase tracking-widest text-muted-foreground">Part 2</p>
      <h1 className="font-display text-3xl font-bold">🚑 Emergencies in Primary Care</h1>
      <p className="mt-2 text-muted-foreground">Start here when a patient is unwell: assess with the primary survey, resuscitate if needed, then open the matching presentation sheet. Unstable patients: ABCDE first; stable patients: history first.</p>
      <h2 className="mt-6 text-xl font-bold">Core modules</h2>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {EMERGENCY_MODULES.map((slug, i) => (
          <Link key={slug} to="/guide/$slug" params={{ slug }} className="tab-1 tab-head rounded-md p-3 font-semibold shadow hover:opacity-90">
            {i + 1}. {chatGuide(slug)?.title ?? slug}
          </Link>
        ))}
      </div>
      <section className="mt-6 rounded-md border bg-card p-4"><h2 className="text-xl font-bold text-destructive">Rural, remote and toxicology resources</h2><p className="my-2 text-sm">Full source chapters remain intact; emergency and retrieval resources are collected here rather than buried in Clinical Guides.</p><div className="grid gap-2 sm:grid-cols-2">{["rural-remote-medicine", "drug-overdose-antidotes"].map(slug=><Link key={slug} to="/guide/$slug" params={{slug}} className="rounded border p-3 font-bold text-primary">{chatGuide(slug)?.title}</Link>)}</div></section>
      <EcgChapterLinks emergenciesOnly />
      <Link to="/ecg" className="mt-3 inline-block font-semibold text-primary underline">Browse all twelve core rhythm chapters</Link>
      <h2 className="mt-8 text-xl font-bold">Urgent presentations by category</h2>
      <div className="mt-3 space-y-2">
        {cats.map((c, ci) => (
          <details key={c.name} open={emg.some((e) => e.category === c.name)} className="rounded-md border bg-card p-3">
            <summary className="cursor-pointer font-semibold">{EMERGENCY_MODULES.length + ci + 1}. {c.name} <span className="text-sm font-normal text-muted-foreground">({emg.filter((e) => e.category === c.name && e.written).length} emergency sheets · {c.items.length} related presentations)</span></summary>
            {emg.some((e) => e.category === c.name) && (
              <ul className="mt-2 space-y-1">
                {emg.filter((e) => e.category === c.name).map((e) => (
                  <li key={e.id}>{e.written
                    ? <Link to="/emergency/$id" params={{ id: e.id }} className="font-semibold text-destructive hover:underline">🚨 {e.id} {e.title}</Link>
                    : <span className="text-muted-foreground">{e.id} {e.title} (being written)</span>}</li>
                ))}
              </ul>
            )}
            {c.items.length ? (
              <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                {c.items.map((p) => (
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
