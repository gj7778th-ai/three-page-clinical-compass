import type { Presentation } from "@/lib/presentations";
import { isNonClinical } from "@/lib/nonClinical";
import { useState } from "react";
import { GraduationCap } from "lucide-react";
import { usesMasterTemplate } from "@/lib/masterTemplate";
import { tieredDomainRows, type DomainRow } from "@/lib/gpAtlas";

const CASCADE = ["Immediate safety", "Clinical assessment", "Patient perspective (ICE)", "Background & comorbidities", "Opportunistic prevention", "Management & shared decisions", "Safety-netting & continuity"];
const CHECK = [
  "Excluded immediate danger and red flags?", "Clarified agenda, ideas, concerns, expectations?", "Discriminating history and exam done?",
  "Common, serious and easily missed causes considered?", "Investigations necessary and evidence-based?", "Comorbidities, medicines, psychosocial considered?",
  "Prevention, screening, immunisation relevant?", "Shared plan agreed and understood (teach-back)?", "Safety-net, follow-up and results plan clear?", "Documented decisions, certificates, legal duties?",
];

export function ConsultDomains({ p, carePlanVerified = true }: { p: Presentation; carePlanVerified?: boolean }) {
  const nc = isNonClinical(p.number, p.presentation);
  const v2 = usesMasterTemplate(p);
  const t = tieredDomainRows(p.number);
  const [showAll, setShowAll] = useState(false);
  const [showEss, setShowEss] = useState(false);
  // Collapsed until its arrow is pressed (owner 26 Dec 2026); always printed in full.
  const [open, setOpen] = useState(false);
  const g = p.gpDomains;
  const gd = ([["Health checks", g?.healthChecks], ["Care plan", g?.carePlan], ["Immunisation", g?.immunisations], ["Screening", g?.screening], ["Population health & recall", g?.populationHealth], ["Depression screening", g?.depressionScreening]] as [string, string[] | undefined][])
    .filter(([, v]) => v?.length).map(([k, v]) => [k, v!.join("; ")] as [string, string]);
  const triggered = t.preferable.filter((r) => r.focused);
  return (
    <section className="sec teal cp-domains" data-sheet-section="Domains of General Practice" data-cp-anchor={v2 ? "domains" : undefined}>
      <h3 className="sec-h"><button type="button" data-step-toggle="" className="sheet-heading-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>{v2 ? <><GraduationCap aria-hidden="true" className="mr-1 inline-block h-[1em] w-[1em] shrink-0" />Domains of General Practice</> : "GP Domains & Consultation Checklist"}<span aria-hidden className="no-print ml-auto pl-2">{open ? "▾" : "▸"}</span></button></h3>
      <div className={`sec-b ${open ? "" : "hidden print:block"}`}>
        {!nc && <div className="mb-[0.4mm] text-[0.85em] text-muted-foreground">{CASCADE.map((c, i) => `${i + 1}. ${c}`).join(" → ")}</div>}
        <div className="flex flex-wrap items-center gap-[0.8mm]">
          <b className="text-sec-teal">Essential (E1–E{t.essential.length}):</b>
          {t.essential.map((r) => <span key={r.domain} className="pill bg-secondary text-secondary-foreground" title={r.act}>{r.domain}</span>)}
          <button type="button" className="pill border" aria-expanded={showEss} onClick={() => setShowEss((v) => !v)}>{showEss ? "Hide essential" : `Show all essential (${t.essential.length})`}</button>
        </div>
        {showEss && <DomainTable rows={t.essential} prefix="E" />}
        <div className="mt-[0.4mm] flex flex-wrap items-center gap-[0.8mm]">
          <b>Preferable ★ triggered:</b>
          {triggered.length ? triggered.map((r) => <span key={r.domain} className="pill bg-secondary text-secondary-foreground" title={r.act}>{r.domain}</span>) : <span className="text-muted-foreground">none</span>}
          <button type="button" className="pill border" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>{showAll ? "Hide preferable" : `Show all preferable (${t.preferable.length})`}</button>
        </div>
        {showAll && <DomainTable rows={t.preferable} prefix="P" />}
        {v2 ? <div className="cp-card-grid">{([
          ["Health checks", g?.healthChecks], ["Care plan", g?.carePlan], ["Immunisation", g?.immunisations],
          ["Screening", g?.screening], ["Population health & recall", g?.populationHealth],
          ["Depression screening", g?.depressionScreening], ["GP aids", g?.gpAids],
        ] as [string, string[] | undefined][]).filter(([,items]) => items?.length).map(([name,items]) => <details key={name} className="cp-source-detail" open><summary>{name}</summary><ol className="cp-hx">{items?.map(item => <li key={item}>{item}</li>)}</ol>{name === "Care plan" && <p className="cp-prompt">{carePlanVerified ? "Item numbers checked on MBS Online (note AN.0.47) 18 Dec 2026; confirm claiming rules before billing." : "Historical source item numbers retained, not reverified. Check current MBS Online rules before billing; this layout update does not validate these items."}</p>}</details>)}</div> : gd.length || g?.gpAids?.length ? <div className="mt-[0.4mm] text-[0.9em]">{gd.map(([k, v]) => <span key={k} className="mr-[2mm]"><b>{k}:</b> {v}</span>)}{g?.gpAids?.length ? <span><b>GP aids:</b> {g.gpAids.join("; ")}</span> : null}</div> : null}
        <div className="mt-[0.4mm] flex flex-wrap gap-x-[1.5mm] text-[0.85em] text-sec-purple"><b>Safety check:</b>{CHECK.map((c, i) => <span key={c}>{v2 ? `${i + 1}.` : "☐"} {c}</span>)}</div>
        <div className="text-[0.75em] text-muted-foreground">Rule-assisted – apply clinical judgement.</div>
      </div>
    </section>
  );
}

function DomainTable({ rows, prefix, all }: { rows: DomainRow[]; prefix: string; all?: DomainRow[] }) {
  if (!rows.length) return <div className="text-muted-foreground">No domains triggered for this presentation.</div>;
  return (
    <table className="grid-t"><thead><tr><th>GP responsibility</th><th>Ask</th><th>Assess / act</th><th>Document</th></tr></thead><tbody>
      {rows.map((r) => <tr key={r.domain} className={r.focused ? "bg-secondary/60" : ""}>
        <td className="lbl">{prefix}{(all ?? rows).indexOf(r) + 1}. {r.domain}{r.focused ? <b className="text-sec-red"> ★</b> : null}</td>
        <td>{r.ask}</td><td>{r.assess}{r.act !== r.assess ? <> → <b>{r.act}</b></> : null}</td><td>{r.doc}</td></tr>)}
    </tbody></table>
  );
}
