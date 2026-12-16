// Owner Template A/B/C additions (13 Dec 2026). Add-only: shown beneath the existing sheet, existing sections unchanged.
type Row = any;
const TIERS: [string, string, string][] = [["common", "Common", "text-sec-green"], ["rare", "Rare", "text-sec-orange"], ["veryRare", "Very rare", "text-sec-purple"], ["mustNotMiss", "Must not miss", "text-sec-red"]];
const T = ({ head, rows, keys }: { head: string[]; rows?: Row[]; keys: string[] }) => rows?.length ? (
  <table className={`grid-t ${keys.includes("q") || keys.includes("ask") ? "history-table" : ""}`}>{keys.includes("q") ? <colgroup><col style={{width:"15%"}}/><col style={{width:"55%"}}/><col style={{width:"30%"}}/></colgroup> : keys.includes("ask") ? <colgroup><col style={{width:"25%"}}/><col style={{width:"75%"}}/></colgroup> : null}<thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{keys.map((k, j) => <td key={k} className={k === "q" || k === "ask" ? "history-question" : j === 0 ? "lbl" : ""}>{String(r[k] ?? "")}</td>)}</tr>)}</tbody></table>) : null;

export function TemplateDetails({ t, withHistory }: { t?: Row; withHistory?: boolean }) {
  if (!t) return null;
  const sn = t.safetyNet;
  return (
    <details className="sec blue mt-[2mm]"><summary className="cursor-pointer font-display font-semibold">Consultation detail – Template {t.template}</summary>
      <div className="grid gap-[2mm] p-[2mm]">
        {withHistory && t.historyQuestions?.length ? <div><b>Detailed questions for this consultation</b><T head={["Area", "Ask", "Why"]} rows={t.historyQuestions} keys={["area", "q", "why"]} /></div> : null}
        {t.context?.length ? <div><b>CONTEXT</b><T head={["Step", "Ask"]} rows={t.context} keys={["step", "ask"]} /></div> : null}
        {t.questionLinks?.length ? <div><b>Discriminating questions → what the answer means</b>
          <table className="grid-t history-table"><colgroup><col style={{width:"50%"}}/><col style={{width:"15%"}}/><col style={{width:"15%"}}/><col style={{width:"20%"}}/></colgroup><tbody>{t.questionLinks.map((q: Row, i: number) => q.answers?.map((a: Row, j: number) => <tr key={i + "-" + j}>{j === 0 ? <td className="history-question" rowSpan={q.answers.length}>{q.q}</td> : null}<td>{a.answer}</td><td className="text-sec-blue">{a.pointsTo}</td><td>{a.why}</td></tr>))}</tbody></table></div> : null}
        {t.investigationRationale?.length ? <div><b>Why each test</b><T head={["Test", "Why", "Positive result", "Changes care"]} rows={t.investigationRationale} keys={["test", "why", "positive", "changes"]} /></div> : null}
        {/* Differentials now render as the Step 11 matrix in the sheet itself. */}
        {t.medicines?.length ? <div><b>Medicine details</b><T head={["Medicine", "Dose", "Route", "How often", "Duration", "Side effects", "Avoid if", "Monitor"]} rows={t.medicines} keys={["drug", "dose", "route", "frequency", "duration", "adverse", "contraindications", "monitoring"]} /></div> : null}
        {t.issues?.length ? <div><b>Issue → need → solution</b><T head={["Issue", "Need", "Solution"]} rows={t.issues} keys={["issue", "need", "solution"]} /></div> : null}
        {t.duties?.length ? <div><b>Legal, ethical and professional duties</b><T head={["Duty", "Detail", "Source"]} rows={t.duties} keys={["duty", "detail", "source"]} /></div> : null}
        {t.actions?.length ? <div><b>Agreed actions</b><T head={["Action", "Who", "When"]} rows={t.actions} keys={["action", "who", "when"]} /></div> : null}
        {sn ? <div className="grid gap-[1mm]">{([["red", "RED – emergency / 000", "text-sec-red"], ["amber", "AMBER – prompt review", "text-sec-orange"], ["green", "GREEN – home care", "text-sec-green"]] as const).map(([k, l, c]) => sn[k]?.length ? <div key={k}><b className={c}>{l}:</b> {sn[k].join("; ")}</div> : null)}</div> : null}
        {t.pearls?.length ? <div><b>Pearls and pitfalls:</b> {t.pearls.join(" · ")}</div> : null}
      </div>
    </details>
  );
}
