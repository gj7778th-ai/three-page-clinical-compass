import { Link } from "@tanstack/react-router";
import { Route as RouteIcon } from "lucide-react";
import type { Pathway } from "@/lib/pathways";

/** "Clinical pathways" panel shown on presentation and emergency sheets. Renders nothing without a link. */
export function PathwayLinks({ pathways, title = "Clinical pathways" }: { pathways: Pathway[]; title?: string }) {
  if (!pathways.length) return null;
  return (
    <section aria-label={title} data-testid="pathway-links" className="no-print mx-auto my-4 w-full max-w-5xl rounded-lg border bg-card p-4">
      <h2 className="flex items-center gap-2 font-bold text-primary"><RouteIcon className="h-4 w-4 shrink-0" aria-hidden="true" />{title}</h2>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {pathways.map((p) => (
          <li key={p.slug} className="min-w-0">
            <Link to="/pathways/$slug" params={{ slug: p.slug }} className="block rounded-md border bg-background p-2 text-sm hover:bg-secondary">
              <span className="font-semibold text-primary">PW{p.n} · {p.title}</span>
              <span className="mt-0.5 block text-muted-foreground">{p.brief}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
