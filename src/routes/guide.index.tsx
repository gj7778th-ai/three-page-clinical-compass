import { ContentListItem } from "@/components/ContentListItem";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CHAT_GUIDES, GUIDE_READING_ORDER } from "@/lib/chatGuides";
import { tabFor } from "@/lib/tabColors";

export const Route = createFileRoute("/guide/")({
  head: () => ({ meta: [{ title: "Clinical Guides and Resources – GP Atlas" }, { name: "description", content: "Structured general and specialty clinical guides, Genetics consultations and downloadable report templates." }, {property:"og:title",content:"Clinical Guides and Resources – GP Atlas"},{property:"og:description",content:"General and specialty guides with Genetics, clinical resources and editable templates."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"}] }),
  component: GuideIndex,
});

const GENERAL = /Medical Writing|Occupational|Statutory|Insurance|Art of Consultation|History Taking|Physical Examination|Examination & Investigations|Pathology|Prescribing|Teleconsultation|GP Aids|Exam Preparation|Atlas/;

function GuideIndex() {
  const LIST = GUIDE_READING_ORDER.filter((g) => !g.hidden && g.group !== "Emergencies in Primary Care" && g.group !== "Exam Preparation" && g.slug !== "rural-remote-medicine" && !g.group.startsWith("GP Aids"));
  const all = [...new Set(LIST.map((g) => g.group))];
  // General guides first, then specialty guides (owner change order, 6 Dec 2026); G numbers keep list order.
  const groups = [...all.filter((g) => GENERAL.test(g)), ...all.filter((g) => !GENERAL.test(g))];
  const firstSpecialty = groups.findIndex((g) => !GENERAL.test(g));
  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <Link to="/book" className="text-sm underline">← Book contents</Link>
      <h1 className="my-2 rounded-md bg-primary px-4 py-2 font-display text-2xl font-bold text-primary-foreground">Clinical Guides and Resources</h1>
      <nav aria-label="Relocated resources" className="my-4 grid gap-2 sm:grid-cols-4"><Link to="/gp-aids" className="rounded border bg-card p-3 font-bold text-primary">GP Aids and diagnostic clues</Link><Link to="/emergencies" className="rounded border bg-card p-3 font-bold text-destructive">Emergency and rural retrieval guides</Link><Link to="/exam-studio" className="rounded border bg-card p-3 font-bold text-primary">Exam guides and question-bank design</Link><Link to="/templates" className="rounded border bg-card p-3 font-bold text-primary">Downloadable letters and reports</Link></nav>
      <nav aria-label="Guide chapters" className="mb-4 flex flex-wrap gap-2">{groups.map((g, i) => (
        <a key={g} href={`#gch-${i + 1}`} className={`${tabFor(i)} tab-chip rounded-full px-3 py-1 text-sm font-semibold`}>{i + 1}. {g}</a>
      ))}</nav>
      {groups.map((g, gi) => (<div key={g}>
        {gi === 0 && <h2 className="mb-2 mt-4 font-display text-xl font-bold text-primary">General guides</h2>}
        {gi === firstSpecialty && <><h2 className="mb-2 mt-6 font-display text-xl font-bold text-primary">Specialty guides</h2><ContentListItem kind="reference" id={String("specialties")}><Link to="/ref/$slug" params={{ slug: "specialties" }} className="mb-3 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📖 Specialty Quick Guides: military, diving, altitude, aviation, marine, HIV/BBV, regenerative, functional, metabolic, dietetics, sports, allergy</Link></ContentListItem></>}
        <section id={`gch-${gi + 1}`} className={`${tabFor(gi)} mb-4 scroll-mt-4 overflow-hidden rounded-lg border`}><h2 className="tab-head px-4 py-2 font-display text-lg font-bold">Chapter {gi + 1}. {g}</h2>
          <ul className="grid gap-2 p-3 sm:grid-cols-2">{LIST.filter((x) => x.group === g && !x.partOf).map((x) => (
            <li key={x.slug}><ContentListItem kind="guide" id={String(x.slug)}><Link to="/guide/$slug" params={{ slug: x.slug }} className="tab-card block rounded-md border bg-card p-3 font-medium hover:bg-secondary"><span className="tab-chip mr-2 rounded px-1.5 py-0.5 font-mono text-xs">G{CHAT_GUIDES.indexOf(x) + 1}</span>{x.title}</Link></ContentListItem></li>
          ))}{g === "Teleconsultation" && <li><Link to="/telehealth-note" className="tab-card block rounded-md border bg-card p-3 font-medium hover:bg-secondary">Teleconsultation Note Template (fill in &amp; copy)</Link></li>}</ul>
        </section>
      </div>))}
    </main>
  );
}
