import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { StationWorkstation } from "@/components/StationWorkstation";
import type { Item } from "@/lib/examStudio";

export const Route = createFileRoute("/exam-studio_/fps")({
  head: () => ({ meta: [{ title: "FPS Practice Stations – Focused Psychological Strategies" }, { name: "description", content: "Five step-by-step Focused Psychological Strategies consultation stations with timer, patient prompts and marking checklist." }] }),
  component: FpsStations,
});

type Station = Record<string, unknown> & { id: string; title: string; brief: string; model_answer_brief: string };

function FpsStations() {
  const [list, setList] = useState<Station[] | null>(null);
  const [err, setErr] = useState(false);
  const [sel, setSel] = useState(0);
  useEffect(() => { fetch("/exam-studio/fps-stations.json").then((r) => r.json()).then(setList).catch(() => setErr(true)); }, []);
  const s = list?.[sel];
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Link to="/ref/$slug" params={{ slug: "fps" }} className="text-sm text-muted-foreground hover:underline">← Focused Psychological Strategies</Link>
      <h1 className="sheet-title mt-2 text-3xl">FPS Practice Stations</h1>
      <p className="mb-4 text-sm text-muted-foreground">Focused Psychological Strategies consultations in CCE / StAMPS style. Start the timer, reveal the patient's responses step by step, type your approach, then submit to see the checklist and model consultation. <b>AI-drafted, unreviewed.</b></p>
      {err && <p role="alert" className="text-destructive">Could not load the stations. Please reload.</p>}
      {!list && !err && <p>Loading stations…</p>}
      {list && (
        <div className="mb-4 flex flex-wrap gap-2">
          {list.map((x, i) => <button key={x.id} onClick={() => setSel(i)} aria-pressed={i === sel} className={`rounded-md border px-3 py-2 text-sm ${i === sel ? "border-primary bg-secondary font-semibold" : "bg-card"}`}>{i + 1}. {x.title}</button>)}
        </div>)}
      {s && (
        <section key={s.id} className="rounded-md border bg-card p-4">
          <h2 className="text-xl font-bold">Station {sel + 1}: {s.title}</h2>
          <p className="mt-2"><b>Brief:</b> {s.brief}</p>
          <StationWorkstation it={{ ...s, sid: s.id, level: "Difficult" } as Item} fmt="cce" />
          <details className="mt-4 rounded-md border p-3">
            <summary className="cursor-pointer font-semibold">Model consultation, stage by stage (open after you submit)</summary>
            <div className="mt-2 whitespace-pre-line text-sm">{s.model_answer_brief}</div>
          </details>
        </section>)}
    </main>
  );
}
