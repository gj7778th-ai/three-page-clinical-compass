import { createFileRoute, Link } from "@tanstack/react-router";
import { builtNumbers } from "@/lib/presentations";
import { useMemo, useState } from "react";
import data from "@/data/refs/contents.json";
import { NavPageBar } from "@/components/NavPageBar";
import { titleKeyword } from "@/lib/highlight";

function KW({ t }: { t: string }) { const [a, k, b] = titleKeyword(t); return k ? <>{a}<strong className="font-bold text-sec-teal">{k}</strong>{b}</> : <>{t}</>; }

type Group = { sys: string; items: { t: string; p: [number, string][]; x?: [string, string, string][] }[] };
const all = data as unknown as Group[];
const VARIANTS = ["New / acute", "Persistent / chronic", "Recurrent", "Red flags", "Child / adolescent", "Older / frail"];

export const Route = createFileRoute("/contents")({
  head: () => ({
    meta: [
      { title: "Presentations Index by Body System – GP Desktop Reference" },
      { name: "description", content: "300 core GP presentations in 30 body-system groups, each linked to the matching presentation sheets." },
      { property: "og:title", content: "Presentations Index by Body System – GP Desktop Reference" },
      { property: "og:description", content: "Find any presentation fast: 30 systems, 300 symptoms, linked sheets." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Contents,
});

function Contents() {
  const [q, setQ] = useState("");
  const groups = useMemo(() => {
    const s = q.toLowerCase();
    return all
      .map((g) => ({ ...g, items: g.items.filter((i) => !s || (g.sys + " " + i.t + " " + i.p.map((x) => x[1]).join(" ")).toLowerCase().includes(s)) }))
      .filter((g) => g.items.length);
  }, [q]);
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <NavPageBar at={1} />
      <h1 className="mt-2 font-display text-3xl font-bold text-navy">Presentations Index by Body System</h1>
      <p className="mb-2 text-muted-foreground">300 core presentations in 30 groups. Open a symptom to jump to its sheets.</p>
      <p className="mb-4 rounded-md border p-2 text-sm">For each symptom, think through these angles: {VARIANTS.join(" · ")}.</p>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔎 Search a symptom…" className="mb-4 w-full rounded-md border bg-card p-2" />
      <nav className="mb-6 flex flex-wrap gap-2 text-sm">
        {groups.map((g, i) => <a key={g.sys} href={`#g${i}`} className="rounded border bg-card px-2 py-1 hover:border-primary">{g.sys}</a>)}
      </nav>
      {groups.map((g, gi) => (
        <section key={g.sys} id={`g${gi}`} className="mb-6">
          <h2 className="mb-2 font-display text-xl font-bold text-primary">{g.sys} <span className="text-sm text-muted-foreground">({g.items.length})</span></h2>
          <div className="grid gap-2 md:grid-cols-2">
            {g.items.map((i) => (
              <details key={i.t} className="rounded-md border bg-card p-3" open={!!q}>
                <summary className="cursor-pointer font-medium"><KW t={i.t} /> <span className="text-xs text-muted-foreground">({i.p.length} sheets)</span></summary>
                {i.x?.length ? (
                  <div className="overflow-x-auto"><table className="mt-2 w-full min-w-[28rem] text-sm"><thead><tr className="text-left"><th className="pr-2">Positive exam finding</th><th className="pr-2">What it means</th><th>Sn/Sp/LR</th></tr></thead><tbody>
                    {i.x.map(([s, m, d]) => <tr key={s} className="border-t align-top"><td className="py-1 pr-2 font-medium">{s}</td><td className="py-1 pr-2">{m}</td><td className="py-1 text-xs text-muted-foreground">{d}</td></tr>)}
                  </tbody></table></div>
                ) : null}
                {i.p.length ? (
                  <ul className="mt-2 list-disc pl-5 text-sm">
                    {i.p.map(([n, t]) => <li key={n}>{builtNumbers.has(n) ? <Link to="/p/$num" params={{ num: String(n) }} className="underline hover:text-primary"><KW t={t} /></Link> : <span className="text-muted-foreground opacity-60" title="Coming soon"><KW t={t} /></span>}</li>)}
                  </ul>
                ) : <p className="mt-2 text-sm text-muted-foreground">No dedicated sheet yet. Use search on the front page.</p>}
              </details>
            ))}
          </div>
        </section>
      ))}
      <NavPageBar at={1} />
    </main>
  );
}
