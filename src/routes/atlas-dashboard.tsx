import { createFileRoute, Link } from "@tanstack/react-router";
import progress from "@/data/atlas-progress.json";

type Tot = { total: number; completed: number; generated: number; reviewed: number; pending: number; failed: number };
type Run = { started: string; mock?: boolean; model: string; ok: number; failed: number; cost_usd?: number; input_tokens?: number; output_tokens?: number };
const P = progress as unknown as {
  updated: string; totals: Record<string, Tot>; runs: Run[];
  cumulative?: { cost_usd: number; input_tokens: number; output_tokens: number };
  failed?: { key: string; title: string; error: string }[];
};

export const Route = createFileRoute("/atlas-dashboard")({
  head: () => ({
    meta: [
      { title: "Batch Progress – GP Atlas" },
      { name: "description", content: "Progress of automated GP Atlas sheet writing: completed, pending, failed and reviewed sheets, runs and costs." },
      { property: "og:title", content: "Batch Progress – GP Atlas" },
      { property: "og:description", content: "Completed, pending, failed and reviewed presentation and condition sheets." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  return (
    <main className="mx-auto max-w-5xl p-4 space-y-6">
      <div className="flex items-baseline justify-between gap-2 flex-wrap">
        <h1 className="text-2xl font-bold">Batch writing progress</h1>
        <Link to="/" className="text-sm text-primary underline">Home</Link>
      </div>
      <p className="text-sm text-muted-foreground">Updated {new Date(P.updated).toLocaleString("en-AU")}. New sheets arrive as draft pull requests on GitHub and only appear in the book after you merge them.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {Object.entries(P.totals).map(([k, t]) => {
          const done = t.completed + t.generated + t.reviewed;
          const pct = Math.round((done / t.total) * 100);
          return (
            <section key={k} className="rounded-lg border bg-card p-4">
              <h2 className="font-semibold capitalize">{k}</h2>
              <div className="my-2 h-2 rounded bg-muted"><div className="h-2 rounded bg-primary" style={{ width: `${pct}%` }} /></div>
              <p className="text-sm">{done} of {t.total} ({pct}%)</p>
              <dl className="mt-2 grid grid-cols-5 gap-1 text-center text-xs">
                {(["completed", "generated", "reviewed", "pending", "failed"] as const).map((s) => (
                  <div key={s}><dt className="text-muted-foreground">{s}</dt><dd className="font-semibold">{t[s] ?? 0}</dd></div>
                ))}
              </dl>
            </section>
          );
        })}
      </div>
      <section className="rounded-lg border bg-card p-4">
        <h2 className="font-semibold">Runs and spending</h2>
        <p className="text-sm">Total est. OpenAI cost: US${P.cumulative?.cost_usd ?? 0} · tokens {P.cumulative?.input_tokens ?? 0} in / {P.cumulative?.output_tokens ?? 0} out</p>
        {P.runs.length === 0 ? <p className="text-sm text-muted-foreground mt-2">No real runs yet.</p> : (
          <table className="mt-2 w-full text-sm"><thead><tr className="text-left"><th>Date</th><th>Model</th><th>OK</th><th>Failed</th><th>Cost</th></tr></thead>
            <tbody>{[...P.runs].reverse().map((r, i) => (
              <tr key={i} className="border-t"><td>{r.started.slice(0, 16).replace("T", " ")}</td><td>{r.model}</td><td>{r.ok}</td><td>{r.failed}</td><td>${r.cost_usd ?? 0}</td></tr>
            ))}</tbody></table>
        )}
      </section>
      {!!P.failed?.length && (
        <section className="rounded-lg border bg-card p-4">
          <h2 className="font-semibold text-destructive">Failed sheets</h2>
          <ul className="text-sm mt-2 space-y-1">{P.failed.map((f) => <li key={f.key}><b>{f.key}</b> {f.title} — <span className="text-muted-foreground">{f.error}</span></li>)}</ul>
        </section>
      )}
    </main>
  );
}
