import { BackToChapter } from "@/components/BackToChapter";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ClinicalPlates } from "@/components/ClinicalPlates";
import { CLINICAL_PLATE_GROUPS, plateAccent } from "@/lib/clinicalPlateGroups";

export const Route = createFileRoute("/clinical-plates")({
  validateSearch: (s: Record<string, unknown>): { group?: string } => typeof s["group"] === "string" ? { group: s["group"] } : {},
  head: () => ({ meta: [{ title: "Clinical plate chapters – GP Atlas" }, { name: "description", content: "Browse owner-uploaded clinical teaching pictures by chapter, with click-to-enlarge viewing. Procedure diagrams excluded." }, { property: "og:title", content: "Clinical plate chapters – GP Atlas" }, { property: "og:description", content: "Clinical teaching plates sorted by their original archive divisions." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: PlateChapters,
});
function PlateChapters() {
  const { group } = Route.useSearch();
  const selected = CLINICAL_PLATE_GROUPS.find((g) => g.key === group);
  return <main className="mx-auto max-w-6xl p-4 sm:p-6"><BackToChapter className="no-print mb-2 inline-block rounded-md bg-navy px-3 py-1.5 text-sm font-bold text-primary-foreground" /><nav aria-label="Breadcrumb" className="text-sm"><Link to="/book" className="text-primary underline">Book</Link> › <Link to="/guide/$slug" params={{ slug: "clinical-picture-atlas" }} className="text-primary underline">Clinical Picture Atlas</Link>{selected && <> › {selected.title}</>}</nav><Link to="/guide/$slug" params={{ slug: "clinical-picture-atlas" }} className="mt-2 block text-primary underline">← Back to Clinical Picture Atlas</Link>
    <h1 className="mt-3 font-display text-3xl font-bold">Clinical Picture Atlas – clinical plates</h1>
    <p className="mt-3 text-muted-foreground">412 unique images were found in 29 archives. The 374 non-procedure plates are available here; 38 procedure diagrams remain excluded. The original thirteen-group organisation is retained in the inventory.</p>
    <nav aria-label="Clinical plate groups" className="mt-4 flex gap-2 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible">{CLINICAL_PLATE_GROUPS.map((g) => <Link key={g.key} to="/clinical-plates" search={{ group: g.key }} style={{ borderLeft: `6px solid ${plateAccent(g.key)}` }} className={`shrink-0 rounded-lg border p-3 font-semibold shadow-sm transition hover:shadow-md ${selected?.key === g.key ? "bg-atlas-banner text-atlas-banner-foreground" : "bg-card text-foreground"}`}>{g.title}</Link>)}</nav>
    {selected && <div className="mt-4"><ClinicalPlates key={selected.key} groups={[selected.key]} /></div>}
    {!selected && <p className="mt-5">Choose a clinical chapter to browse its plates.</p>}
  </main>;
}