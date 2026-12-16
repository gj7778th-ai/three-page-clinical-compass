import { BackToChapter } from "@/components/BackToChapter";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import panels from "@/data/refs/panels.json";

type Panel = { n: number; t: string; sys: string; assess: string; tests: string; imaging: string; urgency: string };
const all = panels as Panel[];

export const Route = createFileRoute("/panels")({
  head: () => ({
    meta: [
      { title: "Diagnostic Panels by Presentation – GP Desktop Reference" },
      { name: "description", content: "386 presentation-specific assessment and investigation pathways for Australian GPs and telehealth." },
      { property: "og:title", content: "Diagnostic Panels by Presentation – GP Desktop Reference" },
      { property: "og:description", content: "Initial assessment, targeted tests, imaging and urgency for 386 GP presentations." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Panels,
});

function Panels() {
  const [q, setQ] = useState("");
  const groups = useMemo(() => {
    const m = new Map<string, Panel[]>();
    const s = q.toLowerCase();
    for (const p of all) {
      if (s && !(p.t + " " + p.sys).toLowerCase().includes(s)) continue;
      if (!m.has(p.sys)) m.set(p.sys, []);
      m.get(p.sys)!.push(p);
    }
    return [...m];
  }, [q]);
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <BackToChapter className="text-sm underline" />
      <h1 className="mt-2 font-display text-3xl font-bold text-primary">Diagnostic Panels by Presentation</h1>
      <p className="mb-2 text-muted-foreground">386 assessment and investigation pathways for general practice and telehealth.</p>
      <p className="mb-4 rounded-md border border-destructive p-2 text-sm">A panel is a prioritised pathway, not a standing order. Most uncomplicated problems need no routine bloods. Red flags need urgent face-to-face or emergency assessment.</p>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔎 Search a presentation…" className="mb-6 w-full rounded-md border bg-card p-2" />
      {groups.map(([g, ps]) => (
        <section key={g} className="mb-6">
          <h2 className="mb-2 font-display text-xl font-bold text-primary">{g}</h2>
          <div className="grid gap-2">
            {ps.map((p) => (
              <details key={p.n} className="rounded-md border bg-card p-3">
                <summary className="cursor-pointer font-medium">{p.n}. {p.t}</summary>
                <table className="mt-2 w-full text-sm"><tbody>
                  {([["Initial assessment", p.assess], ["Targeted tests", p.tests], ["Imaging / referral", p.imaging], ["Urgency / limits", p.urgency]] as const).map(([k, v]) => (
                    <tr key={k} className="border-t align-top"><td className="w-40 py-1 pr-2 font-semibold">{k}</td><td className={k.startsWith("Urgency") ? "py-1 text-destructive" : "py-1"}>{v}</td></tr>
                  ))}
                </tbody></table>
              </details>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
