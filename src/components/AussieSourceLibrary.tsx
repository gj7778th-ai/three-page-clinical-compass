import { useState, useRef } from "react";
import { Link } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { hiddenSheet } from "@/lib/hiddenSheets";
import { useShowProcedures } from "@/lib/devPreview";
type Item = { n: number; title: string; volume: number; specialty: string; canonical: string | null; group: number; key: string };
type Draft = { number: number; title: string; volume: number; body_md: string; checklist: string[]; review: string };
export function AussieSourceLibrary({ targetSlug }: { targetSlug?: string } = {}) {
  const [items,setItems]=useState<Item[]|null>(null);
  const [q,setQ]=useState("");
  const [draft,setDraft]=useState<Draft|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const reader=useRef<HTMLElement|null>(null);
  const show=useShowProcedures();
  async function load() {
    setBusy(true); setError("");
    const data=await hiddenSheet<Item[]>("procedure-atlas","aussie-source-index");
    if(data?.length===61) setItems(targetSlug ? data.filter(e=>e.canonical===targetSlug) : data);
    else setError("Source review library unavailable to this account or private bundle not refreshed.");
    setBusy(false);
  }
  async function open(e:Item) {
    setBusy(true); setError(""); setDraft(null);
    const d=await hiddenSheet<Draft>("procedure-atlas",e.key);
    if(d) { setDraft(d); requestAnimationFrame(()=>reader.current?.scrollIntoView({behavior:"smooth",block:"start"})); }
    else setError("Unable to load source chapter.");
    setBusy(false);
  }
  if(!show) return null;
  const filtered=(items??[]).filter(e=>(e.n+" "+e.title+" "+e.specialty).toLowerCase().includes(q.trim().toLowerCase()));
  return <section className="mt-6 rounded-md border p-4">
    <h2 className="font-display text-xl font-bold">{targetSlug ? "Related Aussie Procedure Atlas source drafts" : "Aussie Procedure Atlas · 61 recovered chapters"}</h2>
    <p className="text-sm text-muted-foreground">Original source text and checklists retained for owner/editor reconciliation. Not additional verified procedures; overlaps link to main sheets.</p>
    {!items && <button type="button" disabled={busy} onClick={load} className="mt-3 rounded border px-3 py-2 text-sm font-semibold">{busy?"Loading…":"Open source review chapters"}</button>}
    {items && <>{!targetSlug && <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search chapter number, topic or specialty" aria-label="Search source chapters" className="mt-3 w-full rounded border bg-background px-3 py-2"/>}<p className="my-2 text-sm">{filtered.length} source chapters</p>
      <ul className="space-y-1">{filtered.map(e=><li key={e.n} className="flex flex-wrap items-baseline gap-2 border-b p-2 text-sm"><span className="font-mono text-xs">AUS {e.n}</span><button type="button" disabled={busy} onClick={()=>open(e)} className="flex-1 text-left hover:underline">{e.title}</button>{!targetSlug && e.canonical && <Link to="/procedures/$slug" params={{slug:e.canonical}} className="text-xs underline">Related main sheet</Link>}{!e.canonical && e.group!==e.n && <span className="text-xs text-muted-foreground">Related to AUS {e.group}</span>}{!e.canonical && e.group===e.n && <span className="text-xs text-muted-foreground">Awaiting reconciliation</span>}</li>)}</ul></>}
    {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
    {draft && <article ref={reader} className="mt-4 rounded border p-4 text-sm"><button type="button" onClick={()=>setDraft(null)} className="float-right underline">Close draft</button><h3 className="font-bold">Volume {draft.volume} · Chapter {draft.number}: {draft.title}</h3><p className="my-2 font-semibold text-destructive">{draft.review}</p><div className="atlas-md space-y-2 overflow-x-auto"><ReactMarkdown remarkPlugins={[remarkGfm]}>{draft.body_md}</ReactMarkdown></div>{draft.checklist.length>0 && <><h4 className="mt-4 font-bold">Original competency checklist (review pending)</h4><ul className="list-disc pl-5">{draft.checklist.map((x,i)=><li key={i}>{x}</li>)}</ul></>}</article>}
  </section>;
}
