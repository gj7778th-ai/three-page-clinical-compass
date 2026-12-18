import { SafeTop } from "@/components/SafeTop";
import { AdminOpening } from "@/components/AdminOpening";
import type { Presentation } from "@/lib/presentations";
import { CATEGORY_LABELS, classifyPresentation, presentationModules, substantive } from "@/lib/presentationClassification";
import { ConsultDomains } from "./ConsultDomains";
import { Sec, Ticks } from "./Sheets";
import { Step11Matrix, VariantPatterns } from "./Step11Matrix";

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
    {has("triage") && (substantive(p.triage?.abcde).length > 0 || substantive(p.triage?.call000).length > 0) && <Sec n="1B" title="Emergency assessment — prioritise immediate safety" color="red"><Ticks items={(p.triage?.abcde ?? []).map(r => `${r.letter}. ${r.label}: ${r.detail}`)} />{substantive(p.triage.call000).length > 0 && <Ticks items={substantive(p.triage.call000)} />}</Sec>}
    {has("history") && history.length > 0 && <Sec n="2A" title="Focused clinical history" color="blue"><Ticks items={history.map(r => `${r.label}: ${r.question}`)} /></Sec>}
    {has("examination") && examination.length > 0 && <Sec n="3" title="Indicated focused examination" color="teal"><Ticks items={examination.map(r => `${r.area}: ${r.detail}`)} /></Sec>}
    {has("investigations") && tests.length > 0 && <Sec n="5/7" title="Indicated investigations and interpretation" color="green"><Ticks items={tests.map(r => `${r.test}: ${r.detail}${r.positive ? ` — ${r.positive}` : ""}`)} /></Sec>}
    {has("differentials") && !p.template?.ddxRows?.length && (ddx.length > 0 || !!p.variantDdx?.length) && <Sec n="11" title="Clinical differential assessment" color="blue"><Ticks items={ddx} /><VariantPatterns variants={p.variantDdx} /></Sec>}
    {has("medicines") && drugs.length > 0 && <Sec n="12/14" title="Indicated medicines" color="purple"><div className="overflow-x-auto"><table className="grid-t"><thead><tr><th>Generic medicine</th><th>Indication</th><th>Dose</th><th>Cautions and monitoring</th></tr></thead><tbody>{drugs.map((r, i) => <tr key={i}><td>{r.drug}</td><td>{r.indication}</td><td>{r.dose}</td><td>{[r.sideEffects, r.contraindications, r.interactions, r.monitoring].filter(Boolean).join(" · ")}</td></tr>)}</tbody></table></div></Sec>}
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
      <Sec n="1A/1B" title="Establish the request and immediate safety" color="red"><SafeTop><AdminOpening p={p} /></SafeTop></Sec>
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
      <ConsultDomains p={p} />
    </div>
  </article>;
}