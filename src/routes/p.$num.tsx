import { PathwayLinks } from "@/components/PathwayLinks";
import { pathwaysForPresentation } from "@/lib/pathwayLinks";
import { ReferenceChapter } from "@/components/ReferenceChapter";
import { isReferenceChapter } from "@/lib/referenceChapters";
import { StepControls } from "@/components/Sheets";
import { MasterSheet } from "@/components/MasterSheet";
import { usesMasterTemplate } from "@/lib/masterTemplate";
import { isMixedSheet } from "@/lib/mixedSheets";
import { MixedSheet } from "@/components/MixedSheet";
import { catalogueIdForP } from "@/lib/chapters";
import { chapterContext } from "@/lib/chapterNav";
import { ChapterNav } from "@/components/ChapterNav";
import { ReviewLog } from "@/components/ReviewLog";
import { useEffect, useRef } from "react";
import { PresentationNavigator } from "@/components/PresentationNavigator";
import { createFileRoute, Link, notFound, redirect, type ErrorComponentProps } from "@tanstack/react-router";
import { SheetLoadError } from "@/components/SheetLoadError";
import { loadPresentation, builtNumbers, withPresentationNumber } from "@/lib/presentations";
import { presentationChapters, MERGED_INTO } from "@/lib/chapters";

const seqOf = new Map(presentationChapters.flatMap((c) => c.items.map((i) => [i.n, i.seq] as const)));
import { OwnerToolbar, Withdrawn } from "@/components/OwnerToolbar";
import { useIsOwner, useOverride, useAllOverrides, applyJsonOverride } from "@/lib/owner";
import { AdminSheets } from "@/components/AdminSheets";
import { adminKind, isRequestPresentation } from "@/lib/nonClinical";
import { QuickLookCard } from "@/components/QuickLookCard";
import { SheetSummary } from "@/components/SheetSummary";
import { ReviewBox, CitationList } from "@/components/SheetReview";
import { SheetOne, SheetExam, SheetTwo, SheetThree, SheetFour } from "@/components/Sheets";
import { ModifiedPresentation, ClinicalModules } from "@/components/ModifiedPresentation";
import { classifyPresentation, CATEGORY_LABELS, substantive } from "@/lib/presentationClassification";
import { RevisedTelehealth, PdfArticleAdditions } from "@/components/RevisedTelehealth";
import { MentalHealthPresentation } from "@/components/MentalHealthPresentation";
import type { Presentation } from "@/lib/presentations";

function PresentationBody({ p, original }: { p: Presentation; original?: boolean }) {
  if (isReferenceChapter(p.number)) return <ReferenceChapter p={p} />;
  if (!original && usesMasterTemplate(p)) return <MasterSheet p={p} />;
  if (!original && isMixedSheet(p)) return <MixedSheet p={p} />;
  const category = classifyPresentation(p);
  if (category === "B" || (category === "C" && p.professionalSections?.length)) return <ModifiedPresentation p={p} />;
  if (category === "C") return <div className="mx-auto w-full max-w-5xl"><p className="px-4 font-semibold text-primary">Type C — {CATEGORY_LABELS.C}</p><ClinicalModules p={p} /><AdminSheets p={p} kind={adminKind(p.number, p.presentation) ?? "ethical"} /></div>;
  return <><p className="mx-auto w-full max-w-5xl px-4 font-semibold text-emerald-800">Type A — {CATEGORY_LABELS.A}</p><SheetOne p={p} /><SheetExam p={p} /><SheetTwo p={p} />{substantive(p.drugs).length > 0 && !isRequestPresentation(p.number, p.presentation) && <SheetThree p={p} />}<SheetFour p={p} /></>;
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
  const { data: allOverrides } = useAllOverrides("presentation");
  const { data: ov } = useOverride("presentation", String(base.number));
  const p = withPresentationNumber(applyJsonOverride(base, ov), base.number);
  const withdrawn = !!ov?.deleted && !owner;
  const drafted = !!(p as { review?: string }).review;
  useEffect(() => {
    if (withdrawn) return;
    window.__lovableEvents?.track?.("project.presentation_opened", { number: base.number, review: drafted ? "ai-drafted" : "reviewed" });
  }, [base.number, withdrawn]); // eslint-disable-line react-hooks/exhaustive-deps
  if (ov?.deleted && !owner) return <Withdrawn />;
  const master = usesMasterTemplate(p) || isMixedSheet(p);
  const hidden = new Set((allOverrides ?? []).filter((x) => x.deleted && !owner).map((x) => Number(x.key)));
  const ctx = chapterContext(p.number, (n) => builtNumbers.has(n) && !hidden.has(n));
  const prev = ctx?.prev, next = ctx?.next;
  const cnav = ctx && <ChapterNav name={ctx.name} slug={ctx.slug} prev={prev} next={next} />;
  const teleconsultation = (base.number >= 2613 && base.number <= 2637) || base.number === 3121;
  return (
    <div className={master ? "chest-pain-page" : teleconsultation ? "teleconsultation-page" : undefined}>
      {!isReferenceChapter(p.number) && (
      <nav aria-label="Presentation quick navigation" className="no-print sticky top-0 z-10 flex flex-wrap items-center gap-2 bg-navy px-2 py-2 sm:gap-3 sm:px-4 text-primary-foreground">
        <Link to="/book" hash={ctx ? `chapter-${ctx.slug}` : ""} className="shrink-0 font-display text-lg font-bold">← <span className="hidden sm:inline">Back to chapter</span><span className="sm:hidden">Chapter</span></Link>
        <Link to="/book" className="shrink-0 rounded border px-2 py-1 text-sm font-semibold">Back to Book</Link>
        <span className="min-w-0 flex-1 truncate">P{seqOf.get(p.number) ?? p.number} {p.presentation}</span>
        <QuickLookCard p={p as unknown as Record<string, unknown>} kind={adminKind(p.number, p.presentation)} title={p.presentation} num={p.number} />
        {prev && <Link to="/p/$num" params={{ num: String(prev.n) }} className="shrink-0 px-1 sm:px-2">‹ Prev</Link>}
        {next && <Link to="/p/$num" params={{ num: String(next.n) }} className="shrink-0 rounded bg-secondary text-secondary-foreground px-2 py-1 font-semibold sm:px-3">Next ›</Link>}
      </nav>
      )}
      {ctx && <ChapterNav name={ctx.name} slug={ctx.slug} prev={prev} next={next} title={`P${seqOf.get(p.number) ?? p.number} ${p.presentation}`} />}
      {/\b(rash(?:es)?|itch\w*|prurit\w*|blisters?|bulla\w*|skin|moles?|pigment\w*|naev\w*|eczema|dermat\w*|psoria\w*|urticaria|spots?|lesions?)\b/i.test(p.presentation) && (
        <p className="no-print mx-auto mt-3 max-w-5xl rounded-md border bg-card px-3 py-2 text-sm">Skin presentation: follow the <Link to="/ref/$slug" params={{ slug: "dermatology-scheme" }} className="font-semibold underline">dermatology consultation scheme</Link> (describe the lesion, pattern, pathways, biopsy and dermoscopy).</p>
      )}
      <OwnerToolbar kind="presentation" id={String(base.number)} source={base} />
      {!ov?.body && <div className="mx-auto w-full max-w-5xl px-3 pt-3"><SheetSummary kind="pres" id={String(base.number)} /></div>}
      {!ov?.body && teleconsultation && <RevisedTelehealth p={p} />}
      {!ov?.body && teleconsultation && <div className="mx-auto w-full max-w-5xl px-3"><SheetSummary kind="teleconsult" id={String(base.number)} /></div>}
      {!master && !isReferenceChapter(p.number) && <PresentationNavigator scope={sheetScope} sheetKey={base.number} />}
      {!master && !isReferenceChapter(p.number) && <StepControls />}
      <div key={base.number} ref={sheetScope} className="sheet-wrap presentation-sheet-wrap flex flex-col overflow-x-auto">
        {p.mentalHealthAssessment ? <>
          <MentalHealthPresentation p={p} />
          {p.additionSheet && <section id="additional-sheet" aria-label="Additional sheet — previous consultation" className="flex scroll-mt-20 flex-col gap-6">
            <header className="mx-auto w-full max-w-5xl border-t px-4 pt-6"><h2 className="font-display text-2xl font-bold text-primary">Additional sheet — previous consultation</h2><p className="mt-2">The previous sheet is retained below in full, including its clinical, practical and legal information.</p></header>
            <PresentationBody p={p.additionSheet} original />
          </section>}
        </> : <PresentationBody p={p} />}
      </div>
      {!ov?.body && <PdfArticleAdditions p={p} />}
      <PathwayLinks pathways={pathwaysForPresentation(base.number)} />
      {cnav}
      <CitationList refs={p.references} />
      <OwnerToolbar kind="presentation" id={String(base.number)} source={base} />
      <ReviewBox num={base.number} />
      <ReviewLog num={base.number} />
    </div>
  );
}
