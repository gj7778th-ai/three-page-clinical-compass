import { createFileRoute, Link } from "@tanstack/react-router";
import { CARE_GROUPS, CARE_PLANS } from "@/lib/carePlans";
import { ContentListItem } from "@/components/ContentListItem";

export const Route = createFileRoute("/care-plan/")({
  head: () => ({ meta: [{ title: "Health Assessments & Care Plans – Sheets" }, { name: "description", content: "Australian GP health assessments, chronic condition management plans and mental health plans, step by step." }] }),
  component: CarePlanIndex,
});

function CarePlanIndex() {
  return (
    <main className="mx-auto max-w-[1200px] px-3 py-4">
      <Link to="/book" className="text-sm underline">← Contents</Link>
      <h1 className="my-2 rounded-md bg-primary px-4 py-2 font-display text-2xl font-bold text-primary-foreground">Health Assessments & Care Plans</h1>
      <p className="mb-3"><Link to="/ref/$slug" params={{ slug: "care-plans" }} className="underline">Overview guide</Link> · <Link to="/ref/$slug" params={{ slug: "fps" }} className="underline">Focused Psychological Strategies</Link></p>
      {CARE_GROUPS.map((g) => (
        <section key={g} className="mb-4"><h2 className="mb-2 text-xl font-semibold">{g}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">{CARE_PLANS.filter((p) => p.group === g).map((p) => (
            <li key={p.slug}><ContentListItem kind="guide" id={`care-plan:${p.slug}`}><Link to="/care-plan/$slug" params={{ slug: p.slug }} className="block rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary"><span className="font-medium">{p.title}</span><span className="block text-sm text-muted-foreground">{p.brief}</span></Link></ContentListItem></li>
          ))}</ul>
        </section>
      ))}
    </main>
  );
}
