import { Link } from "@tanstack/react-router";
import { chapterLabel } from "@/lib/chapters";

type Item = { n: number; t: string; seq: number } | undefined;
export function ChapterNav({ name, slug, prev, next, title }: { name: string; slug: string; prev: Item; next: Item; title?: string }) {
  return (
    <nav aria-label="Chapter navigation" className="no-print mx-auto my-3 w-full max-w-5xl px-4">
      {title && <p className="mb-2 line-clamp-2 break-words text-sm text-muted-foreground"><Link to="/book" className="underline">Book</Link> › <Link to="/book" hash={`chapter-${slug}`} className="underline">{chapterLabel(name)}</Link> › <span className="text-foreground">{title}</span></p>}
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
        {prev ? <Link to="/p/$num" params={{ num: String(prev.n) }} className="max-w-[40vw] truncate rounded-md border bg-card px-3 py-2 text-sm font-semibold text-navy hover:bg-secondary">‹ Previous</Link> : <span />}
        <Link to="/book" hash={`chapter-${slug}`} className="justify-self-center rounded-md bg-navy px-3 py-2 text-center text-sm font-bold text-primary-foreground">↑ Back to chapter</Link>
        {next ? <Link to="/p/$num" params={{ num: String(next.n) }} className="max-w-[40vw] truncate rounded-md border bg-card px-3 py-2 text-sm font-semibold text-navy hover:bg-secondary">Next ›</Link> : <span />}
      </div>
    </nav>
  );
}
