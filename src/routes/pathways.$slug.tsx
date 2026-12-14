import { EcgStrip } from "@/components/Ecg";
import { bannerImages } from "@/lib/pictureBanner";
import { PATHWAY_ECGS } from "@/lib/ecgLinks";
import { ecgChapters } from "@/lib/ecgTopics";
import { SheetNav } from "@/components/SheetNav";
import { PATHWAYS as NAV_P } from "@/lib/pathways";
import { OwnerToolbar, Withdrawn } from "@/components/OwnerToolbar";
import { useIsOwner, useOverride } from "@/lib/owner";
import { stepGroups } from "@/lib/pathwaySteps";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { pathway, PATHWAYS } from "@/lib/pathways";
import { highlight } from "@/lib/highlight";
import { tabFor } from "@/lib/tabColors";

export const Route = createFileRoute("/pathways/$slug")({
  loader: ({ params }) => {
    const p = pathway(params.slug);
    if (!p) throw notFound();
    return { title: p.title };
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.title ?? "Clinical pathway"} – GP Atlas` }, { name: "description", content: "Australian GP decision pathway." }, { property: "og:title", content: `${loaderData?.title ?? "Clinical pathway"} – GP Atlas` }, { property: "og:description", content: "Australian GP decision pathway." }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" }] }),
  notFoundComponent: () => <main className="p-6">Guide not found. <Link to="/pathways" className="underline">All pathways</Link></main>,
  errorComponent: () => <main className="p-6">This sheet could not be shown. <Link to="/pathways" className="underline">All pathways</Link></main>,
  component: GuideSheet,
});

function GuideSheet() {
  const { slug } = Route.useParams();
  const owner = useIsOwner();
  const { data: ov } = useOverride("pathway", slug);
  const p = pathway(slug)!;
  const [html, setHtml] = useState<string | null>(null);
  const [state, setState] = useState<"loading" | "missing" | "failed" | "ok">("loading");
  useEffect(() => {
    let live = true;
    setHtml(null); setState("loading");
    fetch(`/pathways/${slug}.html`)
      .then((r) => (r.status === 404 ? (live && setState("missing"), null) : r.ok ? r.text() : Promise.reject()))
      .then((t) => { if (live && t !== null) { setHtml(t); setState("ok"); } })
      .catch(() => live && setState("failed"));
    return () => { live = false; };
  }, [slug]);
  if (ov?.deleted && !owner) return <Withdrawn />;
  return (
    <main className="mx-auto max-w-[1200px] px-3 py-4">
      <SheetNav items={NAV_P} slug={slug} route="/pathways/$slug" back="/pathways" backLabel="All pathways" />
      <OwnerToolbar kind={"pathway"} id={slug} source={html ?? ""} format="html" />
      {(() => { const sys = [...new Set(PATHWAYS.map((x) => x.system))]; const gi = sys.indexOf(p.system); return (
        <div className={`${tabFor(gi)} my-2 overflow-hidden rounded-md`}>
          <p className="tab-head px-4 pt-2 text-sm font-semibold">Chapter {gi + 1}. {p.system} · PW{sys.flatMap((s) => PATHWAYS.filter((x) => x.system === s)).findIndex((x) => x.slug === p.slug) + 1}</p>
          <h1 className="tab-head px-4 pb-2 font-display text-2xl font-bold">{p.title}</h1>
        </div>); })()}
      <section className="mb-3">
        <div className="exam-module chat-guide p-3 text-[0.95rem] leading-relaxed">
          {state === "loading" && <p className="text-muted-foreground">Loading…</p>}
          {state === "missing" && <p>This pathway is not available yet.</p>}
          {state === "failed" && <p>This sheet could not load. Check your connection and reload the page.</p>}
          {(ov?.body ?? html) && <Cascade html={ov?.body ?? html ?? ""} ecgs={PATHWAY_ECGS[p.slug]} />}
        </div>
      </section>
      {PATHWAY_ECGS[p.slug] && <section aria-label="Related ECG chapters" className="mb-4 rounded-lg border bg-card p-4"><h2 className="font-bold text-primary">Full ECG chapters</h2><div className="mt-2 grid gap-2 sm:grid-cols-2">{ecgChapters.filter((c) => c.pathway === p.slug).map((c) => <Link key={c.slug} to="/ecg/$slug" params={{ slug: c.slug }} className="text-primary underline">{c.title}</Link>)}<Link to="/ecg" className="font-semibold text-primary underline">Browse all ECG chapters</Link></div></section>}
      <OwnerToolbar kind="pathway" id={slug} source={html ?? ""} format="html" />
      <SheetNav items={NAV_P} slug={slug} route="/pathways/$slug" back="/pathways" backLabel="All pathways" />
    </main>
  );
}

const TONES = ["tab-5", "tab-2", "tab-4", "tab-3", "tab-7", "tab-6", "tab-9", "tab-8"];
function tone(h: string, i: number) {
  const t = h.slice(0, 200).toLowerCase();
  if (/red flag|unwell|emergency|abcde|urgent/.test(t)) return "tab-1";
  if (/refer|escalat/.test(t)) return "tab-10";
  return TONES[i % TONES.length]!;
}
/** Show each section of a pathway as a numbered step box joined by down arrows. */
function Cascade({ html, ecgs }: { html: string; ecgs?: string[] | undefined }) {
  const parts = html.split(/(?=<h2[\s>])/i).map((x) => x.trim()).filter(Boolean);
  const groups = stepGroups(parts);
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => { if (ref.current) { highlight(ref.current); bannerImages(ref.current); } }, [html]);
  return (
    <ol ref={ref} className="pathway-cascade list-none p-0 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:[color:var(--tab-c)]">
      {groups.map((g, i) => (
        <li key={i}>
          {i > 0 && <div aria-hidden data-testid="step-arrow" className={`${tone(g[0]!.html, i)} flex flex-col items-center py-1 [color:var(--tab-c)]`}><span className="h-12 w-1.5 rounded-full bg-current" /><span className="h-0 w-0 border-x-[12px] border-t-[16px] border-x-transparent border-t-current" /></div>}
          <div className={g.length > 1 ? "grid gap-3 md:grid-cols-2" : ""}>
            {g.map((b, j) => (
              <div key={j} className={`${g.length > 1 ? (j ? "tab-1" : "tab-5") : tone(b.html, i)} tab-card pathway-step min-w-0 rounded-md border bg-card p-3 shadow-sm`}>
                {b.label && <div className="mb-2 text-center"><span className="tab-head inline-block rounded-full px-4 py-1 text-sm font-bold">{b.label}</span></div>}
                <div dangerouslySetInnerHTML={{ __html: b.html }} />
                {i === Math.min(1, groups.length - 1) && j === 0 && ecgs && <div data-testid="pathway-ecgs" className="mt-3 grid gap-3">{ecgs.map((k) => <EcgStrip key={k} kind={k} />)}</div>}
              </div>
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}
