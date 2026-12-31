import { useState } from "react";
import { Flag } from "lucide-react";
import { consolidateVariants, type VariantDdx } from "@/lib/consolidateVariants";
import { clinicalIdentity } from "@/lib/clinicalMatching";
import { GreenDrugs } from "@/components/GreenDrugs";
import type { ManagementDetail } from "@/lib/mergedManagement";
// Step 11 decision matrix (owner standard, 14 Dec 2026): five coloured groups × five columns, rows never split across pages.
import { Points } from "@/components/studio/Points";
export type Row = { tier: string; condition: string; rowKey?: string; aliasOf?: string | undefined; features?: string | undefined; discriminator?: string | undefined; tests?: string | undefined; expected?: string | undefined; management?: string | undefined; disposition?: string | undefined; treatments?: ManagementDetail[]; additionalManagement?: boolean };

const GROUPS: [string, string, string, string][] = [
  ["A", "A. Common and likely", "bg-sec-green", "text-sec-green"], ["B", "B. Uncommon but clinically important", "bg-sec-orange", "text-sec-orange"], ["C", "C. Rare and very rare", "bg-sec-purple", "text-sec-purple"],
  ["D", "D. Serious – not to be missed", "bg-sec-red", "text-sec-red"], ["E", "E. Masquerades and atypical presentations", "bg-sec-blue", "text-sec-blue"],
  // Treatment entries of this sheet that name a clinical scenario rather than one diagnosis above (owner 28 Dec 2026: one table, no separate block).
  ["F", "F. Treatment by clinical scenario", "bg-sec-teal", "text-sec-teal"],
];
/** Owner 28 Dec 2026: rare causes and masquerades start closed; common, uncommon and not-to-be-missed always show. Print shows all. */
const COLLAPSED = new Set(["C", "E"]);

const key = clinicalIdentity;
const DISPO: Record<string, string> = { common: "Manage in general practice; review in 1–2 weeks or sooner if worse", uncommon: "Confirm with targeted tests; refer if confirmed or not improving", rare: "Specialist referral when suspected", mustNotMiss: "Same-day emergency assessment or urgent referral", masquerade: "Treat the underlying cause; review when results return" };
type Src = { differentials?: { common?: string[]; lessCommon?: string[]; rare?: string[] }; notToBeMissed?: { condition: string; why?: string; ruleOut?: string }[]; template?: { ddxRows?: { condition: string }[] }; conditionMgmt?: { condition: string; rowKey?: string; medicines?: string }[] };
/** Zero-credit five-group rows from data already on every sheet (owner 15 Dec 2026). Management only when the condition name matches exactly on its full name. */
export function buildRows(p: Src, split: (l?: string[]) => { other: string[]; mustNotMiss: string[] }): Row[] {
  const m = (c: string) => {
    // Authored matrix rows carry their own initial-management text; do not append the same regimen again from conditionMgmt.
    if (p.template?.ddxRows?.some(row => key(row.condition) === key(c))) return undefined;
    const matches = (p.conditionMgmt ?? []).filter(row => !row.rowKey && key(row.condition) === key(c));
    return matches.length === 1 ? matches[0]?.medicines || undefined : undefined;
  };
  const d = p.differentials ?? {}; const rows: Row[] = []; const nm = new Set<string>();
  for (const [tier, list] of [["common", d.common], ["uncommon", d.lessCommon], ["rare", d.rare]] as const) {
    const sp = split(list as string[] | undefined);
    for (const c of sp.other) { const mm = /^(.*?)\s*\(([^()]{12,})\)\s*$/.exec(c); rows.push({ tier, condition: mm ? mm[1]! : c, features: mm ? mm[2]!.replace(/,\s+/g, "; ") : undefined, management: m(c), disposition: DISPO[tier] }); }
    for (const c of sp.mustNotMiss) nm.add(c);
  }
  for (const x of p.notToBeMissed ?? []) { rows.push({ tier: "mustNotMiss", condition: x.condition, features: x.why, tests: x.ruleOut, management: m(x.condition), disposition: DISPO["mustNotMiss"] }); nm.delete(x.condition); }
  for (const c of nm) rows.push({ tier: "mustNotMiss", condition: c, management: m(c), disposition: DISPO["mustNotMiss"] });
  return rows;
}

/** Older sheets used common/rare/veryRare; newer ones common/uncommon/rare. */
export function groupOf(tier: string, fiveTier: boolean): string {
  if (tier === "common") return "A";
  if (tier === "uncommon") return "B";
  if (tier === "rare") return fiveTier ? "C" : "B";
  if (tier === "veryRare") return "C";
  if (tier === "mustNotMiss") return "D";
  if (tier === "masquerade") return "E";
  if (tier === "scenario") return "F";
  return "B";
}

export function Step11Matrix({ rows, masquerades, variants, professional = false, emphasis = false, merged = false }: { rows: Row[]; masquerades?: { masquerade: string; clue: string }[] | undefined; variants?: VariantDdx[] | undefined; professional?: boolean; emphasis?: boolean; merged?: boolean }) {
  const five = professional || rows.some((r) => r.disposition === DISPO[r.tier]) || rows.some((r) => r.tier === "uncommon" || r.tier === "masquerade");
  const all = [...rows];
  const professionalLabels: Record<string, string> = { A: "A. Common consultation situations", B: "B. Additional governance or authority issues", C: "C. Complex arrangements", D: "D. Urgent ethical or legal concerns", E: "E. Misunderstandings and alternative explanations" };
  if (!rows.some((r) => r.tier === "masquerade")) for (const m of masquerades ?? []) all.push({ tier: "masquerade", condition: m.masquerade, features: m.clue, disposition: DISPO["masquerade"] });
  const consolidated = consolidateVariants(all, variants);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  return (
    <div className="grid gap-[1.5mm]">
      {GROUPS.map(([g, label, bg, tc]) => {
        const list = consolidated.rows.filter((r) => groupOf(r.tier, five) === g);
        if (!list.length) return null;
        const closable = COLLAPSED.has(g), shown = !closable || !!open[g];
        const Head = closable ? "button" : "div";
        return (
          <div key={g} className="min-w-0 overflow-x-auto" data-s11-group={g}>
            <Head {...(closable ? { type: "button" as const, onClick: () => setOpen(o => ({ ...o, [g]: !o[g] })), "aria-expanded": shown } : {})} className={`block w-full text-left ${shown ? "rounded-t-[1.5mm]" : "rounded-[1.5mm] print:rounded-b-none"} px-[2mm] py-[0.6mm] text-[0.85em] font-bold text-primary-foreground ${bg}`}>{emphasis && g === "D" ? <Flag aria-hidden="true" className="mr-1 inline-block h-[1em] w-[1em] fill-current align-[-0.12em]" /> : null}{professional ? professionalLabels[g] ?? label : label}{emphasis && g === "D" ? " – RED FLAG" : ""}{closable ? <span className="no-print font-normal"> ({list.length}) — {shown ? "tap to close ▾" : "tap to open ▸"}</span> : null}</Head>
            <div className={shown ? undefined : "hidden print:block"}>
            <table className={`grid-t w-full ${emphasis ? "s11-emph" : ""} ${merged ? "cp-table cp-merged-management" : ""}`} data-v2={merged ? "" : undefined}>
              <thead><tr><th>{professional ? "Issue / situation" : "Condition"}</th><th>{professional ? "Recognising the issue" : "Cardinal features and distinguishing clues"}</th><th>{professional ? "Verification → expected findings" : "Investigations → expected positive findings"}</th><th>{professional ? "Recommended action" : merged ? "Initial management" : "Brief management"}</th>{merged ? <><th>Medication</th><th>Adult dose</th><th>Common side effects</th><th>Contraindications and cautions</th></> : null}<th>Disposition and follow-up</th></tr></thead>
              <tbody>{list.map((r, i) => (
                <tr key={i} className="break-inside-avoid">
                  <td data-label="Condition" className={`lbl font-bold ${tc}`}>{emphasis && g === "D" ? <Flag aria-label="Red flag – not to be missed" className="mr-1 inline-block h-[1em] w-[1em] fill-current align-[-0.12em]" /> : null}{r.condition}{r.aliasOf ? <span className="cp-prompt">Contextual alias in this differential: {r.aliasOf}.</span> : null}{r.additionalManagement ? <span className="cp-prompt">Treatment scenario on this sheet, not a separate diagnosis.</span> : null}</td>
                  <td data-label="Cardinal features and distinguishing clues">{r.features ? <Points text={r.features} /> : r.additionalManagement ? <span className="cp-prompt">Diagnostic features are not separately supplied for this treatment scenario.</span> : "—"}{r.discriminator ? <><br /><b>Clue:</b> {r.discriminator}</> : null}{r.variantContexts.map((v, i) => <div key={i} className="mt-1 border-l-2 border-sec-orange pl-1"><b>{v.kind === "age-sex" ? "Patient group: " : "Pattern: "}{v.variant}</b>{v.ddx !== r.condition ? <span className="cp-prompt">{v.ddx}</span> : null}{v.clue ? <> — {v.clue}</> : null}</div>)}</td>
                  <td data-label="Investigations and expected positive findings">{r.tests ? <span><Points text={r.tests.replace(/,\s+(?![^()]*\))/g, "; ")} /></span> : null}{r.expected ? <> → <b>{r.expected}</b></> : null}</td>
                  <td data-label="Initial management">{r.management ? <GreenDrugs text={r.management} /> : merged ? (r.treatments?.some(t => t.note) ? null : r.treatments?.length ? "Management is supplied by this condition’s medication entries." : r.tier === "masquerade" ? "Existing masquerade clue; no additional treatment supplied." : r.additionalManagement ? "Management is supplied by this scenario’s medication entries." : "Condition-specific management awaits verification.") : "Management not supplied in this sheet."}{merged ? r.treatments?.map((t, i) => <div key={i} className="cp-treatment-detail">{t.monitoring ? <p><b>Monitor:</b> {t.monitoring}</p> : null}{t.note && t.note !== r.management ? <p>{t.note}</p> : null}{t.evidence ? <p className="cp-evidence">{t.evidence}</p> : null}</div>) : null}</td>
                  {merged ? <>{(["medication", "dose", "se", "caution"] as const).map(field => <td key={field} data-label={{ medication: "Medication", dose: "Adult dose", se: "Common side effects", caution: "Contraindications and cautions" }[field]} className={field === "dose" ? "cp-dose" : field === "caution" ? "cp-contra" : undefined}>{r.treatments?.length ? r.treatments.flatMap((t, ti) => t.rows.map((x, xi) => <div className="cp-treatment-detail" key={`${ti}-${xi}`}>{t.rows.length > 1 || (r.treatments?.filter(y => y.rows.length).length ?? 0) > 1 || t.condition !== r.condition ? <span className="cp-line">{t.condition} · option {xi + 1}</span> : null}{field === "medication" ? <><span className="cp-line">{x.line}</span><span className="hl-drug" data-nohl="">{x.drug || (x.dose ? "Medication and dosing retained together in the supplied regimen" : "No medication specified in this entry")}</span></> : field === "dose" ? <GreenDrugs text={x.dose || "No dose specified in this entry"} /> : x[field] || "Not specified in the supplied entry."}</div>)) : <span className="cp-prompt">{r.tier === "masquerade" ? "No additional treatment entry." : "Not supplied; verify for this condition."}</span>}</td>)}</> : null}
                  <td data-label="Disposition and follow-up">{r.disposition}</td>
                </tr>
              ))}</tbody>
            </table>
            </div>
          </div>
        );
      })}
      <VariantPatterns variants={consolidated.remaining} />
    </div>
  );
}

/** Shared clues remain together rather than being assigned to the wrong diagnosis. */
export function VariantPatterns({ variants = [] }: { variants?: VariantDdx[] | undefined }) {
  const [open, setOpen] = useState(false);
  if (!variants.length) return null;
  return <div className="min-w-0 rounded border border-sec-orange/40">
    <button type="button" onClick={() => setOpen(v => !v)} aria-expanded={open} className="no-print flex w-full items-center justify-between gap-2 px-2 py-1 text-left font-semibold text-sec-orange"><span>Additional clues by presentation pattern or patient group ({variants.length})</span><span aria-hidden="true">{open ? "▾" : "▸"}</span></button>
    <div className={open ? "" : "hidden print:block"}>
      <table className="grid-t w-full"><thead><tr><th>Pattern / patient group</th><th>Possible causes</th><th>Additional clues / safety considerations</th></tr></thead>
        <tbody>{variants.map((v, i) => <tr key={i}><td className="lbl">{v.variant}{v.kind === "age-sex" ? " (patient group)" : ""}</td><td>{v.ddx}</td><td>{v.clue}</td></tr>)}</tbody>
      </table>
    </div>
  </div>;
}
