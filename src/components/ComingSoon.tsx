import { Link } from "@tanstack/react-router";

/** Public notice for parts not yet released (Parts 4–5). */
export function ComingSoon({ part }: { part: string }) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 text-center">
      <span className="rounded bg-secondary px-2 py-1 text-xs font-semibold uppercase tracking-widest">Coming soon</span>
      <h1 className="mt-4 font-display text-2xl font-bold">{part}</h1>
      <p className="mt-2 text-muted-foreground">This part is still being prepared and will open soon.</p>
      <Link to="/book" className="mt-6 inline-block underline">Back to contents</Link>
    </main>
  );
}
