import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { FORMATS } from "@/lib/examStudio";
import { readProgress, resetProgress, topicStats, domainStats, type Progress } from "@/lib/examPractice";

export const Route = createFileRoute("/exam-studio_/progress")({
  head: () => ({ meta: [{ title: "My Progress – Exam Studio | GP Atlas" }, { name: "description", content: "Questions attempted, percentage correct by topic, weakest topics and mock exam history, saved on this device." }] }),
  component: ProgressPage,
});

function ProgressPage() {
  const [p, setP] = useState<Progress | null>(null);
  useEffect(() => setP(readProgress()), []);
  if (!p) return <main className="mx-auto max-w-4xl p-6 text-muted-foreground">Loading your progress…</main>;
  const attempts = Object.values(p.attempts);
  const topics = topicStats(attempts);
  const domains = domainStats(attempts);
  const pct = attempts.length ? Math.round((attempts.reduce((t, a) => t + a.score, 0) / attempts.length) * 100) : 0;
  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <Link to="/exam-studio" className="text-sm underline">← Exam Studio</Link>
      <h1 className="sheet-title mt-2 text-3xl">My Progress</h1>
      <p className="mt-1 text-sm text-muted-foreground">Saved on this device only. Clearing your browser data removes it.</p>
      {!attempts.length && !p.mocks.length ? (
        <p className="mt-6">No answers yet. <Link to="/exam-studio" className="underline">Practise questions</Link> or <Link to="/exam-studio/mock" className="underline">sit a mock exam</Link> to start tracking.</p>
      ) : (<>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Questions attempted" v={attempts.length.toLocaleString()} />
          <Stat label="Average score" v={`${pct}%`} />
          <Stat label="Bookmarked" v={String(p.bookmarks.length)} />
          <Stat label="Mock exams" v={String(p.mocks.length)} />
        </div>
        <section className="sec blue mt-4 p-2"><h2 className="sec-h">By format</h2><table className="grid-t w-full text-sm"><tbody>{FORMATS.map((f) => { const a = attempts.filter((x) => x.format === f.id); return <tr key={f.id}><td className="lbl">{f.label}</td><td>{a.length ? `${a.length} attempted · ${Math.round((a.reduce((t, x) => t + x.score, 0) / a.length) * 100)}%` : "—"}</td></tr>; })}</tbody></table></section>
        <section className="sec blue mt-4 p-2"><h2 className="sec-h">By fellowship domain (weakest first)</h2><table className="grid-t w-full text-sm"><tbody>{domains.map((d) => <tr key={d.domain}><td className="lbl">{d.domain}</td><td>{d.pct}% <span className="text-muted-foreground">({d.attempts})</span></td></tr>)}</tbody></table></section>
        <section className="sec red mt-4 p-2"><h2 className="sec-h">Weakest topics first</h2><table className="grid-t w-full text-sm"><tbody>{topics.slice(0, 30).map((t) => <tr key={t.topic}><td className="lbl">{t.topic}</td><td>{t.pct}% <span className="text-muted-foreground">({t.attempts})</span></td></tr>)}</tbody></table></section>
        <section className="sec green mt-4 p-2"><h2 className="sec-h">Mock exam history</h2>{p.mocks.length ? <table className="grid-t w-full text-sm"><tbody>{p.mocks.map((m) => <tr key={m.at}><td className="lbl">{new Date(m.at).toLocaleString()}</td><td>{m.paper}</td><td>{Math.round((m.score / m.total) * 100)}% · {Math.floor(m.seconds / 60)} min</td></tr>)}</tbody></table> : <p className="p-2 text-sm">No mock exams yet.</p>}</section>
        <button onClick={() => { if (confirm("Clear all saved progress on this device?")) { resetProgress(); setP(readProgress()); } }} className="mt-4 rounded-md border px-3 py-2 text-sm">Clear my progress</button>
      </>)}
    </main>
  );
}
const Stat = ({ label, v }: { label: string; v: string }) => <div className="rounded-lg border bg-card p-3"><div className="text-2xl font-bold">{v}</div><div className="text-xs text-muted-foreground">{label}</div></div>;
