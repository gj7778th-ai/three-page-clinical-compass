import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { presentations } from "@/lib/presentations";
import { presentationChapters, conditionSystems, conditions, skills, catalogueItems } from "@/lib/chapters";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GP Desktop Reference – Skills, Presentations & Conditions" },
      { name: "description", content: "Australian GP reference in three parts: clinical skills, numbered patient presentations, and conditions by body system." },
      { property: "og:title", content: "GP Desktop Reference – Skills, Presentations & Conditions" },
      { property: "og:description", content: "Clinical skills, patient presentations and conditions by system for Australian general practice." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const built = new Set(presentations.map((p) => p.number));
const COLORS = ["red", "blue", "green", "orange", "purple", "teal"];

function Placeholder({ label, t }: { label: string; t: string }) {
  return (
    <div className="flex gap-3 rounded-md border border-dashed p-3 text-muted-foreground">
      <span className="letter opacity-50">{label}</span><span>{t}</span>
    </div>
  );
}

function Index() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const ql = q.toLowerCase();
  const toggle = (k: string) => setOpen(open === k ? null : k);
  const match = (t: string) => t.toLowerCase().includes(ql);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <header className="sheet-header mb-6">
        <span className="text-4xl">❤</span>
        <div>
          <h1 className="sheet-title text-4xl">GP Desktop Reference</h1>
          <p className="font-display text-lg">
            Part 1 {catalogueItems.length} Presentations · Part 2 {conditions.length} Conditions · Part 3 Skills, Investigations & Tools · {built.size} sheets ready
          </p>
        </div>
      </header>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search skills, presentations and conditions…"
        className="mb-6 w-full rounded-lg border bg-card px-4 py-3 text-base outline-none focus:ring-2 focus:ring-ring" />

      <h2 className="sheet-title mb-3 mt-8 text-2xl">Part 1 – Patient Presentations</h2>
      {presentationChapters.map((c, ci) => {
        const items = c.items.filter((p) => match(p.t));
        if (q && !items.length) return null;
        if (!c.items.length) return null;
        const ready = c.items.filter((i) => built.has(i.n)).length;
        const k = "p:" + c.name, isOpen = !!q || open === k;
        return (
          <section key={k} className={`sec ${COLORS[ci % 6]} mb-3`}>
            <button onClick={() => toggle(k)} className="sec-h w-full text-left text-lg">
              <span className="flex-1">{ci + 1}. {c.name}</span>
              <span className="text-sm font-normal">P{c.items[0]!.seq}–P{c.items.at(-1)!.seq} · {ready}/{c.items.length} ready</span>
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

      <h2 className="sheet-title mb-3 mt-8 text-2xl">Part 2 – Conditions by System</h2>
      {conditionSystems.map((sys, si) => {
        const subs = sys.subs.map((s) => ({ ...s, items: s.items.filter((c) => match(c.t)) })).filter((s) => s.items.length);
        if (q && !subs.length) return null;
        const all = sys.subs.flatMap((s) => s.items);
        const k = "c:" + sys.name, isOpen = (!!q && ql.length > 2) || open === k;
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
                        <li key={c.n} className="flex gap-2 text-sm text-muted-foreground">
                          <span className="w-14 shrink-0 font-mono">C{c.n}</span><span>{c.t}</span>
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
        const items = c.topics.filter((t) => match(t.t));
        if (q && !items.length) return null;
        const k = "s:" + c.name, isOpen = !!q || open === k;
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
      <Link to="/library" className="mb-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📚 Clinical guides library: bites & stings, snake bite, marine envenomation, travel, diving & hyperbaric, wilderness, sports injuries, splinting, family violence, telehealth</Link>
    </main>
  );
}
