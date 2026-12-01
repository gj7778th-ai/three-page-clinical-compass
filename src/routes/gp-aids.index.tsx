import { createFileRoute, Link } from "@tanstack/react-router";
import { GP_AIDS } from "@/lib/gpAids";
import { tabFor } from "@/lib/tabColors";

export const Route = createFileRoute("/gp-aids/")({
  head: () => ({ meta: [{ title: "GP Aids: Calculators, Questionnaires & Scores – GP Atlas" }, { name: "description", content: "CVD risk, CHA2DS2-VA, Wells, CURB-65, PHQ-9, K10, EPDS, AUDIT-C and more for Australian GPs." }] }),
  component: AidsIndex,
});

function AidsIndex() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <Link to="/book" className="text-sm underline">← Book contents</Link>
      <h1 className="my-2 rounded-md bg-primary px-4 py-2 font-display text-2xl font-bold text-primary-foreground">GP Aids: Calculators, Questionnaires &amp; Scores</h1>
      <p className="mb-3 text-sm text-muted-foreground">🧮 marks a calculator that works on this page. Check every result with clinical judgement.</p>
      <ul className="grid gap-2 sm:grid-cols-2">{GP_AIDS.map((a, i) => (
        <li key={a.slug} className={tabFor(i)}><Link to="/gp-aids/$slug" params={{ slug: a.slug }} className="tab-card block rounded-md border bg-card p-3 hover:bg-secondary">
          <span className="font-medium">{a.items || a.formula ? "🧮 " : "📋 "}{a.title}</span><span className="block text-xs text-muted-foreground">{a.what}</span>
        </Link></li>
      ))}</ul>
    </main>
  );
}
