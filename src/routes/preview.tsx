import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/preview")({
  head: () => ({
    meta: [
      { title: "Preview – GP Atlas" },
      { name: "description", content: "Look inside GP Atlas with sample presentation sheets." },
      { property: "og:title", content: "Preview – GP Atlas" },
      { property: "og:description", content: "Sample GP Atlas presentation sheets for general practice." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Preview,
});

const SAMPLES = [
  { n: 399, t: "Chest pain", d: "First look, history, exam, ECG, treatment and safety-netting" },
  { n: 251, t: "Blurred vision", d: "Discriminating questions with positive answers and their importance" },
  { n: 997, t: "Recently written sheet", d: "The full 5-page layout" },
];

function Preview() {
  return (
    <div className="mx-auto max-w-4xl p-6">
      <Link to="/" className="text-sm underline">← GP Atlas</Link>
      <h1 className="mt-4 font-display text-4xl font-bold text-navy">Preview</h1>
      <p className="mt-2 text-muted-foreground">Open a few sample sheets to see how GP Atlas works.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {SAMPLES.map((s) => (
          <Link key={s.n} to="/p/$num" params={{ num: String(s.n) }} className="rounded-lg border bg-card p-5 hover:border-primary">
            <div className="font-display text-xl font-bold">{s.t}</div>
            <div className="mt-2 text-sm text-muted-foreground">{s.d}</div>
            <div className="mt-3 font-semibold text-primary">Open →</div>
          </Link>
        ))}
      </div>
      <Link to="/subscribe" className="mt-8 inline-block rounded-md bg-destructive px-5 py-2 font-semibold text-destructive-foreground">Subscribe for full access</Link>
    </div>
  );
}
