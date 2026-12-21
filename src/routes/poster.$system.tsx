import { PageNavigation } from "@/components/PageNavigation";
import { DiagnosticAccuracy } from "@/components/DiagnosticAccuracy";
import { PictureBanner } from "@/components/PictureBanner";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { POSTERS } from "@/data/posters";
import { presentationChapters } from "@/lib/chapters";
import { builtNumbers } from "@/lib/presentations";

const allItems = presentationChapters.flatMap((c) => c.items);
const findP = (q: string) => allItems.find((i) => i.t.toLowerCase().includes(q) && builtNumbers.has(i.n)) ?? allItems.find((i) => i.t.toLowerCase().includes(q));

export const Route = createFileRoute("/poster/$system")({
  loader: ({ params }) => {
    const p = POSTERS[params.system];
    if (!p) throw notFound();
    return { title: p.title };
  },
  head: ({ loaderData }) => {
    const t = `${loaderData?.title ?? "System"} – History & Examination Findings`;
    const d = "Key history questions, systematic examination with pictures, findings and interpretation, differentials, tests and red flags for GPs.";
    return { meta: [{ title: t }, { name: "description", content: d }, { property: "og:title", content: t }, { property: "og:description", content: d }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" }] };
  },
  component: PosterPage,
});

function Box({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  return <section className={`sec ${color}`}><h3 className="sec-h">{title}</h3><div className="p-2 text-[0.85rem] leading-snug">{children}</div></section>;
}

function PosterPage() {
  const { system } = Route.useParams();
  const p = POSTERS[system]!;
  const keys = Object.keys(POSTERS), idx = keys.indexOf(system), prev = keys[idx - 1], next = idx >= 0 ? keys[idx + 1] : undefined;
  const nav = <PageNavigation chapter="/ref/posters" prev={prev ? { to: `/poster/${prev}` } : undefined} next={next ? { to: `/poster/${next}` } : undefined} />;
  return (
    <main className="mx-auto max-w-[1500px] px-3 py-4">{nav}
      <Link to="/ref/$slug" params={{ slug: "posters" }} className="text-sm underline">← All system posters</Link>
      <h1 className="my-2 rounded-md bg-primary px-4 py-2 font-display text-2xl font-bold text-primary-foreground">{p.icon} {p.title} – Common History &amp; Examination Findings</h1>
      <div className="grid gap-3 lg:grid-cols-3">
        <Box title="History – Key Questions" color="orange">
          {p.history.map((h) => (
            <div key={h.h} className="mb-2 flex gap-2 rounded border bg-card p-2">
              <span className="text-2xl">{h.icon}</span>
              <div><b className="text-navy">{h.h}</b><ul className="ml-4 list-disc">{h.items.map((x) => <li key={x}>{x}</li>)}</ul></div>
            </div>
          ))}
        </Box>
        <Box title="Examination – Systematic Approach" color="blue">
          {p.exam.map((e) => (
            <div key={e.h} className="mb-2 grid grid-cols-[6rem_5rem_1fr] items-center gap-2 rounded border bg-card p-2">
              <b className="text-navy">{e.h}</b>
              {e.img ? <img src={e.img} alt={e.h} loading="lazy" className="h-16 w-20 rounded object-cover" /> : <span className="text-center text-4xl">{e.icon}</span>}
              <ul className="ml-4 list-disc">{e.items.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </Box>
        <Box title="Common Examination Findings & Interpretation" color="teal">
          <table className="grid-t w-full"><thead><tr><th>Finding</th><th>Likely significance</th></tr></thead><tbody>
            {p.findings.map((f) => (
              <tr key={f.f}>
                <td className="lbl"><div className="flex items-center gap-1">{f.img ? <img src={f.img} alt={f.f} loading="lazy" className="h-9 w-9 rounded object-cover" /> : <span className="text-lg">{f.icon}</span>}{f.f}</div></td>
                <td>{f.sig}{f.lr && <div className="text-muted-foreground"><DiagnosticAccuracy claim={f} /></div>}</td>
              </tr>
            ))}
          </tbody></table>
        </Box>
      </div>
      {p.plates && p.plates.length > 0 && (
        <div className="mt-3"><Box title="Examination Pictures – Normal & Positive Findings" color="orange">
          <div className="grid gap-6">
            {p.plates.map((pl) => (
              <a key={pl.src} href={pl.src} target="_blank" rel="noreferrer" className="block rounded border bg-card p-1">
                <PictureBanner title={pl.caption ?? ""} /><img src={pl.src} alt={pl.caption} loading="lazy" decoding="async" className="h-auto w-full rounded object-contain" />
                <span className="mt-1 block text-center text-sm font-semibold">{pl.caption}</span>
              </a>
            ))}
          </div>
        </Box></div>
      )}
      <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <Box title="Common Presentations" color="purple"><ul className="ml-4 list-disc">{p.presentations.map((x) => { const it = findP(x.q); return <li key={x.t}>{it ? <Link to="/p/$num" params={{ num: String(it.n) }} className="underline">{x.t} (P{it.seq})</Link> : x.t}</li>; })}</ul></Box>
        <Box title="Consider Differential Diagnoses" color="green"><ul className="ticks">{p.ddx.map((x) => <li key={x}><span>{x}</span></li>)}</ul></Box>
        <Box title="Key Initial Investigations" color="blue"><ul className="ml-4 list-disc">{p.tests.map((x) => <li key={x}>{x}</li>)}</ul></Box>
        <Box title="⚠ Red Flags – Urgent Assessment / Referral" color="red"><ul className="crosses">{p.redFlags.map((x) => <li key={x}><span>{x}</span></li>)}</ul></Box>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Sign pictures are illustrative teaching images. Numerical accuracy is displayed only with a test-specific study reference.</p>
      {nav}
    </main>
  );
}
