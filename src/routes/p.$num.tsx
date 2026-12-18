import { StepControls } from "@/components/Sheets";
import { batchHistoryFor } from "@/lib/historyBatch001";
import { SheetBanner } from "@/components/SheetBanner";
import { chapterOfNumber } from "@/lib/chapterOf";
import { patientWords } from "@/lib/sheetHeader";
import { highlightClinical, termsFromNames } from "@/lib/clinicalHighlight";
import { MasterSheet } from "@/components/MasterSheet";
import { usesMasterTemplate } from "@/lib/masterTemplate";
import { catalogueIdForP } from "@/lib/chapters";
import { chapterContext } from "@/lib/chapterNav";
import { ChapterNav } from "@/components/ChapterNav";
import { ReviewLog } from "@/components/ReviewLog";
import { useEffect, useRef, type ReactNode } from "react";
import { PresentationNavigator } from "@/components/PresentationNavigator";
import { createFileRoute, Link, notFound, redirect, type ErrorComponentProps } from "@tanstack/react-router";
import { SheetLoadError } from "@/components/SheetLoadError";
import { loadPresentation, builtNumbers } from "@/lib/presentations";
import { presentationChapters, MERGED_INTO } from "@/lib/chapters";

const seqOf = new Map(presentationChapters.flatMap((c) => c.items.map((i) => [i.n, i.seq] as const)));
import { OwnerToolbar, Withdrawn } from "@/components/OwnerToolbar";
import { useIsOwner, useOverride, applyJsonOverride } from "@/lib/owner";
import { AdminSheets } from "@/components/AdminSheets";
import { adminKind, isRequestPresentation } from "@/lib/nonClinical";
import { QuickLookCard } from "@/components/QuickLookCard";
import { ReviewBox, CitationList } from "@/components/SheetReview";
import { SheetOne, SheetExam, SheetTwo, SheetThree, SheetFour } from "@/components/Sheets";
import { ModifiedPresentation, ClinicalModules } from "@/components/ModifiedPresentation";
import { classifyPresentation, CATEGORY_LABELS, substantive } from "@/lib/presentationClassification";
import { MentalHealthPresentation } from "@/components/MentalHealthPresentation";
import type { Presentation } from "@/lib/presentations";

/** Source-backed visual rollout only. Audited master sheets retain their own renderer. */
function BatchPresentationFrame({ p, children }: { p: Presentation; children: ReactNode }) {
  const root=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const el=root.current; if(!el) return;
    const terms={ conditions:termsFromNames([...(p.template?.ddxRows??[]).map(x=>x.condition),...(p.notToBeMissed??[]).map(x=>x.condition)].filter((x):x is string=>typeof x==="string")), drugs:(p.drugs??[]).map(x=>x.drug).filter((x):x is string=>typeof x==="string") };
    const prepare=()=>{observer.disconnect();for(const table of el.querySelectorAll<HTMLTableElement>("table.cp-table:not([data-v2])")){const heads=Array.from(table.querySelectorAll("thead th")).map(x=>x.textContent??"");for(const row of table.querySelectorAll<HTMLTableRowElement>("tbody > tr")){let i=0;for(const cell of Array.from(row.cells)){if(heads[i])cell.dataset.label=heads[i];i+=cell.colSpan;}}}highlightClinical(el,terms);observer.observe(el,{childList:true,subtree:true});};
    const observer=new MutationObserver(prepare);prepare();return ()=>observer.disconnect();
  },[p]);
  return <div ref={root} className="chest-pain-reference batch-presentation-frame" data-testid="batch-p1-style"><SheetBanner anchor="overview" eyebrow={`GP ATLAS · THREE PAGE CLINICAL COMPASS · ${chapterOfNumber(p.number).toUpperCase()} · P${seqOf.get(p.number)??p.number}`} title={p.shortTitle || p.title || p.presentation} quote={patientWords(p.presentation)}><span>General practice · presentation sheet</span></SheetBanner>{children}</div>;
}

function PresentationBody({ p }: { p: Presentation }) {
  if (usesMasterTemplate(p.number) && (p as { redesign?: unknown }).redesign) return <MasterSheet p={p} />;
  const category = classifyPresentation(p);
  if (category === "B" || (category === "C" && p.professionalSections?.length)) return <ModifiedPresentation p={p} />;
  if (category === "C") return <div className="mx-auto w-full max-w-5xl"><p className="px-4 font-semibold text-primary">Type C — {CATEGORY_LABELS.C}</p><ClinicalModules p={p} /><AdminSheets p={p} kind={adminKind(p.number, p.presentation) ?? "ethical"} /></div>;
  const content = <><p className="mx-auto w-full max-w-5xl px-4 font-semibold text-emerald-800">Type A — {CATEGORY_LABELS.A}</p><SheetOne p={p} /><SheetExam p={p} /><SheetTwo p={p} />{substantive(p.drugs).length > 0 && !isRequestPresentation(p.number, p.presentation) && <SheetThree p={p} />}<SheetFour p={p} /></>;
  return batchHistoryFor(p.number) ? <BatchPresentationFrame p={p}>{content}</BatchPresentationFrame> : content;
}

export const Route = createFileRoute("/p/$num")({
  loader: async ({ params }) => {
    const byP = catalogueIdForP(params.num);
    if (byP) throw redirect({ to: "/p/$num", params: { num: String(byP) }, statusCode: 301 });
    const into = MERGED_INTO[Number(params.num)];
    if (into) throw redirect({ to: "/p/$num", params: { num: String(into) }, statusCode: 301 });
    const p = await loadPresentation(Number(params.num));
    if (!p) throw notFound();
    return { p };
  },
  head: ({ loaderData }) => {
    const t = loaderData ? `${loaderData.p.presentation} – GP Reference` : "GP Reference";
    const d = loaderData ? `Presentation-specific assessment, advice and follow-up for “${loaderData.p.presentation}” in GP Atlas.` : "Australian general practice presentation reference.";
    return {
      meta: [
        { title: t }, { name: "description", content: d },
        { property: "og:title", content: t }, { property: "og:description", content: d },
        { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" },
      ],
    };
  },
  errorComponent: (props: ErrorComponentProps) => <SheetLoadError {...props} back={{ to: "/book", label: "Back to contents" }} />,
  notFoundComponent: () => <p className="p-6">This presentation sheet does not exist. <Link to="/book" className="underline">Back to contents</Link></p>,
  component: Page,
});

function Page() {
  const { p: base } = Route.useLoaderData();
  const sheetScope = useRef<HTMLDivElement>(null);
  const owner = useIsOwner();
  const { data: ov } = useOverride("presentation", String(base.number));
  const p = applyJsonOverride(base, ov);
  const withdrawn = !!ov?.deleted && !owner;
  const drafted = !!(p as { review?: string }).review;
  useEffect(() => {
    if (withdrawn) return;
    window.__lovableEvents?.track?.("project.presentation_opened", { number: base.number, review: drafted ? "ai-drafted" : "reviewed" });
  }, [base.number, withdrawn]); // eslint-disable-line react-hooks/exhaustive-deps
  if (ov?.deleted && !owner) return <Withdrawn />;
  const ctx = chapterContext(p.number, (n) => builtNumbers.has(n));
  const prev = ctx?.prev, next = ctx?.next;
  const cnav = ctx && <ChapterNav name={ctx.name} slug={ctx.slug} prev={prev} next={next} />;
  return (
    <div className={usesMasterTemplate(base.number) ? "chest-pain-page" : undefined}>
      <nav className="no-print sticky top-0 z-10 flex items-center gap-2 bg-navy px-2 py-2 sm:gap-3 sm:px-4 text-primary-foreground">
        <Link to="/book" hash={ctx ? `chapter-${ctx.slug}` : ""} className="shrink-0 font-display text-lg font-bold">← <span className="hidden sm:inline">Back to chapter</span><span className="sm:hidden">Chapter</span></Link>
        <span className="min-w-0 flex-1 truncate">P{seqOf.get(p.number) ?? p.number} {p.presentation}</span>
        <QuickLookCard p={p as unknown as Record<string, unknown>} kind={adminKind(p.number, p.presentation)} title={p.presentation} num={p.number} />
        {prev && <Link to="/p/$num" params={{ num: String(prev.n) }} className="shrink-0 px-1 sm:px-2">‹ Prev</Link>}
        {next && <Link to="/p/$num" params={{ num: String(next.n) }} className="shrink-0 rounded bg-secondary text-secondary-foreground px-2 py-1 font-semibold sm:px-3">Next ›</Link>}
      </nav>
      {ctx && !usesMasterTemplate(base.number) && <ChapterNav name={ctx.name} slug={ctx.slug} prev={prev} next={next} title={`P${seqOf.get(p.number) ?? p.number} ${p.presentation}`} />}
      {/\b(rash|itch|prurit|blister|bulla|skin|mole|pigment|naev|eczema|dermat|psoria|urticaria|spot|lesion)/i.test(p.presentation) && (
        <p className="no-print mx-auto mt-3 max-w-5xl rounded-md border bg-card px-3 py-2 text-sm">Skin presentation: follow the <Link to="/ref/$slug" params={{ slug: "dermatology-scheme" }} className="font-semibold underline">dermatology consultation scheme</Link> (describe the lesion, pattern, pathways, biopsy and dermoscopy).</p>
      )}
      <OwnerToolbar kind="presentation" id={String(base.number)} source={base} />
      {!usesMasterTemplate(base.number) && <PresentationNavigator scope={sheetScope} sheetKey={base.number} />}
      {!usesMasterTemplate(base.number) && <StepControls />}
      <div ref={sheetScope} className="sheet-wrap presentation-sheet-wrap flex flex-col overflow-x-auto">
        {p.mentalHealthAssessment ? <>
          <MentalHealthPresentation p={p} />
          {p.additionSheet && <section id="additional-sheet" aria-label="Additional sheet — previous consultation" className="flex scroll-mt-20 flex-col gap-6">
            <header className="mx-auto w-full max-w-5xl border-t px-4 pt-6"><h2 className="font-display text-2xl font-bold text-primary">Additional sheet — previous consultation</h2><p className="mt-2">The previous sheet is retained below in full, including its clinical, practical and legal information.</p></header>
            <PresentationBody p={p.additionSheet} />
          </section>}
        </> : <PresentationBody p={p} />}
      </div>
      {cnav}
      <CitationList refs={p.references} />
      <OwnerToolbar kind="presentation" id={String(base.number)} source={base} />
      <ReviewBox num={base.number} />
      <ReviewLog num={base.number} />
    </div>
  );
}
