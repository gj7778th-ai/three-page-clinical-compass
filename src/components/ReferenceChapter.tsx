import { ClinicalPlates } from "@/components/ClinicalPlates";
import type { ReactNode } from "react";
import type { Presentation } from "@/lib/presentations";
import { presentationChapters } from "@/lib/chapters";
import { REFERENCE_CHAPTERS, chapterContent } from "@/lib/referenceChapters";
import { SheetBanner } from "./SheetBanner";

const LABELS: Record<string, string> = {
  abcde: "Assessment", call000: "Call 000", exam: "Examination", ecg: "Electrocardiogram", bloods: "Blood tests", imaging: "Imaging", common: "Common", lessCommon: "Less common", rare: "Rare", masquerades: "Masquerades", notToBeMissed: "Not to be missed",
  healthChecks: "Health checks", carePlan: "Care plans", immunisations: "Immunisation", screening: "Screening", gpAids: "GP aids", populationHealth: "Population health", name: "Checklist", columns: "Columns", rows: "Checklist rows", actions: "Actions", red: "Call 000", amber: "Same-day review", green: "Routine review", answers: "Answers",
  why: "Why", positive: "If positive", followUp: "Then ask", suggests: "Suggests", sn: "Sensitivity", sp: "Specificity", lr: "Likelihood ratio", pointsTo: "Points to", ask: "Ask", management: "Then", clue: "Clue", ruleOut: "To exclude", when: "When", advice: "Advice", dose: "Dose", route: "Route", frequency: "Frequency", duration: "Duration", sideEffects: "Adverse effects", adverse: "Adverse effects", contraindications: "Contraindications", interactions: "Interactions", monitoring: "Monitoring", pbs: "PBS", indication: "Indication", class: "Class", medicines: "Medicines", features: "Features", discriminator: "Discriminating clue", tests: "Tests", expected: "Expected finding", changes: "What it changes", result: "Result", finding: "Finding", ddx: "Consider", disposition: "Disposition", band: "Band", action: "Action",
};
const labelOf = (k: string) => LABELS[k] ?? k.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (s) => s.toUpperCase());

/** "*Chaperone policy: * text" in the source becomes a bold sub-heading. */
function Text({ s }: { s: string }) {
  const parts = s.split(/\*([^*]+)\*/);
  return <span className="break-words">{parts.map((t, i) => (i % 2 ? <strong key={i} className="text-primary">{t.trim()} </strong> : t))}</span>;
}
function Row({ o }: { o: Record<string, unknown> }) {
  const entries = Object.entries(o), [first, ...rest] = entries;
  if (!first) return null;
  const flat = (v: unknown) => typeof v === "string";
  return <>
    {flat(first[1]) ? <strong><Text s={first[1] as string} /></strong> : <Value v={first[1]} />}
    {rest.length > 0 && <ul className="mt-1 space-y-0.5 pl-4 text-[0.95em]">{rest.map(([k, v]) => <li key={k} className="min-w-0"><span className="font-semibold text-muted-foreground">{labelOf(k)}: </span>{flat(v) ? <Text s={v as string} /> : <Value v={v} />}</li>)}</ul>}
  </>;
}
function Value({ v }: { v: unknown }): ReactNode {
  if (typeof v === "string") return <Text s={v} />;
  if (Array.isArray(v)) {
    if (v.every((x) => typeof x === "string") && v.length <= 4 && v.every((x) => (x as string).length < 90)) return <Text s={v.join(" — ")} />;
    return <ul className="list-disc space-y-1.5 pl-5">{v.map((x, i) => <li key={i} className="min-w-0"><Value v={x} /></li>)}</ul>;
  }
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    if (Object.values(o).some((x) => typeof x === "string")) return <Row o={o} />;
    return <div className="space-y-3">{Object.entries(o).map(([k, x]) => <div key={k} className="min-w-0"><h4 className="font-semibold text-primary">{labelOf(k)}</h4><div className="mt-1"><Value v={x} /></div></div>)}</div>;
  }
  return null;
}

/** Native expandable question sets keep the chapter readable on desktop and mobile. */
function Frameworks({ v }: { v: unknown }): ReactNode {
  if (!Array.isArray(v)) return <Value v={v} />;
  return <div className="space-y-2">{v.map((item, i) => {
    if (!item || typeof item !== "object" || typeof item.name !== "string")
      return <div key={i}><Value v={item} /></div>;
    const { name, ...content } = item as Record<string, unknown> & { name: string };
    return <details key={name} className="min-w-0 rounded-md border bg-background">
      <summary className="cursor-pointer break-words px-3 py-3 font-semibold text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
        <Text s={name} />
      </summary>
      <div className="space-y-3 border-t px-3 py-3">
        {Object.entries(content).map(([k, value]) => <div key={k} className="min-w-0">
          <h4 className="mb-1 font-semibold text-navy">{k === "use" ? "When to use" : k === "note" ? "Clinical notes" : labelOf(k)}</h4>
          <Value v={value} />
        </div>)}
      </div>
    </details>;
  })}</div>;
}

/** Chapter reader for History Taking and Physical Examination: the sheet's own wording under teaching headings, with no patient quote, well/unwell triage line or numbered consultation steps. */
export function ReferenceChapter({ p }: { p: Presentation }) {
  const spec = REFERENCE_CHAPTERS[p.number];
  if (!spec) return null;
  const seq = presentationChapters.flatMap((c) => c.items).find((i) => i.n === p.number)?.seq ?? p.number;
  const { sections } = chapterContent(p as unknown as Record<string, unknown>, spec);
  return <article data-testid="reference-chapter" className="mx-auto w-full max-w-5xl px-4 text-base leading-relaxed">
    <SheetBanner eyebrow={`GP ATLAS · THREE PAGE CLINICAL COMPASS · ${spec.name.toUpperCase()} · P${seq}`} title={p.shortTitle || spec.name}><span>{spec.name} · Reference chapter</span></SheetBanner>
    {p.subtitle && <p className="my-4 text-lg">{p.subtitle}</p>}
    <nav aria-label="Chapter contents" className="my-4 rounded-lg border bg-card p-4"><h2 className="font-display text-xl font-bold text-primary">Contents</h2><ol className="mt-3 grid list-decimal gap-x-8 gap-y-1 pl-5 sm:grid-cols-2">{sections.map((s) => <li key={s.id}><a href={`#chapter-${s.id}`} className="underline">{s.heading}</a></li>)}</ol></nav>
    {sections.map((s, i) => <section key={s.id} id={`chapter-${s.id}`} className="my-4 min-w-0 scroll-mt-20 rounded-lg border bg-card p-4">
      <h2 className="mb-3 border-b pb-2 font-display text-xl font-bold text-primary">{i + 1}. {s.heading}</h2>
      <div className="space-y-4">{s.parts.map((part) => <div key={part.path} className="min-w-0">{part.label && <h3 className="mb-1 font-semibold text-navy">{part.label}</h3>}{part.expandable ? <Frameworks v={part.value} /> : <Value v={part.value} />}</div>)}</div>
    </section>)}
    {p.number === 1957 && <ClinicalPlates groups={["14_History_Taking"]} />}
  </article>;
}
