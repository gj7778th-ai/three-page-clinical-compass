import { DeviceBrand } from "./DeviceBrand";
import { Safety } from "./SafetyLines";
import { SafeTop } from "@/components/SafeTop";
import { AdminOpening } from "@/components/AdminOpening";
import type { Presentation } from "@/lib/presentations";
import { CATEGORY_LABELS, classifyPresentation, presentationModules, substantive } from "@/lib/presentationClassification";
import { ConsultDomains } from "./ConsultDomains";
import { Sec, Ticks, InvestigationRows, RiskAssessment, PresentationEcg } from "./Sheets";
import { splitInvestigations, STEP5_TITLE, STEP6_TITLE, STEP7_TITLE, STEP8_TITLE, STEP9_TITLE, FURTHER_SETTING_NOTE } from "@/lib/investigationSplit";
import { DiagnosticAccuracy } from "./DiagnosticAccuracy";
import { Step11Matrix, VariantPatterns } from "./Step11Matrix";
import { assessmentPathway } from "@/lib/assessmentPathway";
import { RevisedLinks, SourceList } from "./RevisedTelehealth";

/** Only explicitly activated clinical modules appear on semi/non-clinical consultations. */
export function ClinicalModules({ p }: { p: Presentation }) {
  const modules = presentationModules(p);
  const has = (name: (typeof modules)[number]) => modules.includes(name);
  const history = substantive(p.history?.items);
  const examination = substantive(p.examination);
  const tests = substantive(p.investigations);
  const { office, further, assessments } = splitInvestigations(tests);
  const f = p.positiveFindings;
  const drugs = substantive(p.drugs);
  const ddx = substantive([...(p.differentials?.common ?? []), ...(p.differentials?.lessCommon ?? []), ...(p.differentials?.rare ?? [])]);
  return <>
    {has("triage") && (substantive(p.triage?.abcde).length > 0 || substantive(p.triage?.call000).length > 0) && <Sec title="Emergency assessment — prioritise immediate safety" color="red"><Ticks items={(p.triage?.abcde ?? []).map(r => `${r.letter}. ${r.label}: ${r.detail}`)} />{substantive(p.triage.call000).length > 0 && <Ticks items={substantive(p.triage.call000)} />}</Sec>}
    {has("history") && history.length > 0 && <Sec title="Focused clinical history" color="blue"><Ticks items={history.map(r => `${r.label}: ${r.question}`)} /></Sec>}
    {has("examination") && examination.length > 0 && <Sec title="Indicated focused examination" color="teal"><Ticks items={examination.map(r => `${r.area}: ${r.detail}`)} /></Sec>}
    {has("investigations") && <>
      <Sec n="5" title={STEP5_TITLE} color="green"><InvestigationRows p={p} rows={office} />{!office.length && <p>No immediate office test specified in this sheet.</p>}<PresentationEcg p={p} /></Sec>
      <Sec n="6" title={STEP6_TITLE} color="purple"><RiskAssessment p={p} assessments={assessments} /></Sec>
      <Sec n="7" title={STEP7_TITLE} color="green"><p className="cp-clinical-caution">{FURTHER_SETTING_NOTE}</p><InvestigationRows p={p} rows={further} />{!further.length && <p>No further investigations specified in this sheet.</p>}</Sec>
      <Sec n="8" title={STEP8_TITLE} color="purple"><table className="grid-t"><tbody>{f?.bloods?.map((x, i) => <tr key={i}><td className="lbl">{x.test}</td><td><b>{x.result}</b> – {x.suggests}</td></tr>)}</tbody></table>{!f?.bloods?.length && <p>No positive pathology results supplied in this sheet.</p>}</Sec>
      <Sec n="9" title={STEP9_TITLE} color="blue"><table className="grid-t"><tbody>{f?.imaging?.map((x, i) => <tr key={i}><td className="lbl">{x.modality}</td><td><b>{x.finding}</b> – {x.suggests}</td><td><DiagnosticAccuracy claim={x} /></td></tr>)}</tbody></table>{!f?.imaging?.length && <p>No positive imaging findings supplied in this sheet.</p>}</Sec>
    </>}
    {has("differentials") && !p.template?.ddxRows?.length && (ddx.length > 0 || !!p.variantDdx?.length) && <Sec title="Clinical differential assessment" color="blue"><Ticks items={ddx} /><VariantPatterns variants={p.variantDdx} /></Sec>}
    {has("medicines") && drugs.length > 0 && <Sec title="Indicated medicines" color="purple"><div className="overflow-x-auto"><table className="grid-t"><thead><tr><th>Generic medicine</th><th>Indication</th><th>Dose and safety</th></tr></thead><tbody>{drugs.map((r, i) => <tr key={i}><td>{r.drug}<DeviceBrand drug={r.drug} cls={r.class} dose={r.dose} /></td><td>{r.indication}</td><td><div className="step13-dose">{r.dose}</div><Safety doseNote={r.doseNote} contra={r.contraindications} se={r.sideEffects} interactions={r.interactions} monitoring={r.monitoring} /></td></tr>)}</tbody></table></div></Sec>}
  </>;
}

export function ModifiedPresentation({ p }: { p: Presentation }) {
  const pathway = assessmentPathway(p);
  const category = classifyPresentation(p);
  const purpose = substantive(p.objectives);
  const questions = substantive(p.openingQuestions);
  const background = substantive(p.riskFactors);
  const sections = [
    ...(p.professionalSections ?? []).map(s => [s.title, s.items] as const),
    [pathway.origin === 'assessment' ? "Assessment branches – existing questions and answer cues, not a validated decision rule" : "Consultation-specific decision pathway", pathway.steps],
    ["Counselling and shared decisions", p.patientEducation],
    ["Prevention and risk reduction", p.chronicPrevention],
    ["Follow-up and responsibilities", p.followUp],
    ["Referrals and escalation", p.referral?.map(r => `${r.specialist}: ${r.when}`)],
    ["Safety-netting", p.safetyNet],
    ["Key advice", p.takeHome],
    ["Completion checklist", p.completionChecklist],
  ] as const;
  return <article className="mx-auto w-full max-w-5xl px-4 text-base leading-relaxed">
    <SafeTop><AdminOpening p={p} /></SafeTop>
    <header className="border-b pb-5"><p className="font-semibold text-primary" data-testid="layout-label">{p.layoutLabel ?? `Type ${category} — ${CATEGORY_LABELS[category]}`}</p>{p.subtitle && !p.layoutLabel && <p className="mt-4">{p.subtitle}</p>}<RevisedLinks p={p} /></header>
    <div className="mt-5 space-y-5">
      <ClinicalModules p={p} />
      {purpose.length > 0 && <Sec title="Purpose and consultation goals" color="blue"><Ticks items={purpose} /></Sec>}
      {questions.length > 0 && <Sec title="Clarification questions" color="teal"><Ticks items={questions.map(r => `${r.ask}${r.pointsTo ? ` — ${r.pointsTo}` : ""}`)} /></Sec>}
      {background.length > 0 && <Sec title="Relevant background and risk assessment" color="purple"><Ticks items={background.map(r => `${r.group}: ${r.detail}`)} /></Sec>}
      {(category === "C" || p.activatedModules?.includes("differentials")) && !!p.template?.ddxRows?.length && <Sec n="11" title={category === "C" ? "Assessment, decision and action matrix" : "Clinical and safeguarding decision matrix"} color="blue"><Step11Matrix rows={p.template.ddxRows} professional={category === "C"} variants={category === "C" ? undefined : p.variantDdx} /></Sec>}
      {sections.map(([title, rows], i) => { const items = substantive(rows); return items.length > 0 ? <Sec key={`${title}-${i}`} title={title} color={title === "Safety-netting" || /escalate/i.test(title) ? "red" : "blue"}>{title === "Sources" && p.revisedSources?.length ? <SourceList sources={p.revisedSources} /> : <Ticks items={items} />}</Sec> : null; })}
      <ConsultDomains p={p} />
    </div>
  </article>;
}