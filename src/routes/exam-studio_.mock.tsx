import { KfpQuestions } from "@/components/KfpQuestions";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { loadStudioIndex, loadFormat, asList, asNums, text, scoreKfpPick, type Item } from "@/lib/examStudio";
import { PAPERS, CUSTOM_COUNTS, customPaper, inArea, areasOf, drawPaper, scoreMcq, scoreEmq, recordAttempt, recordMock, topicOf, domainOf, type Paper } from "@/lib/examPractice";

export const Route = createFileRoute("/exam-studio_/mock")({
  head: () => ({ meta: [{ title: "Mock Exams – Exam Studio | GP Atlas" }, { name: "description", content: "Timed AKT, EMQ, KFP, CCE, StAMPS and OSCE mock papers with score reports by topic, difficulty and domain." }] }),
  component: Mock,
});

type Answer = { pick?: number[]; emq?: (number | undefined)[]; self?: number };

const Facts = ({ f }: { f: unknown }) => Array.isArray(f) && f.length ? <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">{(f as string[]).map((x, i) => <li key={i}>{x}</li>)}</ul> : null;

function Mock() {
  const [paper, setPaper] = useState<Paper | null>(null);
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [at, setAt] = useState(0);
  const [started, setStarted] = useState(0);
  const [now, setNow] = useState(0);
  const [submitted, setSubmitted] = useState<number | null>(null);
  const [short, setShort] = useState<number | null>(null);

  const start = async (p: Paper) => {
    setPaper(p); setShort(null); setItems(null); setError(null); setAnswers({}); setAt(0); setSubmitted(null);
    try {
      const idx = await loadStudioIndex();
      const all = inArea(await loadFormat(p.format, idx.formats[p.format].chunks), p.area);
      setItems(drawPaper(all, Math.min(p.count, all.length), Date.now() & 0xffffffff));
      if (all.length < p.count) setShort(all.length); setStarted(Date.now()); setNow(Date.now());
    } catch { setError("Could not load questions for this paper. Check your connection and try again."); }
  };
  useEffect(() => { if (!items || submitted) return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [items, submitted]);
  const left = paper ? Math.max(0, paper.minutes * 60 - Math.floor((now - started) / 1000)) : 0;
  const caseFmt = paper && ["cce", "stamps", "osce"].includes(paper.format);

  const scoreOf = (it: Item): number | null => {
    const a = answers[it.sid]; if (!paper) return 0;
    if (paper.format === "mcq") return scoreMcq(a?.pick?.[0], Number(it["correct_index"]));
    if (paper.format === "kfp") return scoreKfpPick(a?.pick ?? [], asNums(it["correct_indices"]));
    if (paper.format === "emq") return scoreEmq(a?.emq ?? [], ((it["vignettes"] as { answer_index: number }[]) ?? []).map((v) => v.answer_index));
    return a?.self ?? null;
  };
  const submit = () => {
    if (!items || !paper) return;
    const scores = items.map(scoreOf);
    items.forEach((it, i) => { const s = scores[i]; if (s != null && answers[it.sid]) recordAttempt(it, paper.format, s); }); // unanswered items are not counted as attempts
    const total = scores.reduce<number>((t, s) => t + (s ?? 0), 0);
    recordMock({ paper: paper.label, score: total, total: items.length, seconds: Math.floor((Date.now() - started) / 1000), at: Date.now() });
    setSubmitted(Date.now());
  };
  useEffect(() => { if (items && !submitted && !caseFmt && left === 0 && now > started) submit(); }, [left]); // auto-submit when time runs out

  if (!paper) return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link to="/exam-studio" className="text-sm underline">← Exam Studio</Link>
      <h1 className="sheet-title mt-2 text-3xl">Mock Exams</h1>
      <p className="mt-2 text-sm text-muted-foreground">Each paper is drawn fresh from the bank with 40% Moderate, 40% Difficult and 20% Very difficult items and a spread of topics. Answers stay hidden until you submit.</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">{PAPERS.map((p) => (
        <li key={p.id}><button onClick={() => start(p)} className="w-full rounded-lg border bg-card p-4 text-left hover:border-primary hover:bg-secondary"><span className="block font-display font-bold">{p.label}</span><span className="text-sm text-muted-foreground">{p.note}</span></button></li>))}</ul>
      <CustomCard onStart={start} />
      <Link to="/exam-studio/progress" className="mt-6 inline-block underline">My progress and past mock scores →</Link>
    </main>
  );
  if (error) return <main className="mx-auto max-w-3xl p-6"><p role="alert">{error}</p><button onClick={() => setPaper(null)} className="mt-3 underline">Back to papers</button></main>;
  if (!items) return <main className="mx-auto max-w-3xl p-6 text-muted-foreground">Preparing your paper…</main>;

  if (submitted) return <Results paper={paper} items={items} scoreOf={scoreOf} answers={answers} seconds={Math.floor((submitted - started) / 1000)} onAgain={() => setPaper(null)} />;

  const it = items[at]!;
  const a = answers[it.sid] ?? {};
  const set = (v: Answer) => setAnswers({ ...answers, [it.sid]: { ...a, ...v } });
  const opts = asList(it["options"]);
  const answered = items.filter((x) => answers[x.sid]).length;
  return (
    <>{short != null && <p role="status" className="mx-auto max-w-5xl px-4 pt-3 text-sm text-muted-foreground">This area has {short} questions, so the paper uses all of them.</p>}
    <main className="mx-auto max-w-4xl px-4 py-6">
      <div className="sticky top-0 z-10 mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-md border bg-card p-3">
        <span className="min-w-0 truncate font-semibold">{paper.label} · Question {at + 1} of {items.length} · {answered} answered</span>
        <span className={`shrink-0 font-mono text-lg ${left < 300 ? "text-destructive" : ""}`} aria-label="Time left">{Math.floor(left / 3600)}:{String(Math.floor((left % 3600) / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}</span>
      </div>
      <article className="sec blue p-4">
        <p className="text-xs text-muted-foreground">{it.level}</p>
        <h2 className="font-display text-lg font-bold">{paper.format === "emq" ? text(it["theme"]) : `Question ${at + 1}`}</h2>
        <p className="mt-2 whitespace-pre-line">{text(it["scenario"] ?? it["brief"] ?? it["stem"] ?? it["instruction"])}</p>
        <Facts f={it["facts"]} />
        {paper.format === "kfp" && <p className="mt-1 text-sm font-semibold">{text(it["task"])}</p>}
        {(paper.format === "mcq" || paper.format === "kfp") && (() => {
          const btn = (i: number, letter: string) => {
            const on = a.pick?.includes(i);
            const pick = paper.format === "mcq" ? [i] : on ? (a.pick ?? []).filter((x) => x !== i) : [...(a.pick ?? []), i];
            return <button onClick={() => set({ pick })} aria-pressed={!!on} className={`w-full rounded-md border px-3 py-2 text-left text-sm ${on ? "border-primary bg-secondary font-semibold" : "bg-card"}`}>{letter}. {opts[i]}</button>;
          };
          const qs = paper.format === "kfp" ? (it["questions"] as { info?: string; prompt: string; options?: number[] }[] | undefined) : undefined;
          return qs?.length ? <KfpQuestions questions={qs} opts={opts} renderOption={btn} /> : <ul className="mt-3 space-y-1">{opts.map((_, i) => <li key={i}>{btn(i, String.fromCharCode(65 + i))}</li>)}</ul>;
        })()}
        {paper.format === "emq" && (<>
          <ol className="mt-2 grid gap-1 text-sm sm:grid-cols-2">{opts.map((o, i) => <li key={i}>{String.fromCharCode(65 + i)}. {o}</li>)}</ol>
          <ol className="mt-3 list-decimal space-y-3 pl-5 text-sm">{((it["vignettes"] as { stem: string; facts?: string[] }[]) ?? []).map((v, n) => (
            <li key={n}>{v.stem}<Facts f={v.facts} /><select aria-label={`Answer for case ${n + 1}`} value={a.emq?.[n] ?? ""} onChange={(e) => { const emq = [...(a.emq ?? [])]; emq[n] = e.target.value === "" ? undefined : Number(e.target.value); set({ emq }); }} className="mt-1 block rounded border bg-card px-2 py-1">
              <option value="">Choose…</option>{opts.map((o, i) => <option key={i} value={i}>{String.fromCharCode(65 + i)}. {o.slice(0, 60)}</option>)}</select></li>))}</ol>
        </>)}
        {caseFmt && (<>
          {["candidate_task", "candidate_tasks", "candidate_instructions", "tasks", "simulated_patient_opening"].filter((k) => it[k]).map((k) => <p key={k} className="mt-1 text-sm"><b className="capitalize">{k.replace(/_/g, " ")}:</b> {asList(it[k]).join(" · ") || text(it[k])}</p>)}
          <p className="mt-3 text-sm">Answer aloud or in writing, then rate yourself against the marking guide after you submit the paper.</p>
        </>)}
      </article>
      <div className="mt-4 flex flex-wrap gap-2">
        <button disabled={at === 0} onClick={() => setAt(at - 1)} className="rounded-md border px-3 py-2 disabled:opacity-40">← Previous</button>
        <button disabled={at === items.length - 1} onClick={() => setAt(at + 1)} className="rounded-md border px-3 py-2 disabled:opacity-40">Next →</button>
        <button onClick={submit} className="ml-auto rounded-md bg-primary px-4 py-2 text-primary-foreground">Submit paper</button>
      </div>
    </main></>
  );
}

function CustomCard({ onStart }: { onStart: (p: Paper) => void }) {
  const [count, setCount] = useState(30);
  const [area, setArea] = useState("");
  const [areas, setAreas] = useState<string[]>([]);
  useEffect(() => { loadStudioIndex().then((idx) => loadFormat("mcq", idx.formats.mcq.chunks)).then((all) => setAreas(areasOf(all))).catch(() => setAreas([])); }, []);
  const p = customPaper(count, area || undefined);
  return (
    <section className="sec green mt-4 p-4" aria-labelledby="custom-h">
      <h2 id="custom-h" className="font-display font-bold">Custom MCQ paper</h2>
      <div className="mt-2 flex flex-wrap items-end gap-3 text-sm">
        <label className="grid gap-1">Questions<select value={count} onChange={(e) => setCount(Number(e.target.value))} className="rounded border bg-card px-2 py-1">{CUSTOM_COUNTS.map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
        <label className="grid min-w-0 gap-1">Subject area<select value={area} onChange={(e) => setArea(e.target.value)} className="max-w-xs rounded border bg-card px-2 py-1"><option value="">All areas</option>{areas.map((a) => <option key={a} value={a}>{a}</option>)}</select></label>
        <span className="text-muted-foreground">Time: {p.minutes} minutes</span>
        <button onClick={() => onStart(p)} className="rounded-md bg-primary px-4 py-2 text-primary-foreground">Start custom paper</button>
      </div>
    </section>
  );
}

function Results({ paper, items, scoreOf, answers, seconds, onAgain }: { paper: Paper; items: Item[]; scoreOf: (i: Item) => number | null; answers: Record<string, Answer>; seconds: number; onAgain: () => void }) {
  const [self, setSelf] = useState<Record<string, number>>({});
  const score = (it: Item) => self[it.sid] ?? scoreOf(it);
  const caseFmt = ["cce", "stamps", "osce"].includes(paper.format);
  const total = items.reduce((t, it) => t + (score(it) ?? 0), 0);
  const group = (key: (i: Item) => string) => {
    const m = new Map<string, { n: number; s: number }>();
    for (const it of items) { const k = key(it); const g = m.get(k) ?? { n: 0, s: 0 }; g.n++; g.s += score(it) ?? 0; m.set(k, g); }
    return [...m.entries()].map(([k, g]) => ({ k, n: g.n, pct: Math.round((g.s / g.n) * 100) })).sort((a, b) => a.pct - b.pct);
  };
  const tables = useMemo(() => [["Difficulty", group((i) => i.level)], ["RACGP domain", group(domainOf)], ["Topic", group(topicOf)]] as const, [items, self]);
  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="sheet-title text-3xl">{paper.label} – results</h1>
      <p className="mt-2 text-lg"><b>{Math.round((total / items.length) * 100)}%</b> ({total.toFixed(1)} of {items.length}) · time used {Math.floor(seconds / 60)} min</p>
      {caseFmt && <p className="mt-1 text-sm text-muted-foreground">Rate each station below against its marking guide to complete your score.</p>}
      <div className="mt-4 grid gap-3 md:grid-cols-3">{tables.map(([name, rows]) => (
        <section key={name} className="sec purple p-2"><h2 className="sec-h">{name}</h2><table className="grid-t w-full text-sm"><tbody>{rows.slice(0, 12).map((r) => <tr key={r.k}><td className="lbl">{r.k}</td><td>{r.pct}% <span className="text-muted-foreground">({r.n})</span></td></tr>)}</tbody></table></section>))}</div>
      <h2 className="mt-6 font-display text-xl font-bold">Review</h2>
      <ol className="mt-2 space-y-3">{items.map((it, n) => {
        const opts = asList(it["options"]); const a = answers[it.sid];
        return (
          <li key={it.sid} className="rounded-md border bg-card p-3 text-sm">
            <p className="font-semibold">{n + 1}. {it.title ?? text(it["theme"])} <span className="font-normal text-muted-foreground">· {it.level} · score {Math.round((score(it) ?? 0) * 100)}%</span></p>
            {paper.format === "mcq" && <p className="mt-1">Your answer: {a?.pick?.[0] != null ? opts[a.pick[0]] : "none"} · Correct: <b>{opts[Number(it["correct_index"])]}</b></p>}
            {paper.format === "kfp" && <p className="mt-1">Your picks: {(a?.pick ?? []).map((i) => opts[i]).join("; ") || "none"} · Keyed: <b>{asNums(it["correct_indices"]).map((i) => opts[i]).join("; ")}</b></p>}
            {paper.format === "emq" && <ul className="mt-1 list-disc pl-5">{((it["vignettes"] as { stem: string; answer_index: number; brief_explanation?: string }[]) ?? []).map((v, i) => <li key={i}>{a?.emq?.[i] === v.answer_index ? "✓" : "✗"} {opts[v.answer_index]}{v.brief_explanation ? ` — ${v.brief_explanation}` : ""}</li>)}</ul>}
            {!caseFmt && <details className="mt-1"><summary className="cursor-pointer underline">Explanation</summary><p className="whitespace-pre-line">{text(it["explanation"])} {text(it["answer_explanation_brief"])}</p>{asList(it["option_by_option_v4"]).length > 0 && <ul className="mt-1 list-disc pl-5">{asList(it["option_by_option_v4"]).map((x, i) => <li key={i}>{x}</li>)}</ul>}</details>}
            {caseFmt && (<>
              <details className="mt-1"><summary className="cursor-pointer underline">Marking guide</summary>{["examiner_checklist", "examiner_essentials", "examiner_rubric", "model_answer", "model_answer_brief", "critical_errors", "critical_error"].filter((k) => it[k]).map((k) => <div key={k}><b className="capitalize">{k.replace(/_/g, " ")}:</b><p className="whitespace-pre-line">{text(it[k])}</p></div>)}</details>
              <div className="mt-2 flex flex-wrap gap-2">{[0, 0.5, 0.75, 1].map((v) => <button key={v} onClick={() => { setSelf({ ...self, [it.sid]: v }); recordAttempt(it, paper.format, v); }} aria-pressed={self[it.sid] === v} className={`rounded border px-2 py-1 ${self[it.sid] === v ? "bg-primary text-primary-foreground" : ""}`}>{v === 0 ? "Not yet" : v === 0.5 ? "Borderline" : v === 0.75 ? "Pass" : "Strong pass"}</button>)}</div>
            </>)}
          </li>);
      })}</ol>
      <div className="mt-6 flex gap-3"><button onClick={onAgain} className="rounded-md bg-primary px-4 py-2 text-primary-foreground">Another paper</button><Link to="/exam-studio/progress" className="rounded-md border px-4 py-2">My progress</Link></div>
    </main>
  );
}
