import { useState, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { hiddenSheet } from "@/lib/hiddenSheets";
type Entry = { n: number; title: string; chunk: string };
type Draft = { n: number; title: string; body_md: string; review: string };
export function RecoveredProcedures() {
  const [items, setItems] = useState<Entry[] | null>(null);
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(50);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const reader = useRef<HTMLElement | null>(null);
  async function load() {
    setBusy(true); setError("");
    const [a,b] = await Promise.all([hiddenSheet<Entry[]>("procedure-atlas", "compendium-index-a"),hiddenSheet<Entry[]>("procedure-atlas", "compendium-index-b")]);
    if (a && b && a.length+b.length===700) setItems([...a,...b]); else setError("Recovery bundle is unavailable. Owner/editor access and a refreshed private bundle are required.");
    setBusy(false);
  }
  async function open(e: Entry) {
    setBusy(true); setError(""); setDraft(null);
    const data = await hiddenSheet<Record<string, Draft>>("procedure-atlas", e.chunk);
    const d = data?.[String(e.n)];
    if (d) { setDraft(d); requestAnimationFrame(()=>reader.current?.scrollIntoView({behavior:"smooth",block:"start"})); } else setError("Unable to load the recovered draft.");
    setBusy(false);
  }
  const filtered = (items ?? []).filter(e => (e.n + " " + e.title).toLowerCase().includes(q.trim().toLowerCase()));
  return <section id="recovered-compendium" className="mt-8 rounded-md border p-4">
    <h2 className="font-display text-xl font-bold">Original 700-procedure compendium · review library</h2>
    <p className="mt-1 text-sm text-muted-foreground">Original numbers preserved. Historical drafts, not additional verified procedures; overlaps require reconciliation with the main atlas.</p>
    {!items && <button type="button" disabled={busy} onClick={load} className="mt-3 rounded border px-3 py-2 text-sm font-semibold">{busy ? "Loading…" : "Open recovered catalogue"}</button>}
    {items && <><input value={q} onChange={e => {setQ(e.target.value);setLimit(50);}} placeholder="Search original number or procedure" aria-label="Search recovered procedures" className="mt-3 w-full rounded border bg-background px-3 py-2"/><p className="my-2 text-sm">{filtered.length} of {items.length} recovered records</p><ul className="space-y-1">{filtered.slice(0,limit).map(e => <li key={e.n} className="flex items-baseline gap-2 border-b p-2 text-sm"><span className="font-mono text-xs">{e.n}</span><button type="button" disabled={busy} onClick={()=>open(e)} className="flex-1 text-left hover:underline">{e.title}</button></li>)}</ul>{filtered.length>limit && <button type="button" onClick={()=>setLimit(n=>n+50)} className="mt-3 rounded border px-3 py-2 text-sm">Show next 50</button>}</>}
    {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
    {draft && <article ref={reader} className="mt-4 rounded border p-4 text-sm"><button type="button" onClick={()=>setDraft(null)} className="float-right underline">Close draft</button><h3 className="font-bold">Procedure {draft.n}: {draft.title}</h3><p className="my-2 font-semibold text-destructive">{draft.review} Do not use as patient-care guidance.</p><div className="atlas-md space-y-2 overflow-x-auto"><ReactMarkdown remarkPlugins={[remarkGfm]}>{draft.body_md}</ReactMarkdown></div></article>}
  </section>;
}
