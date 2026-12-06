import { SheetNav } from "@/components/SheetNav";
import { GP_AIDS as NAV_A } from "@/lib/gpAids";
import { OwnerToolbar, Withdrawn } from "@/components/OwnerToolbar";
import { useIsOwner, useOverride, applyJsonOverride } from "@/lib/owner";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { gpAid, scoreItems, bandFor, bmi, cockcroftGault, pedsDose, subscaleScore, subBand, abgInterpret, type Aid, type Band } from "@/lib/gpAids";

export const Route = createFileRoute("/gp-aids/$slug")({
  loader: ({ params }) => { const a = gpAid(params.slug); if (!a) throw notFound(); return { title: a.title }; },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.title ?? "GP Aid"} – GP Atlas` }, { name: "description", content: "Australian GP calculator and score." }] }),
  notFoundComponent: () => <main className="p-6">Not found. <Link to="/gp-aids" className="underline">All GP Aids</Link></main>,
  errorComponent: () => <main className="p-6">This page could not be shown. <Link to="/gp-aids" className="underline">All GP Aids</Link></main>,
  component: AidPage,
});

const TONE: Record<Band["tone"], string> = { ok: "sec green", warn: "sec orange", high: "sec red" };

function Result({ aid, score, unit = "" }: { aid: Aid; score: number; unit?: string }) {
  const b = bandFor(aid, score);
  return <div role="status" className={`${b ? TONE[b.tone] : "sec blue"} mt-3 p-3`}><p className="text-xl font-bold">Result: {Math.round(score * 10) / 10}{unit}</p>{b && <p className="font-medium">{b.text}</p>}</div>;
}

function Items({ aid }: { aid: Aid }) {
  const [picks, setPicks] = useState<(number | undefined)[]>(() => (aid.items ?? []).map((it) => (it.options[0]!.l === "No" ? 0 : undefined)));
  const done = picks.every((p) => p !== undefined);
  return (
    <section className="sec blue mb-3"><h2 className="sec-h">Calculator</h2>
      <ol className="space-y-2 p-3">{aid.items!.map((it, i) => (
        <li key={i}><fieldset><legend className="font-medium">{i + 1}. {it.label}</legend>
          <div className="mt-1 flex flex-wrap gap-2">{it.options.map((o, j) => (
            <label key={j} className={`cursor-pointer rounded-md border px-3 py-1 text-sm ${picks[i] === j ? "border-primary bg-primary text-primary-foreground" : "bg-card"}`}>
              <input type="radio" className="sr-only" name={`q${i}`} checked={picks[i] === j} onChange={() => setPicks(picks.map((p, k) => (k === i ? j : p)))} />{o.l} ({o.p > 0 ? "+" : ""}{o.p})
            </label>))}</div>
        </fieldset></li>))}</ol>
      <div className="px-3 pb-3">{done ? (aid.subscales ? <div className="grid gap-2 sm:grid-cols-3">{aid.subscales.map((sub) => { const sc = subscaleScore(aid, sub, picks), b = subBand(sub, sc); return <div key={sub.name} role="status" className={`${b ? TONE[b.tone] : "sec blue"} p-3`}><p className="text-lg font-bold">{sub.name}: {sc}</p>{b && <p className="font-medium">{b.text}</p>}</div>; })}</div> : <Result aid={aid} score={scoreItems(aid, picks)} />) : <p className="text-sm text-muted-foreground">Answer every question to see the result.</p>}</div>
    </section>
  );
}

function Num({ label, v, set }: { label: string; v: string; set: (s: string) => void }) {
  return <label className="block text-sm font-medium">{label}<input inputMode="decimal" value={v} onChange={(e) => set(e.target.value)} className="mt-1 block w-40 rounded-md border bg-card px-2 py-1" /></label>;
}

function Formula({ aid }: { aid: Aid }) {
  const [a, setA] = useState(""), [b, setB] = useState(""), [c, setC] = useState(""), [d, setD] = useState(""), [e, setE] = useState(""), [male, setMale] = useState(true);
  const n = (s: string) => Number(s), ok = (...s: string[]) => s.every((x) => x !== "" && n(x) > 0);
  return (
    <section className="sec blue mb-3"><h2 className="sec-h">Calculator</h2><div className="flex flex-wrap items-end gap-4 p-3">
      {aid.formula === "bmi" && <><Num label="Weight (kg)" v={a} set={setA} /><Num label="Height (cm)" v={b} set={setB} /></>}
      {aid.formula === "cg" && <><Num label="Age (years)" v={a} set={setA} /><Num label="Weight (kg)" v={b} set={setB} /><Num label="Creatinine (µmol/L)" v={c} set={setC} />
        <label className="text-sm font-medium"><input type="checkbox" checked={male} onChange={(e) => setMale(e.target.checked)} className="mr-1" />Male</label></>}
      {aid.formula === "abg" && <><Num label="pH" v={a} set={setA} /><Num label="PaCO2 (mmHg)" v={b} set={setB} /><Num label="HCO3 (mmol/L)" v={c} set={setC} /><Num label="Na (optional)" v={d} set={setD} /><Num label="Cl (optional)" v={e} set={setE} /></>}
      {aid.formula === "peds" && <><Num label="Weight (kg)" v={a} set={setA} /><Num label="Dose (mg/kg)" v={b} set={setB} /><Num label="Adult maximum (mg)" v={c} set={setC} /></>}
    </div><div className="px-3 pb-3">
      {aid.formula === "bmi" && (ok(a, b) ? <Result aid={aid} score={bmi(n(a), n(b))} unit=" kg/m²" /> : <p className="text-sm text-muted-foreground">Enter weight and height.</p>)}
      {aid.formula === "cg" && (ok(a, b, c) ? <Result aid={aid} score={cockcroftGault(n(a), n(b), n(c), male)} unit=" mL/min" /> : <p className="text-sm text-muted-foreground">Enter age, weight and creatinine.</p>)}
      {aid.formula === "abg" && (ok(a, b, c) ? <ul role="status" className="sec green list-disc space-y-1 p-3 pl-8 font-medium">{abgInterpret(n(a), n(b), n(c), ok(d, e) ? n(d) : undefined, ok(d, e) ? n(e) : undefined).map((t, i) => <li key={i}>{t}</li>)}</ul> : <p className="text-sm text-muted-foreground">Enter pH, PaCO2 and HCO3.</p>)}
      {aid.formula === "peds" && (ok(a, b, c) ? <p role="status" className="sec green p-3 text-xl font-bold">Dose: {Math.round(pedsDose(n(b), n(a), n(c)) * 10) / 10} mg{n(a) * n(b) > n(c) ? " (capped at adult maximum)" : ""}</p> : <p className="text-sm text-muted-foreground">Enter weight, mg/kg and adult maximum.</p>)}
    </div></section>
  );
}

function AidPage() {
  const { slug } = Route.useParams();
  const owner = useIsOwner();
  const { data: ov } = useOverride("gp-aid", slug);
  const base = gpAid(slug)!;
  const aid = applyJsonOverride(base, ov);
  // A withdrawn aid is stripped to a stub in the published build (scripts/withdrawn-assets.mjs).
  if ((ov?.deleted && !owner) || (base as { withdrawn?: boolean }).withdrawn) return <Withdrawn />;
  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <SheetNav items={NAV_A} slug={slug} route="/gp-aids/$slug" back={slug.startsWith("ebm-") ? "/book#chapter-evidence-based-medicine" : "/gp-aids"} backLabel={slug.startsWith("ebm-") ? "EBM chapter" : "All GP Aids"} />
      <OwnerToolbar kind="gp-aid" id={slug} source={base} />
      <h1 className="my-2 rounded-md bg-primary px-4 py-2 font-display text-2xl font-bold text-primary-foreground">{aid.title}</h1>
      <p className="mb-3 text-lg">{aid.what}</p>
      <section className="sec teal mb-3"><h2 className="sec-h">How to use</h2><ul className="list-disc space-y-1 p-3 pl-8">{aid.how.map((h, i) => <li key={i}>{h}</li>)}</ul></section>
      {aid.items && <Items key={slug} aid={aid} />}
      {aid.formula && <Formula key={slug} aid={aid} />}
      {aid.bands && <section className="sec purple mb-3"><h2 className="sec-h">Thresholds and actions</h2><ul className="list-disc space-y-1 p-3 pl-8">{aid.bands.map((b, i) => <li key={i}>{b.text}</li>)}</ul></section>}
      {aid.cards?.length ? <section className="sec purple mb-3"><h2 className="sec-h">Formula cards</h2><div className="grid gap-2 p-3 sm:grid-cols-2">{aid.cards.map((c, i) => <div key={i} className="rounded-md border border-l-4 bg-card p-2"><b>{c.t}</b><div className="my-1 rounded border border-dashed bg-background px-2 py-1 font-serif">{c.f}</div><p className="text-sm"><b>GP example:</b> {c.ex}</p></div>)}</div></section> : null}
      {aid.pitfalls.length ? <section className="sec red mb-3"><h2 className="sec-h">Pitfalls</h2><ul className="list-disc space-y-1 p-3 pl-8">{aid.pitfalls.map((h, i) => <li key={i}>{h}</li>)}</ul></section> : null}
      {aid.quiz?.length ? <section className="sec green mb-3"><h2 className="sec-h">Quick self-check</h2><ol className="list-decimal space-y-1 p-3 pl-8">{aid.quiz.map((q, i) => <li key={i}>{q.q} <details className="inline"><summary className="cursor-pointer text-sm underline">Show answer</summary><span className="font-semibold">{q.a}</span></details></li>)}</ol></section> : null}
      {aid.guide ? <p className="mb-3"><Link to="/guide/$slug" params={{ slug: aid.guide }} className="underline">Diagrams and all formula cards: Medical Statistics &amp; Evidence-Based Medicine →</Link></p> : null}
      <section className="sec blue mb-3"><h2 className="sec-h">References</h2><ul className="list-disc space-y-1 p-3 pl-8 text-sm">{aid.refs.map((h, i) => <li key={i}>{h}</li>)}</ul></section>
      <SheetNav items={NAV_A} slug={slug} route="/gp-aids/$slug" back={slug.startsWith("ebm-") ? "/book#chapter-evidence-based-medicine" : "/gp-aids"} backLabel={slug.startsWith("ebm-") ? "EBM chapter" : "All GP Aids"} />
    </main>
  );
}
