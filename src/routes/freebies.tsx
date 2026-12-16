import { createFileRoute, Link } from "@tanstack/react-router";
import { FREEBIES } from "@/lib/freebies";

export const Route = createFileRoute("/freebies")({
  head: () => ({ meta: [{ title: "Freebies: Free Supplementary Apps – GP Atlas" }, { name: "description", content: "Free apps and websites that work well alongside GP Atlas." }] }),
  component: Freebies,
});

function Freebies() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <nav className="no-print my-3 flex flex-wrap gap-2">
        <Link to="/atlas" className="rounded-md border bg-card px-3 py-1.5 text-sm font-medium hover:bg-secondary">← Home</Link>
        <Link to="/book" className="rounded-md border bg-card px-3 py-1.5 text-sm font-medium hover:bg-secondary">📚 Book</Link>
      </nav>
      <h1 className="my-2 rounded-md bg-primary px-4 py-2 font-display text-2xl font-bold text-primary-foreground">🎁 Freebies: Free Supplementary Apps</h1>
      <p className="mb-4 text-sm text-muted-foreground">Free, independent apps and websites that work well alongside GP Atlas. They are not owned by GP Atlas; links open in a new tab.</p>
      {FREEBIES.map((g) => (
        <section key={g.group} className="mb-5">
          <h2 className="mb-2 font-display text-lg font-bold text-primary">{g.group}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">{g.items.map((f) => (
            <li key={f.name}><a href={f.url} target="_blank" rel="noopener noreferrer" className="tab-card block rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary">
              <span className="font-bold">{f.name} ↗</span>
              <span className="block text-sm">{f.what}</span>
              <span className="block text-xs text-muted-foreground">Free · {f.platforms}</span>
            </a></li>
          ))}</ul>
        </section>
      ))}
    </main>
  );
}
