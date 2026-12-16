import { createFileRoute, Link } from "@tanstack/react-router";
import drafts from "@/data/exam-studio/case-drafts.2026-11-14.json";

export const Route = createFileRoute("/exam-studio")({
  head: () => ({ meta: [{ title: "Exam Studio | GP Atlas" }, { name: "description", content: "Unofficial draft RACGP clinical case discussions and examination practice linked to GP Atlas." }] }),
  component: ExamStudio,
});

function ExamStudio() {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 py-10">
      <nav className="mb-8 flex flex-wrap gap-4 text-sm">
        <Link to="/" className="underline">GP Atlas home</Link>
        <Link to="/book" className="underline">Clinical reference</Link>
      </nav>
      <h1 className="font-display text-4xl font-bold">GP Atlas Exam Studio</h1>
      <p className="mt-3 max-w-3xl text-muted-foreground">
        Exam preparation connected to the GP Atlas clinical reference. These are original, unofficial
        case drafts requiring clinical review; they are not approved RACGP examination materials.
        Automated grading and case simulation are not enabled.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {drafts.items.map((item) => (
          <article key={item.id} className="rounded-xl border border-border p-5">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{item.id} · {item.stationType}</div>
            <h2 className="mt-2 text-xl font-semibold">{item.title}</h2>
            <p className="mt-3 text-sm">{item.candidatePrompt}</p>
            <p className="mt-4 text-xs text-muted-foreground">Status: Draft — clinical review required</p>
            <p className="mt-2 text-xs text-muted-foreground">GP Atlas presentation IDs: {item.sourcePresentationIds.join(", ")}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
