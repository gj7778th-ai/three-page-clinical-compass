import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { useShowProcedures } from "@/lib/devPreview";
import { ComingSoon } from "@/components/ComingSoon";
import { useEffect, useState } from "react";
import { AussieSourceLibrary } from "@/components/AussieSourceLibrary";
import { RecoveredProcedures } from "@/components/RecoveredProcedures";
import { hiddenSheet } from "@/lib/hiddenSheets";
import type { AtlasEntry } from "@/lib/procedureAtlas";
import { PART4_CHAPTERS, catalogueGroups, matchesGroup, part4Placement, procedurePurposes, PROCEDURE_PURPOSES, type ProcedurePurpose, type ProcedureGroup } from "@/lib/procedureCatalogue";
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

type PRTopic = { t: string; seq: number; chapter: string; slug?: string };
/** Cross-references to genuinely overlapping earlier PR topics. Broad technique collections remain separate. */
const PR_REFERENCES: Record<string, string> = {
  "Tattoo removal principles": "Procedure 171",
  "Sclerotherapy for spider veins": "Procedure 155",
  "Botulinum toxin injection for facial lines": "Procedure 142",
  "Intralesional cortisone into keloid and hypertrophic scars": "Procedure 172",
  "Ankle fracture-dislocation: realignment": "DET 035",
  "Knee dislocation: vascular check and referral": "DET 008",
  "Patellar dislocation reduction": "DET 008",
  "Hip dislocation: assessment and referral": "DET 007",
  "Excision biopsy and margins": "Procedure 035",
  "Punch biopsy": "Procedure 035",
  "Shave biopsy": "Procedure 035",
  "Wound assessment and cleaning": "DET 025",
  "Local anaesthesia and digital nerve block": "Sheet 003",
  "IM, subcut and intradermal injections": "Procedure 021",
  "Recording a 12-lead ECG (lead placement, artefact)": "FPM 022",
  "Spirometry with bronchodilator response": "Procedure 015",
  "Peak flow measurement and diary": "Procedure 016",
  "IV cannulation": "Procedure 004",
  "Phlebotomy (venepuncture) and tube order": "Procedure 020",
  "Sebaceous (epidermoid) cyst excision": "Procedure 038",
  "Lipoma excision": "Procedure 042",
  "Incision and drainage of abscess": "Procedure 041",
  "Cryotherapy": "Procedure 036",
  "Nasal foreign body removal (parent's kiss, suction, hook)": "Procedure 024",
  "No-scalpel vasectomy": "DET 024",
  "Neonatal and adult circumcision": "DET 006",
  "Ingrown toenail wedge resection": "Procedure 043",
  "Finger and toe dislocation reduction": "DET 009",
  "Reducing paraphimosis": "FPM 124",
  "Cervical screening test (clinician- and self-collected)": "Procedure 057",
  "Corneal foreign body removal and rust ring": "DET 002",
  "Wound suturing: simple, mattress, subcuticular": "Chapter 097",
  "Glue and steri-strips": "Companion 001",
};
const allPR: PRTopic[] = procedures.flatMap(c => c.topics.map(t => ({ ...t, chapter: c.name, slug: PROCEDURE_PAGES[t.t] })));
const groupPR = (g: ProcedureGroup) => allPR.filter(t => [g.primary, ...g.versions, ...g.aliases].some(e => e.code === PR_REFERENCES[t.t]));

function AtlasInner({ all }: { all: AtlasEntry[] }) {
  const [q, setQ] = useState("");
  const [illustrated, setIllustrated] = useState(false);
  const [selected, setSelected] = useState("");
  const [purpose, setPurpose] = useState<ProcedurePurpose | "">("");
  useEffect(() => {
    const expand = () => { const id = window.location.hash.slice(1); if (!id.startsWith("cat-")) return; const root = document.getElementById(id); const target = root?.querySelector("details"); if (target) target.open = true; };
    expand(); window.addEventListener("hashchange", expand); return () => window.removeEventListener("hashchange", expand);
  }, []);
  const ql = q.trim().toLowerCase();
  const isOwner = useIsOwnerOnly();
  const removed = new Set((useAllOverrides("procedure").data ?? []).filter((o) => o.deleted).map((o) => o.key));
  const groups = catalogueGroups(all.filter(e => isOwner || !removed.has(e.slug)));
  const attachedPR = new Set(groups.flatMap(g => groupPR(g).map(p => p.t)));
  const prUnique = allPR.filter((p, i) => !attachedPR.has(p.t) && allPR.findIndex(t => t.t === p.t) === i);
  const visible = groups.filter(g => (!illustrated || g.illustrated || groupPR(g).some(p => p.slug)) && (!ql || matchesGroup(g, ql) || groupPR(g).some(p => ("PR"+p.seq+" "+p.t).toLowerCase().includes(ql))));
  const pr = prUnique.filter(p => (!illustrated || !!p.slug) && (!ql || ("PR"+p.seq+" "+p.t+" "+p.chapter).toLowerCase().includes(ql)));
  const filtered = visible.filter(g => (!selected || part4Placement(g.primary.title, g.primary.section).chapter === selected) && (!purpose || [g.primary,...g.versions].some(e=>procedurePurposes(e.title,e.section).includes(purpose))));
  const filteredPR = pr.filter(p => (!selected || part4Placement(p.t).chapter === selected) && (!purpose || procedurePurposes(p.t).includes(purpose)));
  const count = filtered.length + filteredPR.length;
  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6">
      <Link to="/book" hash="procedures" className="text-sm text-muted-foreground hover:underline">← Part 4 Procedures</Link>
      <h1 className="mt-2 font-display text-3xl font-bold">Practical Procedures & Skin Surgery Atlas</h1>
      <EducationNotice procedures />
      <p className="mt-2 text-sm text-muted-foreground">{groups.length} consolidated procedure topics · {prUnique.length} distinct or unlinked earlier topics</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search procedure, synonym or number…" aria-label="Search procedures" className="w-full rounded-md border bg-background px-3 py-2" />
        <label className="flex items-center gap-2 rounded-md border bg-card px-3 py-2 text-sm"><input type="checkbox" checked={illustrated} onChange={e => setIllustrated(e.target.checked)} /> Illustrated procedures</label>
      </div>
      <label className="mt-3 block text-sm font-semibold" htmlFor="part4Category">Category</label>
      <select id="part4Category" value={selected} onChange={e => setSelected(e.target.value)} className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm">
        <option value="">All categories</option>
        {PART4_CHAPTERS.map((c, i) => <option key={c.id} value={c.id}>4.{i+1} {c.label}</option>)}
      </select>
      <label className="mt-3 block text-sm font-semibold" htmlFor="part4Purpose">Procedure type</label>
      <select id="part4Purpose" value={purpose} onChange={e=>setPurpose(e.target.value as ProcedurePurpose | "")} className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm"><option value="">All procedure types</option>{PROCEDURE_PURPOSES.map(p=><option key={p} value={p}>{p.charAt(0).toUpperCase()+p.slice(1)}</option>)}</select>
      {(ql || illustrated || selected || purpose) && <p aria-live="polite" className="mt-3 text-sm text-muted-foreground">{count} matching topics</p>}
      <nav aria-label="Procedure chapters" className="mt-4 grid gap-2 sm:grid-cols-2">
        {PART4_CHAPTERS.map((c, i) => {
          const n = filtered.filter(g => part4Placement(g.primary.title,g.primary.section).chapter === c.id).length + filteredPR.filter(p => part4Placement(p.t).chapter === c.id).length;
          return n ? <a key={c.id} href={"#cat-"+c.id} className="flex items-center justify-between rounded-md border bg-card px-3 py-2 text-sm font-medium hover:border-primary"><span>4.{i+1} {c.label}</span><span className="ml-2 text-xs text-muted-foreground">{n}</span></a> : null;
        })}
      </nav>
      {PART4_CHAPTERS.map((c, ci) => {
        const items = filtered.filter(g => part4Placement(g.primary.title,g.primary.section).chapter === c.id);
        const legacy = filteredPR.filter(p => part4Placement(p.t).chapter === c.id);
        if (!items.length && !legacy.length) return null;
        return <section key={c.id} id={"cat-"+c.id} className="mt-6 scroll-mt-4 rounded-lg border bg-card">
          <details open={!!ql || !!selected || illustrated || !!purpose || undefined}>
            <summary className="cursor-pointer rounded-t-lg bg-navy px-4 py-3 font-display text-lg font-bold text-primary-foreground">
              4.{ci+1} {c.label} <span className="ml-2 text-sm font-normal">({items.length+legacy.length})</span>
            </summary>
            <div className="space-y-3 p-3">
              {c.sub.map((label, si) => {
                const gs = items.filter(g => part4Placement(g.primary.title,g.primary.section).sub === si);
                const ps = legacy.filter(p => part4Placement(p.t).sub === si);
                if (!gs.length && !ps.length) return null;
                return <details key={label} open={!!ql || !!selected || illustrated || !!purpose || undefined} className="rounded-md border">
                  <summary className="cursor-pointer px-3 py-3 font-semibold">4.{ci+1}.{si+1} {label} <span className="ml-1 text-xs font-normal text-muted-foreground">({gs.length+ps.length})</span></summary>
                  <ul className="space-y-2 px-3 pb-3">
                    {gs.map(g => <ProcedureTile key={g.primary.slug} group={g} owner={isOwner} removed={removed} />)}
                    {ps.map(p => <li key={p.seq} className="rounded-md border p-3 text-sm">
                      <span className="mr-2 font-mono text-xs text-muted-foreground">PR{p.seq}</span>
                      {p.slug ? <Link to="/procedure/$slug" params={{slug:p.slug}} className="font-medium hover:underline">{p.t}</Link> : <span>{p.t} <span className="text-xs text-muted-foreground">(outline)</span></span>}
                    </li>)}
                  </ul>
                </details>;
              })}
            </div>
          </details>
        </section>;
      })}
      {!count && <p className="mt-6 text-muted-foreground">No procedures match.</p>}
      <details className="mt-6 rounded-md border p-3"><summary className="cursor-pointer font-semibold">References & earlier source material</summary><AussieSourceLibrary /><RecoveredProcedures catalogue={groups} /></details>
    </main>
  );
}

function ProcedureTile({group:g,owner,removed}:{group:ProcedureGroup;owner:boolean;removed:Set<string>}) {
  const e=g.primary, related=groupPR(g), illustratedVersion=related.find(p=>p.slug);
  return <li className="rounded-md border bg-background p-3 text-sm">
    <div className="flex items-start gap-2">
      <Link to="/procedures/$slug" params={{slug:e.slug}} className={"min-w-0 flex-1 break-words font-medium hover:underline "+(removed.has(e.slug)?"line-through":"")}>
        <span className="mr-2 font-mono text-xs text-muted-foreground">{e.code}</span>{e.title}
        {g.illustrated && <span className="ml-2 text-xs text-muted-foreground">Illustrated</span>}
      </Link>
      {owner && <DeleteToggle slug={e.slug} title={e.title} removed={removed.has(e.slug)} />}
    </div>
    {illustratedVersion?.slug && <Link to="/procedure/$slug" params={{slug:illustratedVersion.slug}} className="mt-2 inline-block rounded-md border px-2 py-1 text-xs font-semibold hover:border-primary">Illustrated procedure guide: {illustratedVersion.t}</Link>}
    {(g.versions.length>0 || related.some(p=>p.seq!==illustratedVersion?.seq) || g.aliases.length>0) && <details className="mt-2 text-xs text-muted-foreground">
      <summary className="cursor-pointer">Supplementary sources & aliases ({g.versions.length+related.length+g.aliases.length-(illustratedVersion?1:0)})</summary>
      <ul className="mt-2 space-y-2">
        {g.versions.map(v=><li key={v.slug} className="flex items-center justify-between gap-2"><Link to="/procedures/$slug" params={{slug:v.slug}} className="hover:underline">{v.code} · {v.title}</Link>{owner&&<DeleteToggle slug={v.slug} title={v.title} removed={removed.has(v.slug)}/>}</li>)}
        {g.aliases.map(v=><li key={v.slug}>{v.code} · {v.title}</li>)}
        {related.filter(p=>p.seq!==illustratedVersion?.seq).map(p=><li key={p.seq}>PR{p.seq} · {p.slug ? <Link to="/procedure/$slug" params={{slug:p.slug}} className="hover:underline">{p.t}</Link>:p.t}</li>)}
      </ul>
    </details>}
  </li>;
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
