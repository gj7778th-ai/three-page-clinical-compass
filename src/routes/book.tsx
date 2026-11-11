import { topicIds } from "@/lib/topics";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { builtNumbers } from "@/lib/presentations";
import { builtConditions } from "@/lib/conditionSheets";
import { presentationChapters, conditionSystems, conditions, skills, procedures, catalogueItems, guideFor } from "@/lib/chapters";

export const Route = createFileRoute("/book")({
  head: () => ({
    meta: [
      { title: "GP Atlas – Contents: Presentations, Conditions, Skills & Procedures" },
      { name: "description", content: "Australian GP reference in three parts: clinical skills, numbered patient presentations, and conditions by body system." },
      { property: "og:title", content: "GP Atlas – Contents: Presentations, Conditions, Skills & Procedures" },
      { property: "og:description", content: "Clinical skills, patient presentations and conditions by system for Australian general practice." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const built = builtNumbers;
const COLORS = ["red", "blue", "green", "orange", "purple", "teal"];

function Placeholder({ label, t }: { label: string; t: string }) {
  if (topicIds.has(label)) return (
    <Link to="/t/$id" params={{ id: label }} className="flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">
      <span className="letter">{label}</span><span>{t}</span>
    </Link>
  );
  const g = label.startsWith("P") && !label.startsWith("PR") ? guideFor(t) : undefined;
  if (g) return (
    <Link to="/ref/$slug" params={{ slug: g }} className="flex gap-3 rounded-md border border-dashed bg-card p-3 hover:border-primary hover:bg-secondary">
      <span className="letter">{label}</span><span>{t} <span className="text-xs text-muted-foreground">– read the guide (full sheet coming)</span></span>
    </Link>
  );
  return (
    <div className="flex gap-3 rounded-md border border-dashed p-3 text-muted-foreground">
      <span className="letter opacity-50">{label}</span><span>{t}</span>
    </div>
  );
}

function Index() {
  const [qp, setQp] = useState("");
  const [qc, setQc] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const toggle = (k: string) => setOpen(open === k ? null : k);
  const has = (t: string, q: string) => t.toLowerCase().includes(q.toLowerCase());

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <header className="sheet-header mb-6">
        <span className="text-4xl">❤</span>
        <div>
          <h1 className="sheet-title text-4xl">GP Desktop Reference</h1>
          <p className="font-display text-lg">
            Part 1 {catalogueItems.length} Presentations · Part 2 {conditions.length} Conditions · Part 3 Skills, Investigations & Tools · Part 4 Procedures
          </p>
          <p className="text-sm text-muted-foreground">
            Written so far: {builtNumbers.size} of {catalogueItems.length} presentations · {builtConditions.size} of {conditions.length} conditions
          </p>
        </div>
      </header>
      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <input value={qp} onChange={(e) => setQp(e.target.value)} placeholder="🔎 Search a presentation…" aria-label="Search a presentation"
          className="w-full rounded-lg border bg-card px-4 py-3 text-base outline-none focus:ring-2 focus:ring-ring" />
        <input value={qc} onChange={(e) => setQc(e.target.value)} placeholder="🔎 Search a condition…" aria-label="Search a condition"
          className="w-full rounded-lg border bg-card px-4 py-3 text-base outline-none focus:ring-2 focus:ring-ring" />
      </div>

      <h2 id="presentations" className="sheet-title mb-3 mt-8 scroll-mt-4 text-2xl">Part 1 – Patient Presentations</h2>
      {presentationChapters.map((c, ci) => {
        const items = c.items.filter((p) => has(p.t, qp));
        if (qp && !items.length) return null;
        if (!c.items.length) return null;
        const k = "p:" + c.name, isOpen = !!qp || open === k;
        return (
          <section key={k} className={`sec ${COLORS[ci % 6]} mb-3`}>
            <button onClick={() => toggle(k)} className="sec-h w-full text-left text-lg">
              <span className="flex-1">{ci + 1}. {c.name}</span>
              <span className="text-sm font-normal">P{c.items[0]!.seq}–P{c.items.at(-1)!.seq}</span>
            </button>
            {isOpen && (
              <ul className="grid gap-2 p-3 sm:grid-cols-2">
                {items.map((p) => (
                  <li key={p.n}>
                    {built.has(p.n) ? (
                      <Link to="/p/$num" params={{ num: String(p.n) }} className="flex gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary">
                        <span className="letter">P{p.seq}</span><span className="font-medium">{p.t}</span>
                      </Link>
                    ) : <Placeholder label={`P${p.seq}`} t={p.t} />}
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}

      <h2 id="conditions" className="sheet-title mb-3 mt-8 scroll-mt-4 text-2xl">Part 2 – Conditions by System</h2>
      {conditionSystems.map((sys, si) => {
        const subs = sys.subs.map((s) => ({ ...s, items: s.items.filter((c) => has(c.t, qc)) })).filter((s) => s.items.length);
        if (qc && !subs.length) return null;
        const all = sys.subs.flatMap((s) => s.items);
        const k = "c:" + sys.name, isOpen = qc.length > 2 || open === k;
        return (
          <section key={k} className={`sec ${COLORS[si % 6]} mb-3`}>
            <button onClick={() => toggle(k)} className="sec-h w-full text-left text-lg">
              <span className="flex-1">{si + 1}. {sys.name}</span>
              <span className="text-sm font-normal">C{all[0]!.n}–C{all.at(-1)!.n} · {all.length}</span>
            </button>
            {isOpen && (
              <div className="p-3">
                {subs.map((s) => (
                  <div key={s.name} className="mb-4">
                    <h3 className="font-display mb-2 text-base font-bold">{s.name}</h3>
                    <ul className="grid gap-1 sm:grid-cols-2">
                      {s.items.map((c) => (
                        <li key={c.n} className="text-sm">
                          {builtConditions.has(c.n) ? (
                            <Link to="/c/$num" params={{ num: String(c.n) }} className="flex gap-2 font-medium hover:underline">
                              <span className="w-14 shrink-0 font-mono">C{c.n}</span><span>{c.t}</span>
                            </Link>
                          ) : (
                            <span className="flex gap-2 text-muted-foreground"><span className="w-14 shrink-0 font-mono">C{c.n}</span><span>{c.t}</span></span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })}
      <h2 className="sheet-title mb-3 mt-8 text-2xl">Part 3 – Clinical Skills, Investigations, Tools & Guides</h2>
      {skills.map((c, ci) => {
        const items = c.topics;
        const k = "s:" + c.name, isOpen = open === k;
        return (
          <section key={k} className={`sec ${COLORS[ci % 6]} mb-3`}>
            <button onClick={() => toggle(k)} className="sec-h w-full text-left text-lg">
              <span className="flex-1">{ci + 1}. {c.name}</span>
              <span className="text-sm font-normal">S{c.topics[0]!.seq}–S{c.topics.at(-1)!.seq}</span>
            </button>
            {isOpen && c.ref && (
              <Link to="/ref/$slug" params={{ slug: c.ref.slug }} className="mx-3 mt-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📖 {c.ref.label}</Link>
            )}
            {isOpen && <ul className="grid gap-2 p-3 sm:grid-cols-2">{items.map((t) => <li key={t.seq}><Placeholder label={`S${t.seq}`} t={t.t} /></li>)}</ul>}
          </section>
        );
      })}

      <Link to="/ref/$slug" params={{ slug: "fps" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🧠 Focused Psychological Strategies – process guide</Link>
      <Link to="/ref/$slug" params={{ slug: "posters" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🩺 System history &amp; examination posters (with sign pictures)</Link>
      <Link to="/ref/$slug" params={{ slug: "consult-domains" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🧭 30 domains of a GP consultation: ICE, safety-netting, closure</Link>
      <Link to="/ref/$slug" params={{ slug: "bariatrics" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🥗 Bariatrics, diet &amp; exercise</Link>
      <Link to="/ref/$slug" params={{ slug: "fitness-to-fly" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">✈️ Fitness to fly – Qantas &amp; IATA guide</Link>
      <Link to="/ref/$slug" params={{ slug: "driving" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🚗 Fitness to drive – Austroads 2022 checklist</Link>
      <Link to="/ref/$slug" params={{ slug: "centrelink-ndis" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📝 Centrelink DSP &amp; NDIS documentation guide</Link>
      <Link to="/ref/$slug" params={{ slug: "pccm" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🚑 Remote &amp; Rural Emergency Care (PCCM 2025)</Link>
      <Link to="/ref/$slug" params={{ slug: "immunisations" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📘 Immunisations by Age Group</Link>
      <Link to="/ref/$slug" params={{ slug: "therapeutics" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📘 Therapeutics</Link>
      <Link to="/ref/$slug" params={{ slug: "polypharmacy" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📘 Polypharmacy &amp; Medication Review</Link>
      <Link to="/ref/$slug" params={{ slug: "indigenous-health" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📘 Aboriginal &amp; Torres Strait Islander Health</Link>
      <Link to="/ref/$slug" params={{ slug: "care-plans" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📘 Health Assessments &amp; Care Plans</Link>
      <Link to="/ref/$slug" params={{ slug: "rural-medicine" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📘 Rural &amp; Remote Medicine</Link>
      <Link to="/ref/$slug" params={{ slug: "trauma" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📘 Trauma &amp; Initial Management</Link>
      <Link to="/ref/$slug" params={{ slug: "abuse" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📘 Domestic Violence, Child &amp; Elder Abuse</Link>
      <Link to="/ref/$slug" params={{ slug: "sleep-medicine" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📘 Sleep Medicine</Link>
      <Link to="/ref/$slug" params={{ slug: "older-adults" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📘 Older Adults, Capacity &amp; Palliative Care</Link>
      <Link to="/ref/$slug" params={{ slug: "new-drugs" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📘 Latest Drug Releases &amp; New Protocols</Link>
      <Link to="/ref/$slug" params={{ slug: "occupational" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📘 Occupational Medicine Essentials</Link>
      <Link to="/ref/$slug" params={{ slug: "ramadan-diabetes" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📘 Ramadan Fasting with Diabetes</Link>
      <Link to="/ref/$slug" params={{ slug: "specialties" }} className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📘 Specialty quick guides (12 areas)</Link>
      <Link to="/symptoms" className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🔎 Symptoms panel: search a symptom to open its presentation, A–Z list with chapters</Link>
      <Link to="/contents" className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🗂️ Presentations index by body system: 300 symptoms in 30 groups</Link>
      <Link to="/panels" className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🧪 Diagnostic panels by presentation: 386 investigation pathways (telehealth companion)</Link>
      <Link to="/gp-domains" className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🧭 GP Domains for 1,800 presentations: ask, assess/act, document</Link>
      <Link to="/library" className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📚 Clinical guides library: bites & stings, snake bite, marine envenomation, travel, diving & hyperbaric, wilderness, sports injuries, splinting, family violence, telehealth</Link>
      <Link to="/signs" className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🩺 Physical Signs Atlas – pictures of classic exam signs (splinter haemorrhages, Osler nodes, clubbing, jaundice and more)</Link>
      <h2 className="sheet-title mb-3 mt-8 text-2xl">Part 4 – Practical Procedures</h2>
      {procedures.map((c, ci) => {
        const k = "pr:" + c.name, isOpen = open === k;
        return (
          <section key={k} className={`sec ${COLORS[ci % 6]} mb-3`}>
            <button onClick={() => toggle(k)} className="sec-h w-full text-left text-lg">
              <span className="flex-1">{ci + 1}. {c.name}</span>
              <span className="text-sm font-normal">PR{c.topics[0]!.seq}–PR{c.topics.at(-1)!.seq}</span>
            </button>
            {isOpen && <ul className="grid gap-2 p-3 sm:grid-cols-2">{c.topics.map((t) => <li key={t.seq}><Placeholder label={`PR${t.seq}`} t={t.t} /></li>)}</ul>}
          </section>
        );
      })}

    </main>
  );
}
