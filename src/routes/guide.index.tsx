import { createFileRoute, Link } from "@tanstack/react-router";
import { CHAT_GUIDES } from "@/lib/chatGuides";

export const Route = createFileRoute("/guide/")({
  head: () => ({ meta: [{ title: "Clinical Guides – GP Atlas" }, { name: "description", content: "Prescribing safety, mental health, pathways and examination guides for Australian GPs." }] }),
  component: GuideIndex,
});

function GuideIndex() {
  const groups = [...new Set(CHAT_GUIDES.map((g) => g.group))];
  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <Link to="/book" className="text-sm underline">← Book contents</Link>
      <h1 className="my-2 rounded-md bg-primary px-4 py-2 font-display text-2xl font-bold text-primary-foreground">Clinical Guides</h1>
      <Link to="/pathways" className="mb-3 block rounded-md border bg-card p-4 font-medium hover:border-primary hover:bg-secondary">🧭 200 Clinical Decision Pathways — step-by-step charts by system</Link>
      {groups.map((g) => (
        <section key={g} className="sec blue mb-3"><h2 className="sec-h">{g}</h2>
          <ul className="grid gap-2 p-3 sm:grid-cols-2">{CHAT_GUIDES.filter((x) => x.group === g).map((x) => (
            <li key={x.slug}><Link to="/guide/$slug" params={{ slug: x.slug }} className="block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📖 {x.title}</Link></li>
          ))}</ul>
        </section>
      ))}
    </main>
  );
}
