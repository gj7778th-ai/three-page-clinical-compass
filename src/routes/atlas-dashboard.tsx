import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Search, RotateCcw, BookOpen } from "lucide-react";
import { atlasCoverage, conditionCoverage, filterCoverage } from "@/lib/atlasCoverage";
import { useConditionCatalog } from "@/lib/conditionCatalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const PAGE_SIZE = 25;

export const Route = createFileRoute("/atlas-dashboard")({
  head: () => ({
    meta: [
      { title: "Sheet Coverage – GP Atlas" },
      { name: "description", content: "Verified catalogue coverage for GP Atlas presentations and conditions, with chapter filters and missing sheet records." },
      { property: "og:title", content: "Sheet Coverage – GP Atlas" },
      { property: "og:description", content: "Find available and missing GP Atlas sheets by title, chapter and preserved identifier." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const [kind, setKind] = useState<"presentations" | "conditions">("presentations");
  const [query, setQuery] = useState("");
  const [chapter, setChapter] = useState("all");
  const [status, setStatus] = useState("missing");
  const [page, setPage] = useState(0);
  const conditions = useConditionCatalog(kind === "conditions");
  const rows = useMemo(() => kind === "conditions" ? conditionCoverage(conditions) : atlasCoverage, [kind, conditions]);
  const chapterNames = useMemo(() => [...new Set(rows.map((row) => row.chapter))].sort(), [rows]);
  const filtered = useMemo(() => filterCoverage(rows, query, chapter, status), [rows, query, chapter, status]);
  const available = rows.filter((row) => row.available).length;
  const lastPage = Math.max(0, Math.ceil(filtered.length / PAGE_SIZE) - 1);
  const currentPage = Math.min(page, lastPage);
  const visible = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
  const reset = () => { setQuery(""); setChapter("all"); setStatus("missing"); setPage(0); };
  return (
    <main className="mx-auto max-w-5xl p-4 space-y-6">
      <div className="flex items-baseline justify-between gap-2 flex-wrap">
        <h1 className="text-2xl font-bold">Sheet coverage</h1>
        <Button asChild variant="ghost"><Link to="/atlas"><ArrowLeft />Home</Link></Button>
      </div>
      <div className="flex gap-2" role="group" aria-label="Sheet type">
        {(["presentations", "conditions"] as const).map((value) => <Button key={value} aria-pressed={kind === value} variant={kind === value ? "default" : "outline"} onClick={() => { setKind(value); reset(); }}>{value === "presentations" ? "Presentations" : "Conditions"}</Button>)}
      </div>
      <dl className="grid grid-cols-3 gap-2 border-y py-5 sm:gap-6">
        {[['Catalogue records', rows.length], ['Available sheets', available], ['Missing sheets', rows.length - available]].map(([label, count]) => <div key={label}>
          <dt className="text-sm text-muted-foreground">{label}</dt><dd className="mt-1 text-2xl font-bold text-navy sm:text-3xl">{Number(count).toLocaleString("en-AU")}</dd>
        </div>)}
      </dl>
      <p className="text-sm text-muted-foreground">Availability reflects packaged sheets, not clinical review or guideline currency. Missing records retain their original identifiers.</p>
      <section aria-label="Catalogue coverage" className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1"><label htmlFor="coverage-search" className="text-sm font-medium">Find a sheet</label><div className="relative"><Search aria-hidden="true" className="absolute left-3 top-2.5 size-4 text-muted-foreground" /><Input id="coverage-search" className="pl-9" value={query} onChange={(event) => { setQuery(event.target.value); setPage(0); }} placeholder="Title, P/C number or catalogue ID" /></div></div>
          <div className="space-y-1"><label htmlFor="coverage-chapter" className="text-sm font-medium">Chapter</label><select id="coverage-chapter" className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={chapter} onChange={(event) => { setChapter(event.target.value); setPage(0); }}><option value="all">All chapters</option>{chapterNames.map((name) => <option key={name} value={name}>{name}</option>)}</select></div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="coverage-status" className="text-sm font-medium">Status</label>
          <select id="coverage-status" className="h-9 rounded-md border border-input bg-background px-3 text-sm" value={status} onChange={(event) => { setStatus(event.target.value); setPage(0); }}><option value="missing">Missing</option><option value="available">Available</option><option value="all">All records</option></select>
          <Button variant="ghost" onClick={reset}><RotateCcw />Reset</Button>
          <span role="status" className="text-sm text-muted-foreground sm:ml-auto">{filtered.length.toLocaleString("en-AU")} matching records</span>
        </div>
        {filtered.length === 0 ? <div className="border-y py-10 text-center"><h2 className="font-semibold">No matching sheets</h2><p className="mt-1 text-sm text-muted-foreground">No records match the selected title, chapter and status.</p><Button variant="outline" className="mt-4" onClick={reset}><RotateCcw />Clear filters</Button></div> : <>
          <ul className="divide-y border-y">
            {visible.map((row) => <li key={row.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:gap-4">
              <div className="min-w-0 flex-1"><div className="flex items-start gap-2"><span className="shrink-0 font-semibold text-primary">{row.label}</span><h2 className="break-words font-medium">{row.title}</h2></div><p className="mt-1 break-words text-sm text-muted-foreground">{row.chapter} · Catalogue ID {row.id}</p></div>
              {row.available ? <Button asChild variant="outline" className="self-start"><Link to={row.kind === "presentations" ? "/p/$num" : "/c/$num"} params={{ num: String(row.id) }}><BookOpen />Open sheet</Link></Button> : <span className="shrink-0 text-sm text-muted-foreground">Sheet not yet added</span>}
            </li>)}
          </ul>
          <nav aria-label="Coverage pages" className="flex items-center justify-between gap-2">
            <Button variant="outline" size="icon" aria-label="Previous page" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}><ChevronLeft /></Button>
            <p className="text-sm text-muted-foreground">Page {currentPage + 1} of {lastPage + 1}</p>
            <Button variant="outline" size="icon" aria-label="Next page" disabled={currentPage === lastPage} onClick={() => setPage(currentPage + 1)}><ChevronRight /></Button>
          </nav>
        </>}
      </section>
    </main>
  );
}
