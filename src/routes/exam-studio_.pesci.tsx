import { ExamLock } from "@/components/ExamLock";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { EducationNotice } from "@/components/EducationNotice";
import { loadCbdIndex, readCbdProgress, type CbdIndex } from "@/lib/cbd";
import { QUESTION_TASKS, matchesTask } from "@/lib/questionTasks";
import type { Item } from "@/lib/examStudio";
import { CbdPlayer } from "@/components/studio/CbdPlayer";

export const Route = createFileRoute("/exam-studio_/pesci")({
  validateSearch: (s: Record<string, unknown>): { task?: string } => (typeof s["task"] === "string" && s["task"] ? { task: s["task"] } : {}),
  head: () => ({ meta: [
    { title: "PESCI practice interviews – GP Atlas Exam Studio" },
    { name: "description", content: "100 PESCI practice scenarios for IMGs: 3 minutes reading, 10 minutes interview, examiner prompts, model answers and marking." },
    { property: "og:title", content: "PESCI practice interviews – GP Atlas Exam Studio" },
    { property: "og:description", content: "100 PESCI practice scenarios with examiner prompts and marking." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <ExamLock><PesciPage /></ExamLock>,
});

function PesciPage() {
  const [idx, setIdx] = useState<CbdIndex | null>(null);
  const [err, setErr] = useState(false);
  const [area, setArea] = useState("");
  const [q, setQ] = useState("");
  const task = Route.useSearch().task ?? "all";
  const nav = Route.useNavigate();
  const asItem = (i: { id: string; qs?: string[] }) => ({ sid: i.id, level: "Moderate", qs: i.qs ?? [] }) as unknown as Item;
  const [open, setOpen] = useState<string | null>(null);
  const [done, setDone] = useState<Record<string, { score: number }>>({});
  useEffect(() => { loadCbdIndex("pesci").then(setIdx).catch(() => setErr(true)); setDone(readCbdProgress()); }, [open]);
  const areas = useMemo(() => [...new Set((idx?.items ?? []).map((i) => i.area))], [idx]);
  const list = (idx?.items ?? []).filter((i) => matchesTask(asItem(i), task) && (!area || i.area === area) && (!q || i.area.toLowerCase().includes(q.toLowerCase()) || String(i.num).padStart(3, "0").includes(q)));
  if (open) return <CbdPlayer bank="pesci" id={open} onExit={() => setOpen(null)} />;
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link to="/exam-studio" className="text-sm underline">← Exam Studio</Link>
      <h1 className="studio-heading mt-2 font-display text-3xl font-bold">PESCI practice interviews</h1>
            <EducationNotice />
      <p className="mt-2 text-sm">Practice for the RACGP Pre-Employment Structured Clinical Interview. The real interview has five scenarios: 3 minutes reading and 10 minutes with the panel for each. Answer each examiner question in turn, use prompts or exam material only if you need them, then submit for marking, model answers and a case summary. For a mock interview, do five cases in a row. Practice cases only, not past exam questions.</p>
      {err && <p role="alert" className="mt-4 text-destructive">The CBD cases could not load. Please refresh.</p>}
      {!idx && !err && <p className="mt-4 text-muted-foreground">Loading cases…</p>}
      {idx && <>
        <div className="mt-4 flex flex-wrap items-end gap-3 text-sm">
          <label className="grid min-w-0 max-w-full gap-1">Question type / task<select value={task} onChange={(e) => void nav({ to: ".", search: e.target.value === "all" ? {} : { task: e.target.value } })} className="w-full max-w-[calc(100vw-2rem)] rounded border bg-card px-2 py-1"><option value="all">All tasks ({idx.count})</option>{QUESTION_TASKS.map(([id, label]) => { const n = idx.items.filter((x) => matchesTask(asItem(x), id)).length; return <option key={id} value={id} disabled={!n}>{label} ({n})</option>; })}</select></label>
          <label className="grid min-w-0 max-w-full gap-1">Section<select value={area} onChange={(e) => setArea(e.target.value)} className="w-full max-w-[calc(100vw-2rem)] rounded border bg-card px-2 py-1"><option value="">All sections ({idx.count})</option>{areas.map((a) => <option key={a}>{a}</option>)}</select></label>
          <label className="grid gap-1">Search<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Area or case number" className="rounded border bg-card px-2 py-1" /></label>
          <span className="text-muted-foreground">{list.length} cases</span>
        </div>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {list.map((i) => (
            <li key={i.id}><button onClick={() => setOpen(i.id)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg border bg-card p-3 text-left hover:border-primary">
              <span className="min-w-0"><b>PESCI {String(i.num).padStart(3, "0")}</b><span className="block truncate text-xs text-muted-foreground">{i.area} · {i.tasks} questions · {i.tasks >= 6 ? 15 : 13} min</span></span>
              {done[i.id] ? <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold">{done[i.id]!.score}%</span> : <span className="shrink-0 text-xs text-muted-foreground">Start →</span>}
            </button></li>
          ))}
        </ul>
      </>}
    </main>
  );
}

