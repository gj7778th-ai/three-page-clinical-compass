import { AussieSourceLibrary } from "@/components/AussieSourceLibrary";
import { PageNavigation } from "@/components/PageNavigation";
import { createFileRoute, Link, notFound, redirect, type ErrorComponentProps } from "@tanstack/react-router";
import { useShowProcedures } from "@/lib/devPreview";
import { ComingSoon } from "@/components/ComingSoon";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { PictureEditor } from "@/components/PictureEditor";
import { useAllOverrides, useIsOwnerOnly, useIsOwner } from "@/lib/owner";
import { EducationNotice } from "@/components/EducationNotice";
import { hiddenSheet } from "@/lib/hiddenSheets";
import { atlasSlugOk, type AtlasEntry, type AtlasSheet } from "@/lib/procedureAtlas";
import { ProcedureSourceVersions, ProcedurePlate } from "@/components/ProcedureSourceVersions";
import { collectProcedurePlates } from "@/lib/procedureSourceCompare";
import { PART4_CHAPTERS, catalogueGroups, chapterFor, part4Placement, procedurePurposes } from "@/lib/procedureCatalogue";

export const Route = createFileRoute("/procedures/$slug")({
  loader: async ({ params }) => {
    if (!atlasSlugOk(params.slug)) throw notFound();
    const sheet = await hiddenSheet<AtlasSheet>("procedure-atlas", params.slug);
    if (sheet?.aliasOf && atlasSlugOk(sheet.aliasOf) && sheet.aliasOf !== params.slug) throw redirect({ to: "/procedures/$slug", params: { slug: sheet.aliasOf }, replace: true });
    return sheet ?? null;
  },
  ssr: false, // released only to the owner and editors until Part 4 is public
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.code} ${loaderData.title} – GP Atlas` : "Procedure – GP Atlas";
    const description = `Educational procedure guide: ${loaderData?.title ?? "practical procedures"}. Training and competence are required.`;
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" }] };
  },
  errorComponent: ({ error }: ErrorComponentProps) => <p className="p-6">{error instanceof Error ? error.message : "Could not load this procedure."}</p>,
  notFoundComponent: () => <p className="p-6">Procedure not found.</p>,
  component: Sheet,
});

function Sheet() {
  const show = useShowProcedures();
  const p = Route.useLoaderData();
  return show && p ? <SheetInner p={p} /> : <ComingSoon part="Part 4 – Procedures" />;
}

function SheetInner({ p }: { p: AtlasSheet }) {
  const [done, setDone] = useState<Record<number, boolean>>({});
  useEffect(() => { setDone({}); }, [p.slug, p.checklist.join("\n")]);
  const editor = useIsOwner();
  const owner = useIsOwnerOnly();
  const { data: overrides } = useAllOverrides("procedure");
  const [index, setIndex] = useState<AtlasEntry[]>([]);
  useEffect(() => { let active = true; hiddenSheet<AtlasEntry[]>("procedure-atlas", "index").then((list) => { if (active) setIndex(list ?? []); }).catch(() => { if (active) setIndex([]); }); return () => { active = false; }; }, []);
  const hidden = new Set((overrides ?? []).filter((x) => x.deleted && !owner).map((x) => x.key));
  const groups = catalogueGroups(index.filter(x => !hidden.has(x.slug)));
  const group = groups.find(g => [g.primary, ...g.versions, ...g.aliases].some(x => x.slug === p.slug));
  const placement = part4Placement(group?.primary.title ?? p.title, group?.primary.section ?? p.section);
  const category = placement.chapter;
  const chapter = chapterFor(placement);
  const chapterNumber = PART4_CHAPTERS.findIndex(c => c.id === category)+1;
  const items = groups.map(g => g.primary).filter(x => part4Placement(x.title,x.section).chapter === category);
  const idx = items.findIndex(x => x.slug === (group?.primary.slug ?? p.slug));
  const prev = idx > 0 ? items[idx-1] : undefined, next = idx >= 0 ? items[idx+1] : undefined;
  const nav = <PageNavigation chapter={`/procedures#cat-${category}`} prev={prev ? { to: `/procedures/${prev.slug}`, title: prev.title } : undefined} next={next ? { to: `/procedures/${next.slug}`, title: next.title } : undefined} />;
  const sources = group ? [group.primary,...group.versions].filter(x => x.slug !== p.slug) : [];
  return (
    <main className="mx-auto max-w-4xl p-4 sm:p-6">{nav}
      <Link to="/procedures" className="text-sm text-muted-foreground hover:underline">← Procedures Atlas · 4.{chapterNumber} {chapter.label}</Link>
      <p className="mt-2 text-xs text-muted-foreground">4.{chapterNumber}.{placement.sub+1} {chapter.sub[placement.sub]}</p>
      <p className="mt-2 font-mono text-xs text-muted-foreground">{p.code}{p.difficulty ? ` · ${p.difficulty}` : ""}</p>
      <h1 className="font-display text-3xl font-bold">{p.title}</h1>
      <div className="mt-2 flex flex-wrap gap-1">{procedurePurposes(p.title,p.section).map(t=><span key={t} className="rounded-full border px-2 py-0.5 text-xs capitalize">{t}</span>)}</div>
      <EducationNotice procedures />
      {p.audit_status?.startsWith("Evidence cross-checked") && <p className="mt-3 rounded-md border bg-card p-3 text-sm font-medium">{p.audit_status}</p>}
      {group && group.primary.slug !== p.slug && <p className="mt-3 rounded-md border bg-muted p-3 text-sm">Supplementary source for this topic. Open the <Link to="/procedures/$slug" params={{slug:group.primary.slug}} className="font-semibold underline">main procedure chapter: {group.primary.title}</Link>. Older source material must not override current guidance.</p>}
      <Contents sections={p.sections} />
      {editor && !group?.illustrated && p.plates.length === 0 && !p.sections.some((s) => s.md.includes("![")) && (
        <div className="mt-4 rounded-md border-2 border-dashed bg-muted p-8 text-center text-sm text-muted-foreground">Picture to come</div>
      )}
      {p.sections.map((s, i) => (
        <section key={i} id={`s${i}`} className={`${sectionStyle(s.heading)} scroll-mt-20 mt-4 rounded-md p-4 text-sm`}>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-2"><h2 className="tab-head mb-2 text-lg font-bold">{i+1}. {s.heading}</h2><a href="#contents" className="text-xs text-muted-foreground hover:underline">↑ Contents</a></div>
          <div className="atlas-md space-y-2 [&_h3]:mt-4 [&_h3]:border-b [&_h3]:pb-1 [&_h3]:text-base [&_h3]:font-bold [&_h4]:mt-3 [&_h4]:font-semibold [&_blockquote]:border-l-4 [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground [&_img]:my-2 [&_img]:w-full [&_img]:rounded-md [&_img]:border [&_img]:bg-white [&_ol]:list-decimal [&_ol]:pl-5 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:p-1.5 [&_th]:border [&_th]:p-1.5 [&_ul]:list-disc [&_ul]:pl-5 overflow-x-auto">
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ img: ({ src, alt }) => <><img src={String(src ?? "")} alt={alt ?? ""} />{src ? <PictureEditor url={String(src)} page={`/procedures/${p.slug}`} /> : null}</>, h3: ({ children }) => { const id = `s${i}-${subId(String(children))}`; return <h3 id={id} className="scroll-mt-20">{children}</h3>; } }}>{s.md}</ReactMarkdown>
          </div>
        </section>
      ))}
      {p.plates.length>0&&<section className="mt-4 space-y-3"><h2 className="font-display text-xl font-bold">Procedure illustrations</h2>{collectProcedurePlates([p]).map(plate=><ProcedurePlate key={plate.url} plate={plate} page={`/procedures/${p.slug}`}/>)}</section>}
      <AussieSourceLibrary targetSlug={p.slug} />
      {p.checklist.length > 0 && (
        <section className="mt-4 rounded-md border p-4 text-sm">
          <h2 className="mb-2 text-lg font-bold">Procedure checklist <span className="text-xs font-normal text-muted-foreground">{Object.values(done).filter(Boolean).length}/{p.checklist.length}</span></h2>
          <ul className="space-y-1">{p.checklist.map((c, i) => <li key={i}><label className="flex gap-2"><input type="checkbox" checked={!!done[i]} onChange={(e) => setDone({ ...done, [i]: e.target.checked })} /><span>{c}</span></label></li>)}</ul>
        </section>
      )}
      <ProcedureSourceVersions key={p.slug} primary={p} sources={sources} />
      {nav}
    </main>
  );
}

/** Stable clinical roles replace arbitrary cycling colours, without reordering clinical content. */
function sectionStyle(heading: string) {
  if (/contraindicat|caution|safety|danger|complication|pitfall|escalat|do not attempt|immediate priorit/i.test(heading)) return "border border-destructive/30 bg-destructive/5";
  if (/technique|step.by.step|procedure:|workflow/i.test(heading)) return "tab-6";
  if (/equipment|preparation|setup|consent|analgesia/i.test(heading)) return "tab-4";
  if (/interpretation|reassessment|response|monitoring|confirmation/i.test(heading)) return "tab-3";
  if (/aftercare|follow.up|documentation|references|reporting/i.test(heading)) return "border bg-card";
  if (/tips/i.test(heading)) return "border border-teal-600/40 bg-teal-500/5";
  return "tab-1";
}
function subId(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function Contents({ sections }: { sections: { heading: string; md: string }[] }) {
  const items = sections.map((s, i) => ({ i, heading: s.heading, subs: [...new Set([...s.md.matchAll(/^### (.+)$/gm)].map((m) => (m[1] ?? "").trim()))] }));
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => { if (ref.current && window.innerWidth >= 640) ref.current.open = true; }, []);
  if (items.length <= 2 && items.every((x) => x.subs.length === 0)) return null;
  return (
    <details ref={ref} id="contents" className="mt-4 scroll-mt-20 rounded-md border bg-card p-3 text-sm [&:not([open])]:pb-3">
      <summary className="cursor-pointer font-bold">Contents</summary>
      <ol className="mt-2 list-decimal space-y-1 pl-5">
        {items.map((x) => (
          <li key={x.i}>
            <a href={`#s${x.i}`} className="hover:underline">{x.heading}</a>
            {x.subs.length > 0 && (
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-muted-foreground">
                {x.subs.map((h) => <li key={h}><a href={`#s${x.i}-${subId(h)}`} className="hover:underline">{h}</a></li>)}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </details>
  );
}
