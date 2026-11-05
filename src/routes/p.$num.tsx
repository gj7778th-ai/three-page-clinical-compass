import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { loadPresentation } from "@/lib/presentations";
import { SheetOne, SheetTwo, SheetThree, SheetFour } from "@/components/Sheets";

export const Route = createFileRoute("/p/$num")({
  loader: async ({ params }) => {
    const p = await loadPresentation(Number(params.num));
    if (!p) throw notFound();
    return { p };
  },
  head: ({ loaderData }) => {
    const t = loaderData ? `${loaderData.p.presentation} – GP Reference` : "GP Reference";
    const d = loaderData ? `GP approach, differentials, drugs and doses for “${loaderData.p.presentation}”.` : "";
    return {
      meta: [
        { title: t }, { name: "description", content: d },
        { property: "og:title", content: t }, { property: "og:description", content: d },
        { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: Page,
});

function Page() {
  const { p } = Route.useLoaderData();
  return (
    <div>
      <nav className="no-print sticky top-0 z-10 flex items-center gap-3 bg-navy px-4 py-2 text-primary-foreground">
        <Link to="/" className="font-display text-lg font-bold">← All presentations</Link>
        <span className="flex-1 truncate">#{p.number} {p.presentation}</span>
        <Link to="/p/$num" params={{ num: String(p.number - 1) }} className="px-2">‹ Prev</Link>
        <Link to="/p/$num" params={{ num: String(p.number + 1) }} className="px-2">Next ›</Link>
        <button onClick={() => window.print()} className="rounded bg-sec-red px-3 py-1 font-semibold">Print / Save PDF</button>
      </nav>
      <div className="sheet-wrap flex flex-col gap-6 overflow-x-auto py-6">
        <SheetOne p={p} />
        <SheetTwo p={p} />
        <SheetThree p={p} />
        <SheetFour p={p} />
      </div>
    </div>
  );
}
