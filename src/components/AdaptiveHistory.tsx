import { useState } from "react";
import type { Presentation } from "@/lib/presentations";
type Branch = { answer: string; pointsTo: string; why: string; nextQuestion?: string; action?: string };
type Question = { q: string; answers: Branch[] };
/** A clinical aid, not an automated diagnosis or risk score. All branches remain available in print. */
export function AdaptiveHistory({ p }: { p: Presentation }) {
  const raw = (p as Presentation & {template?: {questionLinks?: Question[]}}).template?.questionLinks;
  const questions = Array.isArray(raw) ? raw.filter(q => typeof q?.q === "string" && Array.isArray(q.answers) && q.answers.some(a => typeof a?.answer === "string" && a.answer.trim())) : [];
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  if (!questions.length) return null;
  return <div className="mb-3">
    <b className="text-navy">Step 2 — adaptive clinical reasoning</b>
    <p className="text-[9pt]">Ask the relevant question, choose the matching answer and follow the clue. Several branches may apply; a negative answer alone does not exclude a diagnosis. Red flags override routine questioning.</p>
    {questions.map((q,i) => <div key={i} className="mb-2">
      <p className="font-semibold">{q.q}</p>
      <div className="atlas-history-scroll"><table className="grid-t w-full"><thead><tr><th>Possible answer</th><th>Suggests / issue</th><th>Why and next action</th></tr></thead>
      <tbody>{q.answers.filter(a => a && typeof a.answer === "string").map((a,j) => <tr key={j} className={selected[`${i}-${j}`] ? "bg-emerald-50 text-slate-900" : ""}>
        <td><button type="button" className="atlas-branch-button no-print mr-2" aria-pressed={selected[`${i}-${j}`]} onClick={()=>setSelected(s=>({...s,[`${i}-${j}`]:!s[`${i}-${j}`]}))}>{selected[`${i}-${j}`]?"Selected":"Select"}</button>{a.answer}</td>
        <td className="font-semibold">{a.pointsTo}</td><td>{a.why}{a.nextQuestion && <p><b>Ask next:</b> {a.nextQuestion}</p>}{a.action && <p className="atlas-branch-action"><b>Action:</b> {a.action}</p>}{!a.action && !a.nextQuestion && <p className="atlas-branch-gap">Next action not individually documented — assess and verify.</p>}</td>
      </tr>)}</tbody></table></div>
    </div>)}
  </div>;
}
