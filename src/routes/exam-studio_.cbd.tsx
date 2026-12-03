import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import { EducationNotice } from "@/components/EducationNotice";
import { CBD_CATEGORIES, CBD_CRITERIA, suggestRatings, cbdBand, cbdScore, loadCbdCase, loadCbdIndex, pointCovered, readCbdProgress, recordCbd, type CbdCase, type CbdIndex } from "@/lib/cbd";

export const Route = createFileRoute("/exam-studio_/cbd")({
  head: () => ({ meta: [
    { title: "CBD cases – GP Atlas Exam Studio" },
    { name: "description", content: "170 rural generalist case-based discussions: 30-minute staged cases with prompts, exam material, marking and case summaries." },
    { property: "og:title", content: "CBD cases – GP Atlas Exam Studio" },
    { property: "og:description", content: "170 rural generalist case-based discussions with staged tasks and marking." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: CbdPage,
});

function CbdPage() {
  const [idx, setIdx] = useState<CbdIndex | null>(null);
  const [err, setErr] = useState(false);
  const [area, setArea] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [done, setDone] = useState<Record<string, { score: number }>>({});
  useEffect(() => { loadCbdIndex().then(setIdx).catch(() => setErr(true)); setDone(readCbdProgress()); }, [open]);
  const areas = useMemo(() => [...new Set((idx?.items ?? []).map((i) => i.area))], [idx]);
  const list = (idx?.items ?? []).filter((i) => (!area || i.area === area) && (!q || i.area.toLowerCase().includes(q.toLowerCase()) || String(i.num).padStart(3, "0").includes(q)));
  if (open) return <CbdPlayer id={open} onExit={() => setOpen(null)} />;
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link to="/exam-studio" className="text-sm underline">← Exam Studio</Link>
      <h1 className="studio-heading mt-2 font-display text-3xl font-bold">Case-based discussions (CBD)</h1>
      <Link to="/guide/$slug" params={{ slug: "cbd-marking-guide" }} className="mt-2 inline-block text-sm underline">CBD marking guide – examiner criteria →</Link>
      <EducationNotice />
      <p className="mt-2 text-sm">Rural generalist cases across {areas.length || 17} curriculum areas. Each case lasts 30 minutes: read the case, answer each task in turn, use prompts or exam material only if you need them, then submit for marking, a performance review and a case summary. Case titles stay hidden until you submit.</p>
      {err && <p role="alert" className="mt-4 text-destructive">The CBD cases could not load. Please refresh.</p>}
      {!idx && !err && <p className="mt-4 text-muted-foreground">Loading cases…</p>}
      {idx && <>
        <div className="mt-4 flex flex-wrap items-end gap-3 text-sm">
          <label className="grid gap-1">Curriculum area<select value={area} onChange={(e) => setArea(e.target.value)} className="rounded border bg-card px-2 py-1"><option value="">All areas ({idx.count})</option>{areas.map((a) => <option key={a}>{a}</option>)}</select></label>
          <label className="grid gap-1">Search<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Area or case number" className="rounded border bg-card px-2 py-1" /></label>
          <span className="text-muted-foreground">{list.length} cases</span>
        </div>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {list.map((i) => (
            <li key={i.id}><button onClick={() => setOpen(i.id)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg border bg-card p-3 text-left hover:border-primary">
              <span className="min-w-0"><b>CBD {String(i.num).padStart(3, "0")}</b><span className="block truncate text-xs text-muted-foreground">{i.area} · {i.tasks} tasks · 30 min</span></span>
              {done[i.id] ? <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold">{done[i.id]!.score}%</span> : <span className="shrink-0 text-xs text-muted-foreground">Start →</span>}
            </button></li>
          ))}
        </ul>
      </>}
    </main>
  );
}

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function CbdPlayer({ id, onExit }: { id: string; onExit: () => void }) {
  const [c, setC] = useState<CbdCase | null>(null);
  const [err, setErr] = useState(false);
  const [stage, setStage] = useState<"intro" | "tasks" | "results">("intro");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [showPrompt, setShowPrompt] = useState<Record<number, boolean>>({});
  const [showMat, setShowMat] = useState<Record<number, boolean>>({});
  const [left, setLeft] = useState<number | null>(null);
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [ratings, setRatings] = useState<number[]>([0, 0, 0, 0, 0]);
  const [failHit, setFailHit] = useState(false);
  useEffect(() => { loadCbdCase(id).then((x) => { setC(x); setAnswers(x.tasks.map(() => "")); }).catch(() => setErr(true)); }, [id]);
  useEffect(() => {
    if (left === null || stage !== "tasks") return;
    if (left <= 0) { submit(); return; }
    const t = setTimeout(() => setLeft((l) => (l === null ? l : l - 1)), 1000);
    return () => clearTimeout(t);
  });
  const submit = () => {
    if (!c) return;
    const auto: Record<string, boolean> = {};
    c.tasks.forEach((t, i) => t.points.forEach((p, k) => { auto[`${i}-${k}`] = pointCovered(p, answers[i] ?? ""); }));
    setTicks(auto); setRatings(suggestRatings(c.tasks, auto)); setStage("results"); setLeft(null); window.scrollTo({ top: 0 });
  };
  const totalPoints = c ? c.tasks.reduce((n, t) => n + t.points.length, 0) : 0;
  const ticked = Object.values(ticks).filter(Boolean).length;
  const pct = cbdScore(ticked, totalPoints, ratings);
  const band = cbdBand(pct, failHit);
  useEffect(() => { if (stage === "results" && c) recordCbd(c.id, pct); }, [stage, pct, c]);
  if (err) return <main className="mx-auto max-w-4xl px-4 py-8"><p role="alert" className="text-destructive">This case could not load.</p><button onClick={onExit} className="mt-2 underline">← Back to cases</button></main>;
  if (!c) return <main className="mx-auto max-w-4xl px-4 py-8 text-muted-foreground">Loading case…</main>;
  const num = String(c.num).padStart(3, "0");
  const caseInfo = (
    <div className="grid gap-2 text-sm">
      <p><b>Setting:</b> {c.context}</p>
      {c.patient && c.patient !== c.context && <p><b>Patient:</b> {c.patient}</p>}
      {c.complaint && <p><b>Presenting situation:</b> {c.complaint}</p>}
    </div>
  );
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button onClick={onExit} className="rounded-full bg-secondary px-3 py-1 text-sm font-semibold">← All CBD cases</button>
        {left !== null && stage === "tasks" && <span className={`rounded-full px-3 py-1 font-mono text-sm font-bold ${left < 300 ? "bg-destructive/15 text-destructive" : "bg-secondary"}`} aria-label="Time left">⏱ {fmtTime(left)}</span>}
      </div>
      <h1 className="studio-heading mt-3 font-display text-2xl font-bold">CBD {num}{stage === "results" ? `: ${c.title}` : ""}</h1>
      <p className="text-xs text-muted-foreground">{c.area} · 30 minutes · <span className="font-semibold text-destructive">{c.review}</span></p>

      {stage === "intro" && (
        <section className="sec teal mt-4 p-4">
          <h2 className="font-bold">Case scenario</h2>
          <div className="mt-2">{caseInfo}</div>
          <h3 className="mt-4 font-bold">Your tasks</h3>
          <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm">{c.tasks.map((t, i) => <li key={i}>{i === c.tasks.length - 1 && t.q.startsWith("The case evolves") ? "The case evolves — respond to new information" : t.q}</li>)}</ol>
          <p className="mt-3 text-xs text-muted-foreground">Prompts and exam material are available under each task. The timer starts when you proceed.</p>
          <button onClick={() => { setStage("tasks"); setLeft(c.minutes * 60); }} className="mt-4 rounded-md bg-primary px-5 py-2 font-semibold text-primary-foreground">Proceed →</button>
        </section>
      )}

      {stage === "tasks" && (() => { const t = c.tasks[step]!; return (
        <>
          <details className="mt-4 rounded-lg border bg-card p-3"><summary className="cursor-pointer text-sm font-semibold">Case information</summary><div className="mt-2">{caseInfo}</div></details>
          <div className="mt-3 flex flex-wrap gap-1" role="tablist">{c.tasks.map((_, i) => <button key={i} role="tab" aria-selected={i === step} onClick={() => setStep(i)} className={`rounded-md px-3 py-1 text-sm font-semibold ${i === step ? "bg-primary text-primary-foreground" : "border bg-card"}`}>Task {i + 1}{answers[i] ? " ✓" : ""}</button>)}</div>
          <section className="sec blue mt-3 p-4">
            <h2 className="font-bold">Task {step + 1} of {c.tasks.length}</h2>
            <p className="mt-1 text-sm">{t.q}</p>
            <label className="mt-3 block text-sm font-semibold" htmlFor={`ans-${step}`}>Your answer</label>
            <textarea id={`ans-${step}`} value={answers[step] ?? ""} onChange={(e) => setAnswers((a) => a.map((v, i) => (i === step ? e.target.value : v)))} rows={8} className="mt-1 w-full rounded border bg-card p-2 text-sm" placeholder="Type or dictate your answer as you would say it to the examiner…" />
            <div className="mt-2 flex flex-wrap gap-2">
              <button onClick={() => setShowPrompt((s) => ({ ...s, [step]: !s[step] }))} className="rounded-md border px-3 py-1 text-sm">💬 {showPrompt[step] ? "Hide" : "Show"} examiner prompt</button>
              <button onClick={() => setShowMat((s) => ({ ...s, [step]: !s[step] }))} className="rounded-md border px-3 py-1 text-sm">📋 {showMat[step] ? "Hide" : "Show"} exam material</button>
            </div>
            {showPrompt[step] && <p className="mt-2 rounded bg-secondary p-2 text-sm italic">Examiner: “{t.prompt}”</p>}
            {showMat[step] && (t.material.length ? <div className="prose prose-sm mt-2 max-w-none rounded border p-2">{t.material.map((m, i) => <ReactMarkdown key={i}>{m}</ReactMarkdown>)}</div> : <p className="mt-2 rounded border p-2 text-sm text-muted-foreground">No exam materials or further information for this task.</p>)}
          </section>
          <div className="mt-3 flex flex-wrap justify-between gap-2">
            <button disabled={step === 0} onClick={() => setStep(step - 1)} className="rounded-full border px-4 py-1.5 text-sm disabled:opacity-40">← Previous task</button>
            {step < c.tasks.length - 1
              ? <button onClick={() => setStep(step + 1)} className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground">Next task →</button>
              : <button onClick={submit} className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground">Submit case</button>}
          </div>
        </>
      ); })()}

      {stage === "results" && (
        <>
          <section className="sec green mt-4 p-4" data-testid="cbd-result">
            <h2 className="font-bold">Performance review</h2>
            <p className="mt-1 text-2xl font-bold">{pct}% · {band.label}</p>
            <p className="text-sm">{band.note}</p>
            <p className="mt-1 text-xs text-muted-foreground">Marking points covered: {ticked} of {totalPoints} (ticked automatically from your answers; adjust any tick below). Score = 60% marking points + 40% your category ratings.</p>
          </section>
          <section className="sec purple mt-3 p-4">
            <h2 className="font-bold">Examiner categories (1 = well below, 5 = well above standard)</h2>
            <p className="mt-1 text-xs text-muted-foreground">Ratings are suggested from the marking points you covered in each category; adjust them against the examiner criteria. <Link to="/guide/$slug" params={{ slug: "cbd-marking-guide" }} className="underline">Full marking guide</Link></p>
            <div className="mt-2 grid gap-2">{CBD_CATEGORIES.map((cat, i) => (
              <div key={cat} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-sm"><span className="min-w-0"><b>{cat}</b><span className="block text-xs text-muted-foreground">At standard: {CBD_CRITERIA[cat].standard}</span></span>
                <span className="flex shrink-0 gap-1">{[1, 2, 3, 4, 5].map((n) => <button key={n} aria-label={`${cat} ${n}`} onClick={() => setRatings((r) => r.map((v, j) => (j === i ? n : v)))} className={`h-7 w-7 rounded border text-xs font-bold ${ratings[i] === n ? "bg-primary text-primary-foreground" : "bg-card"}`}>{n}</button>)}</span></div>
            ))}</div>
            {c.fail_gate && <label className="mt-3 flex items-start gap-2 rounded border border-destructive/40 bg-destructive/5 p-2 text-sm"><input type="checkbox" checked={failHit} onChange={(e) => setFailHit(e.target.checked)} className="mt-1" /><span><b>Critical error (fail gate):</b> {c.fail_gate} <i>Tick if your answers made this error.</i></span></label>}
          </section>
          {c.tasks.map((t, i) => (
            <section key={i} className="sec blue mt-3 p-4">
              <h3 className="font-bold">Task {i + 1}</h3>
              <p className="text-sm">{t.q}</p>
              <p className="mt-2 text-xs font-semibold uppercase text-muted-foreground">Your answer</p>
              <p className="whitespace-pre-wrap rounded bg-secondary p-2 text-sm">{answers[i] || "No answer given."}</p>
              <p className="mt-2 text-xs font-semibold uppercase text-muted-foreground">Marking checklist</p>
              <ul className="mt-1 grid gap-1 text-sm">{t.points.map((p, k) => { const key = `${i}-${k}`; return (
                <li key={k}><label className={`flex items-start gap-2 ${ticks[key] ? "" : "text-destructive"}`}><input type="checkbox" checked={!!ticks[key]} onChange={(e) => setTicks((s) => ({ ...s, [key]: e.target.checked }))} className="mt-1" /><span>{p}</span></label></li>
              ); })}</ul>
              <details className="mt-2"><summary className="cursor-pointer text-sm font-semibold">Model answer</summary><div className="prose prose-sm mt-1 max-w-none"><ReactMarkdown>{t.model}</ReactMarkdown></div></details>
            </section>
          ))}
          <section className="sec teal mt-3 p-4">
            <h2 className="font-bold">Case summary</h2>
            <p className="mt-1 text-sm"><b>{c.title}.</b> {c.summary}</p>
          </section>
          <div className="mt-4 flex flex-wrap gap-2"><button onClick={onExit} className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground">← All CBD cases</button></div>
        </>
      )}
    </main>
  );
}
