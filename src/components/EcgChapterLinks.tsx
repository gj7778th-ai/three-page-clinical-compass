import { Link } from "@tanstack/react-router";
import { ecgChapters } from "@/lib/ecgTopics";

/** Compact chapter navigation shared by the ECG and emergency portals. */
export function EcgChapterLinks({ emergenciesOnly = false }: { emergenciesOnly?: boolean }) {
  return <section className="mt-6" aria-label="Dedicated ECG chapters">
    {(emergenciesOnly ? ["Emergency ECG chapters"] : ["Emergency ECG chapters", "Core rhythm chapters"]).map((group) => <div key={group} className="mt-5">
      <h2 className="font-display text-xl font-bold text-primary">{group}</h2>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {ecgChapters.filter((c) => c.group === group).map((c) => <Link key={c.slug} to="/ecg/$slug" params={{ slug: c.slug }} className="rounded-lg border bg-card p-3 font-semibold text-primary hover:bg-secondary">{c.title}</Link>)}
      </div>
    </div>)}
  </section>;
}