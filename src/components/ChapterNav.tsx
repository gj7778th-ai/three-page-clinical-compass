import { Link } from "@tanstack/react-router";
import { PageNavigation } from "./PageNavigation";
import { chapterLabel } from "@/lib/chapters";

type Item = { n: number; t: string; seq: number } | undefined;
export function ChapterNav({ name, slug, prev, next, title }: { name: string; slug: string; prev: Item; next: Item; title?: string }) {
  return (
    <nav aria-label="Chapter navigation" className="no-print mx-auto my-3 w-full max-w-5xl px-4">
      {title && <p className="mb-2 line-clamp-2 break-words text-sm text-muted-foreground"><Link to="/book" className="underline">Book</Link> › <Link to="/book" hash={`chapter-${slug}`} className="underline">{chapterLabel(name)}</Link> › <span className="text-foreground">{title}</span></p>}
      <PageNavigation label="Presentation page navigation" chapter={`/book#chapter-${slug}`} prev={prev ? { to: `/p/${prev.n}`, title: prev.t } : undefined} next={next ? { to: `/p/${next.n}`, title: next.t } : undefined} />
    </nav>
  );
}
