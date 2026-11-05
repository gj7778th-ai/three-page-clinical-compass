import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { loadCondition } from "@/lib/conditionSheets";

export const Route = createFileRoute("/c/$num")({
  loader: async ({ params }) => {
    const c = await loadCondition(Number(params.num));
    if (!c) throw notFound();
    return { c };
  },
  head: ({ loaderData }) => {
    const t = loaderData ? `C${loaderData.c.n} ${loaderData.c.title} – GP Reference` : "Condition – GP Reference";
    const d = loaderData?.c.short.summary ?? "";
    return {
      meta: [
        { title: t }, { name: "description", content: d },
        { property: "og:title", content: t }, { property: "og:description", content: d },
        { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: Page,
});

function L({ items }: { items: string[] }) {
  return <ul className="list-disc space-y-0.5 pl-5">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>;
}
function Box({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  return (
    <section className={`sec ${color}`}>
      <div className="sec-h">{title}</div>
      <div className="p-3 text-sm">{children}</div>
    </section>
  );
}

function Page() {
  const { c } = Route.useLoaderData();
  const s = c.short, l = c.long;
  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <nav className="no-print mb-4 flex gap-4">
        <Link to="/" className="underline">← Back to book</Link>
        <button onClick={() => window.print()} className="ml-auto rounded bg-sec-red px-3 py-1 font-semibold text-primary-foreground">Print / Save PDF</button>
      </nav>
      <header className="sheet-header mb-4">
        <span className="letter">C{c.n}</span>
        <div>
          <h1 className="sheet-title text-3xl">{c.title}</h1>
          <p className="font-display">{c.system} · Australian GP reference</p>
        </div>
      </header>

      <h2 className="mb-2 font-display text-xl font-bold text-primary">Quick card</h2>
      <div className="mb-6 grid gap-3 md:grid-cols-3">
        <Box title="Summary" color="blue"><p>{s.summary}</p><div className="mt-2"><L items={s.keyFeatures} /></div></Box>
        <Box title="Red flags" color="red"><L items={s.redFlags} /></Box>
        <Box title="Diagnosis" color="purple"><L items={s.diagnosis} /></Box>
        <Box title="First-line management" color="green"><L items={s.firstLine} /></Box>
        <Box title="Refer when" color="orange"><L items={s.refer} /></Box>
      </div>

      <h2 className="mb-2 font-display text-xl font-bold text-primary">Detailed write-up</h2>
      <div className="grid gap-3 md:grid-cols-2">
        <Box title="1. Definition & epidemiology" color="blue"><p>{l.definition}</p><p className="mt-2">{l.epidemiology}</p></Box>
        <Box title="2. Causes & pathophysiology" color="purple"><L items={l.causes} /><p className="mt-2">{l.pathophysiology}</p></Box>
        <Box title="3. History" color="teal"><L items={l.history} /></Box>
        <Box title="4. Examination" color="teal"><L items={l.examination} /></Box>
        <Box title="5. Investigations & expected findings" color="orange">
          <table className="grid-t w-full"><tbody>{l.investigations.map((x, i) => <tr key={i}><td className="font-semibold">{x.test}</td><td>{x.finding}</td></tr>)}</tbody></table>
        </Box>
        <Box title="6. Differential diagnosis" color="purple"><L items={l.differentials} /></Box>
        <Box title="7. Management" color="green">
          <b>Immediate</b><L items={l.management.immediate} />
          <b>Non-drug</b><L items={l.management.nonDrug} />
          <b>Home care & remedies</b><L items={l.management.homeCare} />
          <b>Procedures / surgery</b><L items={l.management.procedures} />
        </Box>
        <Box title="9. Complications" color="red"><L items={l.complications} /></Box>
      </div>
      <div className="mt-3">
        <Box title="8. Drugs – dose, side effects, contraindications, interactions, monitoring" color="green">
          <div className="overflow-x-auto">
            <table className="grid-t w-full">
              <thead><tr><th>Drug</th><th>Dose</th><th>Side effects</th><th>Contraindications</th><th>Interactions</th><th>Monitoring</th></tr></thead>
              <tbody>{l.drugs.map((d, i) => <tr key={i}><td className="font-semibold">{d.drug}</td><td>{d.dose}</td><td>{d.sideEffects}</td><td>{d.contraindications}</td><td>{d.interactions}</td><td>{d.monitoring}</td></tr>)}</tbody>
            </table>
          </div>
        </Box>
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        <Box title="10. Referral" color="orange"><L items={l.referral} /></Box>
        <Box title="11. Follow-up & safety-netting" color="blue"><L items={l.followUp} /></Box>
        <Box title="12. Patient education" color="teal"><L items={l.patientEducation} /></Box>
        <Box title="13. GP domains" color="purple">
          <b>Screening</b><L items={l.gpDomains.screening} />
          <b>Care plan</b><L items={l.gpDomains.carePlan} />
          <b>Immunisation</b><L items={l.gpDomains.immunisation} />
        </Box>
        <Box title="14. Consultation script" color="blue"><p className="italic">{l.consultScript}</p></Box>
        <Box title="References" color="red"><L items={l.references} /></Box>
      </div>
    </main>
  );
}
