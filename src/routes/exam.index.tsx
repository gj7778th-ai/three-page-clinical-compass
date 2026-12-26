import { ContentListItem } from "@/components/ContentListItem";
import { createFileRoute, Link } from "@tanstack/react-router";
import { EXAM_MODULES } from "@/lib/examModules";

export const Route = createFileRoute("/exam/")({
  head: () => ({ meta: [{ title: "Physical Examination Sheets – GP Reference" }, { name: "description", content: "All GP physical examination sheets by system, with findings and pictures." }, { property: "og:title", content: "Physical Examination Sheets" }, { property: "og:description", content: "All GP physical examination sheets by system, with findings and pictures." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: ExamIndex,
});

function ExamIndex() {
  const groups = [...new Set(EXAM_MODULES.map((m) => m.group))];
  return (
    <main className="mx-auto max-w-[1100px] px-3 py-4">
      <h1 className="sheet-title mb-3 text-2xl">Physical Examination Sheets</h1>
      <div className="mb-3"><ContentListItem kind="history" id={"history"}><Link to="/exam/$slug" params={{ slug: "history" }} className="underline">📋 All types of clinical histories</Link></ContentListItem></div>
      {groups.map((g) => (
        <section key={g} className="mb-4"><h2 className="mb-2 text-lg font-bold">{g}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">{EXAM_MODULES.filter((m) => m.group === g).map((m) => <li key={m.slug}><ContentListItem kind="exam" id={m.slug}><Link to="/exam/$slug" params={{ slug: m.slug }} className="block rounded-md border bg-card p-3 hover:border-primary">{m.title}</Link></ContentListItem></li>)}</ul>
        </section>
      ))}
    </main>
  );
}
