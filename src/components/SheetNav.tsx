import { Link } from "@tanstack/react-router";
import { BackToChapter } from "./BackToChapter";

type SheetRoute = "/guide/$slug" | "/pathways/$slug" | "/care-plan/$slug" | "/gp-aids/$slug" | "/exam/$slug" | "/ref/$slug";
type Item = { slug: string; title: string };

/** Back to chapter/Book plus Previous/Next within the same list; shown at the top and bottom of every sheet. */
export function SheetNav({ items, slug, route, back, backLabel }: { items: Item[]; slug: string; route: SheetRoute; back: string; backLabel: string }) {
  const i = items.findIndex((x) => x.slug === slug);
  const prev = i > 0 ? items[i - 1] : undefined;
  const next = i >= 0 && i < items.length - 1 ? items[i + 1] : undefined;
  const btn = "inline-flex min-w-0 items-center gap-1 rounded-md border bg-card px-3 py-1.5 text-sm font-medium hover:border-primary hover:bg-secondary";
  return (
    <nav aria-label="Sheet navigation" className="no-print my-3 flex flex-wrap items-center gap-2">
      <Link to={back as never} className={btn}>← {backLabel}</Link>
      <BackToChapter className={btn} />
      <Link to="/book" className={btn}>Book</Link>
      <span className="flex flex-wrap gap-2 sm:ml-auto">
        {prev && <Link to={route} params={{ slug: prev.slug }} className={btn} title={prev.title} aria-label={`Previous: ${prev.title}`}>‹ Previous</Link>}
        {next && <Link to={route} params={{ slug: next.slug }} className={btn} title={next.title} aria-label={`Next: ${next.title}`}>Next ›</Link>}
      </span>
    </nav>
  );
}
