import { linksForPathway } from "@/lib/pathwayLinks";
import { catalogueItems } from "@/lib/chapters";
import { useQuery } from "@tanstack/react-query";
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
import { Activity, AlertTriangle, ArrowDown, BookOpen, ClipboardList, Stethoscope } from "lucide-react";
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
  const [retry, setRetry] = useState(0);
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
  }, [slug, retry]);
  if (ov?.deleted && !owner) return <Withdrawn />;
  return (
    <main id="pathway-top" className="mx-auto max-w-[1200px] px-3 py-4">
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
          {state === "failed" && <p>This sheet could not load. <button type="button" onClick={() => setRetry((x) => x + 1)} className="font-semibold underline">Retry loading</button>.</p>}
          {(ov?.body ?? html) && <Cascade key={slug} html={ov?.body ?? html ?? ""} ecgs={PATHWAY_ECGS[p.slug]} />}
        </div>
      </section>
      {PATHWAY_ECGS[p.slug] && <section aria-label="Related ECG chapters" className="mb-4 rounded-lg border bg-card p-4"><h2 className="font-bold text-primary">Full ECG chapters</h2><div className="mt-2 grid gap-2 sm:grid-cols-2">{ecgChapters.filter((c) => c.pathway === p.slug).map((c) => <Link key={c.slug} to="/ecg/$slug" params={{ slug: c.slug }} className="text-primary underline">{c.title}</Link>)}<Link to="/ecg" className="font-semibold text-primary underline">Browse all ECG chapters</Link></div></section>}
      <PathwayBackLinks slug={slug} />
      <section aria-label="Related pathways" className="no-print mb-4 rounded-xl border bg-card p-4"><h2 className="font-bold text-primary">More in {p.system}</h2><div className="mt-2 grid gap-2 sm:grid-cols-2">{PATHWAYS.filter((x) => x.system === p.system && x.slug !== slug).sort((a,b) => Math.abs(a.n - p.n) - Math.abs(b.n - p.n)).slice(0, 6).map((x) => <Link key={x.slug} to="/pathways/$slug" params={{slug: x.slug}} className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-secondary">{x.title} →</Link>)}</div><Link to="/pathways" className="mt-3 inline-block text-sm font-semibold underline">Browse all pathways</Link></section>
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
/** Extract the authored section titles; preserve every branch and warning in the source HTML. */
function heading(html: string) {
  return (html.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i)?.[1] ?? "Clinical guidance")
    .replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").trim();
}
const stageId = (i: number, j: number) => "pw-stage-" + i + "-" + j;
function Cascade({ html, ecgs }: { html: string; ecgs?: string[] | undefined }) {
  const parts = html.split(/(?=<h2[\s>])/i).map((x) => x.trim()).filter(Boolean);
  const groups = stepGroups(parts);
  const steps = groups.flatMap((g, i) => g.map((b, j) => ({ ...b, title: heading(b.html), id: stageId(i, j) })));
  const well = steps.find((s) => /patient looks well/i.test(s.title));
  const unwell = steps.find((s) => /patient looks unwell/i.test(s.title));
  const decision = steps.find((s) => /decision chart/i.test(s.title));
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => { if (ref.current) { highlight(ref.current); bannerImages(ref.current); } }, [html]);
  return (
    <>
      <style>{`
        .pathway-reader .pathway-step{scroll-margin-top:5rem}
        .pathway-reader .pathway-step table{display:table;width:100%;min-width:440px;border-collapse:collapse}
        .pathway-reader .pathway-step td,.pathway-reader .pathway-step th{padding:.65rem;vertical-align:top}
        .pathway-reader .pathway-step .pw-html{overflow-x:auto;min-width:0;max-width:100%;overflow-wrap:anywhere}
        .pathway-reader .pw-html pre{overflow-x:auto;white-space:pre}
        .pathway-reader .pw-html .flow{list-style:none;margin:1rem 0;padding:0;display:grid;gap:.65rem;counter-reset:pwbranch}
        .pathway-reader .pw-html .flow>li{counter-increment:pwbranch;position:relative;padding:.8rem .8rem .8rem 3.3rem;border:1px solid var(--border);border-left:4px solid #398395;border-radius:.65rem;background:var(--card);margin:0;line-height:1.55}
        .pathway-reader .pw-html .flow>li::before{content:counter(pwbranch);position:absolute;left:.65rem;top:.85rem;background:#235e73;color:#fff;font-size:.85rem;font-weight:700;display:grid;place-items:center;width:1.9rem;height:1.9rem;border-radius:50%}
        .pathway-reader .pw-html .warn{border-left:4px solid #dc2626;padding:.7rem .85rem;border-radius:.3rem;background:color-mix(in srgb,#dc2626 7%,var(--card))}
        .pathway-reader .pw-html img{max-width:100%;height:auto}
        .pathway-reader .pathway-step h2{margin-top:.25rem}
        @media print{.pathway-reader .pathway-step{box-shadow:none;break-inside:auto}.pathway-reader .pw-html .flow>li{break-inside:avoid}}
      `}</style>
      <div className="pathway-reader">
        <section aria-label="Clinical decision overview" className="mb-4 rounded-xl border bg-card p-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-primary"><Activity className="h-5 w-5" aria-hidden="true" /> At a glance</h2>
          <p className="mt-1 text-sm text-muted-foreground">Navigation diagram — the full pathway below determines clinical actions. Apparent wellness does not exclude time-critical illness.</p>
          {well && unwell && <div className="mx-auto mt-4 max-w-3xl text-sm">
            <div className="mx-auto max-w-sm rounded-lg border bg-secondary px-4 py-3 text-center font-semibold">Assess immediate safety, observations and clinical urgency</div>
            <div className="flex justify-center py-1" aria-hidden="true"><ArrowDown className="h-5 w-5 text-muted-foreground" /></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <a href={"#" + unwell.id} className="rounded-lg border border-red-500/50 bg-card p-3 hover:bg-secondary"><span className="flex items-center gap-2 font-bold text-red-700 dark:text-red-300"><AlertTriangle className="h-4 w-4" aria-hidden="true" /> Unwell or time-critical</span><span className="mt-1 block">ABCDE, urgent actions and transfer as indicated.</span></a>
              <a href={"#" + well.id} className="rounded-lg border border-blue-500/40 bg-card p-3 hover:bg-secondary"><span className="flex items-center gap-2 font-bold text-blue-700 dark:text-blue-300"><Stethoscope className="h-4 w-4" aria-hidden="true" /> Apparently well</span><span className="mt-1 block">Focused assessment; actively check red flags.</span></a>
            </div>
            {decision && <><div className="flex justify-center py-1" aria-hidden="true"><ArrowDown className="h-5 w-5 text-muted-foreground" /></div><a href={"#" + decision.id} className="mx-auto block max-w-sm rounded-lg border bg-secondary px-4 py-3 text-center font-bold hover:bg-card">Open the condition-specific decision chart ↓</a></>}
            <p className="mt-2 text-center text-xs text-muted-foreground">Emergency assessment and treatment take priority; never wait to complete the chart.</p>
          </div>}
          {(!well || !unwell) && decision && <a href={"#" + decision.id} className="mt-3 inline-block rounded-lg border bg-secondary px-4 py-2 font-semibold">Open decision chart ↓</a>}
        </section>
        <nav aria-label="Jump to a pathway section" className="no-print mb-4 rounded-xl border bg-card p-3">
          <h2 className="flex items-center gap-2 font-bold"><ClipboardList className="h-4 w-4" aria-hidden="true" /> Jump to section</h2>
          <div className="mt-2 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">{steps.map((s) => <a key={s.id} href={"#" + s.id} className="min-w-0 rounded-md border px-2 py-2 text-sm hover:bg-secondary focus-visible:ring-2 focus-visible:ring-primary"><span className="font-semibold">{s.label ? s.label + " · " : ""}</span>{s.title}</a>)}</div>
        </nav>
        <ol ref={ref} className="pathway-cascade list-none p-0 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:[color:var(--tab-c)]">
          {groups.map((g, i) => (
            <li key={i} className="mb-4">
              <div className={g.length > 1 ? "grid gap-3 md:grid-cols-2" : ""}>
                {g.map((b, j) => (
                  <section key={j} id={stageId(i, j)} className={(g.length > 1 ? (j ? "tab-1" : "tab-5") : tone(b.html, i)) + " tab-card pathway-step min-w-0 rounded-xl border bg-card p-4 shadow-sm"}>
                    {b.label && <div className="mb-2 flex items-center justify-between gap-2"><span className="tab-head inline-block rounded-md px-3 py-1 text-sm font-bold">{b.label}</span><a href="#pathway-top" className="no-print text-xs font-medium underline">↑ Top</a></div>}
                    {/decision chart/i.test(heading(b.html)) && <p className="mb-2 text-sm text-muted-foreground">Read each conditional branch in context; these are not necessarily consecutive actions.</p>}
                    <div className="pw-html" dangerouslySetInnerHTML={{ __html: b.html }} />
                    {i === Math.min(1, groups.length - 1) && j === 0 && ecgs && <div data-testid="pathway-ecgs" className="mt-3 grid gap-3">{ecgs.map((k) => <EcgStrip key={k} kind={k} />)}</div>}
                  </section>
                ))}
              </div>
            </li>
          ))}
        </ol>
        <div className="no-print flex flex-wrap items-center gap-3 rounded-lg border bg-card p-3 text-sm"><BookOpen className="h-4 w-4" aria-hidden="true" /><Link to="/guide/$slug" params={{ slug: "clinical-syndromes" }} className="underline">Cardinal features of 270 syndromes</Link><Link to="/guide/$slug" params={{ slug: "clinical-dyads-triads" }} className="underline">Clinical dyads and triads</Link><a href="#pathway-top" className="ml-auto font-semibold underline">Back to top ↑</a></div>
      </div>
    </>
  );
}

/** Presentation and emergency sheets that this pathway belongs with. */
function PathwayBackLinks({ slug }: { slug: string }) {
  const l = linksForPathway(slug);
  const { data: index = [] } = useQuery({ queryKey: ["emergency-index"], enabled: l.e.length > 0, queryFn: async () => { const r = await fetch("/emergency/index.json"); if (!r.ok) throw new Error("Emergency index unavailable"); return (await r.json()) as { id: string; title: string; category: string; written: boolean }[]; }, staleTime: 600_000 });
  const pres = l.p.map((n) => catalogueItems.find((c) => c.n === n)).filter((c) => !!c);
  const emg = l.e.map((id) => index.find((e) => e.id === id)).filter((e) => !!e);
  if (!pres.length && !l.e.length) return null;
  const box = "block rounded-md border bg-background p-2 text-sm hover:bg-secondary";
  return (
    <section aria-label="Related sheets" data-testid="pathway-back-links" className="no-print mb-4 grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2">
      {pres.length > 0 && <div className="min-w-0"><h2 className="font-bold text-primary">Related presentations</h2><ul className="mt-2 space-y-2">{pres.map((c) => <li key={c.n}><Link to="/p/$num" params={{ num: String(c.n) }} className={box}>{c.t}</Link></li>)}</ul></div>}
      {emg.length > 0 && <div className="min-w-0"><h2 className="font-bold text-destructive">Related emergency sheets</h2><ul className="mt-2 space-y-2">{emg.map((e) => <li key={e.id}><Link to="/emergency/$id" params={{ id: e.id }} className={box}><span className="font-mono text-destructive">{e.id}</span> · {e.title}</Link></li>)}</ul></div>}
    </section>
  );
}
