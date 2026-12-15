import { KfpQuestions } from "@/components/KfpQuestions";
import { useMemo, useState } from "react";
import { asList, asNums, text, scoreKfpPick, scoreKfpGroups, hasConflictingKfpFeedback, type KfpSelectionGroup, LEVELS, type Item } from "@/lib/examStudio";
import { drawPaper, recordAttempt, topicOf } from "@/lib/examPractice";
const COUNTS = [5, 10, 20, 30, 50];

export function KfpPractice({ filteredItems }: { filteredItems: Item[] | null }) {
  const all = filteredItems;
  const [level, setLevel] = useState("");
  const [q, setQ] = useState("");
  const [count, setCount] = useState(10);
  const [quiz, setQuiz] = useState<Item[] | null>(null);
  const pool = useMemo(() => (all ?? []).filter((it) => (!level || it.level === level) && (!q || topicOf(it).toLowerCase().includes(q.toLowerCase()))), [all, level, q]);
  if (quiz) return <Quiz items={quiz} onExit={() => setQuiz(null)} />;
  return (
    <section aria-label="KFP practice quiz" className="mt-4 rounded-lg border bg-card p-4">
      <h2 className="font-display text-xl font-bold">🔑 KFP practice quiz (marked, case by case)</h2>
      {!all && <p className="mt-4">Loading KFPs…</p>}
      {all && <>
        <p className="mt-2" data-testid="kfp-total"><b>{all.length.toLocaleString()}</b> key-feature problems in the bank.</p>
        <section className="sec green mt-4 p-4">
          <div className="flex flex-wrap items-end gap-3 text-sm">
            <label className="grid gap-1">Level<select value={level} onChange={(e) => setLevel(e.target.value)} className="rounded border bg-card px-2 py-1"><option value="">All levels</option>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></label>
            <label className="grid gap-1">Topic<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. chest pain" className="rounded border bg-card px-2 py-1" /></label>
            <label className="grid gap-1">Questions<select value={count} onChange={(e) => setCount(Number(e.target.value))} className="rounded border bg-card px-2 py-1">{COUNTS.map((n) => <option key={n}>{n}</option>)}</select></label>
            <button disabled={!pool.length} onClick={() => setQuiz(drawPaper(pool, Math.min(count, pool.length), Date.now()))} className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-40">Start practice quiz</button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{pool.length.toLocaleString()} match. Instant marking after each question; no timer.</p>
        </section>
        <h2 className="mt-6 font-display text-xl font-bold">Browse</h2>
        <ol className="mt-2 space-y-1 text-sm">{pool.slice(0, 200).map((it, n) => (
          <li key={it.sid} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded border bg-card px-3 py-2">
            <span className="min-w-0 truncate">{n + 1}. {text(it["scenario"]).slice(0, 110)}…</span>
            <button className="shrink-0 underline" onClick={() => setQuiz([it])}>Try</button>
          </li>))}</ol>
        {pool.length > 200 && <p className="mt-2 text-xs text-muted-foreground">Showing the first 200 — narrow by topic or level, or start a quiz.</p>}
      </>}
    </section>
  );
}

function Quiz({ items, onExit }: { items: Item[]; onExit: () => void }) {
  const [at, setAt] = useState(0);
  const [pick, setPick] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [scores, setScores] = useState<(number | null)[]>([]);
  const it = items[at];
  if (!it) {
    const scored = scores.filter((s): s is number => s !== null);
    const total = scored.reduce((a, b) => a + b, 0);
    return <section className="mt-4 rounded-lg border bg-card p-4"><h2 className="font-display text-2xl font-bold">Quiz finished</h2>
      <p className="mt-2 text-lg">Score: <b>{total.toFixed(1)} / {scored.length}</b> {scored.length > 0 && `(${Math.round((total / scored.length) * 100)}%)`}</p>
      {scored.length < scores.length && <p className="mt-2 text-sm">Some questions await review and are excluded from the score.</p>}
      <button onClick={onExit} className="mt-4 rounded-md bg-primary px-4 py-2 text-primary-foreground">Back to KFP bank</button></section>;
  }
  const opts = asList(it["options"]);
  const keyed = asNums(it["correct_indices"]);
  const conflictingFeedback = hasConflictingKfpFeedback(it["option_by_option_v4"], keyed);
  const groups = it['selection_groups'] as KfpSelectionGroup[] | undefined;
  const score = groups?.length ? scoreKfpGroups(pick, keyed, groups) : scoreKfpPick(pick, keyed);
  const btn = (i: number, letter: string) => {
    const on = pick.includes(i);
    const tone = checked && conflictingFeedback ? "bg-card" : checked ? (keyed.includes(i) ? "border-emerald-700 bg-emerald-50" : on ? "border-red-700 bg-red-50" : "bg-card") : on ? "border-primary bg-secondary font-semibold" : "bg-card";
    return <button disabled={checked} aria-pressed={on} onClick={() => setPick(on ? pick.filter((x) => x !== i) : [...pick, i])} className={`w-full rounded-md border px-3 py-2 text-left text-sm ${tone}`}>{letter}. {opts[i]}</button>;
  };
  const qs = it["questions"] as { info?: string; prompt: string; options?: number[] }[] | undefined;
  const check = () => { setChecked(true); setScores([...scores, conflictingFeedback ? null : score]); if (!conflictingFeedback) recordAttempt(it, "kfp", score); };
  const next = () => { setAt(at + 1); setPick([]); setChecked(false); };
  return (
    <section className="mt-4 rounded-lg border bg-card p-4">
      <div className="flex justify-between text-sm"><button onClick={onExit} className="underline">← End quiz</button><span>Question {at + 1} of {items.length} · {it.level}</span></div>
      <article className="sec blue mt-3 p-4">
        <p className="whitespace-pre-line">{text(it["scenario"])}</p>
        {asList(it["facts"]).length > 0 && <ul className="mt-2 list-disc pl-5 text-sm">{asList(it["facts"]).map((f, i) => <li key={i}>{f}</li>)}</ul>}
        <p className="mt-2 text-sm font-semibold">{text(it["task"])}</p>
        {qs?.length ? <KfpQuestions questions={qs} opts={opts} renderOption={btn} /> : <ul className="mt-3 space-y-1">{opts.map((_, i) => <li key={i}>{btn(i, String.fromCharCode(65 + i))}</li>)}</ul>}
      </article>
      {checked && <section className="sec green mt-3 p-4 text-sm" aria-label="Answer">
        <p className="font-bold">{it.title ? text(it.title) + " — " : ""}{conflictingFeedback ? "Review required" : `Score ${Math.round(score * 100)}%`}</p>
        {!conflictingFeedback && <><p className="mt-1">Keyed: <b>{keyed.map((i) => opts[i]).join("; ")}</b></p>
        <p className="mt-2 whitespace-pre-line">{text(it["explanation"]) || "No explanation available for this item yet."}</p></>}
        {conflictingFeedback && <p className="mt-2 text-amber-800">Option feedback conflicts with the answer key and awaits review. This attempt is excluded from progress tracking.</p>}
        {!conflictingFeedback && asList(it["option_by_option_v4"]).length === opts.length && <div className="mt-2 space-y-1" aria-label="Why each option is right or wrong">{asList(it["option_by_option_v4"]).map((note, i) => <p key={i} className={keyed.includes(i) ? "text-green-700" : ""}><b>{String.fromCharCode(65 + i)}.</b> {note}</p>)}</div>}
      </section>}
      <div className="mt-4 flex gap-2">{!checked ? <button onClick={check} className="rounded-md bg-primary px-4 py-2 text-primary-foreground">Check answer</button> : <button onClick={next} className="rounded-md bg-primary px-4 py-2 text-primary-foreground">{at + 1 < items.length ? "Next question →" : "See score"}</button>}</div>
    </section>
  );
}
