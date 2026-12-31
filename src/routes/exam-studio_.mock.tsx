import { OPTION_MARK, OPTION_MARK_LABEL, OPTION_TONE, optionState } from "@/lib/optionTone";
import { StationCaseTabs, practicePrompts } from '@/components/studio/StationCaseTabs';
import { groupMaterials } from '@/lib/caseMaterials';
import { CascadingPrompts } from '@/components/studio/CascadingPrompts';
import { StationExhibits, stationExhibitId } from '@/components/studio/StationExhibits';
import { KfpQuestions } from "@/components/KfpQuestions";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { loadStudioIndex, loadFormat, loadFreePool, asList, asNums, text, scoreKfpPick } from "@/lib/examStudio";
import { MIXED_PAPER, MIXED_SECTIONS, FULL_PAPERS, drawFullPaper, paperPool, CLINICAL, drawMixedPaper, scoreMcq, scoreEmq, recordAttempt, recordMock, updateMock, topicOf, domainOf, type Paper, type MixedItem } from "@/lib/examPractice";
import { bankById, curated } from "@/lib/examBanks";
import type { Format } from "@/lib/examStudio";
import { useExamAccess } from "@/lib/examAccess";

export const Route = createFileRoute("/exam-studio_/mock")({
  head: () => ({ meta: [{ title: "Mock Exams – Exam Studio | GP Atlas" }, { name: "description", content: "A short timed mixed mock: 10 MCQs, 5 KFP cases, 7 EMQ cases and 2 clinical cases, with score reports." }] }),
  component: Mock,
});

type Answer = { pick?: number[]; emq?: (number | undefined)[]; self?: number };

const Facts = ({ f }: { f: unknown }) => Array.isArray(f) && f.length ? <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">{(f as string[]).map((x, i) => <li key={i}>{x}</li>)}</ul> : null;

function Mock() {
  const access = useExamAccess();
  const [paper, setPaper] = useState<Paper | null>(null);
  const [items, setItems] = useState<MixedItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [at, setAt] = useState(0);
  const [started, setStarted] = useState(0);
  const [now, setNow] = useState(0);
  const [submitted, setSubmitted] = useState<number | null>(null);
  const [short, setShort] = useState<number | null>(null);
  const [basis, setBasis] = useState<"exam" | "general" | null>(null);

  const start = async (p: Paper) => {
    setPaper(p); setShort(null); setItems(null); setError(null); setAnswers({}); setAt(0); setSubmitted(null);
    try {
      // Visitors without a subscription draw the free paper from the public sample; the full bank is never sent to them.
      if (!access.allowed) {
        if (p.id !== MIXED_PAPER.id) throw new Error("subscribers only");
        setBasis(null); setItems(drawMixedPaper(await loadFreePool(), Date.now() & 0xffffffff)); setStarted(Date.now()); setNow(Date.now());
        return;
      }
      const idx = await loadStudioIndex();
      const fmts = ["mcq", "kfp", "emq", ...CLINICAL] as Format[];
      const banks = Object.fromEntries(await Promise.all(fmts.map(async (f) => [f, await loadFormat(f, idx.formats[f].chunks)] as const)));
      { const seed = Date.now() & 0xffffffff; const full = FULL_PAPERS.find((x) => x.id === p.id);
        if (full) {
          // A named exam paper draws only from that exam's own questions; with too few, it is drawn from general practice and says so.
          const b = bankById(full.bank); const need = full.mix.mcq ?? full.mix.kfp ?? 0;
          const own = new Set(b ? curated(b, full.format, banks[full.format] ?? []) : []);
          const pool = paperPool(need, banks[full.format] ?? [], (it) => own.has(it));
          setBasis(pool.basis); setItems(drawFullPaper(full, { ...banks, [full.format]: pool.items }, seed));
        } else { setBasis(null); setItems(drawMixedPaper(banks, seed)); } } setStarted(Date.now()); setNow(Date.now());
    } catch { setError("Could not load questions for this paper. Check your connection and try again."); }
  };
  useEffect(() => { if (!items || submitted) return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [items, submitted]);
  const left = paper ? Math.max(0, paper.minutes * 60 - Math.floor((now - started) / 1000)) : 0;
  const scoreOf = (it: MixedItem): number | null => {
    const a = answers[it.sid]; if (!paper) return 0;
    if (it._fmt === "mcq") return scoreMcq(a?.pick?.[0], Number(it["correct_index"]));
    if (it._fmt === "kfp") return scoreKfpPick(a?.pick ?? [], asNums(it["correct_indices"]));
    if (it._fmt === "emq") return scoreEmq(a?.emq ?? [], ((it["vignettes"] as { answer_index: number }[]) ?? []).map((v) => v.answer_index));
    return a?.self ?? null;
  };
  const submit = () => {
    if (!items || !paper) return;
    const scores = items.map(scoreOf);
    items.forEach((it, i) => { const s = scores[i]; if (s != null && answers[it.sid]) recordAttempt(it, it._fmt, s); }); // unanswered items are not counted as attempts
    const total = scores.reduce<number>((t, s) => t + (s ?? 0), 0);
    const at = Date.now();
    recordMock({ paper: paper.label, score: total, total: items.length, seconds: Math.floor((at - started) / 1000), at });
    setSubmitted(at);
  };
  useEffect(() => { if (items && !submitted && left === 0 && now > started) submit(); }, [left]); // auto-submit when time runs out

  if (!paper) return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link to="/exam-studio" className="text-sm underline">← Exam Studio</Link>
      <h1 className="sheet-title mt-2 text-3xl">Mock Exams</h1>
      <p className="mt-2 text-sm text-muted-foreground">One short mixed paper, drawn fresh each time: {MIXED_SECTIONS.map((x) => `${x.label} (${x.minutes} min)`).join(" → ")}. Each section is drawn from the bank with 40% Moderate, 40% Difficult and 20% Very difficult items and a spread of topics. Answers stay hidden until you submit.</p>
      <button onClick={() => start(MIXED_PAPER)} className="mt-4 w-full rounded-lg border bg-card p-4 text-left hover:border-primary hover:bg-secondary sm:max-w-md"><span className="block font-display font-bold">{MIXED_PAPER.label}</span><span className="text-sm text-muted-foreground">{MIXED_PAPER.note}</span></button>
      <h2 className="mt-8 font-display text-xl font-bold">Full college papers {access.allowed ? "" : "🔒"}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{access.allowed ? "Each paper is drawn from the questions belonging to that exam. Length and timing follow the official exam where that was checked; papers marked practice are not official mocks. Scoring is practice scoring, not an official pass mark." : "Full-length papers are for subscribers. The short paper above stays free."}</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">{FULL_PAPERS.map((p) => access.allowed
        ? <button key={p.id} onClick={() => start(p)} className="rounded-lg border bg-card p-4 text-left hover:border-primary hover:bg-secondary"><span className="block font-display font-bold">{p.label}</span><span className="text-sm text-muted-foreground">{p.note}</span></button>
        : <div key={p.id} aria-disabled="true" className="rounded-lg border bg-muted p-4 opacity-70"><span className="block font-display font-bold">🔒 {p.label}</span><span className="text-sm text-muted-foreground">{p.note}</span></div>)}</div>
      {!access.allowed && <Link to="/subscribe" className="mt-3 inline-block rounded-md bg-primary px-4 py-2 text-primary-foreground">Subscribe</Link>}
      <Link to="/exam-studio/progress" className="mt-6 inline-block underline">My progress and past mock scores →</Link>
    </main>
  );
  if (error) return <main className="mx-auto max-w-3xl p-6"><p role="alert">{error}</p><button onClick={() => setPaper(null)} className="mt-3 underline">Back</button></main>;
  if (!items) return <main className="mx-auto max-w-3xl p-6 text-muted-foreground">Preparing your paper…</main>;

  if (submitted) return <Results paper={paper} items={items} scoreOf={scoreOf} answers={answers} savedAt={submitted} seconds={Math.floor((submitted - started) / 1000)} onAgain={() => setPaper(null)} />;

  const it = items[at]!;
  const a = answers[it.sid] ?? {};
  const set = (v: Answer) => setAnswers({ ...answers, [it.sid]: { ...a, ...v } });
  const opts = asList(it["options"]);
  const answered = items.filter((x) => answers[x.sid]).length;
  const fmt = it._fmt; const caseFmt = CLINICAL.includes(fmt);
  const section = MIXED_SECTIONS.find((x) => x.fmt === fmt || (x.fmt === "clinical" && caseFmt))!;
  return (
    <>{short != null && <p role="status" className="mx-auto max-w-5xl px-4 pt-3 text-sm text-muted-foreground">This area has {short} questions, so the paper uses all of them.</p>}
    <main className="mx-auto max-w-4xl px-4 py-6">
      {basis && <p role="note" className="mb-2 rounded-md border bg-card px-3 py-2 text-sm">{basis === "exam" ? "Practice paper drawn from this exam's own tagged questions. Original practice material, not an official paper." : "General practice paper: this exam does not yet have enough of its own questions, so the paper is drawn from the shared general practice bank. It is not a mock of this exam."}</p>}
      <div className="sticky top-0 z-10 mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-md border bg-card p-3">
        <span className="min-w-0 truncate font-semibold">{section.label} · Question {at + 1} of {items.length} · {answered} answered</span>
        <span className={`shrink-0 font-mono text-lg ${left < 300 ? "text-destructive" : ""}`} aria-label="Time left">{Math.floor(left / 3600)}:{String(Math.floor((left % 3600) / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}</span>
      </div>
      <article className="sec blue p-4">
        <p className="text-xs text-muted-foreground">{section.label}{caseFmt ? ` · ${fmt.toUpperCase()}` : ""} · {it.level}</p>
        <h2 className="font-display text-lg font-bold">{fmt === "emq" ? text(it["theme"]) : `Question ${at + 1}`}</h2>
        {caseFmt ? <StationCaseTabs scenario={text(it["scenario"] ?? it["brief"] ?? it["stem"] ?? it["instruction"])} title={text(it["title"])} overview={[{ label: "Question", value: `${at + 1} of ${items.length}` }, { label: "Exam type", value: fmt.toUpperCase() }]} groups={groupMaterials(text(it["scenario"] ?? it["brief"] ?? it["stem"] ?? it["instruction"]))} candidateInstructions={["candidate_task", "candidate_tasks", "candidate_instructions", "tasks"].filter(k => it[k]).map(k => text(it[k])).join('\n')} /> : <p className="mt-2 whitespace-pre-line">{text(it["scenario"] ?? it["brief"] ?? it["stem"] ?? it["instruction"])}</p>}
        <Facts f={it["facts"]} />
        {fmt === "kfp" && <p className="mt-1 text-sm font-semibold">{text(it["task"])}</p>}
        {(fmt === "mcq" || fmt === "kfp") && (() => {
          const btn = (i: number, letter: string) => {
            const on = a.pick?.includes(i);
            const pick = fmt === "mcq" ? [i] : on ? (a.pick ?? []).filter((x) => x !== i) : [...(a.pick ?? []), i];
            return <button onClick={() => set({ pick })} aria-pressed={!!on} className={`w-full rounded-md border px-3 py-2 text-left text-sm ${on ? "border-primary bg-secondary font-semibold" : "bg-card"}`}>{letter}. {opts[i]}</button>;
          };
          const qs = fmt === "kfp" ? (it["questions"] as { info?: string; prompt: string; options?: number[] }[] | undefined) : undefined;
          return qs?.length ? <KfpQuestions questions={qs} opts={opts} renderOption={btn} /> : <ul className="mt-3 space-y-1">{opts.map((_, i) => <li key={i}>{btn(i, String.fromCharCode(65 + i))}</li>)}</ul>;
        })()}
        {fmt === "emq" && (<>
          <ol className="mt-2 grid gap-1 text-sm sm:grid-cols-2">{opts.map((o, i) => <li key={i}>{String.fromCharCode(65 + i)}. {o}</li>)}</ol>
          <ol className="mt-3 list-decimal space-y-3 pl-5 text-sm">{((it["vignettes"] as { stem: string; facts?: string[] }[]) ?? []).map((v, n) => (
            <li key={n}>{v.stem}<Facts f={v.facts} /><select aria-label={`Answer for case ${n + 1}`} value={a.emq?.[n] ?? ""} onChange={(e) => { const emq = [...(a.emq ?? [])]; emq[n] = e.target.value === "" ? undefined : Number(e.target.value); set({ emq }); }} className="mt-1 block rounded border bg-card px-2 py-1">
              <option value="">Choose…</option>{opts.map((o, i) => <option key={i} value={i}>{String.fromCharCode(65 + i)}. {o}</option>)}</select></li>))}</ol>
        </>)}
        {caseFmt && (<>
          <details className="mt-3"><summary className="cursor-pointer font-semibold">Visual case materials</summary><StationExhibits stationId={stationExhibitId(it)} /></details>
          {["candidate_task", "candidate_tasks", "candidate_instructions", "tasks"].filter((k) => it[k]).map((k) => <p key={k} className="mt-1 text-sm"><b className="capitalize">{k.replace(/_/g, " ")}:</b> {asList(it[k]).join(" · ") || text(it[k])}</p>)}
          <details className="mt-3"><summary className="font-semibold">Three practice prompts</summary><CascadingPrompts key={it.sid} prompts={practicePrompts('')} /></details>
          <p className="mt-3 text-sm">Answer aloud or in writing, then rate yourself against the marking guide after you submit the paper.</p>
        </>)}
      </article>
      {items.length > 30 && <nav aria-label="Question map" className="mt-4 flex flex-wrap gap-1">{items.map((x, i) => <button key={x.sid + i} onClick={() => setAt(i)} aria-label={`Go to question ${i + 1}${answers[x.sid] ? "" : " (unanswered)"}`} className={`h-7 w-8 rounded border text-xs ${i === at ? "border-primary font-bold" : ""} ${answers[x.sid] ? "bg-secondary" : "bg-card text-destructive"}`}>{i + 1}</button>)}</nav>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button disabled={at === 0} onClick={() => setAt(at - 1)} className="rounded-md border px-3 py-2 disabled:opacity-40">← Previous</button>
        <button disabled={at === items.length - 1} onClick={() => setAt(at + 1)} className="rounded-md border px-3 py-2 disabled:opacity-40">Next →</button>
        <button onClick={submit} className="ml-auto rounded-md bg-primary px-4 py-2 text-primary-foreground">Submit paper</button>
      </div>
    </main></>
  );
}

function Results({ paper, items, scoreOf, answers, seconds, savedAt, onAgain }: { paper: Paper; items: MixedItem[]; scoreOf: (i: MixedItem) => number | null; answers: Record<string, Answer>; seconds: number; savedAt: number; onAgain: () => void }) {
  const [self, setSelf] = useState<Record<string, number>>({});
  const score = (it: MixedItem) => self[it.sid] ?? scoreOf(it);
  const isCase = (it: MixedItem) => CLINICAL.includes(it._fmt);
  const total = items.reduce((t, it) => t + (score(it) ?? 0), 0);
  const group = (key: (i: MixedItem) => string) => {
    const m = new Map<string, { n: number; s: number }>();
    for (const it of items) { const k = key(it); const g = m.get(k) ?? { n: 0, s: 0 }; g.n++; g.s += score(it) ?? 0; m.set(k, g); }
    return [...m.entries()].map(([k, g]) => ({ k, n: g.n, pct: Math.round((g.s / g.n) * 100) })).sort((a, b) => a.pct - b.pct);
  };
  const tables = useMemo(() => [["Section", group((i) => MIXED_SECTIONS.find((x) => x.fmt === i._fmt || (x.fmt === "clinical" && isCase(i)))!.label)], ["Difficulty", group((i) => i.level)], ["RACGP domain", group(domainOf)], ["Topic", group(topicOf)]] as const, [items, self]);
  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="sheet-title text-3xl">{paper.label} – results</h1>
      <p className="mt-2 text-lg"><b>{Math.round((total / items.length) * 100)}%</b> ({total.toFixed(1)} of {items.length}) · time used {Math.floor(seconds / 60)} min</p>
      {items.some(isCase) && <p className="mt-1 text-sm text-muted-foreground">Rate each clinical case below against its marking guide to complete your score.</p>}
      <div className="mt-4 grid gap-3 md:grid-cols-2">{tables.map(([name, rows]) => (
        <section key={name} className="sec purple p-2"><h2 className="sec-h">{name}</h2><table className="grid-t w-full text-sm"><tbody>{rows.slice(0, 12).map((r) => <tr key={r.k}><td className="lbl">{r.k}</td><td>{r.pct}% <span className="text-muted-foreground">({r.n})</span></td></tr>)}</tbody></table></section>))}</div>
      <h2 className="mt-6 font-display text-xl font-bold">Review</h2>
      <ol className="mt-2 space-y-3">{items.map((it, n) => {
        const opts = asList(it["options"]); const a = answers[it.sid];
        return (
          <li key={it.sid} className="rounded-md border bg-card p-3 text-sm">
            <p className="font-semibold">{n + 1}. {it.title ?? text(it["theme"])} <span className="font-normal text-muted-foreground">· {it.level} · score {Math.round((score(it) ?? 0) * 100)}%</span></p>
            {(it._fmt === "mcq" || it._fmt === "kfp") && (() => { const keyed = it._fmt === "mcq" ? [Number(it["correct_index"])] : asNums(it["correct_indices"]); const pick = a?.pick ?? []; return (
              <ul className="mt-2 space-y-1" aria-label="Options with your answer and the correct answer">{opts.map((o, i) => { const state = optionState(i, pick, keyed, true); return <li key={i} data-state={state} className={`flex items-start gap-2 rounded-md border px-2 py-1 ${OPTION_TONE[state]}`}><b>{String.fromCharCode(65 + i)}.</b><span className="min-w-0 flex-1">{o}</span>{OPTION_MARK[state] && <span role="img" aria-label={OPTION_MARK_LABEL[state]} className="font-bold">{OPTION_MARK[state]}</span>}</li>; })}{!pick.length && <li className="text-muted-foreground">No answer given.</li>}</ul>); })()}
            {it._fmt === "emq" && <ul className="mt-1 list-disc pl-5">{((it["vignettes"] as { stem: string; answer_index: number; brief_explanation?: string }[]) ?? []).map((v, i) => <li key={i}>{a?.emq?.[i] === v.answer_index ? "✓" : "✗"} {opts[v.answer_index]}{` — ${v.brief_explanation || "No explanation available for this item yet."}`}{(v as { nearest_miss?: string }).nearest_miss ? ` Nearest miss: ${(v as { nearest_miss?: string }).nearest_miss}` : ""}</li>)}</ul>}
            {!isCase(it) && <details className="mt-1"><summary className="cursor-pointer underline">Explanation</summary><p className="whitespace-pre-line">{(text(it["explanation"]) + " " + text(it["answer_explanation_brief"])).trim() || "No explanation available for this item yet."}</p>{asList(it["option_by_option_v4"]).length > 0 && <ul className="mt-1 list-disc pl-5">{asList(it["option_by_option_v4"]).map((x, i) => <li key={i}>{x}</li>)}</ul>}</details>}
            {isCase(it) && (<>
              <StationExhibits stationId={stationExhibitId(it)} reviewed />
              <StationCaseTabs scenario={text(it['scenario'] ?? it['brief'])} submitted groups={groupMaterials(text(it['scenario'] ?? it['brief']))}
                markingPoints={["examiner_checklist", "examiner_rubric"].filter((k) => it[k]).flatMap((k) => text(it[k]).split('\n').map((l) => l.trim()).filter(Boolean))}
                expected={text(it['model_answer'] ?? it['modelAnswer'] ?? it['model_answer_brief'])}
                narrative={text(it['model_answer'] ?? it['modelAnswer'] ?? it['model_answer_brief'] ?? it['examiner_essentials'] ?? it['examinerEssentials'])}
                patientScript={text(it['actor_prompts'] ?? it['patient_prompts'] ?? it['actorPrompts'] ?? it['patientPrompts'])} />
              <details className="mt-1"><summary className="cursor-pointer underline">Marking guide</summary>{["examiner_checklist", "examiner_essentials", "examiner_rubric", "model_answer", "model_answer_brief", "critical_errors", "critical_error"].filter((k) => it[k]).map((k) => <div key={k}><b className="capitalize">{k.replace(/_/g, " ")}:</b><p className="whitespace-pre-line">{text(it[k])}</p></div>)}</details>
              <div className="mt-2 flex flex-wrap gap-2">{[0, 0.5, 0.75, 1].map((v) => <button key={v} onClick={() => { setSelf({ ...self, [it.sid]: v }); recordAttempt(it, it._fmt, v); const next = { ...self, [it.sid]: v }; updateMock(savedAt, items.reduce((t, x) => t + (next[x.sid] ?? scoreOf(x) ?? 0), 0)); }} aria-pressed={self[it.sid] === v} className={`rounded border px-2 py-1 ${self[it.sid] === v ? "bg-primary text-primary-foreground" : ""}`}>{v === 0 ? "Not yet" : v === 0.5 ? "Borderline" : v === 0.75 ? "Pass" : "Strong pass"}</button>)}</div>
            </>)}
          </li>);
      })}</ol>
      <div className="mt-6 flex gap-3"><button onClick={onAgain} className="rounded-md bg-primary px-4 py-2 text-primary-foreground">Another mock</button><Link to="/exam-studio/progress" className="rounded-md border px-4 py-2">My progress</Link></div>
    </main>
  );
}
