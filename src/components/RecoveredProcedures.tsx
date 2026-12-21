import { useState, useRef, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { PART4_CHAPTERS, type ProcedureGroup } from "@/lib/procedureCatalogue";
import { recoveryTopics, matchesRecoveryTopic, type RecoveredEntry } from "@/lib/recoveryProcedureLinks";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { hiddenSheet } from "@/lib/hiddenSheets";

type Draft = { n: number; title: string; body_md: string; review: string };
export function RecoveredProcedures({catalogue=[]}:{catalogue?:readonly ProcedureGroup[]}) {
  const [items, setItems] = useState<RecoveredEntry[] | null>(null);
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(30);
  const [category, setCategory] = useState("");
  const [subchapter, setSubchapter] = useState("");
  const [linkFilter,setLinkFilter] = useState<"all"|"linked"|"unlinked">("all");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const reader = useRef<HTMLElement | null>(null);
  const topics=useMemo(()=>recoveryTopics(items??[],catalogue),[items,catalogue]);
  async function load() {
    setBusy(true);setError("");
    try {
      const [a,b]=await Promise.all([hiddenSheet<RecoveredEntry[]>("procedure-atlas","compendium-index-a"),hiddenSheet<RecoveredEntry[]>("procedure-atlas","compendium-index-b")]);
      if(a&&b&&a.length+b.length===700)setItems([...a,...b]);else setError("Recovery bundle is unavailable. Owner/editor access and a refreshed private bundle are required.");
    }catch{setError("Unable to load the recovered catalogue.");}finally{setBusy(false);}
  }
  async function open(e:RecoveredEntry) {
    setBusy(true);setError("");setDraft(null);
    try{
      const data=await hiddenSheet<Record<string,Draft>>("procedure-atlas",e.chunk);
      const d=data?.[String(e.n)];
      if(d){setDraft(d);requestAnimationFrame(()=>reader.current?.scrollIntoView({behavior:"smooth",block:"start"}));}
      else setError("Unable to load the recovered draft.");
    }catch{setError("Unable to load the recovered draft.");}finally{setBusy(false);}
  }
  const filtered=topics.filter(t=>matchesRecoveryTopic(t,q)&&(!category||t.placement.chapter===category)&&(!subchapter||t.placement.sub===Number(subchapter))&&(linkFilter==="all"||(linkFilter==="linked"?!!t.atlasSlug:!t.atlasSlug)));
  const selected=PART4_CHAPTERS.find(c=>c.id===category);
  const linkedRecords=topics.filter(t=>t.atlasSlug).reduce((n,t)=>n+t.items.length,0);
  return <section id="recovered-compendium" className="mt-6 rounded-lg border p-4">
    <h2 className="font-display text-xl font-bold">Historical procedure drafts · review library</h2>
    <p className="mt-1 text-sm text-muted-foreground">Original drafts and numbers are preserved. Related current topics and variants are grouped for review; these drafts are not a verified clinical protocol.</p>
    {!items&&<button type="button" disabled={busy} onClick={load} className="mt-3 rounded border px-3 py-2 text-sm font-semibold">{busy?"Loading…":"Open recovered catalogue"}</button>}
    {items&&<>
      <div className="my-3 flex flex-wrap gap-2 text-sm"><span className="rounded-md border px-3 py-2"><b>{items.length}</b> original records</span><span className="rounded-md border px-3 py-2"><b>{topics.length}</b> topic groups</span><span className="rounded-md border px-3 py-2"><b>{linkedRecords}</b> linked to current Atlas</span></div>
      <input value={q} onChange={e=>{setQ(e.target.value);setLimit(30)}} placeholder="Search original number, topic or technique" aria-label="Search recovered procedures" className="mt-3 w-full rounded border bg-background px-3 py-2"/>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <label className="text-sm">Category<select className="mt-1 block w-full rounded border bg-background p-2" value={category} onChange={e=>{setCategory(e.target.value);setSubchapter("");setLimit(30)}}><option value="">All categories</option>{PART4_CHAPTERS.map((c,i)=><option key={c.id} value={c.id}>4.{i+1} {c.label}</option>)}</select></label>
        {selected&&<label className="text-sm">Subchapter<select className="mt-1 block w-full rounded border bg-background p-2" value={subchapter} onChange={e=>{setSubchapter(e.target.value);setLimit(30)}}><option value="">All subchapters</option>{selected.sub.map((label,i)=><option key={label} value={i}>{label}</option>)}</select></label>}
        <label className="text-sm">Current Atlas link<select className="mt-1 block w-full rounded border bg-background p-2" value={linkFilter} onChange={e=>{setLinkFilter(e.target.value as typeof linkFilter);setLimit(30)}}><option value="all">All historical topics</option><option value="linked">Related current topic identified</option><option value="unlinked">No current topic linked — needs reconciliation</option></select></label>
      </div>
      <p className="my-3 text-sm" aria-live="polite">{filtered.length} topic groups · {filtered.reduce((n,t)=>n+t.items.length,0)} original records</p>
      <ul className="space-y-2">
        {filtered.slice(0,limit).map(t=><li key={t.key} className="rounded-md border bg-card p-3 text-sm">
          <div className="flex items-start gap-2"><div className="flex-1 font-semibold">{t.title} <span className="ml-1 text-xs font-normal text-muted-foreground">({t.items.length} {t.items.length===1?"draft":"drafts"})</span></div>{t.atlasSlug&&<Link to="/procedures/$slug" params={{slug:t.atlasSlug}} className="shrink-0 text-xs font-semibold underline">Current Atlas topic</Link>}</div>
          <details open={q.trim()?true:undefined} className="mt-2"><summary className="cursor-pointer text-xs text-muted-foreground">Original drafts and named variants</summary><ul className="mt-2 space-y-1">{t.items.map(e=><li key={e.n} className="flex items-baseline gap-2 border-b p-2 last:border-0"><span className="font-mono text-xs text-muted-foreground">{e.n}</span><button disabled={busy} type="button" onClick={()=>open(e)} className="flex-1 text-left hover:underline">{e.title}</button></li>)}</ul></details>
        </li>)}
      </ul>
      {!filtered.length&&<p className="text-sm text-muted-foreground">No historical topics match.</p>}
      {filtered.length>limit&&<button type="button" onClick={()=>setLimit(n=>n+30)} className="mt-3 rounded border px-3 py-2 text-sm">Show next 30 topic groups</button>}
    </>}
    {error&&<p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
    {draft&&<article ref={reader} className="mt-4 rounded border p-4 text-sm"><button type="button" onClick={()=>setDraft(null)} className="float-right underline">Close draft</button><h3 className="font-bold">Procedure {draft.n}: {draft.title}</h3><p className="my-2 font-semibold text-destructive">{draft.review} Do not use as patient-care guidance.</p><div className="atlas-md space-y-2 overflow-x-auto"><ReactMarkdown remarkPlugins={[remarkGfm]}>{draft.body_md}</ReactMarkdown></div></article>}
  </section>;
}
