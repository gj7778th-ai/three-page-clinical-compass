import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { pathway } from "@/lib/pathways";

export const Route = createFileRoute("/pathways/$slug")({
  loader: ({ params }) => {
    const p = pathway(params.slug);
    if (!p) throw notFound();
    return { title: p.title };
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.title ?? "Clinical pathway"} – GP Atlas` }, { name: "description", content: "Australian GP decision pathway." }] }),
  notFoundComponent: () => <main className="p-6">Guide not found. <Link to="/pathways" className="underline">All pathways</Link></main>,
  errorComponent: () => <main className="p-6">This sheet could not be shown. <Link to="/pathways" className="underline">All pathways</Link></main>,
  component: GuideSheet,
});

function GuideSheet() {
  const { slug } = Route.useParams();
  const p = pathway(slug)!;
  const [html, setHtml] = useState<string | null>(null);
  const [state, setState] = useState<"loading" | "missing" | "failed" | "ok">("loading");
  useEffect(() => {
    let live = true;
    setHtml(null); setState("loading");
    fetch(`/pathways/${slug}.html`)
      .then((r) => (r.status === 404 ? (live && setState("missing"), null) : r.ok ? r.text() : Promise.reject()))
      .then((t) => { if (live && t !== null) { setHtml(t); setState("ok"); } })
      .catch(() => live && setState("failed"));
    return () => { live = false; };
  }, [slug]);
  return (
    <main className="mx-auto max-w-[1200px] px-3 py-4">
      <Link to="/pathways" className="text-sm underline">← All pathways</Link>
      <h1 className="my-2 rounded-md bg-primary px-4 py-2 font-display text-2xl font-bold text-primary-foreground">{p.title}</h1>
      {state === "ok" && <p className="mb-3 rounded border border-amber-400 bg-amber-50 px-3 py-2 text-sm text-amber-900">AI-drafted, unreviewed. Check doses, PBS status and current guidelines before clinical use.</p>}
      <section className="sec blue mb-3">
        <div className="exam-module chat-guide p-3 text-[0.95rem] leading-relaxed">
          {state === "loading" && <p className="text-muted-foreground">Loading…</p>}
          {state === "missing" && <p>This pathway is not available yet.</p>}
          {state === "failed" && <p>This sheet could not load. Check your connection and reload the page.</p>}
          {html && <div dangerouslySetInnerHTML={{ __html: html }} />}
        </div>
      </section>
    </main>
  );
}
