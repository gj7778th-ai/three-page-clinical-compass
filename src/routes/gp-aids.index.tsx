import { createFileRoute, Link } from "@tanstack/react-router";
import { GP_AIDS } from "@/lib/gpAids";
import { tabFor } from "@/lib/tabColors";

export const Route = createFileRoute("/gp-aids/")({
  head: () => ({ meta: [{ title: "GP Aids: Calculators, Questionnaires & Scores – GP Atlas" }, { name: "description", content: "CVD risk, CHA2DS2-VA, Wells, CURB-65, PHQ-9, K10, EPDS, AUDIT-C and more for Australian GPs." }] }),
  component: AidsIndex,
});

const AID_GUIDES = [
  { slug: "clinical-dyads-triads", title: "Common Clinical Dyads, Triads, Tetrads, Pentads and Hexads", what: "200 classic combinations of signs, symptoms and findings, from dyads to hexads." },
  { slug: "not-to-be-missed-clues", title: "Not-to-Be-Missed Clinical Clues to Serious Diseases", what: "Alarm symptoms, night pain, night sweats, chronic diarrhoea, abnormal results and diagnostic pitfalls." },
];

function AidsIndex() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <Link to="/book" className="text-sm underline">← Book contents</Link>
      <h1 className="my-2 rounded-md bg-primary px-4 py-2 font-display text-2xl font-bold text-primary-foreground">GP Aids: Calculators, Questionnaires &amp; Scores</h1>
      <p className="mb-3 text-sm text-muted-foreground">🧮 marks a calculator that works on this page. Check every result with clinical judgement.</p>
      <h2 className="mb-2 font-display text-lg font-bold text-primary">Guides</h2>
      <div className="mb-3 grid gap-2 sm:grid-cols-2">{["autism-spectrum","developmental-delay"].map(slug=><Link key={slug} to="/guide/$slug" params={{slug}} className="rounded border bg-card p-3 font-semibold">{slug === "autism-spectrum" ? "Autism Spectrum: assessment guide" : "Developmental Delay: assessment guide"}</Link>)}</div>
      <ul className="mb-5 grid gap-2 sm:grid-cols-2">{AID_GUIDES.map((g) => (
        <li key={g.slug}><Link to="/guide/$slug" params={{ slug: g.slug }} className="tab-card block rounded-md border bg-card p-3 hover:bg-secondary">
          <span className="font-medium">📖 {g.title}</span><span className="block text-xs text-muted-foreground">{g.what}</span>
        </Link></li>
      ))}</ul>
      <a href="/tools/ebm-atlas.html" target="_blank" rel="noopener" className="mb-5 block rounded-md border bg-card p-3 font-semibold hover:bg-secondary">🧮 Open EBM &amp; Statistics Atlas<span className="block text-xs font-normal text-muted-foreground">2×2 table, likelihood ratios, NNT/NNH, pre/post-test probability</span></a>
      <h2 className="mb-2 font-display text-lg font-bold text-primary">Calculators, questionnaires &amp; scores</h2>
      <ul className="grid gap-2 sm:grid-cols-2">{GP_AIDS.filter((a) => !a.slug.startsWith("ebm-")).map((a, i) => (
        <li key={a.slug} className={tabFor(i)}><Link to="/gp-aids/$slug" params={{ slug: a.slug }} className="tab-card block rounded-md border bg-card p-3 hover:bg-secondary">
          <span className="font-medium">{a.items || a.formula ? "🧮 " : "📋 "}{a.title}</span><span className="block text-xs text-muted-foreground">{a.what}</span>
        </Link></li>
      ))}</ul>
      <p className="mt-4 text-sm">EBM 1–12 now sit in the <Link to="/book" hash="chapter-evidence-based-medicine" className="underline">Medical Statistics &amp; Evidence-Based Medicine chapter</Link>.</p>
    </main>
  );
}
