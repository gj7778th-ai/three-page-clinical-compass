import { useEffect, useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { EducationNotice } from '@/components/EducationNotice';
type Item = { id:string; format:'soo'|'samp'; title:string; scenario:string; instructions?:string; patientOpening?:string; patientScript?:string[]; prompts?:string[]; examinerNarrative?:string; checklist?:string[]; task?:string; options?:string[]; answerCount?:number; correctIndices?:number[]; explanation?:string; warning?:string; source?:{format:string;sid:string;part?:number} };
type Bank = { counts:{soo:number;samp:number;total:number}; warning:string; items:Item[] };
export function SooSampPractice() {
 const [bank,setBank]=useState<Bank|null>(null),[error,setError]=useState(false);
 const [format,setFormat]=useState<'soo'|'samp'>('soo'),[index,setIndex]=useState(0);
 useEffect(()=>{let active=true;fetch('/exam-studio/soo-samp-practice.json').then(r=>{if(!r.ok)throw new Error('Unavailable');return r.json() as Promise<Bank>}).then(v=>{if(active)setBank(v)}).catch(()=>{if(active)setError(true)});return()=>{active=false}},[]);
 const items=useMemo(()=>bank?.items.filter(x=>x.format===format)??[],[bank,format]);
 const item=items[index];
 useEffect(()=>{setIndex(0)},[format]);
 return <main className="mx-auto max-w-5xl space-y-4 px-4 py-8">
  <Link to="/exam-studio" className="font-semibold text-primary underline">← Exam Studio</Link>
  <h1 className="font-display text-3xl font-bold">SOO and SAMP practice</h1>
  <p className="text-sm">A separate practice bank adapted from CCE, OSCE, CBD and StAMPS source material. The original source banks remain unchanged.</p>
  <EducationNotice/>
  {error&&<p role="alert" className="rounded-md bg-destructive/10 p-3 text-destructive">The practice bank could not load. Please refresh.</p>}
  {!bank&&!error&&<p>Loading practice bank…</p>}
  {bank&&<>
   <p role="note" className="rounded-md border-l-4 border-sec-red bg-card p-3 text-sm">{bank.warning}</p>
   <div role="tablist" aria-label="Practice format" className="flex flex-wrap gap-2">
    <button role="tab" aria-selected={format==='soo'} onClick={()=>setFormat('soo')} className={'rounded-md border px-4 py-2 font-semibold '+(format==='soo'?'bg-primary text-primary-foreground':'')}>SOO cases ({bank.counts.soo})</button>
    <button role="tab" aria-selected={format==='samp'} onClick={()=>setFormat('samp')} className={'rounded-md border px-4 py-2 font-semibold '+(format==='samp'?'bg-primary text-primary-foreground':'')}>SAMP questions ({bank.counts.samp})</button>
   </div>
   <label className="block text-sm font-semibold">Practice item
    <select value={index} onChange={e=>setIndex(Number(e.target.value))} className="ml-2 max-w-full rounded-md border bg-card p-2">{items.map((x,i)=><option key={x.id} value={i}>{i+1}. {x.id}</option>)}</select>
   </label>
   {item&&<PracticeItem key={item.id} item={item}/>}
   <div className="flex items-center justify-between gap-2"><button disabled={index===0} onClick={()=>setIndex(i=>i-1)} className="rounded-md border px-4 py-2 disabled:opacity-40">← Previous</button><span className="text-sm text-muted-foreground">{index+1} of {items.length}</span><button disabled={index>=items.length-1} onClick={()=>setIndex(i=>i+1)} className="rounded-md border px-4 py-2 disabled:opacity-40">Next →</button></div>
  </>}
 </main>;
}
function PracticeItem({item}:{item:Item}) {
 const [examiner,setExaminer]=useState(false),[answer,setAnswer]=useState(''),[picked,setPicked]=useState<number[]>([]),[submitted,setSubmitted]=useState(false);
 const keys=item.correctIndices??[],limit=item.answerCount??0;
 const score=picked.length>limit||!keys.length?0:picked.filter(i=>keys.includes(i)).length/keys.length;
 return <article className="space-y-4 rounded-lg border bg-card p-4">
  <div className="flex flex-wrap items-start justify-between gap-2"><h2 className="text-xl font-bold">{examiner||submitted?item.title:item.id}</h2>{item.source&&<span className="text-xs text-muted-foreground">Source: {item.source.format.toUpperCase()} · {item.source.sid}{item.source.part?' · Part '+item.source.part:''}</span>}</div>
  <section className="space-y-2"><h3 className="font-semibold">Case scenario</h3><p className="whitespace-pre-line text-sm">{item.scenario}</p></section>
  {item.format==='soo'?<>
   <section className="space-y-2"><h3 className="font-semibold">Candidate instructions</h3><p className="whitespace-pre-line text-sm">{item.instructions}</p>{item.patientOpening&&<p className="rounded-md bg-secondary p-3 text-sm"><b>Patient opening:</b> {item.patientOpening}</p>}
   </section>
   <label className="block text-sm font-semibold">Your consultation approach<textarea value={answer} onChange={e=>setAnswer(e.target.value)} rows={8} className="mt-1 w-full rounded-md border bg-background p-3 font-normal" placeholder="Structure your consultation, reasoning, management and safety-netting…"/></label>
   <button onClick={()=>setExaminer(v=>!v)} className="rounded-md border px-3 py-2 text-sm">{examiner?'Hide examiner material':'Show examiner material'}</button>
   {examiner&&<section className="space-y-3 rounded-md border bg-secondary p-3"><h3 className="font-bold">Examiner narrative / source-derived model</h3><p className="whitespace-pre-line text-sm">{item.examinerNarrative||'No examiner narrative supplied.'}</p>{!!item.patientScript?.length&&<><h4 className="font-semibold text-sm">Patient / consultation prompts</h4><ul className="list-disc space-y-1 pl-5 text-sm">{item.patientScript.map((v,i)=><li key={i}>{v}</li>)}</ul></>}{!!item.prompts?.length&&<><h4 className="font-semibold text-sm">Additional prompts</h4><ol className="list-decimal space-y-1 pl-5 text-sm">{item.prompts.map((v,i)=><li key={i}>{v}</li>)}</ol></>}<h4 className="font-semibold">Checklist</h4><ul className="list-disc space-y-1 pl-5 text-sm">{(item.checklist??[]).map((v,i)=><li key={i}>{v}</li>)}</ul></section>}
  </>:<>
   <p className="font-semibold">{item.task}</p><p className="text-sm text-muted-foreground">Select {limit} answer(s). Practice scoring uses the retained source answer key.</p>
   <fieldset disabled={submitted} className="space-y-2"><legend className="sr-only">Answer options</legend>{(item.options??[]).map((v,i)=><label key={i} className="flex items-start gap-2 rounded-md border p-3 text-sm"><input type="checkbox" checked={picked.includes(i)} onChange={()=>setPicked(old=>old.includes(i)?old.filter(n=>n!==i):[...old,i])} className="mt-1"/><span>{v}</span></label>)}</fieldset>
   <button disabled={submitted||picked.length===0} onClick={()=>setSubmitted(true)} className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-40">Submit answer</button>
   {submitted&&<section className="space-y-2 rounded-md border bg-secondary p-3" aria-live="polite"><h3 className="font-bold">Practice feedback</h3><p>Score: {Math.round(score*100)}%{picked.length>limit?' (too many options selected)':''}</p><p className="text-sm"><b>Correct answer(s):</b> {keys.map(i=>item.options?.[i]).filter(Boolean).join('; ')}</p><p className="whitespace-pre-line text-sm">{item.explanation}</p><button onClick={()=>{setPicked([]);setSubmitted(false)}} className="rounded-md border px-3 py-2 text-sm">Try again</button></section>}
  </>}
  {item.warning&&<p className="text-xs text-muted-foreground">{item.warning}</p>}
 </article>;
}
