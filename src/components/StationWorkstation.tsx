import { DictateButton } from "@/components/studio/DictateButton";
import { useEffect, useMemo, useRef, useState } from "react";
import { buildChecklist, markStation, parseLiteral, stagedPrompt, type StationResult } from "@/lib/stationScoring";
import { clearSaved, loadSaved, saveNow } from "@/lib/answerAutosave";
import { recordAttempt } from "@/lib/examPractice";
import { text, type Format, type Item } from "@/lib/examStudio";

const strList = (v: unknown): string[] => {
  if (v == null) return [];
  const p = typeof v === "string" && v.trim().startsWith("[") ? parseLiteral(v) : v;
  return (Array.isArray(p) ? p : [p]).map((x) => (typeof x === "string" ? x : text(x))).filter((s) => s.trim());
};

/** Interactive CCE / OSCE / StAMPS station: timer, staged prompts, typed answer, checklist marking. */
export function StationWorkstation({ it, fmt }: { it: Item; fmt: Format }) {
  const stamps = fmt === "stamps";
  const [mins, setMins] = useState(stamps ? 15 : 10);
  const [started, setStarted] = useState(false);
  const [left, setLeft] = useState(0);
  const [answer, setAnswer] = useState("");
  const [shownPrompts, setShownPrompts] = useState(0);
  const [stage, setStage] = useState(0); // 0 writing, 1 examiner prompted, 2 marked
  const [result, setResult] = useState<StationResult | null>(null);
  const [nudge, setNudge] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const checklist = useMemo(() => buildChecklist(it), [it]);
  const tasks = strList(it["tasks"] ?? it["candidate_tasks"] ?? it["candidate_task"] ?? it["candidate_instructions"]);
  const prompts = strList(it["actor_prompts"] ?? it["patient_prompts"]);
  const opening = text(it["simulated_patient_opening"]);
  const rural = text(it["rural_remote_considerations"] ?? it["rural_context"]);
  const findings = text(it["examination_findings"]);
  const model = text(it["model_answer"] ?? it["model_answer_brief"]);
  const studentMaterial = text(it["student_material"] ?? it["candidate_material"]);
  const examinerMaterial = text(it["examiner_material"] ?? it["examiner_notes"]);
  const [showFindings, setShowFindings] = useState(false);
  const labs = Array.isArray(it["lab_report"]) ? (it["lab_report"] as { test?: string; result?: unknown; unit?: string; range?: string; flag?: string }[]) : [];
  const [showLabs, setShowLabs] = useState(false);

  const saveKey = `gp_atlas_workstation_v1_${String(it["id"] ?? "")}`;
  const loaded = useRef(false);
  useEffect(() => { loaded.current = false; setAnswer(loadSaved<string>(saveKey, "")); loaded.current = true; }, [saveKey]);
  useEffect(() => { if (loaded.current) saveNow(saveKey, answer); }, [answer, saveKey]);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  useEffect(() => { if (started && left === 0 && stage < 2) finish(); }, [left, started]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    setStarted(true); setLeft(mins * 60);
    timer.current = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
  };
  const finish = () => {
    if (timer.current) clearInterval(timer.current);
    const r = markStation(checklist, answer); setResult(r); setStage(2);
    recordAttempt(it, fmt, r.pct / 100);
  };
  const submit = () => {
    const r = markStation(checklist, answer);
    const p = stage === 0 ? stagedPrompt(r) : null;
    if (p && r.criticalMissed.length) { setNudge(p); setStage(1); return; }
    finish();
  };
  const mm = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;

  return (
    <div className="mt-3 space-y-3 text-sm">
      {!started ? (
        <div className="flex flex-wrap items-center gap-2 rounded-md border bg-card p-3">
          <label className="flex items-center gap-2">Station time
            <select aria-label="Station time" value={mins} onChange={(e) => setMins(Number(e.target.value))} className="rounded border bg-card px-2 py-1">
              <option value={8}>8 min</option><option value={10}>10 min</option><option value={15}>15 min</option><option value={20}>20 min</option>
            </select></label>
          <button onClick={start} className="rounded-md bg-primary px-3 py-2 text-primary-foreground">▶ Start station</button>
          <span className="text-muted-foreground">Read the brief, then start. {stamps ? "The examiner reveals new stages as you go." : "The patient answers your questions one at a time."}</span>
        </div>
      ) : (
        <div className="sticky top-0 z-10 flex items-center justify-between rounded-md border bg-secondary px-3 py-2">
          <b>{stamps ? "StAMPS viva" : fmt === "cce" ? "CCE station" : "OSCE station"}</b>
          <span aria-live="polite" className={`font-mono text-lg ${left < 60 ? "text-destructive" : ""}`}>⏱ {mm}</span>
        </div>
      )}
      {studentMaterial && <div className="rounded-md border bg-card p-3"><b>Student material</b><p className="mt-1 whitespace-pre-line">{studentMaterial}</p></div>}
      {tasks.length > 0 && <div><b>Your tasks</b><ol className="mt-1 list-decimal pl-5">{tasks.map((t, i) => <li key={i}>{t}</li>)}</ol></div>}
      {rural && <p><b>Setting and resources:</b> {rural}</p>}
      {started && (opening || prompts.length > 0) && (
        <div className="rounded-md border bg-card p-3">
          <b>{stamps ? "Examiner" : "Patient"}</b>
          {opening && <p className="mt-1 italic">“{opening}”</p>}
          {prompts.slice(0, shownPrompts).map((p, i) => <p key={i} className="mt-1 italic">{stamps ? `Stage ${i + 2}: ` : ""}“{p}”</p>)}
          {shownPrompts < prompts.length && stage < 2 && (
            <button onClick={() => setShownPrompts(shownPrompts + 1)} className="mt-2 rounded border px-2 py-1">{stamps ? "Next stage →" : "Ask / continue → next response"}</button>)}
        </div>)}
      {started && findings && (showFindings
        ? <div className="rounded-md border bg-card p-3"><b>Examination findings</b><p className="mt-1 whitespace-pre-line">{findings}</p></div>
        : <button onClick={() => setShowFindings(true)} className="rounded border px-2 py-1">🩺 Request examination findings</button>)}
      {started && labs.length > 0 && (showLabs
        ? <div className="rounded-md border bg-card p-3"><b>Results – lab report</b>
            <table className="mt-1 w-full text-sm"><thead><tr className="bg-secondary text-left"><th className="p-1">Test</th><th className="p-1">Result</th><th className="p-1">Units</th><th className="p-1">Reference range</th><th className="p-1">Flag</th></tr></thead>
              <tbody>{labs.map((l, i) => { const f = String(l.flag ?? "").toUpperCase(); const c = f === "H" ? "font-bold text-sec-red" : f === "L" ? "font-bold text-blue-700" : ""; return <tr key={i} className="border-t"><td className="p-1">{l.test}</td><td className={`p-1 ${c}`}>{String(l.result ?? "")}</td><td className="p-1">{l.unit}</td><td className="p-1">{l.range}</td><td className={`p-1 ${c}`}>{f}</td></tr>; })}</tbody></table></div>
        : <button onClick={() => setShowLabs(true)} className="rounded border px-2 py-1">🧪 Show lab report</button>)}
      {started && stage < 2 && (<>
        <label className="block"><b>Your answer</b> <span className="text-muted-foreground">(type what you would say and do: history, examination, investigations, management, safety-netting)</span>
          <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={10} aria-label="Your answer" className="mt-1 w-full rounded-md border bg-card p-2" /></label>
          {answer && <p className="flex items-center gap-2 text-xs text-muted-foreground">Saved on this device <button type="button" onClick={() => { if (window.confirm("Clear your answer and start again?")) { clearSaved(saveKey); setAnswer(""); } }} className="rounded-md border px-2 py-0.5 text-xs text-foreground">↺ Clear answers</button></p>}
          <DictateButton onText={(t) => setAnswer((a) => `${a} ${t}`.trim())} />
        {nudge && <p role="status" className="rounded-md border-l-4 border-primary bg-secondary p-2 font-semibold">{nudge}</p>}
        <div className="flex gap-2">
          <button onClick={submit} disabled={!answer.trim()} className="rounded-md bg-primary px-3 py-2 text-primary-foreground disabled:opacity-40">{stage === 1 ? "Submit final answer" : "Submit answer"}</button>
          <button onClick={finish} className="rounded-md border px-3 py-2">End station and mark</button>
        </div>
      </>)}
      {result && (
        <div className="space-y-2 rounded-md border bg-card p-3">
          <p className="text-base font-bold">Score {result.score} / {result.total} ({result.pct}%) {result.criticalMissed.length ? `· ${result.criticalMissed.length} critical step(s) missed` : "· no critical errors"}</p>
          <table className="w-full text-left"><thead><tr><th>Domain</th><th>Marks</th></tr></thead><tbody>
            {Object.entries(result.byDomain).map(([d, v]) => <tr key={d}><td>{d}</td><td>{v.got} / {v.of}</td></tr>)}</tbody></table>
          <ul className="space-y-1">{checklist.map((c, i) => { const ok = result.met.includes(c); return (
            <li key={i} className={ok ? "text-green-700" : c.vital ? "text-destructive" : ""}>{ok ? "✓" : "✗"} <b>{c.domain}:</b> {c.text}</li>); })}</ul>
          {model && <details open className="rounded-md border p-2"><summary className="cursor-pointer font-semibold">Model answer</summary><p className="mt-1 whitespace-pre-line">{model}</p></details>}
          {examinerMaterial && <details className="rounded-md border border-dashed p-2"><summary className="cursor-pointer font-semibold">Examiner materials · post-station debrief</summary><p className="mt-1 whitespace-pre-line">{examinerMaterial}</p></details>}
          <p className="text-xs text-muted-foreground">Marked automatically by matching key terms in your answer; check the model answer below for anything worded differently.</p>
        </div>)}
    </div>
  );
}
