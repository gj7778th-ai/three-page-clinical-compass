import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { presentations } from "@/lib/presentations";
import { chapters, catalogueItems } from "@/lib/chapters";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GP Desktop Reference – Patient Presentations" },
      { name: "description", content: "Australian GP cheat-sheets per patient presentation, organised by chapter: approach, differentials, drugs, screening and care plans." },
      { property: "og:title", content: "GP Desktop Reference – Patient Presentations" },
      { property: "og:description", content: "Australian GP cheat-sheets by chapter: approach, differentials, drugs, doses, screening and care plans." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const built = new Set(presentations.map((p) => p.number));

function Index() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>("Cardiovascular System");
  const ql = q.toLowerCase();
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <header className="sheet-header mb-6">
        <span className="text-4xl">❤</span>
        <div>
          <h1 className="sheet-title text-4xl">GP Desktop Reference</h1>
          <p className="font-display text-lg">“Doctor, I have…” – {catalogueItems.length} presentations · {chapters.length} chapters · {built.size} sheets ready</p>
        </div>
      </header>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search all presentations…"
        className="mb-6 w-full rounded-lg border bg-card px-4 py-3 text-base outline-none focus:ring-2 focus:ring-ring" />
      {chapters.map((c, ci) => {
        const items = c.items.filter((p) => p.t.toLowerCase().includes(ql));
        if (q && !items.length) return null;
        const ready = c.items.filter((i) => built.has(i.n)).length;
        const isOpen = !!q || open === c.name;
        return (
          <section key={c.name} className={`sec ${["red", "blue", "green", "orange", "purple", "teal"][ci % 6]} mb-3`}>
            <button onClick={() => setOpen(isOpen ? null : c.name)} className="sec-h w-full text-left text-lg">
              <span className="flex-1">{ci + 1}. {c.name}</span>
              <span className="text-sm font-normal">{c.items.length ? `${ready}/${c.items.length} ready` : "in preparation"}</span>
            </button>
            {isOpen && (
              <ul className="grid gap-2 p-3 sm:grid-cols-2">
                {!items.length && <li className="text-muted-foreground">Chapter content in preparation.</li>}
                {items.map((p) => (
                  <li key={p.n}>
                    {built.has(p.n) ? (
                      <Link to="/p/$num" params={{ num: String(p.n) }} className="flex gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary">
                        <span className="letter">{p.n}</span><span className="font-medium">{p.t}</span>
                      </Link>
                    ) : (
                      <div className="flex gap-3 rounded-md border border-dashed p-3 text-muted-foreground">
                        <span className="letter opacity-50">{p.n}</span><span>{p.t}</span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </main>
  );
}
