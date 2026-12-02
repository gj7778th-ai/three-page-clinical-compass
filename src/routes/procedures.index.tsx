import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { useState } from "react";
import { fetchSheetAsset } from "@/lib/sheetAssets";
import { groupAtlas, type AtlasEntry } from "@/lib/procedureAtlas";

export const Route = createFileRoute("/procedures/")({
  loader: () => fetchSheetAsset<AtlasEntry[]>("/procedure-atlas/index.json"),
  head: () => ({ meta: [{ title: "Practical Procedures & Skin Surgery Atlas – GP Atlas" }, { name: "description", content: "Step-by-step practical procedures, skin surgery, flaps, emergency and orthopaedic procedures for general practice." }] }),
  errorComponent: ({ error }: ErrorComponentProps) => <p className="p-6">{error instanceof Error ? error.message : "Could not load procedures."}</p>,
  notFoundComponent: () => <p className="p-6">Not found.</p>,
  component: Atlas,
});

function Atlas() {
  const all = Route.useLoaderData();
  const [q, setQ] = useState("");
  const ql = q.trim().toLowerCase();
  const groups = groupAtlas(ql ? all.filter((e) => (e.title + " " + e.code + " " + e.summary).toLowerCase().includes(ql)) : all);
  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6">
      <Link to="/book" hash="procedures" className="text-sm text-muted-foreground hover:underline">← Part 4 Procedures</Link>
      <h1 className="mt-2 font-display text-3xl font-bold">Practical Procedures & Skin Surgery Atlas</h1>
      <p className="mt-1 text-sm text-muted-foreground">{all.length} procedure sheets in {groupAtlas(all).length} sections. Teaching drafts — verify doses and protocols against local guidance.</p>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search procedures…" aria-label="Search procedures" className="mt-4 w-full rounded-md border bg-background px-3 py-2" />
      {groups.map((g) => (
        <section key={g.id} className="mt-6">
          <h2 className="font-display text-xl font-bold">{g.label} <span className="text-sm font-normal text-muted-foreground">· {g.items.length}</span></h2>
          <p className="text-xs text-muted-foreground">{g.blurb}</p>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {g.items.map((e) => (
              <li key={e.slug}>
                <Link to="/procedures/$slug" params={{ slug: e.slug }} className={`grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary ${e.stub ? "opacity-60" : ""}`}>
                  <span className="shrink-0 font-mono text-xs">{e.code}</span>
                  <span className="min-w-0 break-words">{e.title}{e.stub && <span className="ml-1 text-xs text-muted-foreground">(outline)</span>}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!groups.length && <p className="mt-6 text-muted-foreground">No procedures match.</p>}
    </main>
  );
}
