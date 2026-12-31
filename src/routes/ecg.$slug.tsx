import { PageNavigation } from "@/components/PageNavigation";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { EcgStrip } from "@/components/Ecg";
import { EcgChapterLinks } from "@/components/EcgChapterLinks";
import { OwnerToolbar, Withdrawn } from "@/components/OwnerToolbar";
import { ReviewBox, CitationList } from "@/components/SheetReview";
import { useIsOwner, useOverride, useAllOverrides, applyJsonOverride } from "@/lib/owner";
import { ecgTopics, type EcgTopic } from "@/lib/ecgTopics";
import { qtc, qtcBand, axisQuadrant, rateFromLargeSquares } from "@/lib/ecgTools";
import { HL, classify } from "@/lib/highlight";
import type { ReactNode } from "react";

/** React-safe keyword colouring using the shared highlight scheme. */
function highlight(v: string): ReactNode[] {
  const out: ReactNode[] = []; let last = 0; let m: RegExpExecArray | null; const re = new RegExp(HL.source, "gi");
  while ((m = re.exec(v))) { if (!m[0]) { re.lastIndex++; continue; } if (m.index > last) out.push(v.slice(last, m.index)); out.push(<span key={m.index} className={classify(m)}>{m[0]}</span>); last = m.index + m[0].length; }
  if (last < v.length) out.push(v.slice(last));
  return out;
}

export const Route = createFileRoute("/ecg/$slug")({
  beforeLoad: ({ params }) => { if (!ecgTopics.some((t) => t.slug === params.slug)) throw notFound(); },
  head: ({ params }) => { const t = ecgTopics.find((x) => x.slug === params.slug); const title = t ? `${t.t} – ECG Interpretation – GP Atlas` : "ECG Interpretation – GP Atlas"; const description = t ? `Systematic ECG reading and patterns: ${t.t}.` : "ECG interpretation for GPs."; return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" }] }; },
  component: Page,
  notFoundComponent: () => <main className="mx-auto max-w-2xl px-4 py-16 text-center"><h1 className="text-2xl font-bold">Topic not found</h1><Link to="/book" className="underline">Back to the Book</Link></main>,
});

const URG = (u: string) => (/^000/.test(u) ? "bg-red-700 text-white" : /same day|ED/i.test(u) ? "bg-orange-600 text-white" : "bg-emerald-700 text-white");
const STEP_COLORS = ["bg-sec-red", "bg-sec-orange", "bg-sec-green", "bg-sec-blue", "bg-sec-purple", "bg-sec-teal"];

function Page() {
  const { slug } = Route.useParams();
  const owner = useIsOwner();
  const { data: ov, isLoading: checking } = useOverride("guide", `ecg-${slug}`);
  // A withdrawn sheet is not requested for readers; its file is also left out of the published site.
  const withheld = checking || (!!ov?.deleted && !owner);
  const [base, setBase] = useState<EcgTopic | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => { setBase(null); setErr(false); if (withheld) return; fetch(`/ecg/${slug}.json`).then((r) => { if (!r.ok) throw new Error(); return r.json(); }).then(setBase).catch(() => setErr(true)); }, [slug, withheld]);
  const { data: allOverrides } = useAllOverrides("guide");
  const hidden = new Set((allOverrides ?? []).filter((x) => x.deleted && !owner).map((x) => x.key));
  const visible = ecgTopics.filter((x) => x.slug === slug || !hidden.has(`ecg-${x.slug}`));
  const idx = visible.findIndex((t) => t.slug === slug);
  const meta = visible[idx]!, prev = visible[idx - 1], next = visible[idx + 1];
  const nav = <PageNavigation chapter="/ecg" prev={prev ? { to: `/ecg/${prev.slug}`, title: prev.t } : undefined} next={next ? { to: `/ecg/${next.slug}`, title: next.t } : undefined} />;
  if (ov?.deleted && !owner) return <Withdrawn />;
  const t = base ? applyJsonOverride(base, ov) : null;
  return (
    <div>
      <nav className="no-print sticky top-0 z-10 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 bg-navy px-4 py-2 text-primary-foreground sm:flex">
        <Link to="/ecg" className="min-w-0 truncate font-display text-lg font-bold">← ECG chapters</Link>
        <span className="hidden flex-1 truncate sm:block">{meta.seq != null ? `S${meta.seq} ` : ""}{meta.t}</span>
        <span className="flex shrink-0 gap-2">{prev && <Link to="/ecg/$slug" params={{ slug: prev.slug }} className="px-2">‹ Prev</Link>}{next && <Link to="/ecg/$slug" params={{ slug: next.slug }} className="rounded bg-sec-red px-3 py-1 font-semibold">Next ›</Link>}</span>
      </nav>
      {base && <OwnerToolbar kind="guide" id={`ecg-${slug}`} source={base} />}
      <ReviewBox kind="guide" id={`ecg-${slug}`} />
      {nav}
      <main className="mx-auto max-w-5xl px-4 py-6">
        <p className="text-sm font-semibold text-primary">{meta.seq != null ? `S${meta.seq} · ` : ""}ECG Interpretation</p>
        <h1 className="font-display text-3xl font-bold">{meta.t}</h1>
        {err && <p className="mt-4 text-red-700">This topic could not be loaded. Please refresh the page.</p>}
        {!t && !err && <p className="mt-4 text-muted-foreground">Loading…</p>}
        {t && <>
          <p className="mt-3 text-lg leading-relaxed">{highlight(t.intro)}</p>
          <p className="mt-3 rounded border-l-4 border-destructive bg-card p-3 text-sm">Schematic teaching strips, reused from the heart pathways: not calibrated diagnostic recordings. Confirm lead-specific findings on a 12-lead ECG; do not measure clinical intervals or diagnose a territory from these drawings.</p>
          <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold text-primary">
            {t.emergencyId && <Link to="/emergency/$id" params={{ id: t.emergencyId }} className="underline">Related emergency sheet</Link>}
            {t.pathway && <Link to="/pathways/$slug" params={{ slug: t.pathway }} className="underline">Related heart pathway</Link>}
          </div>
          {t.sections && <>
            <nav aria-label="Chapter contents" className="mt-5 rounded-lg border bg-card p-4"><h2 className="font-bold">Contents</h2><ol className="mt-2 grid gap-2 sm:grid-cols-2">{t.sections.map((s, i) => <li key={s.title}><a href={`#chapter-${i}`} className="text-primary underline">{i + 1}. {s.title}</a></li>)}</ol></nav>
            {t.sections.map((s, i) => <section key={s.title} id={`chapter-${i}`} className="mt-5 scroll-mt-16 rounded-lg border bg-card p-4"><h2 className="font-display text-xl font-bold text-primary">{i + 1}. {s.title}</h2><ul className="mt-3 list-disc space-y-2 pl-5">{s.items.map((item) => <li key={item}>{highlight(item)}</li>)}</ul></section>)}
          </>}
          {t.steps.length > 0 && <section className="mt-6" aria-labelledby="steps-h">
            <h2 id="steps-h" className="font-display text-2xl font-bold">Systematic reading in 10 steps</h2>
            <ol className="mt-3 grid gap-3 md:grid-cols-2">{t.steps.map((s, i) => (
              <li key={s.n} className="overflow-hidden rounded-lg border bg-card">
                <h3 className={`${STEP_COLORS[i % 6]} px-3 py-1.5 font-bold text-white`}>{s.n}. {s.title}</h3>
                <div className="space-y-1.5 p-3 text-sm"><p><b className="text-sec-green">Normal:</b> {highlight(s.normal)}</p><p><b className="text-sec-red">Abnormal:</b> {highlight(s.abnormal)}</p></div>
              </li>))}</ol>
          </section>}
          {t.tools.length > 0 && <DeskTools />}
          <section className="mt-6" aria-labelledby="pat-h">
            <h2 id="pat-h" className="font-display text-2xl font-bold">ECG patterns</h2>
            <div className="mt-3 grid gap-4 md:grid-cols-2">{t.patterns.map((p, i) => (
              <article key={i} className="rounded-lg border bg-card p-3" data-testid="ecg-pattern">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2"><h3 className="min-w-0 font-display text-lg font-bold text-primary">{p.name}</h3><span className={`shrink-0 rounded px-2 py-0.5 text-xs font-bold ${URG(p.urgency)}`}>{p.urgency}</span></div>
                <div className="mt-2"><EcgStrip kind={p.kind} /></div>
                <h4 className="mt-2 text-sm font-bold text-sec-blue">Key features</h4><ul className="list-disc pl-5 text-sm">{p.features.map((f) => <li key={f}>{highlight(f)}</li>)}</ul>
                <h4 className="mt-2 text-sm font-bold text-sec-orange">Causes</h4><ul className="list-disc pl-5 text-sm">{p.causes.map((f) => <li key={f}>{highlight(f)}</li>)}</ul>
                <p className="mt-2 rounded border-l-4 border-red-700 bg-red-50 px-2 py-1 text-sm text-red-950"><b>⚠ Do not miss:</b> {highlight(p.doNotMiss)}</p>
                <p className="mt-2 text-sm"><b className="text-sec-green">GP action:</b> {highlight(p.action)}</p>
                {p.pres.length > 0 && <p className="mt-2 text-sm">Related sheets: {p.pres.map((n, j) => <span key={n}>{j ? " · " : ""}<Link to="/p/$num" params={{ num: String(n) }} className="font-semibold underline">P{n}</Link></span>)}</p>}
              </article>))}</div>
          </section>
          <EcgChapterLinks />
          <section className="mt-6 rounded-lg border-2 border-sec-red p-4" aria-labelledby="pit-h">
            <h2 id="pit-h" className="font-display text-xl font-bold text-sec-red">GP pitfalls &amp; safety-netting</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">{t.pitfalls.map((x) => <li key={x}>{highlight(x)}</li>)}</ul>
          </section>
        </>}
      </main>
      {nav}
      {t && <CitationList refs={t.refs} />}
    </div>
  );
}

function DeskTools() {
  const [sq, setSq] = useState(4), [qt, setQt] = useState(400), [hr, setHr] = useState(75), [sex, setSex] = useState<"female" | "male">("female");
  const [i, setI] = useState(true), [f, setF] = useState(true), [ii, setIi] = useState(true);
  const q = qtc(qt, hr), band = qtcBand(q.bazett, sex), ax = axisQuadrant(i, f, ii);
  const box = "rounded-lg border bg-card p-3", inp = "mt-1 w-24 rounded border px-2 py-1";
  return (
    <section className="mt-6" aria-labelledby="tools-h">
      <h2 id="tools-h" className="font-display text-2xl font-bold">Desk tools</h2>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        <div className={box}><h3 className="font-bold">Rate (regular rhythm)</h3><label className="block text-sm">Large squares between R waves<input type="number" min={1} step={0.5} value={sq} onChange={(e) => setSq(Number(e.target.value))} className={inp} /></label><p className="mt-2 text-lg font-bold" data-testid="rate-out">{rateFromLargeSquares(sq)}/min</p></div>
        <div className={box}><h3 className="font-bold">QTc calculator</h3>
          <label className="block text-sm">QT (ms)<input type="number" value={qt} onChange={(e) => setQt(Number(e.target.value))} className={inp} /></label>
          <label className="block text-sm">Heart rate (/min)<input type="number" value={hr} min={20} onChange={(e) => setHr(Math.max(20, Number(e.target.value)))} className={inp} /></label>
          <label className="block text-sm">Sex<select value={sex} onChange={(e) => setSex(e.target.value as "female" | "male")} className="ml-2 rounded border px-2 py-1"><option value="female">Female</option><option value="male">Male</option></select></label>
          <p className="mt-2 font-bold" data-testid="qtc-out">Bazett {q.bazett} ms · Fridericia {q.fridericia} ms</p>
          <p className={`text-sm font-semibold ${band === "normal" ? "text-sec-green" : "text-red-700"}`}>{band === "normal" ? "Within normal limits" : band === "prolonged" ? "Prolonged — review drugs and electrolytes" : "High risk (>500 ms) — torsades risk, act today"}</p></div>
        <div className={box}><h3 className="font-bold">Axis finder</h3><p className="text-sm">Is the QRS mainly positive?</p>
          {([["Lead I", i, setI], ["aVF", f, setF], ["Lead II", ii, setIi]] as const).map(([l, v, set]) => <label key={l} className="mt-1 flex items-center gap-2 text-sm"><input type="checkbox" checked={v} onChange={(e) => set(e.target.checked)} />{l} positive</label>)}
          <p className="mt-2 text-lg font-bold capitalize" data-testid="axis-out">{ax === "extreme" ? "Extreme (north-west) axis" : `${ax} axis`}</p></div>
      </div>
    </section>
  );
}
