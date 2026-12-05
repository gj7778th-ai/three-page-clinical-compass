import { createFileRoute, Link } from "@tanstack/react-router";
import { CHAT_GUIDES } from "@/lib/chatGuides";
import { tabFor } from "@/lib/tabColors";

export const Route = createFileRoute("/guide/")({
  head: () => ({ meta: [{ title: "Clinical Guides and Resources – GP Atlas" }, { name: "description", content: "Prescribing safety, mental health, pathways and examination guides for Australian GPs." }] }),
  component: GuideIndex,
});

function GuideIndex() {
  const LIST = CHAT_GUIDES.filter((g) => !g.hidden);
  const groups = [...new Set(LIST.map((g) => g.group))];
  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <Link to="/book" className="text-sm underline">← Book contents</Link>
      <h1 className="my-2 rounded-md bg-primary px-4 py-2 font-display text-2xl font-bold text-primary-foreground">Clinical Guides and Resources</h1>
      <nav aria-label="Guide chapters" className="mb-4 flex flex-wrap gap-2">{groups.map((g, i) => (
        <a key={g} href={`#gch-${i + 1}`} className={`${tabFor(i)} tab-chip rounded-full px-3 py-1 text-sm font-semibold`}>{i + 1}. {g}</a>
      ))}</nav>
      {groups.map((g, gi) => (
        <section key={g} id={`gch-${gi + 1}`} className={`${tabFor(gi)} mb-4 scroll-mt-4 overflow-hidden rounded-lg border`}><h2 className="tab-head px-4 py-2 font-display text-lg font-bold">Chapter {gi + 1}. {g}</h2>
          <ul className="grid gap-2 p-3 sm:grid-cols-2">{LIST.filter((x) => x.group === g).map((x) => (
            <li key={x.slug}><Link to="/guide/$slug" params={{ slug: x.slug }} className="tab-card block rounded-md border bg-card p-3 font-medium hover:bg-secondary"><span className="tab-chip mr-2 rounded px-1.5 py-0.5 font-mono text-xs">G{LIST.indexOf(x) + 1}</span>{x.title}</Link></li>
          ))}{g === "Teleconsultation" && <li><Link to="/telehealth-note" className="tab-card block rounded-md border bg-card p-3 font-medium hover:bg-secondary">Teleconsultation Note Template (fill in &amp; copy)</Link></li>}</ul>
        </section>
      ))}
    </main>
  );
}
