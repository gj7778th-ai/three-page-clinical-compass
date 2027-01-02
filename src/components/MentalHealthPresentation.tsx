import type { Presentation } from "@/lib/presentations";
import { Sec, Ticks } from "./Sheets";
import { ConsultDomains } from "./ConsultDomains";
import { PresentationBanner } from "./PresentationBanner";

/** Presentation-specific assessment data stays in the individually fetched sheet. */
export function MentalHealthPresentation({ p }: { p: Presentation }) {
  const assessment = p.mentalHealthAssessment;
  if (!assessment) return null;
  return <article aria-label="Mental health presentation" className="mx-auto w-full max-w-5xl px-4 text-base leading-relaxed">
    <PresentationBanner p={p} visit={`Mental health assessment · ${assessment.category === "B" ? "Semi-clinical" : "Clinical"}`} />
    <header className="border-b pb-5">
      <p className="mt-4">{assessment.introduction}</p>
      <a className="no-print mt-3 inline-block font-semibold text-primary underline" href="#additional-sheet">Go to additional sheet — previous consultation</a>
    </header>
    <div className="mt-5 space-y-5">
      <div data-testid="mh-step-1a"><Sec n="Step 1A" title="Patient looks well — what brings you in?" color="blue"><p>Open with “What brings you in today?”, then follow the sections below in order. If any safety concern emerges, go straight to the risk assessment.</p></Sec></div>
      {assessment.sections.map((section, i) => <Sec key={section.title} n={String(i + 1)} title={section.title} color={i === 0 || /Risk assessment|Safety plan/.test(section.title) ? "red" : i % 2 ? "teal" : "blue"}>
        <Ticks items={section.items} />
        {section.title === "Mental state examination (MSE)" && <div className="mt-4 overflow-x-auto"><table className="grid-t">
          <thead><tr><th>Domain</th><th>What to ask or observe</th><th>Interpretation and action</th></tr></thead>
          <tbody>{assessment.mentalState.map(row => <tr key={row.domain}><th scope="row">{row.domain}</th><td>{row.assess}</td><td>{row.interpretation}</td></tr>)}</tbody>
        </table></div>}
      </Sec>)}
      <ConsultDomains p={p} />
    </div>
  </article>;
}