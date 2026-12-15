import { SafeTop } from "@/components/SafeTop";
import { AdminOpening } from "@/components/AdminOpening";
import type { Presentation } from "@/lib/presentations";
import { CATEGORY_LABELS, classifyPresentation, presentationModules, substantive } from "@/lib/presentationClassification";
import { ConsultDomains } from "./ConsultDomains";
import { Sec, Ticks } from "./Sheets";
import { AdaptiveHistory } from "./AdaptiveHistory";
import { Step11Matrix, type Row as MatrixRow } from "./Step11Matrix";
const matrixFor = (p: Presentation) => (p as Presentation & {template?: {ddxRows?: MatrixRow[]; decisionRows?: MatrixRow[]}}).template;

/** Only explicitly activated clinical modules appear on semi/non-clinical consultations. */
export function ClinicalModules({ p }: { p: Presentation }) {
  const modules = presentationModules(p);
  const has = (name: (typeof modules)[number]) => modules.includes(name);
  const history = substantive(p.history?.items);
  const examination = substantive(p.examination);
  const tests = substantive(p.investigations);
  const drugs = substantive(p.drugs);
  const ddx = substantive([...(p.differentials?.common ?? []), ...(p.differentials?.lessCommon ?? []), ...(p.differentials?.rare ?? [])]);
  return <>
    {has("triage") && (substantive(p.triage?.abcde).length > 0 || substantive(p.triage?.call000).length > 0) && <Sec title="Emergency assessment — prioritise immediate safety" color="red"><Ticks items={(p.triage?.abcde ?? []).map(r => `${r.letter}. ${r.label}: ${r.detail}`)} />{substantive(p.triage?.call000).length > 0 && <Ticks items={substantive(p.triage?.call000)} />}</Sec>}
    {has("history") && history.length > 0 && <Sec title="Focused clinical history" color="blue"><Ticks items={history.map(r => `${r.label}: ${r.question}`)} /></Sec>}
    {has("examination") && examination.length > 0 && <Sec title="Indicated focused examination" color="teal"><Ticks items={examination.map(r => `${r.area}: ${r.detail}`)} /></Sec>}
    {has("investigations") && tests.length > 0 && <Sec title="Indicated investigations and interpretation" color="green"><Ticks items={tests.map(r => `${r.test}: ${r.detail}${r.positive ? ` — ${r.positive}` : ""}`)} /></Sec>}
    {has("differentials") && !matrixFor(p)?.ddxRows?.length && ddx.length > 0 && <Sec title="Clinical differential assessment" color="blue"><Ticks items={ddx} /></Sec>}
    {has("medicines") && drugs.length > 0 && <Sec title="Indicated medicines" color="purple"><div className="overflow-x-auto"><table className="grid-t"><thead><tr><th>Generic medicine</th><th>Indication</th><th>Dose</th><th>Cautions and monitoring</th></tr></thead><tbody>{drugs.map((r, i) => <tr key={i}><td>{r.drug}</td><td>{r.indication}</td><td>{r.dose}</td><td>{[r.sideEffects, r.contraindications, r.interactions, r.monitoring].filter(Boolean).join(" · ")}</td></tr>)}</tbody></table></div></Sec>}
  </>;
}

export function ModifiedPresentation({ p }: { p: Presentation }) {
  const category = classifyPresentation(p);
  const matrix = matrixFor(p);
  const historyQuestions = (p as Presentation & {template?: {historyQuestions?: {area:string;q:string;why:string}[]}}).template?.historyQuestions;
  const purpose = substantive(p.objectives);
  const questions = substantive(p.openingQuestions);
  const background = substantive(p.riskFactors);
  const sections = [
    ...(p.professionalSections ?? []).map(s => [s.title, s.items] as const),
    ["Consultation-specific decision pathway", p.pathway],
    ["Counselling and shared decisions", p.patientEducation],
    ["Prevention and risk reduction", p.chronicPrevention],
    ["Follow-up and responsibilities", p.followUp],
    ["Referrals and escalation", p.referral?.map(r => `${r.specialist}: ${r.when}`)],
    ["Safety-netting", p.safetyNet],
    ["Key advice", p.takeHome],
    ["Completion checklist", p.completionChecklist],
  ] as const;
  return <article className="mx-auto w-full max-w-5xl px-4 text-base leading-relaxed">
    <header className="border-b pb-5"><p className="font-semibold text-primary">Type {category} — {CATEGORY_LABELS[category]}</p><h1 className="mt-2 font-display text-2xl font-bold">{p.presentation}</h1>{p.subtitle && <p className="mt-4">{p.subtitle}</p>}</header>
    <div className="mt-5 space-y-5">
      <SafeTop><AdminOpening p={p} /></SafeTop>

      {purpose.length > 0 && <Sec title="Purpose and consultation goals" color="blue"><Ticks items={purpose} /></Sec>}
      {questions.length > 0 && <Sec n="2" title="Purpose, context and clarification questions" color="teal"><Ticks items={questions.map(r => typeof r === "string" ? r : `${r.ask}${r.pointsTo ? ` — ${r.pointsTo}` : ""}`)} /></Sec>}
      {!!historyQuestions?.length && <Sec title="Targeted questions and relevance" color="teal"><div className="overflow-x-auto"><table className="grid-t w-full"><thead><tr><th>Area</th><th>Question to ask</th><th>Why it matters</th></tr></thead><tbody>{historyQuestions.map((h,i)=><tr key={i}><td>{h.area}</td><td>{h.q}</td><td>{h.why}</td></tr>)}</tbody></table></div></Sec>}
      <AdaptiveHistory p={p} />
      <ClinicalModules p={p} />
      {background.length > 0 && <Sec title="Relevant background and risk assessment" color="purple"><Ticks items={background.map(r => `${r.group}: ${r.detail}`)} /></Sec>}
      {!!matrix?.decisionRows?.length && <Sec n="11" title="Assessment, decision and action matrix" color="blue"><Step11Matrix rows={matrix.decisionRows} professional /></Sec>}
      {!matrix?.decisionRows?.length && !!matrix?.ddxRows?.length && category !== "A" && <Sec n="11" title={category === "C" ? "Assessment, decision and action matrix" : "Clinical and safeguarding decision matrix"} color="blue"><Step11Matrix rows={matrix.ddxRows} professional={category === "C"} /></Sec>}
      {sections.map(([title, rows], i) => { const items = substantive(rows); return items.length > 0 ? <Sec key={`${title}-${i}`} title={title} color={title === "Safety-netting" ? "red" : "blue"}><Ticks items={items} /></Sec> : null; })}
      <ConsultDomains p={p} />
    </div>
  </article>;
}