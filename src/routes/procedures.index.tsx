import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { useShowProcedures } from "@/lib/devPreview";
import { ComingSoon } from "@/components/ComingSoon";
import { useState } from "react";
import { AussieSourceLibrary } from "@/components/AussieSourceLibrary";
import { RecoveredProcedures } from "@/components/RecoveredProcedures";
import { hiddenSheet } from "@/lib/hiddenSheets";
import { dedupeAtlas, procedureCategory, PROCEDURE_CATEGORIES, type AtlasEntry } from "@/lib/procedureAtlas";
import { procedures } from "@/lib/chapters";
import { PROCEDURE_PAGES } from "@/lib/procedurePages";
import { EducationNotice } from "@/components/EducationNotice";
import { useAllOverrides, useIsOwnerOnly, useSaveOverride } from "@/lib/owner";

export const Route = createFileRoute("/procedures/")({
  loader: async () => (await hiddenSheet<AtlasEntry[]>("procedure-atlas", "index")) ?? null,
  ssr: false, // released only to the owner and editors until Part 4 is public
  head: () => ({ meta: [{ title: "Practical Procedures & Skin Surgery Atlas – GP Atlas" }, { name: "description", content: "Educational practical procedures and skin surgery reference for general practice." }, { property: "og:title", content: "Practical Procedures & Skin Surgery Atlas – GP Atlas" }, { property: "og:description", content: "Educational practical procedures and skin surgery reference for general practice." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  errorComponent: ({ error }: ErrorComponentProps) => <p className="p-6">{error instanceof Error ? error.message : "Could not load procedures."}</p>,
  notFoundComponent: () => <p className="p-6">Not found.</p>,
  component: Atlas,
});

function Atlas() {
  const show = useShowProcedures();
  const all = Route.useLoaderData();
  return show && all ? <AtlasInner all={all} /> : <ComingSoon part="Part 4 – Procedures" />;
}

function AtlasInner({ all }: { all: AtlasEntry[] }) {
  const [q, setQ] = useState("");
  const ql = q.trim().toLowerCase();
  const isOwner = useIsOwnerOnly();
  const removed = new Set((useAllOverrides("procedure").data ?? []).filter((o) => o.deleted).map((o) => o.key));
  const unique = dedupeAtlas(all).filter((e) => isOwner || !removed.has(e.slug));
  const shown = (ql ? unique.filter((e) => (e.title + " " + e.code + " " + e.summary).toLowerCase().includes(ql)) : unique).sort((a, b) => a.title.localeCompare(b.title));
  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6">
      <Link to="/book" hash="procedures" className="text-sm text-muted-foreground hover:underline">← Part 4 Procedures</Link>
      <h1 className="mt-2 font-display text-3xl font-bold">Practical Procedures & Skin Surgery Atlas</h1>
      <EducationNotice procedures />
      <p className="mt-1 text-sm text-muted-foreground">{unique.length} procedure sheets in {PROCEDURE_CATEGORIES.length} categories, plus the earlier PR topics. Teaching drafts — verify doses and protocols against local guidance.</p>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search procedures…" aria-label="Search procedures" className="mt-4 w-full rounded-md border bg-background px-3 py-2" />
      <nav aria-label="Procedure categories" className="mt-4 flex flex-wrap gap-2">
        {PROCEDURE_CATEGORIES.map((c) => <a key={c.id} href={`#cat-${c.id}`} className="rounded-md border bg-card px-3 py-1 text-sm hover:bg-secondary">{c.label}</a>)}
      </nav>
      {PROCEDURE_CATEGORIES.map((cat, ci) => {
        const items = shown.filter((e) => procedureCategory(e) === cat.id);
        const sub = items.length ? [{ id: cat.id, label: "Procedure sheets", items }] : [];
        const pr = procedures.filter((c) => cat.prChapters.includes(c.name)).map((c) => ({ ...c, topics: c.topics.filter((t) => !ql || t.t.toLowerCase().includes(ql)) })).filter((c) => c.topics.length);
        if (!sub.length && !pr.length) return null;
        return (
          <section key={cat.id} id={`cat-${cat.id}`} className="mt-8 scroll-mt-4">
            <h2 className="rounded-md bg-navy px-4 py-2 font-display text-2xl font-bold text-primary-foreground">{ci + 1}. {cat.label}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{cat.blurb}</p>
            {sub.map((g) => (
              <div key={g.id} className="mt-4">
                <h3 className="font-display text-lg font-bold">{g.label} <span className="text-sm font-normal text-muted-foreground">· {g.items.length}</span></h3>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                  {g.items.map((e) => (
                    <li key={e.slug} className={isOwner ? "grid grid-cols-[minmax(0,1fr)_auto] items-stretch gap-1" : ""}>
                      <Link to="/procedures/$slug" params={{ slug: e.slug }} className={`grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary ${e.stub || removed.has(e.slug) ? "opacity-60" : ""} ${removed.has(e.slug) ? "line-through" : ""}`}>
                        <span className="shrink-0 font-mono text-xs">{e.code}</span>
                        <span className="min-w-0 break-words">{e.title}{e.stub && <span className="ml-1 text-xs text-muted-foreground">(outline)</span>}</span>
                      </Link>
                      {isOwner && <DeleteToggle slug={e.slug} title={e.title} removed={removed.has(e.slug)} />}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {pr.map((c) => (
              <div key={c.name} className="mt-4">
                <h3 className="font-display text-lg font-bold">{c.name} <span className="text-sm font-normal text-muted-foreground">· {c.topics.length}</span></h3>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                  {c.topics.map((t) => (
                    <li key={t.seq}>
                      {PROCEDURE_PAGES[t.t] ? (
                        <Link to="/procedure/$slug" params={{ slug: PROCEDURE_PAGES[t.t]! }} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary"><span className="shrink-0 font-mono text-xs">PR{t.seq}</span><span className="min-w-0 break-words">{t.t} 🖼</span></Link>
                      ) : (
                        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-md border bg-card p-3 opacity-60"><span className="shrink-0 font-mono text-xs">PR{t.seq}</span><span className="min-w-0 break-words">{t.t} <span className="text-xs text-muted-foreground">(coming soon)</span></span></div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        );
      })}
      <AussieSourceLibrary />
      <RecoveredProcedures />
      {!shown.length && ql && <p className="mt-6 text-muted-foreground">No procedures match.</p>}
    </main>
  );
}

/** Owner only: removes a procedure from the list (soft delete, restorable; the sheet and its number are kept). */
function DeleteToggle({ slug, title, removed }: { slug: string; title: string; removed: boolean }) {
  const save = useSaveOverride("procedure", slug);
  return (
    <button type="button" disabled={save.isPending} aria-label={removed ? `Restore ${title}` : `Delete ${title}`}
      onClick={() => { if (removed || window.confirm(`Delete "${title}" from the procedures list? You can restore it later.`)) save.mutate({ deleted: !removed }); }}
      className={`shrink-0 rounded-md border px-2 text-xs font-semibold ${removed ? "bg-secondary" : "text-destructive hover:bg-destructive/10"}`}>
      {removed ? "Restore" : "Delete"}
    </button>
  );
}
