import type { Presentation } from "@/lib/presentations";
import { Sec, Ticks } from "./Sheets";
import { ConsultDomains } from "./ConsultDomains";
import { SheetOpening } from "./SheetOpening";
import { SafeTop } from "./SafeTop";
import { AdaptiveHistory } from "./AdaptiveHistory";

/** Presentation-specific assessment data stays in the individually fetched sheet. */
export function MentalHealthPresentation({ p }: { p: Presentation }) {
  const assessment = p.mentalHealthAssessment;
  if (!assessment) return null;
  return <article aria-label="Mental health presentation" className="mx-auto w-full max-w-5xl px-4 text-base leading-relaxed">
    <SafeTop><SheetOpening p={p} triage={false} /></SafeTop>
    <header className="border-b pb-5">
      <p className="font-semibold text-primary">Type {assessment.category} — {assessment.category === "B" ? "Semi-clinical" : "Clinical"} · Mental health assessment</p>
      <h1 className="mt-2 font-display text-2xl font-bold">{p.presentation}</h1>
      <p className="mt-4">{assessment.introduction}</p>
      <a className="no-print mt-3 inline-block font-semibold text-primary underline" href="#additional-sheet">Go to additional sheet — previous consultation</a>
    </header>
    <div className="mt-5 space-y-5">
      {assessment.sections.map((section, i) => <Sec key={section.title} n={String(i + 1)} title={section.title} color={i === 0 || /Risk assessment|Safety plan/.test(section.title) ? "red" : i % 2 ? "teal" : "blue"}>
        <Ticks items={section.items} />
        {section.title === "Mental state examination (MSE)" && <div className="mt-4 overflow-x-auto"><table className="grid-t">
          <thead><tr><th>Domain</th><th>What to ask or observe</th><th>Interpretation and action</th></tr></thead>
          <tbody>{assessment.mentalState.map(row => <tr key={row.domain}><th scope="row">{row.domain}</th><td>{row.assess}</td><td>{row.interpretation}</td></tr>)}</tbody>
        </table></div>}
      </Sec>)}
      <AdaptiveHistory p={p} />
      <ConsultDomains p={p} />
    </div>
  </article>;
}