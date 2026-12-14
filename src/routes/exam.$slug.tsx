import { accuracyValues } from "@/lib/diagnosticAccuracy";
import { PictureBanner } from "@/components/PictureBanner";
import { tagExamSteps } from "@/lib/examStepTags";
import { PageEditor } from "@/components/PageEditor";
import { SheetNav } from "@/components/SheetNav";
import { EXAM_MODULES as NAV_E } from "@/lib/examModules";
import { OwnerToolbar, Withdrawn } from "@/components/OwnerToolbar";
import { useIsOwner, useOverride } from "@/lib/owner";
import { ClinicalPlates } from "@/components/ClinicalPlates";
import { signGroupsForExam } from "@/lib/clinicalPlateGroups";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { examModule, examPlates } from "@/lib/examModules";
import { POSTERS } from "@/data/posters";

export const Route = createFileRoute("/exam/$slug")({
  loader: ({ params }) => {
    const m = examModule(params.slug);
    if (!m) throw notFound();
    return { title: m.title };
  },
  head: ({ loaderData }) => {
    const t = `${loaderData?.title ?? "Physical examination"} – Examination Sheet`;
    const d = "Step-by-step GP physical examination with findings, interpretation, pictures and red flags.";
    return { meta: [{ title: t }, { name: "description", content: d }, { property: "og:title", content: t }, { property: "og:description", content: d }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" }] };
  },
  notFoundComponent: () => <main className="p-6">Examination sheet not found. <Link to="/exam" className="underline">All examination sheets</Link></main>,
  errorComponent: () => <main className="p-6">This sheet could not be shown. <Link to="/exam" className="underline">All examination sheets</Link></main>,
  component: ExamSheet,
});

function ExamSheet() {
  const { slug } = Route.useParams();
  const owner = useIsOwner();
  const { data: ov } = useOverride(slug === "history" ? "history" : "exam", slug);
  const m = examModule(slug)!;
  const poster = m.poster ? POSTERS[m.poster] : undefined;
  const plates = examPlates(m);
  const [html, setHtml] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    setHtml(null); setFailed(false);
    fetch(`/exam-modules/${slug}.html`).then((r) => (r.ok ? r.text() : Promise.reject())).then((t) => live && setHtml(t)).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [slug]);
  const findings = m.findings ?? poster?.findings.map((f) => ({ f: f.f, sig: accuracyValues(f).length ? `${f.sig} (${accuracyValues(f).join(" · ")})` : f.sig })) ?? [];
  if (ov?.deleted && !owner) return <Withdrawn />;
  return (
    <main className="mx-auto max-w-[1200px] px-3 py-4">
      <SheetNav items={NAV_E} slug={slug} route="/exam/$slug" back="/exam" backLabel="All examination sheets" />
      <OwnerToolbar kind={(slug === "history" ? "history" : "exam")} id={slug} source={html ?? ""} format="html" />
      <h1 className="my-2 rounded-md bg-primary px-4 py-2 font-display text-2xl font-bold text-primary-foreground">{m.title} – Examination Sheet</h1>
      <section className="sec blue mb-3"><h2 className="sec-h">{slug === "history" ? "History frameworks" : "How to examine – step by step"}</h2>
        <div className="exam-module p-3 text-[0.95rem] leading-relaxed">
          {failed ? <p>This section could not load. Check your connection and reload the page.</p> : html === null ? <p className="text-muted-foreground">Loading…</p> : <PageEditor kind={slug === "history" ? "history" : "exam"} id={slug} html={tagExamSteps(ov?.body ?? html)} original={html} />}
        </div>
      </section>
      {findings.length > 0 && (
        <section className="sec teal mb-3"><h2 className="sec-h">Findings & interpretation</h2>
          <div className="overflow-x-auto p-2"><table className="grid-t w-full"><thead><tr><th>Finding</th><th>Interpretation</th></tr></thead>
            <tbody>{findings.map((f) => <tr key={f.f}><td className="lbl">{f.f}</td><td>{f.sig}</td></tr>)}</tbody></table></div>
        </section>
      )}
      {plates.length > 0 && (
        <section className="sec orange mb-3"><h2 className="sec-h">Examination Pictures – Normal & Positive Findings</h2>
          <div className="grid gap-6 p-2">
            {plates.map((p) => (
              <a key={p.src} href={p.src} target="_blank" rel="noreferrer" className="block rounded border bg-card p-1">
                <PictureBanner title={p.caption ?? ""} /><img src={p.src} alt={p.caption} loading="lazy" decoding="async" className="h-auto w-full rounded object-contain" />
                <span className="mt-1 block text-center text-sm font-semibold">{p.caption}</span>
              </a>
            ))}
          </div>
        </section>
      )}
      {poster && (
        <div className="grid gap-3 md:grid-cols-2">
          <section className="sec green"><h2 className="sec-h">Differentials to consider</h2><ul className="ml-6 list-disc p-2">{poster.ddx.map((x) => <li key={x}>{x}</li>)}</ul></section>
          <section className="sec red"><h2 className="sec-h">⚠ Red flags</h2><ul className="ml-6 list-disc p-2">{poster.redFlags.map((x) => <li key={x}>{x}</li>)}</ul></section>
          <section className="sec purple md:col-span-2 p-2"><Link to="/poster/$system" params={{ system: m.poster! }} className="underline">Open the {poster.title} history & examination poster →</Link></section>
        </div>
      )}
      <ClinicalPlates key={slug} groups={signGroupsForExam(slug)} />
      <SheetNav items={NAV_E} slug={slug} route="/exam/$slug" back="/exam" backLabel="All examination sheets" />
    </main>
  );
}
