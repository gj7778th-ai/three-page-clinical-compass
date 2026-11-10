import type { Presentation } from "@/lib/presentations";
import { isNonClinical } from "@/lib/nonClinical";
import { gpDomainRows } from "@/lib/gpAtlas";

const CASCADE = ["Immediate safety", "Clinical assessment", "Patient perspective (ICE)", "Background & comorbidities", "Opportunistic prevention", "Management & shared decisions", "Safety-netting & continuity"];
const CHECK = [
  "Excluded immediate danger and red flags?", "Clarified agenda, ideas, concerns, expectations?", "Discriminating history and exam done?",
  "Common, serious and easily missed causes considered?", "Investigations necessary and evidence-based?", "Comorbidities, medicines, psychosocial considered?",
  "Prevention, screening, immunisation relevant?", "Shared plan agreed and understood (teach-back)?", "Safety-net, follow-up and results plan clear?", "Documented decisions, certificates, legal duties?",
];

export function ConsultDomains({ p }: { p: Presentation }) {
  const nc = isNonClinical(p.number, p.presentation);
  const g = p.gpDomains;
  const gd = ([["Health checks", g?.healthChecks], ["Care plan", g?.carePlan], ["Immunisation", g?.immunisations], ["Screening", g?.screening], ["Population health & recall", g?.populationHealth], ["Depression screening", g?.depressionScreening]] as [string, string[] | undefined][])
    .filter(([, v]) => v?.length).map(([k, v]) => [k, v!.join("; ")] as [string, string]);
  return (
    <section className="sec teal">
      <h3 className="sec-h">20. GP Domains & Consultation Checklist</h3>
      <div className="sec-b">
        {!nc && <div className="mb-[0.8mm] flex flex-wrap items-center gap-[0.8mm] font-semibold">
          {CASCADE.map((c, i) => <span key={c} className="pill bg-secondary text-secondary-foreground">{i + 1}. {c}</span>)}
        </div>}
        <table className="grid-t"><thead><tr><th>GP responsibility</th><th>Ask</th><th>Assess / act</th><th>Document</th></tr></thead><tbody>
          {gpDomainRows(p.number).map((r, i) => <tr key={r.domain} className={r.focused ? "bg-secondary/60" : ""}>
            <td className="lbl whitespace-nowrap">{i + 1}. {r.domain}{r.focused ? <b className="text-sec-red"> ★</b> : null}</td>
            <td>{r.ask}</td><td>{r.assess}{r.act !== r.assess ? <> → <b>{r.act}</b></> : null}</td><td>{r.doc}</td></tr>)}
        </tbody></table>
        {gd.length || g?.gpAids?.length ? <div className="mt-[0.4mm]">{gd.map(([k, v]) => <span key={k} className="mr-[2mm]"><b>{k}:</b> {v}</span>)}{g?.gpAids?.length ? <span><b>GP aids:</b> {g.gpAids.join("; ")}</span> : null}</div> : null}
        <div className="text-[0.8em] text-muted-foreground">★ focused for this presentation; other rows: consider if relevant. Rule-assisted (GP Atlas 1,800 domains) – apply clinical judgement.</div>
        <div className="mt-[0.6mm] flex flex-wrap items-baseline gap-x-[2mm]"><b className="text-sec-purple">10-point safety check:</b>{CHECK.map((c) => <span key={c} className="whitespace-nowrap text-sec-purple">☐ {c}</span>)}</div>
      </div>
    </section>
  );
}
