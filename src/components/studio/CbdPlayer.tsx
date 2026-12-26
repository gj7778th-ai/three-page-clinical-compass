import { StationCaseTabs } from './StationCaseTabs';
import { ArrangementChoice, SideTabs, sideClass } from './ArrangementBar';
import type { Arrangement, Side } from '@/lib/examArrangement';
import { PromptBubble } from './PromptBubble';
import { caseFileMaterials, casePrompts, missedPoints } from '@/lib/caseMaterials';
import { nextPromptCount } from '@/lib/stationWorkingPad';
import { concealPrompt, concealTask } from '@/lib/concealDiagnosis';
import { clearSaved, loadSaved, saveNow } from "@/lib/answerAutosave";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { DictateButton } from "@/components/studio/DictateButton";
import { CASE_BANKS, CBD_CATEGORIES, CBD_CRITERIA, suggestRatings, cbdBand, cbdScore, loadCbdCase, recordCbd, type CaseBank, type CbdCase } from "@/lib/cbd";
import { caseModeTicks } from "@/lib/stationMode";

/** Shared staged-case player for CBD and PESCI banks (prompts, case materials, marking, summary). */
const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function CbdPlayer({ id, onExit, bank = "cbd" }: { id: string; onExit: () => void; bank?: CaseBank }) {
  const B = CASE_BANKS[bank];
  const [c, setC] = useState<CbdCase | null>(null);
  const [err, setErr] = useState(false);
  const [stage, setStage] = useState<"intro" | "tasks" | "results">("intro");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [prompts, setPrompts] = useState<Record<number, { count: number; answer: string }>>({});
  const [showMat, setShowMat] = useState<Record<number, boolean>>({});
  const [left, setLeft] = useState<number | null>(null);
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [ratings, setRatings] = useState<number[]>([0, 0, 0, 0, 0]);
  const [failHit, setFailHit] = useState(false);
  const [arrangement, setArrangement] = useState<Arrangement>('solo');
  const [side, setSide] = useState<Side>('candidate');
  // Two-person exam: the examiner's ticks are the mark; `examiner` is what the Examiner tab may see.
  const paired = arrangement === 'paired';
  const examiner = paired && side === 'examiner';
  useEffect(() => { loadCbdCase(id, bank).then((x) => { setC(x); const saved = loadSaved<string[]>(`gp_atlas_cbd_answers_v1_${bank}_${id}`, []); setAnswers(x.tasks.map((_, i) => (typeof saved[i] === "string" ? saved[i] : ""))); }).catch(() => setErr(true)); }, [id, bank]);
  useEffect(() => { if (c && answers.length) saveNow(`gp_atlas_cbd_answers_v1_${bank}_${id}`, answers); }, [answers, c, bank, id]);
  useEffect(() => {
    if (left === null || stage !== "tasks") return;
    if (left <= 0) { submit(); return; }
    const t = setTimeout(() => setLeft((l) => (l === null ? l : l - 1)), 1000);
    return () => clearTimeout(t);
  });
  const submit = () => {
    if (!c) return;
    const auto = caseModeTicks(c.tasks, answers, paired, ticks);
    setTicks(auto); setRatings(suggestRatings(c.tasks, auto)); setStage("results"); setLeft(null); window.scrollTo({ top: 0 });
  };
  /** Next/Submit: a prompt bubble appears only when the saved answer misses a marking point; a second press without edits moves on. */
  const advance = () => {
    if (!c) return;
    const t = c.tasks[step]; const answer = answers[step] ?? "";
    const given = prompts[step];
    const count = !t || paired ? null : nextPromptCount(given?.count ?? 0, missedPoints(t.points, answer).length > 0, answer !== (given?.answer ?? ""));
    if (count !== null) { setPrompts((x) => ({ ...x, [step]: { count, answer } })); return; }
    if (step < c.tasks.length - 1) setStep(step + 1); else submit();
  };
  const totalPoints = c ? c.tasks.reduce((n, t) => n + t.points.length, 0) : 0;
  const ticked = Object.values(ticks).filter(Boolean).length;
  const pct = cbdScore(ticked, totalPoints, ratings);
  const band = cbdBand(pct, failHit);
  useEffect(() => { if (stage === "results" && c) recordCbd(c.id, pct); }, [stage, pct, c]);
  if (err) return <main className="mx-auto max-w-4xl px-4 py-8"><p role="alert" className="text-destructive">This case could not load.</p><button onClick={onExit} className="mt-2 underline">← Back to cases</button></main>;
  if (!c) return <main className="mx-auto max-w-4xl px-4 py-8 text-muted-foreground">Loading case…</main>;
  const num = String(c.num).padStart(3, "0");
  const taskText = (q: string) => (examiner ? q : concealTask(q, c.title));
  const caseInfo = (
    <div className="grid gap-2 text-sm">
      <p><b>Setting:</b> {c.context}</p>
      {c.patient && c.patient !== c.context && <p><b>Patient:</b> {c.patient}</p>}
      {c.complaint && <p><b>Presenting situation:</b> {c.complaint}</p>}
    </div>
  );
  return (
    <main className={`mx-auto max-w-4xl px-4 py-8 ${sideClass(side)}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button onClick={onExit} className="rounded-full bg-secondary px-3 py-1 text-sm font-semibold">← All {B.plural}</button>
        {left !== null && stage === "tasks" && <span className={`rounded-full px-3 py-1 font-mono text-sm font-bold ${left < 300 ? "bg-destructive/15 text-destructive" : "bg-secondary"}`} aria-label="Time left">⏱ {fmtTime(left)}</span>}
      </div>
      <h1 className="studio-heading mt-3 font-display text-2xl font-bold">{B.label} {num}{stage === "results" ? `: ${c.title}` : ""}</h1>
      <p className="text-xs text-muted-foreground">{c.area} · {c.minutes} minutes</p>
      <div className="mt-3"><SideTabs arrangement={arrangement} side={side} onChange={setSide} /></div>
      {stage === "tasks" && <p role="status" className="mt-3 rounded border border-primary/40 bg-secondary p-3 text-sm">{examiner ? "Examiner: ask each task, give a prompt only when a point is missed, and tick the points the candidate covers under Marking & Assessment. Your ticks are the mark." : paired ? "Candidate: answer each task. Prompts, marking points and model answers are held by the examiner." : "Self-practice: answer each task. A help prompt appears only if a saved answer misses a step; marking points and model answers open after you submit."}</p>}

      <div className="mt-4"><StationCaseTabs scenario={[c.context, c.patient, c.complaint].filter(Boolean).join('\n')} title={c.title} examiner={examiner} submitted={stage === 'results'}
        overview={[{ label: 'Case', value: `${B.label} ${num}` }, { label: 'Exam type', value: B.label }, { label: 'Time allowed', value: `${c.minutes} minutes` }]}
        examinerOverview={[{ label: 'Curriculum area', value: c.area }, { label: 'Assessment categories', value: CBD_CATEGORIES.join(' · ') }]}
        tasks={c.tasks.map((t, i) => (i === c.tasks.length - 1 && t.q.startsWith('The case evolves') && !(examiner || stage === 'results') ? 'The case evolves — respond to new information' : taskText(t.q)))}
        groups={caseFileMaterials(c, stage === 'intro' ? -1 : stage === 'results' || examiner ? c.tasks.length : step)}
        narrative={[c.summary, c.fail_gate ? `Critical error (fail gate): ${c.fail_gate}` : ''].filter(Boolean).join('\n\n')} patientScript="No separate patient role-player script is supplied in this case."
        prompts={c.tasks.map((t) => ({ prompt: t.prompt ?? '', tests: t.points.join('\n') }))}
        expected={c.tasks.map((t, i) => `Task ${i + 1}\n${t.model}`).join('\n\n')}
        marking={<div>{c.tasks.map((t, i) => <div key={i} className="mt-2 first:mt-0"><b className="text-primary">Task {i + 1}</b>{t.points.map((pt, k) => <label key={k} className="mt-1 flex items-start gap-2"><input type="checkbox" className="mt-1" checked={!!ticks[`${i}-${k}`]} onChange={(e) => setTicks((s) => ({ ...s, [`${i}-${k}`]: e.target.checked }))} /><span>{pt}</span></label>)}</div>)}<p className="mt-2 text-xs text-muted-foreground">{paired ? 'The final score uses these ticks.' : 'Adjust any tick in the marking checklist below.'}</p></div>} /></div>
      {stage === "intro" && (
        <section className="sec teal mt-4 p-4">
          <h2 className="font-bold">Case scenario</h2>
          <div className="mt-2">{caseInfo}</div>
          <h3 className="mt-4 font-bold">Your tasks</h3>
          <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm">{c.tasks.map((t, i) => <li key={i}>{i === c.tasks.length - 1 && t.q.startsWith("The case evolves") ? "The case evolves — respond to new information" : taskText(t.q)}</li>)}</ol>
          <p className="mt-3 text-xs text-muted-foreground">Case materials are available under each task. The timer starts when you proceed.</p>
          <div className="mt-3"><ArrangementChoice value={arrangement} onChange={(a) => { setArrangement(a); setSide('candidate'); }} /></div>
          <button onClick={() => { setStage("tasks"); setLeft(c.minutes * 60); }} className="mt-4 rounded-md bg-primary px-5 py-2 font-semibold text-primary-foreground">Proceed →</button>
        </section>
      )}

      {stage === "tasks" && examiner && <div className="mt-3 flex justify-end"><button onClick={submit} className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground">End case and mark</button></div>}
      {stage === "tasks" && !examiner && (() => { const t = c.tasks[step]!; return (
        <>
          <details className="mt-4 rounded-lg border bg-card p-3"><summary className="cursor-pointer text-sm font-semibold">Case information</summary><div className="mt-2">{caseInfo}</div></details>
          <div className="mt-3 flex flex-wrap gap-1" role="tablist">{c.tasks.map((_, i) => <button key={i} role="tab" aria-selected={i === step} onClick={() => setStep(i)} className={`rounded-md px-3 py-1 text-sm font-semibold ${i === step ? "bg-primary text-primary-foreground" : "border bg-card"}`}>Task {i + 1}{answers[i] ? " ✓" : ""}</button>)}</div>
          <section className="sec blue mt-3 p-4">
            <h2 className="font-bold">Task {step + 1} of {c.tasks.length}</h2>
            <p className="mt-1 text-sm">{taskText(t.q)}</p>
            <label className="mt-3 block text-sm font-semibold" htmlFor={`ans-${step}`}>Your answer</label>
            <textarea id={`ans-${step}`} value={answers[step] ?? ""} onChange={(e) => setAnswers((a) => a.map((v, i) => (i === step ? e.target.value : v)))} rows={8} className="mt-1 w-full rounded border bg-card p-2 text-sm" placeholder="Type or dictate your answer as you would say it to the examiner…" />
            <div className="mt-2 flex flex-wrap gap-2">
              {answers.some(Boolean) && <button onClick={() => { if (window.confirm("Clear all your answers for this case and start again?")) { clearSaved(`gp_atlas_cbd_answers_v1_${bank}_${id}`); setAnswers((a) => a.map(() => "")); setPrompts({}); setStep(0); } }} className="rounded-md border px-3 py-1 text-sm">↺ Clear answers</button>}
              <DictateButton onText={(txt) => setAnswers((a) => a.map((v, i) => (i === step ? `${v ?? ""} ${txt}`.trim() : v)))} />
              <div role="tablist" aria-label={`Task ${step + 1} resources`} className="flex gap-2">
              <button role="tab" aria-selected={!!showMat[step]} onClick={() => { setShowMat((s) => ({ ...s, [step]: !s[step] })); }} className="rounded-md border px-3 py-1 text-sm">Case Materials</button></div>
            </div>
            {prompts[step] && (() => { const pr = prompts[step]!; const list = casePrompts({ authored: t.prompt?.trim() ? [concealPrompt(t.prompt, c.title)] : [], points: t.points, answer: pr.answer }); return <PromptBubble count={pr.count} text={list[Math.min(pr.count, list.length) - 1] ?? ""} moveOn={step < c.tasks.length - 1 ? "Next task" : "Submit case"} />; })()}
            {showMat[step] && (t.material.length ? <div className="prose prose-sm mt-2 max-w-none rounded border p-2">{t.material.map((m, i) => <ReactMarkdown key={i}>{m}</ReactMarkdown>)}</div> : <p className="mt-2 rounded border p-2 text-sm text-muted-foreground">No case materials or further information for this task.</p>)}
          </section>
          <div className="mt-3 flex flex-wrap justify-between gap-2">
            <button disabled={step === 0} onClick={() => setStep(step - 1)} className="rounded-full border px-4 py-1.5 text-sm disabled:opacity-40">← Previous task</button>
            {step < c.tasks.length - 1
              ? <button onClick={advance} className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground">Next task →</button>
              : <button onClick={advance} className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground">Submit case</button>}
          </div>
        </>
      ); })()}

      {stage === "results" && (
        <>
          <section className="sec green mt-4 p-4" data-testid="cbd-result">
            <h2 className="font-bold">Performance review</h2>
            <p className="mt-1 text-2xl font-bold">{pct}% · {band.label}</p>
            <p className="text-sm">{band.note}</p>
            <p className="mt-1 text-xs text-muted-foreground">Marking points covered: {ticked} of {totalPoints} ({paired ? "marked by the examiner" : "ticked automatically from your answers"}; adjust any tick below). Score = 60% marking points + 40% your category ratings.</p>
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
          <div className="mt-4 flex flex-wrap gap-2"><button onClick={onExit} className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground">← All {B.plural}</button></div>
        </>
      )}
    </main>
  );
}
