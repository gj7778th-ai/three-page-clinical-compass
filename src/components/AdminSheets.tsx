import formats from "@/data/refs/admin-formats.json";
import type { Presentation } from "@/lib/presentations";
import type { AdminKind } from "@/lib/nonClinical";
import { FitSheet, Header, Sec, Ticks } from "@/components/Sheets";
import { ConsultDomains } from "@/components/ConsultDomains";

type Color = "blue" | "red" | "green" | "orange" | "purple" | "teal";
type Fmt = { label: string; pages: { sub: string; steps: [string, Color, string[]][] }[] };

/** Administrative / ethical / paperwork presentations: their own step format instead of the clinical sheets. */
export function AdminSheets({ p, kind }: { p: Presentation; kind: AdminKind }) {
  const f = (formats as unknown as Record<AdminKind, Fmt>)[kind];
  let n = 0;
  if (f.pages.length > 2) {
    const total = f.pages.length + 1;
    return (
      <>
        {f.pages.map((pg, i) => (
          <FitSheet key={pg.sub}>
            <Header p={p} page={i + 1} total={total} sub={`${f.label}: ${pg.sub}`} />
            {i === 0 && p.objectives?.length ? <Sec title="Key Objectives" color="blue"><Ticks items={p.objectives} /></Sec> : null}
            <div className="columns-2 gap-[1.5mm] [&>section]:mb-[1.5mm] [&>section]:break-inside-avoid">
              {pg.steps.map(([title, color, items]) => (
                <Sec key={title} n={String(++n)} title={title} color={color}><Ticks items={items} /></Sec>
              ))}
            </div>
          </FitSheet>
        ))}
        <SpecificPage p={p} page={total} total={total} />
      </>
    );
  }
  const total = 2;
  return (
    <>
      <FitSheet>
        <Header p={p} page={1} total={total} sub={`${f.label}: ${f.pages.map((pg) => pg.sub).join(" → ")}`} />
        {p.objectives?.length ? <Sec title="Key Objectives" color="blue"><Ticks items={p.objectives} /></Sec> : null}
        <div className="columns-3 gap-[1.5mm] [&>section]:mb-[1.5mm] [&>section]:break-inside-avoid">
          {f.pages.flatMap((pg) => pg.steps).map(([title, color, items]) => (
            <Sec key={title} n={String(++n)} title={title} color={color}><Ticks items={items} /></Sec>
          ))}
        </div>
      </FitSheet>
      <SpecificPage p={p} page={2} total={total} />
    </>
  );
}

function SpecificPage({ p, page, total }: { p: Presentation; page: number; total: number }) {
  return (
      <FitSheet>
        <Header p={p} page={page} total={total} sub="Specific points for this request → patient advice → follow-up → references" />
        <div className="columns-2 gap-[1.5mm] [&>section]:mb-[1.5mm] [&>section]:break-inside-avoid">
          {p.pathway?.length ? <Sec title="Specific steps for this request" color="green"><Ticks items={p.pathway} /></Sec> : null}
          {p.patientEducation?.length ? <Sec title="What to tell the patient" color="teal"><Ticks items={p.patientEducation} /></Sec> : null}
          {p.followUp?.length ? <Sec title="Follow-up" color="orange"><Ticks items={p.followUp} /></Sec> : null}
          {p.referral?.length ? <Sec title="Who to involve" color="blue"><Ticks items={p.referral.map((r) => `${r.specialist}: ${r.when}`)} /></Sec> : null}
          {p.takeHome?.length ? <Sec title="Take-home points" color="purple"><Ticks items={p.takeHome} check /></Sec> : null}
          {p.references?.length ? <Sec title="References" color="blue"><Ticks items={p.references} /></Sec> : null}
        </div>
        <ConsultDomains p={p} />
      </FitSheet>
  );
}
