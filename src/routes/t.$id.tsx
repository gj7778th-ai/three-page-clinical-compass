import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { topicFiles, topicMeta } from "@/lib/topics";
import { useShowProcedures } from "@/lib/devPreview";

export const Route = createFileRoute("/t/$id")({
  loader: async ({ params }) => {
    const m = topicMeta(params.id);
    const f = topicFiles[`/src/data/topics/${params.id}.html`];
    if (!m || !f) throw notFound();
    return { ...m, html: await f() };
  },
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
  if (id.startsWith("PR") && !showProc) return (
    <main className="mx-auto max-w-5xl px-4 py-8"><Link to="/book" className="text-sm underline">← Back to book</Link><p className="mt-4">Practical Procedures &amp; Skin Surgery is coming soon.</p></main>
  );
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link to="/book" className="text-sm underline">← Back to book</Link>
      <p className="mt-2 text-sm text-muted-foreground">{d.part} · {d.chapter} · {id}</p>
      <h1 className="font-display text-3xl font-bold text-primary">{d.title}</h1>
      <article className="ref-doc mt-4" dangerouslySetInnerHTML={{ __html: d.html }} />
      <p className="mt-6 text-xs text-muted-foreground">Clinical reference only – verify against current RACGP, Therapeutic Guidelines and AMH.</p>
    </main>
  );
}
