import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { systems } from "@/lib/presentations";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GP Desktop Reference – Patient Presentations" },
      { name: "description", content: "Three-page Australian GP cheat-sheets per patient presentation: approach, differentials, drugs, doses and monitoring." },
      { property: "og:title", content: "GP Desktop Reference – Patient Presentations" },
      { property: "og:description", content: "Australian GP cheat-sheets: approach, differentials, detailed drug doses, interactions and monitoring." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [q, setQ] = useState("");
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <header className="sheet-header mb-6">
        <span className="text-4xl">❤</span>
        <div>
          <h1 className="sheet-title text-4xl">GP Desktop Reference</h1>
          <p className="font-display text-lg">“Doctor, I have…” – 3-page clinical guide for every presentation</p>
        </div>
      </header>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search presentations…"
        className="mb-6 w-full rounded-lg border bg-card px-4 py-3 text-base outline-none focus:ring-2 focus:ring-ring"
      />
      {systems.map((s) => {
        const items = s.items.filter((p) => p.presentation.toLowerCase().includes(q.toLowerCase()));
        return (
          <section key={s.key} className="sec red mb-6">
            <h2 className="sec-h text-xl">{s.name} presentations ({s.range}) · {s.items.length} ready</h2>
            <ul className="grid gap-2 p-3 sm:grid-cols-2">
              {items.map((p) => (
                <li key={p.number}>
                  <Link to="/p/$num" params={{ num: String(p.number) }} className="flex gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary">
                    <span className="letter">{p.number}</span>
                    <span className="font-medium">{p.presentation}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
