import { Link } from "@tanstack/react-router";
import { chapterSlug } from "@/lib/chapterNav";

/** Breadcrumb + Back to chapter + Previous/Next for the two navigation chapters (old 61/62). */
const PAGES = [
  { to: "/symptoms", name: "Symptom Assessment & Presentation Navigation", title: "Symptoms Panel" },
  { to: "/contents", name: "Body-System Assessment & Presentations Index", title: "Presentations Index by Body System" },
] as const;
export function NavPageBar({ at }: { at: 0 | 1 }) {
  const p = PAGES[at], prev = at === 1 ? PAGES[0] : undefined, next = at === 0 ? PAGES[1] : undefined;
  const btn = "rounded-md border bg-card px-3 py-2 text-sm font-semibold text-navy hover:bg-secondary";
  return (
    <nav aria-label="Chapter navigation" className="no-print my-3">
      <p className="mb-2 break-words text-sm text-muted-foreground"><Link to="/book" className="underline">Book</Link> › <Link to="/book" hash={`chapter-${chapterSlug(p.name)}`} className="underline">{p.name}</Link> › <span className="text-foreground">{p.title}</span></p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {prev && <Link to={prev.to} className={btn} aria-label={`Previous: ${prev.title}`}>‹ Previous</Link>}
        <Link to="/book" hash={`chapter-${chapterSlug(p.name)}`} className="rounded-md bg-navy px-3 py-2 text-center text-sm font-bold text-primary-foreground">↑ Back to chapter</Link>
        {next && <Link to={next.to} className={btn} aria-label={`Next: ${next.title}`}>Next ›</Link>}
      </div>
    </nav>
  );
}
