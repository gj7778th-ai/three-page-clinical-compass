import { EXAM_RESOURCES } from "@/lib/examResources";

export function ExamResources() {
  return (
    <details className="mt-4 rounded-lg border bg-card p-4">
      <summary className="cursor-pointer font-display text-lg font-semibold">Official college resources by country</summary>
      <p className="mt-1 text-xs text-muted-foreground">Free official pages only — no commercial courses.</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {EXAM_RESOURCES.map((c) => (
          <div key={c.country}>
            <h3 className="font-semibold">{c.country}</h3>
            <ul className="mt-1 list-disc pl-5 text-sm">
              {c.links.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer" className="text-primary underline">{l.label}</a></li>)}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}
