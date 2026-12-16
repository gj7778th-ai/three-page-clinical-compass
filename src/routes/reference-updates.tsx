import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { presentationChapters } from "@/lib/chapters";
import { useIsOwner } from "@/lib/owner";

export const Route = createFileRoute("/reference-updates")({
  head: () => ({ meta: [{ title: "Update the app – reference check" }, { name: "robots", content: "noindex" }] }),
  component: ReferenceUpdates,
});

type Flags = Record<string, { refs: number; flagged: number; drafted?: 1 }>;
const KEY = "gp-atlas-last-reference-scan";
const YEAR_MS = 365 * 24 * 3600 * 1000;

function ReferenceUpdates() {
  const owner = useIsOwner();
  const [last, setLast] = useState<string | null>(null);
  const [run, setRun] = useState(false);
  useEffect(() => { setLast(localStorage.getItem(KEY)); }, []);
  const { data, isFetching } = useQuery({
    queryKey: ["citation-flags"], enabled: run,
    queryFn: async () => { const r = await fetch("/data/citation-flags.json"); return r.ok ? ((await r.json()) as Flags) : {}; },
  });
  useEffect(() => { if (data) { const now = new Date().toISOString(); localStorage.setItem(KEY, now); setLast(now); } }, [data]);
  if (!owner) return <main className="mx-auto max-w-3xl p-6"><p>This page is for the owner and editors. <Link to="/owner" className="underline">Sign in</Link></p></main>;
  const due = !last || Date.now() - new Date(last).getTime() > YEAR_MS;
  const info = new Map(presentationChapters.flatMap((c) => c.items).map((i) => [String(i.n), i]));
  const rows = Object.entries(data ?? {}).filter(([, v]) => v.flagged > 0).sort((a, b) => b[1].flagged - a[1].flagged);
  return (
    <main className="mx-auto max-w-4xl p-4 sm:p-6">
      <Link to="/atlas" className="text-sm text-muted-foreground hover:underline">← Home</Link>
      <h1 className="mt-2 font-display text-3xl font-bold">🔄 Update the app</h1>
      <p className="mt-2 text-muted-foreground">Scans every reference on every sheet and lists the ones that may have a newer edition: no year given, or published more than a few years ago. Run it about once a year, then check each flagged source against the publisher.</p>
      <p className={`mt-3 rounded-md p-3 text-sm ${due ? "bg-destructive/10 text-destructive" : "bg-secondary"}`}>
        {last ? `Last scan: ${new Date(last).toLocaleDateString()}.` : "No scan run yet."} {due ? "A yearly scan is due." : "Next yearly scan due " + new Date(new Date(last!).getTime() + YEAR_MS).toLocaleDateString() + "."}
      </p>
      <button onClick={() => setRun(true)} className="mt-4 rounded-md bg-navy px-5 py-2.5 font-semibold text-primary-foreground hover:opacity-90">{isFetching ? "Scanning…" : "Scan references now"}</button>
      {data && <>
        <p className="mt-4 font-semibold">{rows.length} sheets have {rows.reduce((n, [, v]) => n + v.flagged, 0)} references to check.</p>
        <ul className="mt-2 divide-y rounded-md border bg-card">
          {rows.map(([n, v]) => (
            <li key={n} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 p-2 text-sm">
              <Link to="/p/$num" params={{ num: n }} className="min-w-0 truncate hover:underline"><b>P{info.get(n)?.seq ?? n}</b> {info.get(n)?.t ?? ""}</Link>
              <span className="shrink-0 text-muted-foreground">{v.flagged} of {v.refs}</span>
            </li>
          ))}
        </ul>
      </>}
    </main>
  );
}
