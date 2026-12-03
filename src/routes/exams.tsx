import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ExamPreparationGuides } from "../components/ExamPreparationGuides";
import { EXAMS, SPECIALTIES, selectSources, examGuidance, type College, type Exam } from "../lib/examStudio";
export const Route=createFileRoute("/exams")({component:ExamStudio});
function ExamStudio(){
 const [college,setCollege]=useState<College>("RACGP");
 const [exam,setExam]=useState<Exam>("CCE");
 const [specialty,setSpecialty]=useState("All specialties");
 const [quantity,setQuantity]=useState(9);
 const [seed,setSeed]=useState(0);
 const [generated,setGenerated]=useState(false);
 const rows=useMemo(()=>generated?selectSources(specialty,quantity,seed):[],[generated,specialty,quantity,seed]);
 const changeCollege=(v:College)=>{setCollege(v);setExam(EXAMS[v][0]);setGenerated(false)};
 const exportPlan=()=>{const data={college,exam,specialty,quantity,formatGuidance:examGuidance(exam),sources:rows,notice:"Blueprint only. Clinical questions, answers, citations and marking require verified source content and a secure AI backend."};const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="gp-atlas-exam-blueprint.json";a.click();URL.revokeObjectURL(url)};
 return <main className="mx-auto max-w-5xl p-6 space-y-6">
  <header><h1 className="text-3xl font-bold">GP Atlas — Exam Studio</h1><p className="text-muted-foreground">Plan examinations directly from your existing presentation and condition indexes.</p></header>
  <div className="rounded-xl border p-5 grid gap-4 md:grid-cols-2">
   <label className="grid gap-1">College<select className="border rounded p-2 bg-background" value={college} onChange={e=>changeCollege(e.target.value as College)}>{Object.keys(EXAMS).map(x=><option key={x}>{x}</option>)}</select></label>
   <label className="grid gap-1">Exam<select className="border rounded p-2 bg-background" value={exam} onChange={e=>{setExam(e.target.value as Exam);setGenerated(false)}}>{EXAMS[college].map(x=><option key={x}>{x}</option>)}</select></label>
   <label className="grid gap-1">Specialty<select className="border rounded p-2 bg-background" value={specialty} onChange={e=>{setSpecialty(e.target.value);setGenerated(false)}}>{SPECIALTIES.map(x=><option key={x}>{x}</option>)}</select></label>
   <label className="grid gap-1">Cases/questions<input className="border rounded p-2 bg-background" type="number" min={1} max={1000} value={quantity} onChange={e=>{setQuantity(Math.max(1,Math.min(1000,Number(e.target.value)||1)));setGenerated(false)}}/></label>
   <div className="md:col-span-2 flex flex-wrap gap-3"><button className="rounded bg-primary text-primary-foreground px-4 py-2" onClick={()=>{setSeed(s=>s+1);setGenerated(true)}}>Build source blueprint</button><button className="rounded border px-4 py-2 disabled:opacity-50" disabled={!generated} onClick={exportPlan}>Export blueprint JSON</button></div>
  </div>
  <section className="rounded-xl border p-5 space-y-3"><h2 className="font-semibold">Format guidance</h2><p>{examGuidance(exam)}</p><p className="text-sm text-muted-foreground">This first module selects source topics. It does not yet generate medically validated questions or call an AI service. Index entries alone are not sufficient evidence for model answers.</p></section>
  <ExamPreparationGuides />
  {generated&&<section className="rounded-xl border p-5 space-y-3"><h2 className="font-semibold">Selected clinical sources ({rows.length})</h2><ol className="list-decimal pl-6 space-y-2">{rows.map((x,i)=><li key={i}><span className="font-medium">{x.title}</span><span className="text-sm text-muted-foreground"> — {x.kind} #{x.id}, {x.specialty}</span></li>)}</ol></section>}
 </main>;
}
