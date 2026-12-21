import type { Presentation } from "@/lib/presentations";
import { presentationChapters } from "@/lib/chapters";
import { SheetBanner } from "./SheetBanner";

const labels: Record<string, string> = {
  objectives: "Consultation structure and objectives", history: "History-taking framework", items: "Questions and clinical context", mnemonic: "Framework", triage: "Emergency considerations when clinically indicated", abcde: "Assessment of an unstable patient", call000: "Immediate escalation", riskFactors: "Background and risk factors", examination: "Examination guided by the history", investigations: "Choosing investigations", riskTool: "Risk assessment", pathway: "Consultation pathway", differentials: "Developing a differential diagnosis", conditionMgmt: "Condition-specific management considerations", chronicPrevention: "Prevention", drugs: "Medicine considerations", interactionAlerts: "Medicine safety", specialPopulations: "Patient groups", patientEducation: "Patient information and shared decisions", followUp: "Follow-up", referral: "Referral", takeHome: "Take-home points", safetyNet: "Safety-netting", discriminators: "Discriminating questions", positiveFindings: "Interpreting findings", ecgPatterns: "Electrocardiogram considerations", homeRemedies: "Self-care considerations", homeCare: "Home care", procedures: "Procedure considerations", gpDomains: "GP domains", masquerades: "Masquerades", notToBeMissed: "Important diagnoses not to miss", drugSexHistory: "Medicines and sensitive history", openingQuestions: "Opening questions", closingQuestions: "Closing questions", systemsReview: "Systems review", recoveredNotes: "Further notes", reviewPoints: "Consultation pearls", variantDdx: "Patient-group considerations", template: "Additional history and assessment material", historyQuestions: "Additional questions", q: "Question", why: "Rationale", pos: "Positive-answer cues", neg: "Negative-answer limitations", alt: "Alternative-answer clues", ddxRows: "Differential assessment", safetyNetting: "Safety-netting", common: "Common", lessCommon: "Less common", rare: "Rare", area: "Area", question: "Question", detail: "Detail", label: "Focus", letter: "Element",
};
const labelOf = (key: string) => labels[key] ?? key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (s) => s.toUpperCase());
function Content({ value }: { value: unknown }) {
  if (value == null || value === "") return null;
  if (typeof value !== "object") return <span className="whitespace-pre-line break-words">{String(value)}</span>;
  if (Array.isArray(value)) return <ul className="list-disc space-y-2 pl-5">{value.map((v, i) => <li key={i}><Content value={v} /></li>)}</ul>;
  return <dl className="space-y-2">{Object.entries(value).map(([k, v]) => <div key={k} className="min-w-0"><dt className="font-semibold text-primary">{labelOf(k)}</dt><dd className="mt-1"><Content value={v} /></dd></div>)}</dl>;
}
/** Chapter reader: all source material retained, without patient-complaint banners or numbered P1 consultation steps. */
export function HistoryChapter({ p }: { p: Presentation }) {
  const seq = presentationChapters.flatMap((c) => c.items).find((i) => i.n === p.number)?.seq ?? p.number;
  const excluded = new Set(["id", "number", "n", "title", "shortTitle", "presentation", "subtitle", "references", "review", "aiDrafted"]);
  const sections = Object.entries(p).filter(([k, v]) => !excluded.has(k) && v != null && v !== "" && (!Array.isArray(v) || v.length > 0));
  return <article data-testid="history-chapter" className="mx-auto w-full max-w-5xl px-4 text-base leading-relaxed">
    <SheetBanner eyebrow={`GP ATLAS · THREE PAGE CLINICAL COMPASS · HISTORY TAKING · P${seq}`} title={p.shortTitle || p.presentation}><span>History Taking · Reference chapter</span></SheetBanner>
    {p.subtitle && <p className="my-4 text-lg">{p.subtitle}</p>}
    <nav aria-label="History chapter contents" className="my-4 rounded-lg border bg-card p-4"><h2 className="font-display text-xl font-bold text-primary">Contents</h2><ul className="mt-3 grid gap-2 sm:grid-cols-2">{sections.map(([k]) => <li key={k}><a href={`#history-${k}`} className="underline">{labelOf(k)}</a></li>)}</ul></nav>
    {sections.map(([k, v]) => <section key={k} id={`history-${k}`} className="my-4 min-w-0 scroll-mt-20 rounded-lg border bg-card p-4"><h2 className="mb-3 border-b pb-2 font-display text-xl font-bold text-primary">{labelOf(k)}</h2><Content value={v} /></section>)}
  </article>;
}
