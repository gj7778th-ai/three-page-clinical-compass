import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import library from "@/data/refs/library.json";

type Entry = { id: number; g: string; t: string; html: string };
const entries = library as Entry[];

export const Route = createFileRoute("/library")({
  head: () => ({
    meta: [
      { title: "Clinical Guides Library – GP Desktop Reference" },
      { name: "description", content: "Bites and stings, snake bite, marine envenomation, travel, diving, wilderness, sports injuries, splinting and more for Australian GPs." },
      { property: "og:title", content: "Clinical Guides Library – GP Desktop Reference" },
      { property: "og:description", content: "Practical guides for Australian GPs: envenomation, travel, diving, wilderness, sports injuries and procedures." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Library,
});

function Library() {
  const [sel, setSel] = useState(0);
  const [q, setQ] = useState("");
  const groups = useMemo(() => {
    const m = new Map<string, Entry[]>();
    for (const e of entries) {
      if (q && !e.t.toLowerCase().includes(q.toLowerCase())) continue;
      if (!m.has(e.g)) m.set(e.g, []);
      m.get(e.g)!.push(e);
    }
    return [...m];
  }, [q]);
  const cur = entries[sel]!;
  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <Link to="/book" className="text-sm underline">← Back to book</Link>
      <h1 className="mt-2 font-display text-3xl font-bold text-primary">Clinical Guides Library</h1>
      <p className="mb-4 text-muted-foreground">{entries.length} guides compiled from your uploaded notes. AI-drafted – verify doses against Therapeutic Guidelines / AMH.</p>
      <div className="grid gap-6 md:grid-cols-[18rem_1fr]">
        <nav className="md:sticky md:top-4 md:max-h-[90vh] md:overflow-y-auto">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search guides…" aria-label="Search guides"
            className="mb-3 w-full rounded-md border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" />
          {groups.map(([g, list]) => (
            <div key={g} className="mb-3">
              <div className="font-display text-sm font-bold uppercase text-primary">{g}</div>
              <ul>
                {list.map((e) => (
                  <li key={e.id}>
                    <button onClick={() => setSel(e.id)} className={`w-full rounded px-2 py-1 text-left text-sm hover:bg-secondary ${e.id === sel ? "bg-secondary font-semibold" : ""}`}>{e.t}</button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <article className="ref-doc min-w-0 rounded-lg border bg-card p-4" dangerouslySetInnerHTML={{ __html: cur.html }} />
      </div>
    </main>
  );
}
