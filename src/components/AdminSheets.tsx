import { SafeTop } from "@/components/SafeTop";
import formats from "@/data/refs/admin-formats.json";
import { TemplateDetails } from "@/components/TemplateDetails";
import type { Presentation } from "@/lib/presentations";
import type { AdminKind } from "@/lib/nonClinical";
import { Ticks } from "@/components/Sheets";
import { AdminOpening } from "@/components/AdminOpening";
import { ConsultDomains } from "@/components/ConsultDomains";
import { AdaptiveHistory } from "./AdaptiveHistory";
import { Step11Matrix, type Row } from "./Step11Matrix";

type Color = "blue" | "red" | "green" | "orange" | "purple" | "teal";
type Fmt = { label: string; pages: { sub: string; steps: [string, Color, string[]][] }[] };

/** Administrative / ethical / paperwork presentations: their own step format instead of the clinical sheets. */
export function AdminSheets({ p, kind }: { p: Presentation; kind: AdminKind }) {
  const f = (formats as unknown as Record<AdminKind, Fmt>)[kind];
  const steps = f.pages.flatMap(pg => pg.steps);
  const tpl = (p as Presentation & {template?: {historyQuestions?: {area:string;q:string;why:string}[];decisionRows?: Row[]}}).template;
  return (
    <article className="mx-auto w-full max-w-5xl px-4 text-base leading-relaxed">
      <SafeTop><AdminOpening p={p} kind={kind} /></SafeTop>
      <header className="border-b pb-5">
        <p className="font-semibold text-primary">{f.label}</p>
        <h1 className="mt-2 font-display text-2xl font-bold">{p.presentation}</h1>
        <p className="mt-4">{p.subtitle || `This consultation concerns “${p.presentation.replace(/\.$/, "")}”. Clarify the request, support the person's participation and use the relevant consent, ethical or statutory process rather than a disease-assessment template.`}</p>
      </header>
      {p.objectives?.length ? <section className="border-b py-5"><h2 className="mb-3 text-lg font-bold">Consultation goals</h2><Ticks items={p.objectives} /></section> : null}
      {!!tpl?.historyQuestions?.length && <section className="border-b py-5"><h2 className="mb-3 font-display text-xl font-bold">Step 2. Purpose, context and targeted clarification</h2><div className="overflow-x-auto"><table className="grid-t w-full"><thead><tr><th>Area</th><th>Question</th><th>Why it matters</th></tr></thead><tbody>{tpl.historyQuestions.map((h,i)=><tr key={i}><td>{h.area}</td><td>{h.q}</td><td>{h.why}</td></tr>)}</tbody></table></div></section>}
      <AdaptiveHistory p={p} />
      <nav aria-label="Consultation pathway" className="border-b py-5"><h2 className="mb-3 text-lg font-bold">Decision pathway</h2><ol className="flex flex-wrap gap-2">{steps.map(([title], i) => <li key={title}><a href={`#guide-step-${i + 1}`} className="text-primary underline">{i + 1}. {title}</a>{i < steps.length - 1 && " → "}</li>)}</ol></nav>
      {steps.map(([title, , items], i) => <section id={`guide-step-${i + 1}`} key={title} className="scroll-mt-20 border-b py-5"><h2 className="mb-3 font-display text-xl font-bold">Step {i + 1}. {title}</h2><Ticks items={items} /></section>)}
      {!!tpl?.decisionRows?.length && <section className="border-b py-5"><h2 className="mb-3 font-display text-xl font-bold">Step 11. Assessment, decision and action matrix</h2><Step11Matrix rows={tpl.decisionRows} professional /></section>}
      <SpecificPage p={p} />
    </article>
  );
}

function SpecificPage({ p }: { p: Presentation }) {
  const points = [["Specific pathway for this consultation", p.pathway], ["What to tell the patient", p.patientEducation], ["Follow-up", p.followUp], ["Who to involve", p.referral?.map(r => `${r.specialist}: ${r.when}`)], ["Take-home points", p.takeHome], ["References", p.references]] as const;
  return (
      <>
        {points.map(([title, items]) => items?.length ? <section key={title} className="border-b py-5"><h2 className="mb-3 font-display text-xl font-bold">{title}</h2><Ticks items={items} /></section> : null)}
        <ConsultDomains p={p} />
        <TemplateDetails t={(p as any).template} />
      </>
  );
}
