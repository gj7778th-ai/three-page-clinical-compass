import { SheetNav } from "@/components/SheetNav";
import { bannerImages } from "@/lib/pictureBanner";
import { CARE_PLANS as NAV_C } from "@/lib/carePlans";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { highlight } from "@/lib/highlight";
import { carePlan } from "@/lib/carePlans";
import { PageEditor } from "@/components/PageEditor";
import { OwnerToolbar, Withdrawn } from "@/components/OwnerToolbar";
import { useIsOwnerOnly, useOverride } from "@/lib/owner";

export const Route = createFileRoute("/care-plan/$slug")({
  loader: ({ params }) => {
    const p = carePlan(params.slug);
    if (!p) throw notFound();
    return { title: p.title };
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.title ?? "Care plan"} – GP Care Plan Sheet` }, { name: "description", content: "Eligibility, MBS items, step-by-step consult, worked example, review and references." }] }),
  notFoundComponent: () => <main className="p-6">Care plan sheet not found. <Link to="/care-plan" className="underline">All care plan sheets</Link></main>,
  errorComponent: () => <main className="p-6">This sheet could not be shown. <Link to="/care-plan" className="underline">All care plan sheets</Link></main>,
  component: CarePlanSheet,
});

function CarePlanSheet() {
  const { slug } = Route.useParams();
  const p = carePlan(slug)!;
  const owner = useIsOwnerOnly();
  const { data: override, isLoading: checking } = useOverride("guide", `care-plan:${slug}`);
  // A withdrawn sheet is not requested for readers; its file is also left out of the published site.
  const withheld = checking || (!!override?.deleted && !owner);
  const [html, setHtml] = useState<string | null>(null);
  const [state, setState] = useState<"loading" | "missing" | "failed" | "ok">("loading");
  useEffect(() => {
    let live = true;
    setHtml(null); setState("loading");
    if (withheld) return;
    fetch(`/care-plans/${slug}.html`)
      .then((r) => (r.status === 404 ? (live && setState("missing"), null) : r.ok ? r.text() : Promise.reject()))
      .then((t) => { if (live && t !== null) { setHtml(t); setState("ok"); } })
      .catch(() => live && setState("failed"));
    return () => { live = false; };
  }, [slug, withheld]);
  if (override?.deleted && !owner) return <Withdrawn />;
  return (
    <main className="mx-auto max-w-[1200px] px-3 py-4">
      <SheetNav items={NAV_C} slug={slug} route="/care-plan/$slug" back="/care-plan" backLabel="All care plan sheets" />
      <h1 className="my-2 rounded-md bg-primary px-4 py-2 font-display text-2xl font-bold text-primary-foreground">{p.title}</h1>
      <OwnerToolbar kind="guide" id={`care-plan:${slug}`} source={html ?? ""} format="html" />
      <section className="sec blue mb-3"><h2 className="sec-h">{p.brief}</h2>
        <div className="exam-module p-3 text-[0.95rem] leading-relaxed">
          {state === "loading" && <p className="text-muted-foreground">Loading…</p>}
          {state === "missing" && <p>This sheet is still being written. <Link to="/ref/$slug" params={{ slug: "care-plans" }} className="underline">Read the overview guide</Link> meanwhile.</p>}
          {state === "failed" && <p>This sheet could not load. Check your connection and reload the page.</p>}
          {html && <PageEditor kind="guide" id={`care-plan:${slug}`} html={override?.body ?? html} original={html} />}
        </div>
      </section>
      <SheetNav items={NAV_C} slug={slug} route="/care-plan/$slug" back="/care-plan" backLabel="All care plan sheets" />
      <OwnerToolbar kind="guide" id={`care-plan:${slug}`} source={html ?? ""} format="html" />
    </main>
  );
}

function HlHtml({ html }: { html: string }) { const r = useRef<HTMLDivElement>(null); useEffect(() => { if (r.current) { highlight(r.current); bannerImages(r.current); } }, [html]); return <div ref={r} dangerouslySetInnerHTML={{ __html: html }} />; }
