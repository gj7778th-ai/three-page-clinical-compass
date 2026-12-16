import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { loadIndex, loadUnit, type Cce, type ExamIndex } from "@/lib/examBank";

export const Route = createFileRoute("/cce-stations")({
  head: () => ({
    meta: [
      { title: "CCE Objective Stations – Consultation Practice | GP Atlas" },
      { name: "description", content: "Structured CCE objective stations for GP fellowship practice: candidate instructions, ICE anchors, follow-up anchors and examiner checklists." },
      { property: "og:title", content: "CCE Objective Stations – Consultation Practice | GP Atlas" },
      { property: "og:description", content: "Objective consultation stations with ICE and follow-up anchors for GP fellowship exam practice." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CceStations,
});

/** Fresh patient names for the station format — distinct from any source material. */
const RENAME: Record<string, string> = {
  "Bill Archer": "Graham Doyle",
  "Leila Haddad": "Rosa Marchetti",
  "Sam Patel": "Josh Whelan",
  "Tavita Faleolo": "Sione Tuilagi",
  "Paula Greene": "Karen Sutcliffe",
  "Ben": "Lachlan",
  "Tyler": "Cooper",
  "Noah": "Archie",
  "Priya": "Harriet",
};

function rename(text: string): string {
  let out = text;
  for (const [from, to] of Object.entries(RENAME).sort((a, b) => b[0].length - a[0].length)) {
    out = out.split(from).join(to);
  }
  return out;
}

const ICE_ANCHORS = [
  "Ideas — what does the patient think is going on?",
  "Concerns — what are they most worried about?",
  "Expectations — what do they want from today?",
];

const FOLLOWUP_ANCHORS = [
  "Chunk and check — give information in small pieces, then check understanding",
  "Agree a specific plan — who does what, by when",
  "Safety-net — exactly what to watch for and when to return or call 000",
  "Follow-up — booked review, results handling, and documentation",
];

function CceStations() {
  const [idx, setIdx] = useState<ExamIndex | null>(null);
  const [stations, setStations] = useState<(Cce & { unitTopic: string })[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadIndex()
      .then(async (i) => {
        setIdx(i);
        const units = await Promise.all(i.units.map((u) => loadUnit(u.id)));
        setStations(units.flatMap((u) => u.cce.map((c) => ({ ...c, unitTopic: u.topic }))));
      })
      .catch(() => setError("Could not load the stations."));
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy">CCE Objective Stations</h1>
            <p className="text-sm text-muted-foreground">Structured consultation stations with ICE and follow-up anchors. All patients are fictional.</p>
          </div>
          <div className="flex gap-3 text-sm">
            <Link to="/exam-studio" className="underline text-muted-foreground">Exam Studio</Link>
            <Link to="/atlas" className="underline text-muted-foreground">Home</Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {error && <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}

        <section className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border bg-card p-4">
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-destructive">ICE anchors — use in every station</h2>
            <ul className="list-disc space-y-1 pl-5 text-xs text-foreground">
              {ICE_ANCHORS.map((a) => <li key={a}>{a}</li>)}
            </ul>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-navy">Follow-up anchors — close every station</h2>
            <ul className="list-disc space-y-1 pl-5 text-xs text-foreground">
              {FOLLOWUP_ANCHORS.map((a) => <li key={a}>{a}</li>)}
            </ul>
          </div>
        </section>

        {!idx && !error && <p className="text-sm text-muted-foreground">Loading stations…</p>}

        <div className="space-y-6">
          {stations.map((s, i) => (
            <Station key={s.id} s={s} n={i + 1} />
          ))}
        </div>
      </main>
    </div>
  );
}

function Station({ s, n }: { s: Cce & { unitTopic: string }; n: number }) {
  const [showExaminer, setShowExaminer] = useState(false);
  return (
    <section className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <h2 className="font-display text-lg font-bold text-navy">
          Station {n}: {s.title}
        </h2>
        <span className="text-xs font-mono text-muted-foreground">{s.unitTopic}</span>
      </div>

      <div className="mb-4 rounded-lg bg-secondary p-3">
        <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">Candidate instructions</h3>
        <p className="text-sm leading-relaxed text-foreground">{rename(s.brief)}</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-foreground">
          {s.tasks.map((t, i) => <li key={i}>{t}</li>)}
        </ul>
      </div>

      <div className="mb-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-3">
          <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-destructive">ICE for this station</h3>
          <ul className="list-disc space-y-1 pl-5 text-xs text-foreground">
            {ICE_ANCHORS.map((a) => <li key={a}>{a}</li>)}
          </ul>
        </div>
        <div className="rounded-lg border border-navy/40 bg-navy/5 p-3">
          <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-navy">Follow-up for this station</h3>
          <ul className="list-disc space-y-1 pl-5 text-xs text-foreground">
            {FOLLOWUP_ANCHORS.map((a) => <li key={a}>{a}</li>)}
          </ul>
        </div>
      </div>

      <button
        onClick={() => setShowExaminer((v) => !v)}
        className="rounded-md border border-navy px-4 py-1.5 text-xs font-semibold text-navy hover:bg-secondary"
      >
        {showExaminer ? "Hide examiner checklist" : "Show examiner checklist"}
      </button>

      {showExaminer && (
        <div className="mt-3 rounded-lg bg-secondary p-3">
          <ul className="list-disc space-y-1 pl-5 text-xs text-foreground">
            {s.examiner.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {s.domains.map((d) => (
              <span key={d} className="rounded-full bg-card px-2.5 py-0.5 text-[11px] font-medium text-foreground">{d}</span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
