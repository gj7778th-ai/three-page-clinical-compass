import { useState } from "react";
import master from "../data/exam-studio/guides/medical-examination-masterclass.md?raw";
import tips from "../data/exam-studio/guides/advanced-answering-techniques.md?raw";

const guides = [
  { title: "Medical Examination Masterclass", text: master },
  { title: "Advanced Answering Techniques", text: tips },
];

export function ExamPreparationGuides() {
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const guide = guides[active];
  const sections = guide.text.split(/\n(?=## )/);
  return (
    <section className="rounded-xl border p-5 space-y-4" aria-label="Exam preparation guides">
      <h2 className="text-xl font-semibold">Exam Preparation — Answering Techniques</h2>
      <p className="text-sm text-muted-foreground">Original educational guides for written and clinical examinations, including FACRRM CBD and StAMPS. Check current college rules. No AI service is used.</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Select guide">
        {guides.map((g, i) => (
          <button key={g.title} type="button" aria-pressed={active === i} className={active === i ? "rounded border bg-primary text-primary-foreground px-3 py-2" : "rounded border px-3 py-2"} onClick={() => {setActive(i);setExpanded(true);}}>{g.title}</button>
        ))}
      </div>
      <button type="button" className="rounded border px-3 py-2" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? "Hide guide" : "Read guide"}</button>
      {expanded && <article className="space-y-5 break-words text-sm leading-relaxed">
        <nav aria-label="Guide sections" className="grid gap-1">
          {sections.slice(1).map((s,i)=><a key={i} href={"#exam-guide-"+active+"-"+i} className="underline underline-offset-2">{s.split("\n")[0].replace(/^## /,"")}</a>)}
        </nav>
        {sections.map((s,i) => <section key={active+"-"+i} id={i===0?undefined:"exam-guide-"+active+"-"+(i-1)} className="space-y-2 scroll-mt-4">
          {s.split("\n").filter(Boolean).map((line,j)=>{
            if(line.startsWith("# ")) return <h3 key={j} className="text-xl font-bold">{line.slice(2)}</h3>;
            if(line.startsWith("## ")) return <h4 key={j} className="text-lg font-semibold">{line.slice(3)}</h4>;
            if(line.startsWith("https://")) return <p key={j}><a className="underline break-all" href={line} target="_blank" rel="noreferrer">{line}</a></p>;
            return <p key={j}>{line}</p>;
          })}
        </section>)}
      </article>}
    </section>
  );
}
