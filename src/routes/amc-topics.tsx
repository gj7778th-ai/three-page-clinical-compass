import { BackToChapter } from "@/components/BackToChapter";
import { createFileRoute, Link } from "@tanstack/react-router";
import data from "@/data/refs/amc-topics.json";
import numbers from "@/data/presentation-numbers.json";
import { builtNumbers } from "@/lib/presentations";

type T = { topic: string; discipline: string; n: number | null; exam?: string };
const topics = (data as { topics: T[] }).topics;
const P = numbers as Record<string, number>;

export const Route = createFileRoute("/amc-topics")({
  head: () => ({ meta: [
    { title: "Misc Exam Topics – GP Atlas" },
    { name: "description", content: "Miscellaneous exam topics by discipline, linked to matching GP Atlas presentations and examination sheets." },
    { property: "og:title", content: "Misc Exam Topics – GP Atlas" },
    { property: "og:description", content: "Every misc topic by discipline with linked presentation sheets." },
  ] }),
  component: AmcTopics,
});

function AmcTopics() {
  const groups = [...new Set(topics.map((t) => t.discipline))];
  return (
    <main className="mx-auto max-w-5xl px-4 py-8"><BackToChapter className="no-print mb-2 inline-block rounded-md bg-navy px-3 py-1.5 text-sm font-bold text-primary-foreground" />
      <Link to="/book" className="text-sm underline text-muted-foreground">Contents</Link>
      <h1 className="mt-2 font-display text-3xl font-bold">Misc topics</h1>
      <p className="mt-2 text-sm text-muted-foreground">Topics by discipline. Focused examinations are on the <Link to="/exam/$slug" params={{ slug: "amc-stations" }} className="underline">misc examination stations</Link> page; practise stations in the Misc topics bank in <Link to="/exam-studio" className="underline">Exam Studio</Link>.</p>
      {groups.map((g) => (
        <section key={g} className="mt-6">
          <h2 className="font-display text-xl font-bold">{g}</h2>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {topics.filter((t) => t.discipline === g && (t.n == null || builtNumbers.has(t.n))).map((t) => {
              const ok = t.n != null && builtNumbers.has(t.n);
              return <li key={g + t.topic} className="rounded-md border bg-card p-3 text-sm">
                {ok ? <Link to="/p/$num" params={{ num: String(t.n) }} className="font-semibold hover:underline">{t.topic} <span className="text-muted-foreground">P{P[String(t.n)] ?? t.n}</span></Link> : t.exam ? <Link to="/exam/$slug" params={{ slug: t.exam }} className="font-semibold hover:underline">{t.topic} <span className="text-muted-foreground">Examination sheet</span></Link> : <span>{t.topic}</span>}
              </li>;
            })}
          </ul>
        </section>
      ))}
    </main>
  );
}
