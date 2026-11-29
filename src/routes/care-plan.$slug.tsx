import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { carePlan } from "@/lib/carePlans";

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
  const [html, setHtml] = useState<string | null>(null);
  const [state, setState] = useState<"loading" | "missing" | "failed" | "ok">("loading");
  useEffect(() => {
    let live = true;
    setHtml(null); setState("loading");
    fetch(`/care-plans/${slug}.html`)
      .then((r) => (r.status === 404 ? (live && setState("missing"), null) : r.ok ? r.text() : Promise.reject()))
      .then((t) => { if (live && t !== null) { setHtml(t); setState("ok"); } })
      .catch(() => live && setState("failed"));
    return () => { live = false; };
  }, [slug]);
  return (
    <main className="mx-auto max-w-[1200px] px-3 py-4">
      <Link to="/care-plan" className="text-sm underline">← All care plan sheets</Link>
      <h1 className="my-2 rounded-md bg-primary px-4 py-2 font-display text-2xl font-bold text-primary-foreground">{p.title}</h1>
      {state === "ok" && <p className="mb-3 rounded border border-amber-400 bg-amber-50 px-3 py-2 text-sm text-amber-900">AI-drafted, unreviewed. Check MBS item numbers and rules on MBS Online before you claim.</p>}
      <section className="sec blue mb-3"><h2 className="sec-h">{p.brief}</h2>
        <div className="exam-module p-3 text-[0.95rem] leading-relaxed">
          {state === "loading" && <p className="text-muted-foreground">Loading…</p>}
          {state === "missing" && <p>This sheet is still being written. <Link to="/ref/$slug" params={{ slug: "care-plans" }} className="underline">Read the overview guide</Link> meanwhile.</p>}
          {state === "failed" && <p>This sheet could not load. Check your connection and reload the page.</p>}
          {html && <div dangerouslySetInnerHTML={{ __html: html }} />}
        </div>
      </section>
    </main>
  );
}
