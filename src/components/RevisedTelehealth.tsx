import type { Presentation } from "@/lib/presentations";
import { Sec, Ticks } from "./Sheets";

/** Related pages and the revision note for the revised tele-consultation topics (owner, 2 Jan 2027). Plain anchors: the targets are existing reading pages named by the overlay file. */
export function RevisedLinks({ p }: { p: Presentation }) {
  return <>
    {p.revisedNote ? <p className="mt-2 text-[0.9em] text-muted-foreground" data-testid="revised-note">{p.revisedNote}</p> : null}
    {p.revisedLinks?.length ? <p className="no-print mt-2">{p.revisedLinks.map((l) => <a key={l.to} href={l.to} className="mr-4 font-semibold text-primary underline">{l.label} →</a>)}</p> : null}
  </>;
}
export function SourceList({ sources }: { sources: NonNullable<Presentation["revisedSources"]> }) {
  return <ul className="ticks">{sources.map((s) => <li key={s.title}><span>{s.url ? <a href={s.url} target="_blank" rel="noreferrer" className="underline">{s.title}</a> : s.title}</span></li>)}</ul>;
}
/** Revised safety, decision and management points shown above the clinical or mixed layout of a tele-consultation topic. */
export function RevisedTelehealth({ p }: { p: Presentation }) {
  if (!p.revisedSections?.length) return null;
  return <section className="mx-auto mb-4 w-full max-w-5xl px-3" data-testid="revised-telehealth" aria-label="Revised telehealth points">
    <h2 className="mb-1 text-lg font-bold text-primary">Telehealth points for this consultation</h2>
    <RevisedLinks p={p} />
    <div className="mt-2 space-y-3">
      {p.revisedSections.map((s, i) => <Sec key={s.title} title={s.title} color={i === 0 || /red flag/i.test(s.title) ? "red" : /cannot/i.test(s.title) ? "orange" : "blue"}><Ticks items={s.items} /></Sec>)}
      {p.revisedSources?.length ? <Sec title="Sources" color="teal"><SourceList sources={p.revisedSources} /></Sec> : null}
    </div>
  </section>;
}

/** Topic-specific action and follow-up additions from the owner Part 1 PDFs, shown without replacing any existing sheet sections. */
export function PdfArticleAdditions({ p }: { p: Presentation }) {
  const a = p.pdfArticle;
  if (!a?.sections.length) return null;
  return <section className="mx-auto mb-5 w-full max-w-5xl px-3" data-testid="pdf-article-additions" aria-label="Additional topic-specific article material">
    <h2 className="mb-1 text-lg font-bold text-primary">Additional topic-specific action and follow-up</h2>
    <p className="mb-2 text-[0.9em] text-muted-foreground">{a.source}</p>
    <div className="space-y-3">{a.sections.map((s) => <Sec key={s.title} title={s.title} color={/Safety|escalation/.test(s.title) ? "red" : "blue"}><Ticks items={s.items} /></Sec>)}</div>
  </section>;
}
