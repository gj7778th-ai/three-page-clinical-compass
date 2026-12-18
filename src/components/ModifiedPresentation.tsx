import { SafeTop } from "@/components/SafeTop";
import { AdminOpening } from "@/components/AdminOpening";
import type { Presentation } from "@/lib/presentations";
import { CATEGORY_LABELS, classifyPresentation, presentationModules, substantive } from "@/lib/presentationClassification";
import { ConsultDomains } from "./ConsultDomains";
import { Sec, Ticks } from "./Sheets";
import { Step11Matrix, VariantPatterns } from "./Step11Matrix";
import { splitInvestigations } from "@/lib/investigationSplit";

/** Only explicitly activated clinical modules appear on semi/non-clinical consultations. */
export function ClinicalModules({ p }: { p: Presentation }) {
  const modules = presentationModules(p);
  const has = (name: (typeof modules)[number]) => modules.includes(name);
  const history = substantive(p.history?.items);
  const examination = substantive(p.examination);
  const tests = splitInvestigations(p.investigations);
  const drugs = substantive(p.drugs);
  const treatment = substantive(p.conditionMgmt);
  const procedures = substantive(p.procedures);
  const ddx = substantive([...(p.differentials?.common ?? []), ...(p.differentials?.lessCommon ?? []), ...(p.differentials?.rare ?? [])]);
  const findings = p.positiveFindings;
  return <>
    {has("triage") && (substantive(p.triage?.abcde).length > 0 || substantive(p.triage?.call000).length > 0) && <Sec n="1B" title="Emergency assessment — prioritise immediate safety" color="red"><Ticks items={(p.triage?.abcde ?? []).map(r => `${r.letter}. ${r.label}: ${r.detail}`)} />{substantive(p.triage.call000).length > 0 && <Ticks items={substantive(p.triage.call000)} />}</Sec>}
    {has("history") && history.length > 0 && <Sec n="2A" title="Focused clinical history" color="blue"><Ticks items={history.map(r => `${r.label}: ${r.question}`)} /></Sec>}
    {has("examination") && examination.length > 0 && <Sec n="3" title="Indicated focused examination" color="teal"><Ticks items={examination.map(r => `${r.area}: ${r.detail}`)} /></Sec>}
    {has("examination") && substantive(findings?.exam).length > 0 && <Sec n="4" title="Positive examination signs and interpretation" color="teal"><Ticks items={findings!.exam.map(r => `${r.sign}: ${r.suggests}${r.context ? ` — ${r.context}` : ""}${r.source ? ` (Source: ${r.source})` : ""}`)} /></Sec>}
    {has("investigations") && <Sec n="5" title="Immediate and bedside office tests" color="green"><Ticks items={tests.office.map(r => `${r.test}: ${r.detail}${r.positive ? ` — positive/abnormal: ${r.positive}` : ""}`)} />{!tests.office.length && <p>No presentation-specific bedside tests are listed; select only those indicated by the clinical question.</p>}</Sec>}
    {has("investigations") && p.riskTool?.name && <Sec n="6" title={`Clinical risk stratification — ${p.riskTool.name}`} color="purple"><table className="grid-t"><thead><tr>{p.riskTool.columns?.map((c, i) => <th key={i}>{c}</th>)}</tr></thead><tbody>{p.riskTool.rows?.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody></table>{p.riskTool.actions?.map((a, i) => <p key={i}><b>{a.band}:</b> {a.action}</p>)}</Sec>}
    {has("investigations") && <Sec n="7" title="Further investigations and outpatient work-up" color="blue"><Ticks items={tests.further.map(r => `${r.test}: ${r.detail}${r.positive ? ` — expected positive: ${r.positive}` : ""}`)} />{!tests.further.length && <p>No further investigations are specified; avoid routine testing without a clinical indication.</p>}</Sec>}
    {has("investigations") && substantive(findings?.bloods).length > 0 && <Sec n="8" title="Pathology — positive results and diagnostic cut-offs" color="purple"><Ticks items={findings!.bloods.map(r => `${r.test}: ${r.result} — ${r.suggests}`)} /></Sec>}
    {has("investigations") && substantive(findings?.imaging).length > 0 && <Sec n="9" title="Imaging — positive signs and radiological findings" color="blue"><Ticks items={findings!.imaging!.map(r => `${r.modality}: ${r.finding} — ${r.suggests}`)} /></Sec>}
    {has("investigations") && substantive(p.pathway).length > 0 && <Sec n="10" title="Lead-up to working diagnosis — decision pathway" color="blue"><Ticks items={substantive(p.pathway)} /></Sec>}
    {has("differentials") && !p.template?.ddxRows?.length && (ddx.length > 0 || !!p.variantDdx?.length) && <Sec n="11" title="Clinical differential assessment" color="blue"><Ticks items={ddx} /><VariantPatterns variants={p.variantDdx} /></Sec>}
    {has("medicines") && treatment.length > 0 && <Sec n="12" title="Treatment of each condition" color="blue"><div className="overflow-x-auto"><table className="grid-t"><thead><tr><th>Condition</th><th>Treatment / medicines</th><th>Side effects</th><th>Contraindications</th><th>Monitoring</th></tr></thead><tbody>{treatment.map((r, i) => <tr key={i}><td>{r.condition}</td><td>{r.medicines}</td><td>{r.sideEffects}</td><td>{r.contraindications}</td><td>{r.monitoring}</td></tr>)}</tbody></table></div></Sec>}
    {procedures.length > 0 && <Sec n="13" title="Procedures and practical actions" color="purple"><Ticks items={procedures.map(r => `${r.procedure}: ${r.indication}`)} />{p.homeCare?.length ? <Ticks items={p.homeCare} /> : null}{p.homeRemedies?.length ? <Ticks items={p.homeRemedies} /> : null}</Sec>}
    {has("medicines") && drugs.length > 0 && <Sec n="14" title="Medicine reference — dose, cautions and monitoring" color="purple"><div className="overflow-x-auto"><table className="grid-t"><thead><tr><th>Generic medicine</th><th>Indication</th><th>Dose</th><th>Side effects</th><th>Contraindications</th><th>Interactions</th><th>Monitoring</th></tr></thead><tbody>{drugs.map((r, i) => <tr key={i}><td>{r.drug}</td><td>{r.indication}</td><td>{r.dose}</td><td>{r.sideEffects}</td><td>{r.contraindications}</td><td>{r.interactions}</td><td>{r.monitoring}</td></tr>)}</tbody></table></div></Sec>}
  </>;
}

export function ModifiedPresentation({ p }: { p: Presentation }) {
  const category = classifyPresentation(p);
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
      <Sec n="1" title="Establish the request and immediate safety" color="red"><SafeTop><AdminOpening p={p} /></SafeTop></Sec>
      <ClinicalModules p={p} />
      {purpose.length > 0 && <Sec n="2A" title="Purpose and consultation goals" color="blue"><Ticks items={purpose} /></Sec>}
      {questions.length > 0 && <Sec n="2A" title="Clarification questions" color="teal"><Ticks items={questions.map(r => `${r.ask}${r.pointsTo ? ` — ${r.pointsTo}` : ""}`)} /></Sec>}
      {background.length > 0 && <Sec n="2B" title="Relevant background and risk assessment" color="purple"><Ticks items={background.map(r => `${r.group}: ${r.detail}`)} /></Sec>}
      {(category === "C" || p.activatedModules?.includes("differentials")) && !!p.template?.ddxRows?.length && <Sec n="11" title={category === "C" ? "Assessment, decision and action matrix" : "Clinical and safeguarding decision matrix"} color="blue"><Step11Matrix rows={p.template.ddxRows} professional={category === "C"} variants={category === "C" ? undefined : p.variantDdx} /></Sec>}
      {sections.map(([title, rows], i) => {
        const items = substantive(rows);
        if (!items.length) return null;
        const step = title === "Consultation-specific decision pathway" ? "10"
          : title === "Counselling and shared decisions" ? "16"
          : title === "Prevention and risk reduction" ? "15"
          : title === "Follow-up and responsibilities" || title === "Referrals and escalation" ? "17"
          : title === "Safety-netting" ? "18"
          : title === "Key advice" || title === "Completion checklist" ? "19" : undefined;
        return <Sec key={`${title}-${i}`} n={step} title={title} color={title === "Safety-netting" ? "red" : "blue"}><Ticks items={items} /></Sec>;
      })}
      {!substantive(p.chronicPrevention).length && <Sec n="15" title="Prevention and risk reduction" color="green"><p>Consider prevention, screening and risk reduction only where relevant to the presenting request and the person's circumstances.</p></Sec>}
      {!substantive(p.patientEducation).length && <Sec n="16" title="Patient education and shared decisions" color="blue"><p>Explain the outcome, uncertainty, options and next steps in accessible language; check understanding and document the person's preferences.</p></Sec>}
      {!substantive(p.followUp).length && !p.referral?.length && <Sec n="17" title="Follow-up, results and responsibilities" color="blue"><p>Agree who is responsible for outstanding information or results, the review timeframe and how the person will be contacted.</p></Sec>}
      {!substantive(p.safetyNet).length && <Sec n="18" title="Safety-netting" color="red"><p>Explain what changes should prompt urgent review, where to seek help and what to do if the situation worsens or remains unresolved.</p></Sec>}
      {!substantive(p.takeHome).length && !substantive(p.completionChecklist).length && <Sec n="19" title="Key take-home points and documentation" color="green"><p>Document the request, evidence considered, consent, decision and rationale, agreed actions, responsible person and review plan.</p></Sec>}
      <ConsultDomains p={p} />
    </div>
  </article>;
}