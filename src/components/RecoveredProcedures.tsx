import { useState, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { PART4_CHAPTERS, part4Placement } from "@/lib/procedureCatalogue";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { hiddenSheet } from "@/lib/hiddenSheets";
type Entry = { n: number; title: string; chunk: string };
/** Exact title matches only: original drafts remain available, distinct variants are not discarded. */
const currentVersion: Record<number,string> = {
  "217": "procedure-006-paediatric-lumbar-puncture",
  "325": "comp-325-retrocalcaneal-bursa-injection",
  "326": "comp-326-plantar-fascia-injection",
  "327": "comp-327-mortons-neuroma-injection",
  "328": "comp-328-first-mtp-joint-aspiration-injection",
  "329": "comp-329-trigger-thumb-injection",
  "330": "comp-330-fcr-tenosynovitis-injection",
  "331": "comp-331-stt-joint-injection",
  "332": "comp-332-thumb-cmc-joint-injection",
  "333": "comp-333-radiocarpal-aspiration-injection",
  "334": "comp-334-druj-injection"
};
type Draft = { n: number; title: string; body_md: string; review: string };
export function RecoveredProcedures() {
  const [items, setItems] = useState<Entry[] | null>(null);
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(50);
  const [category, setCategory] = useState("");
  const [subchapter, setSubchapter] = useState("");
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
  const filtered = (items ?? []).filter(e => { const p=part4Placement(e.title); return (e.n+" "+e.title).toLowerCase().includes(q.trim().toLowerCase()) && (!category || p.chapter===category) && (!subchapter || p.sub===Number(subchapter)); });
  const selected = PART4_CHAPTERS.find(c=>c.id===category);
  return <section id="recovered-compendium" className="mt-8 rounded-md border p-4">
    <h2 className="font-display text-xl font-bold">Original 700-procedure compendium · review library</h2>
    <p className="mt-1 text-sm text-muted-foreground">Original numbers preserved. Historical drafts, not additional verified procedures; overlaps require reconciliation with the main atlas.</p>
    {!items && <button type="button" disabled={busy} onClick={load} className="mt-3 rounded border px-3 py-2 text-sm font-semibold">{busy ? "Loading…" : "Open recovered catalogue"}</button>}
    {items && <><input value={q} onChange={e => {setQ(e.target.value);setLimit(50);}} placeholder="Search original number or procedure" aria-label="Search recovered procedures" className="mt-3 w-full rounded border bg-background px-3 py-2"/><div className="mt-3 grid gap-2 sm:grid-cols-2"><label className="text-sm">Category<select className="mt-1 block w-full rounded border bg-background p-2" value={category} onChange={e=>{setCategory(e.target.value);setSubchapter("");setLimit(50)}}><option value="">All categories</option>{PART4_CHAPTERS.map((c,i)=><option key={c.id} value={c.id}>4.{i+1} {c.label}</option>)}</select></label>{selected&&<label className="text-sm">Subchapter<select className="mt-1 block w-full rounded border bg-background p-2" value={subchapter} onChange={e=>{setSubchapter(e.target.value);setLimit(50)}}><option value="">All subchapters</option>{selected.sub.map((label,i)=><option key={label} value={i}>{label}</option>)}</select></label>}</div><p className="my-2 text-sm">{filtered.length} of {items.length} recovered records</p><ul className="space-y-1">{filtered.slice(0,limit).map(e => <li key={e.n} className="flex items-baseline gap-2 border-b p-2 text-sm"><span className="font-mono text-xs">{e.n}</span><button type="button" disabled={busy} onClick={()=>open(e)} className="flex-1 text-left hover:underline">{e.title}</button>{currentVersion[e.n]&&<Link to="/procedures/$slug" params={{slug:currentVersion[e.n]!}} className="shrink-0 text-xs font-semibold underline">Atlas sheet</Link>}</li>)}</ul>{filtered.length>limit && <button type="button" onClick={()=>setLimit(n=>n+50)} className="mt-3 rounded border px-3 py-2 text-sm">Show next 50</button>}</>}
    {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
    {draft && <article ref={reader} className="mt-4 rounded border p-4 text-sm"><button type="button" onClick={()=>setDraft(null)} className="float-right underline">Close draft</button><h3 className="font-bold">Procedure {draft.n}: {draft.title}</h3><p className="my-2 font-semibold text-destructive">{draft.review} Do not use as patient-care guidance.</p><div className="atlas-md space-y-2 overflow-x-auto"><ReactMarkdown remarkPlugins={[remarkGfm]}>{draft.body_md}</ReactMarkdown></div></article>}
  </section>;
}
