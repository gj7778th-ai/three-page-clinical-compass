import { PageNavigation } from "@/components/PageNavigation";
import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { PictureEditor } from "@/components/PictureEditor";
import { PROCEDURE_IMAGES, PROCEDURE_PAGES, type ProcedurePage } from "@/lib/procedurePages";
import { hiddenSheet } from "@/lib/hiddenSheets";
import { useShowProcedures } from "@/lib/devPreview";
import { ComingSoon } from "@/components/ComingSoon";
import { EducationNotice } from "@/components/EducationNotice";
import { OwnerToolbar, Withdrawn } from "@/components/OwnerToolbar";
import { useOverride, useIsOwnerOnly, applyJsonOverride } from "@/lib/owner";
import { PART4_CHAPTERS, chapterFor, part4Placement } from "@/lib/procedureCatalogue";

export const Route = createFileRoute("/procedure/$slug")({
  loader: async ({ params }) => {
    if (!/^[a-z0-9-]+$/.test(params.slug)) throw notFound();
    return (await hiddenSheet<ProcedurePage>("procedures", params.slug)) ?? null;
  },
  ssr: false, // released only to the owner and editors until Part 4 is public
  head: ({ loaderData }) => {
    const title = `${loaderData?.title ?? "Procedure"} – GP Atlas`;
    const description = `Educational guide to ${loaderData?.title ?? "procedures"}; appropriate training and competence are required.`;
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] };
  },
  errorComponent: ({ error }: ErrorComponentProps) => <p className="p-6">{error instanceof Error ? error.message : "Could not load this procedure."}</p>,
  notFoundComponent: () => <p className="p-6">Procedure not found.</p>,
  component: Procedure,
});

const List = ({ items }: { items: string[] }) => <ul className="list-disc space-y-1 pl-5">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>;
const Box = ({ title, tab, children }: { title: string; tab: number; children: React.ReactNode }) => (
  <section className={`tab-${tab} mt-4 rounded-md p-4 text-sm`}><h2 className="tab-head mb-2 text-lg font-bold">{title}</h2>{children}</section>
);

function Procedure() {
  const base = Route.useLoaderData();
  const show = useShowProcedures();
  if (!show || !base) return <ComingSoon part="Part 4 – Procedures" />;
  return <ProcedureInner base={base} />;
}

function ProcedureInner({ base }: { base: ProcedurePage }) {
  const owner = useIsOwnerOnly();
  // Legacy illustrated procedure pages and atlas sheets use distinct keys.
  const key = "legacy-" + base.slug;
  const { data: saved } = useOverride("procedure", key);
  const p = { ...applyJsonOverride(base, saved), slug: base.slug, images: base.images };
  if (saved?.deleted && !owner) return <Withdrawn />;
  const items = Object.entries(PROCEDURE_PAGES).map(([title, slug]) => ({ title, slug }));
  const idx = items.findIndex((x) => x.slug === p.slug), prev = items[idx - 1], next = idx >= 0 ? items[idx + 1] : undefined;
  const nav = <PageNavigation chapter="/procedures" prev={prev ? { to: `/procedure/${prev.slug}`, title: prev.title } : undefined} next={next ? { to: `/procedure/${next.slug}`, title: next.title } : undefined} />;
  const placement = part4Placement(p.title);
  const category = chapterFor(placement);
  const chapterNumber = PART4_CHAPTERS.findIndex(c => c.id === category.id)+1;
  const img = (k: string) => { const i = PROCEDURE_IMAGES[k]; return i ? <figure key={k} className="mt-4"><a href={i.src} target="_blank" rel="noopener noreferrer" aria-label="Enlarge illustration"><img src={i.src} alt={i.alt} loading="lazy" className="w-full rounded-md border bg-white object-contain" /></a><figcaption className="mt-1 text-xs text-muted-foreground">{i.alt}</figcaption><PictureEditor url={i.src} page={`/procedure/${p.slug}`} /></figure> : null; };
  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6">{nav}
      <Link to="/procedures" hash={"cat-"+category.id} className="text-sm text-muted-foreground hover:underline">← Part 4 · 4.{chapterNumber}.{placement.sub+1} {category.sub[placement.sub]}</Link>
      <h1 className="mt-2 font-display text-3xl font-bold">{p.title}</h1>
      <EducationNotice procedures />
      <OwnerToolbar kind="procedure" id={key} source={base} />
      <p className="mt-1 text-sm text-muted-foreground">Also known as: {p.synonyms.join(" · ")}</p>
      
      <p className="mt-3">{p.overview}</p>
      <p className="mt-1 text-sm"><b>Time:</b> {p.time}</p>
      <div className="grid gap-x-4 md:grid-cols-2">
        <Box title="1. Indications" tab={1}><List items={p.indications} /></Box>
        <Box title="2. Contraindications & cautions" tab={2}><List items={p.contraindications} /></Box>
      </div>
      <Box title="3. Consent" tab={3}><List items={p.consent} /></Box>
      <Box title="4. Equipment" tab={4}><List items={p.equipment} />{p.images.filter((k) => k.endsWith("equipment")).map(img)}</Box>
      <Box title="5. Anatomy & danger zones" tab={5}><List items={p.anatomy} />{p.images.filter((k) => k.endsWith("anatomy")).map(img)}</Box>
      <Box title="6. Step by step" tab={6}>
        <ol className="space-y-2">{p.steps.map((s, i) => <li key={i} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy text-xs font-bold text-primary-foreground">{i + 1}</span><span><b>{s.step}.</b> {s.detail}</span></li>)}</ol>
        {p.images.filter((k) => k.endsWith("steps")).map(img)}
      </Box>
      <div className="grid gap-x-4 md:grid-cols-2">
        <Box title="7. Caveats & complications" tab={2}><List items={p.complications} /></Box>
        <Box title="8. Pitfalls" tab={1}><List items={p.pitfalls} /></Box>
        <Box title="9. Tips" tab={3}><List items={p.tips} /></Box>
        <Box title="10. Aftercare & safety-netting" tab={4}><List items={p.aftercare} /></Box>
      </div>
      <section className="mt-4 text-[11px] text-muted-foreground"><h2 className="font-bold">References</h2><List items={p.references} /></section>
      {nav}
    </main>
  );
}
