import { useState } from "react";
import { Flag } from "lucide-react";
import { consolidateVariants, type VariantDdx } from "@/lib/consolidateVariants";
import { GreenDrugs } from "@/components/GreenDrugs";
// Step 11 decision matrix (owner standard, 14 Dec 2026): five coloured groups × five columns, rows never split across pages.
import { Points } from "@/components/studio/Points";
export type Row = { tier: string; condition: string; features?: string | undefined; discriminator?: string | undefined; tests?: string | undefined; expected?: string | undefined; management?: string | undefined; disposition?: string | undefined };

const GROUPS: [string, string, string, string][] = [
  ["A", "A. Common and likely", "bg-sec-green", "text-sec-green"], ["B", "B. Uncommon but clinically important", "bg-sec-orange", "text-sec-orange"], ["C", "C. Rare and very rare", "bg-sec-purple", "text-sec-purple"],
  ["D", "D. Serious – not to be missed", "bg-sec-red", "text-sec-red"], ["E", "E. Masquerades and atypical presentations", "bg-sec-blue", "text-sec-blue"],
];

const key = (s: string) => s.toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9 ]+/g, " ").trim().split(/\s+/).slice(0, 2).join(" ");
const DISPO: Record<string, string> = { common: "Manage in general practice; review in 1–2 weeks or sooner if worse", uncommon: "Confirm with targeted tests; refer if confirmed or not improving", rare: "Specialist referral when suspected", mustNotMiss: "Same-day emergency assessment or urgent referral", masquerade: "Treat the underlying cause; review when results return" };
type Src = { differentials?: { common?: string[]; lessCommon?: string[]; rare?: string[] }; notToBeMissed?: { condition: string; why?: string; ruleOut?: string }[]; conditionMgmt?: { condition: string; medicines?: string }[] };
/** Zero-credit five-group rows from data already on every sheet (owner 15 Dec 2026). Management only when the condition name matches exactly on its first two words. */
export function buildRows(p: Src, split: (l?: string[]) => { other: string[]; mustNotMiss: string[] }): Row[] {
  const mg = new Map((p.conditionMgmt ?? []).map((c) => [key(c.condition), c.medicines ?? ""]));
  const m = (c: string) => mg.get(key(c)) || undefined;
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
  return "B";
}

export function Step11Matrix({ rows, masquerades, variants, professional = false, emphasis = false }: { rows: Row[]; masquerades?: { masquerade: string; clue: string }[] | undefined; variants?: VariantDdx[] | undefined; professional?: boolean; emphasis?: boolean }) {
  const five = professional || rows.some((r) => r.disposition === DISPO[r.tier]) || rows.some((r) => r.tier === "uncommon" || r.tier === "masquerade");
  const all = [...rows];
  const professionalLabels: Record<string, string> = { A: "A. Common consultation situations", B: "B. Additional governance or authority issues", C: "C. Complex arrangements", D: "D. Urgent ethical or legal concerns", E: "E. Misunderstandings and alternative explanations" };
  if (!rows.some((r) => r.tier === "masquerade")) for (const m of masquerades ?? []) all.push({ tier: "masquerade", condition: m.masquerade, features: m.clue, disposition: DISPO["masquerade"] });
  const consolidated = consolidateVariants(all, variants);
  return (
    <div className="grid gap-[1.5mm]">
      {GROUPS.map(([g, label, bg, tc]) => {
        const list = consolidated.rows.filter((r) => groupOf(r.tier, five) === g);
        if (!list.length) return null;
        return (
          <div key={g} className="min-w-0 overflow-x-auto">
            <div className={`rounded-t-[1.5mm] px-[2mm] py-[0.6mm] text-[0.85em] font-bold text-primary-foreground ${bg}`}>{emphasis && g === "D" ? <Flag aria-hidden="true" className="mr-1 inline-block h-[1em] w-[1em] fill-current align-[-0.12em]" /> : null}{professional ? professionalLabels[g] : label}{emphasis && g === "D" ? " – RED FLAG" : ""}</div>
            <table className={`grid-t w-full ${emphasis ? "s11-emph" : ""}`}>
              <thead><tr><th>{professional ? "Issue / situation" : "Condition"}</th><th>{professional ? "Recognising the issue" : "Cardinal features and distinguishing clues"}</th><th>{professional ? "Verification → expected findings" : "Investigations → expected positive findings"}</th><th>{professional ? "Recommended action" : "Brief management"}</th><th>Disposition and follow-up</th></tr></thead>
              <tbody>{list.map((r, i) => (
                <tr key={i} className="break-inside-avoid">
                  <td className={`lbl font-bold ${tc}`}>{emphasis && g === "D" ? <Flag aria-label="Red flag – not to be missed" className="mr-1 inline-block h-[1em] w-[1em] fill-current align-[-0.12em]" /> : null}{r.condition}</td>
                  <td>{r.features ? <Points text={r.features} /> : "—"}{r.discriminator ? <><br /><b>Clue:</b> {r.discriminator}</> : null}{r.variantContexts.map((v, i) => <div key={i} className="mt-1 border-l-2 border-sec-orange pl-1"><b>{v.kind === "age-sex" ? "Patient group: " : "Pattern: "}{v.variant}</b>{v.clue ? <> — {v.clue}</> : null}</div>)}</td>
                  <td>{r.tests ? <span><Points text={r.tests.replace(/,\s+(?![^()]*\))/g, "; ")} /></span> : null}{r.expected ? <> → <b>{r.expected}</b></> : null}</td>
                  <td>{r.management ? <GreenDrugs text={r.management} /> : "See Step 12"}</td>
                  <td>{r.disposition}</td>
                </tr>
              ))}</tbody>
            </table>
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
