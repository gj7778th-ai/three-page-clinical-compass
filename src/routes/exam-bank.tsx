import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { loadIndex, loadUnit, scoreKfp, type ExamIndex, type ExamUnit, type KfpQ } from "@/lib/examBank";

export const Route = createFileRoute("/exam-bank")({
  head: () => ({
    meta: [
      { title: "Exam Bank – KFP, MCQ & CCE Practice | GP Atlas" },
      { name: "description", content: "Fellowship exam practice bank: KFP multi-select cases, single-best-answer MCQs and CCE consultation cases built from Australian general practice topics." },
      { property: "og:title", content: "Exam Bank – KFP, MCQ & CCE Practice | GP Atlas" },
      { property: "og:description", content: "KFP, MCQ and CCE practice cases for GP fellowship exams, with marking rules applied." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ExamBank,
});

type Tab = "kfp" | "mcq" | "cce";

function ExamBank() {
  const [idx, setIdx] = useState<ExamIndex | null>(null);
  const [unitId, setUnitId] = useState<string | null>(null);
  const [unit, setUnit] = useState<ExamUnit | null>(null);
  const [tab, setTab] = useState<Tab>("kfp");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadIndex()
      .then((i) => {
        setIdx(i);
        setUnitId(i.units[0]?.id ?? null);
      })
      .catch(() => setError("Could not load the exam index."));
  }, []);

  useEffect(() => {
    if (!unitId) return;
    setUnit(null);
    loadUnit(unitId)
      .then(setUnit)
      .catch(() => setError("Could not load this case set."));
  }, [unitId]);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy">Exam Bank</h1>
            <p className="text-sm text-muted-foreground">KFP multi-select, MCQ and CCE practice — original cases, Australian general practice.</p>
          </div>
          <Link to="/" className="text-sm underline text-muted-foreground">Home</Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {error && <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}

        {idx && (
          <div className="mb-4 flex flex-wrap gap-2">
            {idx.units.map((u) => (
              <button
                key={u.id}
                onClick={() => setUnitId(u.id)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                  u.id === unitId ? "border-navy bg-navy text-primary-foreground" : "border-border bg-card text-foreground hover:bg-secondary"
                }`}
              >
                {u.topic}
              </button>
            ))}
          </div>
        )}

        {unit && (
          <>
            <p className="mb-3 text-xs text-muted-foreground">{unit.source}</p>
            <div className="mb-6 flex gap-1 rounded-lg border bg-card p-1">
              {(["kfp", "mcq", "cce"] as Tab[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 rounded-md px-3 py-2 text-sm font-semibold uppercase tracking-wide transition ${
                    tab === t ? "bg-navy text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
                  }`}
                >
                  {t === "kfp" ? `KFP (${unit.kfp.length})` : t === "mcq" ? `MCQ (${unit.mcq.length})` : `CCE (${unit.cce.length})`}
                </button>
              ))}
            </div>

            {tab === "kfp" && <KfpList unit={unit} key={unit.id} />}
            {tab === "mcq" && <McqList unit={unit} key={unit.id} />}
            {tab === "cce" && <CceList unit={unit} />}
          </>
        )}

        {!unit && !error && <p className="text-sm text-muted-foreground">Loading cases…</p>}
      </main>
    </div>
  );
}

function KfpList({ unit }: { unit: ExamUnit }) {
  return (
    <div className="space-y-8">
      {unit.kfp.map((k) => (
        <section key={k.id} className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-navy">{k.title}</h2>
            <span className="text-xs font-mono text-muted-foreground">{k.id}{k.p ? ` · ${k.p}` : ""}</span>
          </div>
          <p className="mb-4 whitespace-pre-line text-sm leading-relaxed text-foreground">{k.stem}</p>
          <div className="space-y-6">
            {k.questions.map((q, qi) => (
              <KfpQuestion key={qi} q={q} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function KfpQuestion({ q }: { q: KfpQ }) {
  const [sel, setSel] = useState<number[]>([]);
  const [marked, setMarked] = useState(false);
  const score = useMemo(() => scoreKfp(sel, q), [sel, q]);
  const over = sel.length > q.max;

  const toggle = (i: number) => {
    if (marked) return;
    setSel((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]));
  };

  return (
    <div className="rounded-lg border bg-background p-4">
      <p className="mb-3 text-sm font-semibold text-foreground">{q.q}</p>
      <div className="grid gap-1.5 sm:grid-cols-2">
        {q.options.map((o, i) => {
          const on = sel.includes(i);
          const isAnswer = q.answers.includes(i);
          let cls = "border-border bg-card text-foreground hover:bg-secondary";
          if (marked) {
            if (isAnswer && on) cls = "border-green-600 bg-green-600/10 text-foreground";
            else if (isAnswer) cls = "border-green-600/50 bg-card text-foreground";
            else if (on) cls = "border-destructive bg-destructive/10 text-foreground";
            else cls = "border-border bg-card text-muted-foreground";
          } else if (on) {
            cls = "border-navy bg-navy/10 text-foreground";
          }
          return (
            <button key={i} onClick={() => toggle(i)} className={`rounded-md border px-3 py-2 text-left text-xs leading-snug transition ${cls}`}>
              <span className="mr-1.5 font-mono text-muted-foreground">{String.fromCharCode(65 + i)}.</span>
              {o}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <span className={`text-xs font-medium ${over ? "text-destructive" : "text-muted-foreground"}`}>
          {sel.length} selected{over ? ` — over the limit of ${q.max}, scores zero` : ""}
        </span>
        {!marked ? (
          <button
            onClick={() => setMarked(true)}
            disabled={sel.length === 0}
            className="rounded-md bg-navy px-4 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-40"
          >
            Mark
          </button>
        ) : (
          <>
            <span className="rounded-md bg-secondary px-3 py-1 text-xs font-bold text-foreground">
              Score: {Math.round(score * 100)}%
            </span>
            <button onClick={() => { setMarked(false); setSel([]); }} className="text-xs underline text-muted-foreground">
              Try again
            </button>
          </>
        )}
      </div>
      {marked && <p className="mt-3 rounded-md bg-secondary p-3 text-xs leading-relaxed text-foreground"><span className="font-semibold">Why: </span>{q.why}</p>}
    </div>
  );
}

function McqList({ unit }: { unit: ExamUnit }) {
  return (
    <div className="space-y-6">
      {unit.mcq.map((m, n) => (
        <McqItem key={m.id} m={m} n={n + 1} />
      ))}
    </div>
  );
}

function McqItem({ m, n }: { m: ExamUnit["mcq"][number]; n: number }) {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <section className="rounded-xl border bg-card p-5 shadow-sm">
      <p className="mb-3 text-sm font-semibold text-foreground">
        <span className="mr-2 font-mono text-muted-foreground">{n}.</span>
        {m.stem}
      </p>
      <div className="grid gap-1.5">
        {m.options.map((o, i) => {
          let cls = "border-border bg-card text-foreground hover:bg-secondary";
          if (pick !== null) {
            if (i === m.answer) cls = "border-green-600 bg-green-600/10 text-foreground";
            else if (i === pick) cls = "border-destructive bg-destructive/10 text-foreground";
            else cls = "border-border bg-card text-muted-foreground";
          }
          return (
            <button key={i} onClick={() => pick === null && setPick(i)} className={`rounded-md border px-3 py-2 text-left text-xs leading-snug transition ${cls}`}>
              <span className="mr-1.5 font-mono text-muted-foreground">{String.fromCharCode(65 + i)}.</span>
              {o}
            </button>
          );
        })}
      </div>
      {pick !== null && (
        <p className="mt-3 rounded-md bg-secondary p-3 text-xs leading-relaxed text-foreground">
          <span className="font-semibold">{pick === m.answer ? "Correct. " : "Incorrect. "}</span>
          {m.why}
        </p>
      )}
    </section>
  );
}

function CceList({ unit }: { unit: ExamUnit }) {
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Consultation cases for role-play practice. For the structured station format with ICE and follow-up anchors, see the{" "}
        <Link to="/cce-stations" className="underline text-navy">CCE Objective Stations</Link> page.
      </p>
      {unit.cce.map((c) => (
        <section key={c.id} className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-navy">{c.title}</h2>
            <span className="text-xs font-mono text-muted-foreground">{c.id}</span>
          </div>
          <p className="mb-4 text-sm leading-relaxed text-foreground">{c.brief}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-destructive">Candidate tasks</h3>
              <ul className="list-disc space-y-1 pl-5 text-xs text-foreground">
                {c.tasks.map((t, i) => <li key={i}>{t}</li>)}
              </ul>
            </div>
            <div>
              <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-navy">Examiner looks for</h3>
              <ul className="list-disc space-y-1 pl-5 text-xs text-foreground">
                {c.examiner.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {c.domains.map((d) => (
              <span key={d} className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-foreground">{d}</span>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
