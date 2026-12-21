import { Link } from "@tanstack/react-router";

export type PageDestination = { to: string; title?: string };
export function destinationParts(to: string) {
  const i = to.indexOf("#");
  return i < 0 ? { to, hash: "" } : { to: to.slice(0, i), hash: to.slice(i + 1) };
}
/** Shared reading controls; destinations are supplied by the existing catalogue, never browser history. */
export function PageNavigation({ chapter = "/book", prev, next, sequential = true, label = "Page navigation" }: { chapter?: string; prev?: PageDestination | undefined; next?: PageDestination | undefined; sequential?: boolean; label?: string }) {
  const btn = "inline-flex min-h-10 min-w-0 items-center justify-center rounded-md border bg-card px-3 py-2 text-sm font-semibold text-navy hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring";
  const part = destinationParts(chapter);
  return <nav aria-label={label} className="no-print mx-auto my-3 flex w-full max-w-5xl flex-wrap items-center gap-2 px-4">
    {sequential && (prev ? <Link to={prev.to as never} title={prev.title} className={btn}>‹ Previous</Link> : <button disabled className={`${btn} opacity-45`}>‹ Previous</button>)}
    {sequential && (next ? <Link to={next.to as never} title={next.title} className={btn}>Next ›</Link> : <button disabled className={`${btn} opacity-45`}>Next ›</button>)}
    <Link to={part.to as never} hash={part.hash} className={btn}>↑ Back to chapter</Link>
    <Link to="/book" className={btn}>Back to Book</Link>
  </nav>;
}
