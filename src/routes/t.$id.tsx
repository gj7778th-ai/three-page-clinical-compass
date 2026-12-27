import { PageNavigation } from "@/components/PageNavigation";
import { skills, procedures } from "@/lib/chapters";
import { bookChapterTarget } from "@/lib/readingNavigation";
import { topicIds } from "@/lib/topics";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { topicFiles, topicMeta } from "@/lib/topics";
import { useShowProcedures } from "@/lib/devPreview";
import { ComingSoon } from "@/components/ComingSoon";
import { hiddenSheet } from "@/lib/hiddenSheets";
import { useEffect, useRef } from "react";
import { highlight } from "@/lib/highlight";
import { PageEditor } from "@/components/PageEditor";
import { OwnerToolbar, Withdrawn } from "@/components/OwnerToolbar";
import { useIsOwnerOnly, useOverride } from "@/lib/owner";

export const Route = createFileRoute("/t/$id")({
  loader: async ({ params }) => {
    const m = topicMeta(params.id);
    if (!m) throw notFound();
    // Part 4 procedure topics are released only to the owner and editors (locked storage) until Part 4 is public.
    if (params.id.startsWith("PR")) return { ...m, html: (await hiddenSheet<string>("procedures", `topic-${params.id}`)) ?? null };
    const f = topicFiles[`/src/data/topics/${params.id}.html`];
    if (!f) throw notFound();
    return { ...m, html: await f() as string | null };
  },
  ssr: false,
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Topic"} – GP Desktop Reference` },
      { name: "description", content: `${loaderData?.title ?? ""}: ${loaderData?.chapter ?? ""} – Australian GP guide.` },
      { property: "og:title", content: `${loaderData?.title ?? "Topic"} – GP Desktop Reference` },
      { property: "og:description", content: `${loaderData?.chapter ?? ""} – Australian GP guide.` },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TopicPage,
});

function TopicPage() {
  const d = Route.useLoaderData();
  const { id } = Route.useParams();
  const showProc = useShowProcedures();
  const isPr = id.startsWith("PR");
  const owner = useIsOwnerOnly();
  const { data: override } = useOverride("reference", `topic:${id}`);
  const chapter = (isPr ? procedures : skills).find((c) => c.name === d.chapter);
  const items = (chapter?.topics ?? []).map((t) => ({ id: `${isPr ? "PR" : "S"}${t.seq}`, title: t.t })).filter((t) => t.id === id || topicIds.has(t.id));
  const idx = items.findIndex((t) => t.id === id), prev = items[idx - 1], next = idx >= 0 ? items[idx + 1] : undefined;
  const nav = <PageNavigation chapter={isPr ? "/book#procedures" : bookChapterTarget(d.chapter)} prev={prev ? { to: `/t/${prev.id}`, title: prev.title } : undefined} next={next ? { to: `/t/${next.id}`, title: next.title } : undefined} />;
  if ((id.startsWith("PR") && !showProc) || d.html === null) return (
    <ComingSoon part="Part 4 – Procedures" />
  );
  if (override?.deleted && !owner) return <Withdrawn />;
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      {nav}
      <p className="mt-2 text-sm text-muted-foreground">{d.part} · {d.chapter} · {id}</p>
      <h1 className="font-display text-3xl font-bold text-primary">{d.title}</h1>
      <OwnerToolbar kind="reference" id={`topic:${id}`} source={d.html ?? ""} format="html" />
      <PageEditor kind="reference" id={`topic:${id}`} html={override?.body ?? d.html ?? ""} original={d.html ?? ""} className="ref-doc mt-4" />
      <p className="mt-6 text-xs text-muted-foreground">Clinical reference only – verify against current RACGP, Therapeutic Guidelines and AMH.</p>
      {nav}
      <OwnerToolbar kind="reference" id={`topic:${id}`} source={d.html ?? ""} format="html" />
    </main>
  );
}

function HlArticle({ html }: { html: string }) { const r = useRef<HTMLElement>(null); useEffect(() => { if (r.current) highlight(r.current); }, [html]); return <article ref={r} className="ref-doc mt-4" dangerouslySetInnerHTML={{ __html: html }} />; }
