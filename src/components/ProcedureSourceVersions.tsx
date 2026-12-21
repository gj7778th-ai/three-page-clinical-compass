import {useState,useEffect} from "react";
import {Link} from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {PictureEditor} from "@/components/PictureEditor";
import {hiddenSheet} from "@/lib/hiddenSheets";
import type {AtlasEntry,AtlasSheet} from "@/lib/procedureAtlas";
import {collectProcedurePlates,additionalSourceSections,type SourcePlate} from "@/lib/procedureSourceCompare";

export function ProcedurePlate({plate,page}:{plate:SourcePlate;page:string}) {
  return <figure className="rounded-lg border bg-card p-3">
    <a href={plate.url} target="_blank" rel="noopener noreferrer" aria-label="Enlarge illustration"><img src={plate.url} alt={plate.captions[0]??"Procedure illustration"} loading="lazy" className="w-full rounded border bg-white object-contain"/></a>
    <PictureEditor url={plate.url} page={page}/>
    <figcaption className="mt-2 text-sm">{plate.captions.map(c=><p key={c}>{c}</p>)}<p className="mt-1 text-xs text-muted-foreground">Source: {plate.sourceCodes.join(" · ")}{plate.unverified?" · Illustration not verified":""}</p></figcaption>
  </figure>;
}

/** Alternate clinical narratives stay source-attributed, not blended into a new protocol. */
export function ProcedureSourceVersions({primary,sources}:{primary:AtlasSheet;sources:readonly AtlasEntry[]}) {
  const [loaded,setLoaded]=useState<AtlasSheet[]|null>(null);
  const [busy,setBusy]=useState(false);
  const [errors,setErrors]=useState<string[]>([]);
  useEffect(()=>{setLoaded(null);setErrors([]);},[primary.slug]);
  async function compare(){
    setBusy(true);setErrors([]);
    const results=await Promise.allSettled(sources.map(x=>hiddenSheet<AtlasSheet>("procedure-atlas",x.slug)));
    const data:AtlasSheet[]=[],missing:string[]=[];
    results.forEach((r,i)=>{
      if(r.status==="fulfilled"&&r.value&&Array.isArray(r.value.sections)&&!r.value.aliasOf)data.push(r.value);
      else missing.push(sources[i]!.code+" "+sources[i]!.title);
    });
    setLoaded(data);setErrors(missing);setBusy(false);
  }
  const existing=new Set(collectProcedurePlates([primary]).map(p=>p.url));
  const additional=collectProcedurePlates(loaded??[]).filter(p=>!existing.has(p.url));
  if(!sources.length)return null;
  return <details className="mt-4 rounded-lg border bg-card p-4">
    <summary className="cursor-pointer font-semibold">Supplementary / archived source material & illustrations ({sources.length})</summary>
    <p className="mt-2 text-sm text-muted-foreground">Use the main procedure chapter as the starting point. Supplementary sources can contain historical instructions, different age groups or conflicting recommendations; they are not interchangeable current protocols. Distinct illustrations are retained for review.</p>
    <ul className="mt-2 space-y-1 text-sm">{sources.map(x=><li key={x.slug}><Link className="underline" to="/procedures/$slug" params={{slug:x.slug}}>{x.code} · {x.title}</Link></li>)}</ul>
    <button disabled={busy} onClick={compare} type="button" className="mt-3 rounded border px-3 py-2 text-sm font-semibold">{busy?"Loading sources…":loaded?"Reload source comparison":"Show supplementary sources and images"}</button>
    {errors.length>0&&<p role="alert" className="mt-2 text-sm text-destructive">Unable to load: {errors.join("; ")}. Original links remain above.</p>}
    {loaded&&<>
      {additional.length>0&&<div className="mt-4 space-y-3"><h2 className="font-semibold">Additional distinct illustrations</h2>{additional.map(plate=><ProcedurePlate key={plate.url} plate={plate} page={`/procedures/${plate.sourceSlugs[0]??primary.slug}`}/>)}</div>}
      <div className="mt-4 space-y-3">{loaded.map(s=>{
        const sections=additionalSourceSections(primary,s);
        return <details key={s.slug} className="rounded border p-3"><summary className="cursor-pointer text-sm font-semibold">{s.code} · {s.title}</summary>
        {sections.length!==s.sections.length&&<p className="mt-2 text-xs text-muted-foreground">{s.sections.length-sections.length} identical section(s) already appear in the current sheet.</p>}
        {sections.map((section,i)=><section key={i} className="mt-3 rounded border p-3"><h3 className="font-semibold">{section.heading}</h3><div className="atlas-md mt-2 space-y-2 overflow-x-auto"><ReactMarkdown remarkPlugins={[remarkGfm]}>{section.md}</ReactMarkdown></div></section>)}
        {s.checklist?.length>0&&<div className="mt-3"><h3 className="font-semibold">Original checklist</h3><ul className="list-disc space-y-1 pl-5">{s.checklist.map((x,i)=><li key={i}>{x}</li>)}</ul></div>}
        </details>;
      })}</div>
    </>}
  </details>;
}
