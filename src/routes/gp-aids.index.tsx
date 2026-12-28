import { ContentListItem } from "@/components/ContentListItem";
import { createFileRoute, Link } from "@tanstack/react-router";
import { GoodiesGrid } from "@/components/GoodiesGrid";
import { GP_AIDS } from "@/lib/gpAids";
import { ZoomImage } from "@/components/ZoomImage";
import { asthmaToolPosters } from "@/lib/presentationPictures";
import { useAllOverrides } from "@/lib/owner";
import { tabFor } from "@/lib/tabColors";

export const Route = createFileRoute("/gp-aids/")({
  head: () => ({ meta: [
    { title: "GP Aids: Calculators, Questionnaires & Scores – GP Atlas" },
    { name: "description", content: "Clinical tools, asthma action plans, inhaler posters, calculators and scores for Australian GPs." },
    { property: "og:title", content: "GP Aids and Tools – GP Atlas" },
    { property: "og:description", content: "Clinical tools, asthma action plans, inhaler posters, calculators and scores for Australian GPs." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: AidsIndex,
});

const AID_GUIDES = [
  { slug: "clinical-dyads-triads", title: "Common Clinical Dyads, Triads, Tetrads, Pentads and Hexads", what: "200 classic combinations of signs, symptoms and findings, from dyads to hexads." },
  { slug: "not-to-be-missed-clues", title: "Not-to-Be-Missed Clinical Clues to Serious Diseases", what: "Alarm symptoms, night pain, night sweats, chronic diarrhoea, abnormal results and diagnostic pitfalls." },
  { slug: "clinical-mimics-masqueraders", title: "Clinical Mimics and Masqueraders", what: "Conditions that mimic each other across 20 systems, with distinguishing features and urgent flags." },
  { slug: "modern-disease-nomenclature", title: "Modern Disease Nomenclature – new and former names", what: "205 renamed diseases and syndromes by specialty, with the former name kept for searching." },
];

function AidsIndex() {
  const overrides = useAllOverrides("plate-link");
  const removed = new Set((overrides.data ?? []).filter((o) => o.deleted).map((o) => o.key));
  const posters = asthmaToolPosters(removed);
  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="my-2 rounded-md bg-primary px-4 py-2 font-display text-2xl font-bold text-primary-foreground">GP Aids: Calculators, Questionnaires &amp; Scores</h1>
      <p className="mb-3 text-sm text-muted-foreground">🧮 marks a calculator that works on this page. Check every result with clinical judgement.</p>
      <h2 className="mb-2 font-display text-lg font-bold text-primary">Guides</h2>
      <div className="mb-3 grid gap-2 sm:grid-cols-2">{["autism-spectrum","developmental-delay"].map(slug=><ContentListItem key={slug} kind="guide" id={slug}><Link key={slug} to="/guide/$slug" params={{slug}} className="rounded border bg-card p-3 font-semibold">{slug === "autism-spectrum" ? "Autism Spectrum: assessment guide" : "Developmental Delay: assessment guide"}</Link></ContentListItem>)}</div>
      <ul className="mb-5 grid gap-2 sm:grid-cols-2">{AID_GUIDES.map((g) => (
        <li key={g.slug}><ContentListItem kind="guide" id={g.slug}><Link to="/guide/$slug" params={{ slug: g.slug }} className="tab-card block rounded-md border bg-card p-3 hover:bg-secondary">
          <span className="font-medium">📖 {g.title}</span><span className="block text-xs text-muted-foreground">{g.what}</span>
        </Link></ContentListItem></li>
      ))}</ul>
      <section id="asthma-tools" aria-labelledby="asthma-tools-heading" className="mb-6 scroll-mt-20 rounded-lg border bg-card p-4">
        <h2 id="asthma-tools-heading" className="mb-3 font-display text-lg font-bold text-primary">Asthma action plans and inhaler tools</h2>
        <p className="mb-3 text-sm text-muted-foreground">Reference posters. Click an image to enlarge. Use the appropriate individual action plan and check device-specific technique.</p>
        <div className="grid gap-4 sm:grid-cols-2">{posters.map((p) => <ZoomImage key={p.sha256} src={p.url} alt={p.title} caption={p.title} />)}</div>
      </section>
      <GoodiesGrid exclude={["/tools/ebm-atlas.html"]} />
      <h2 className="mb-2 font-display text-lg font-bold text-primary">Calculators, questionnaires &amp; scores</h2>
      <ul className="grid gap-2 sm:grid-cols-2">{GP_AIDS.filter((a) => !a.slug.startsWith("ebm-")).map((a, i) => (
        <li key={a.slug} className={tabFor(i)}><ContentListItem kind="gp-aid" id={a.slug}><Link to="/gp-aids/$slug" params={{ slug: a.slug }} className="tab-card block rounded-md border bg-card p-3 hover:bg-secondary">
          <span className="font-medium">{a.items || a.formula ? "🧮 " : "📋 "}{a.title}</span><span className="block text-xs text-muted-foreground">{a.what}</span>
        </Link></ContentListItem></li>
      ))}</ul>
    </main>
  );
}
