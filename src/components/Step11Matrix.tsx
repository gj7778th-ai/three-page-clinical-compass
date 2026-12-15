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

export function Step11Matrix({ rows, masquerades }: { rows: Row[]; masquerades?: { masquerade: string; clue: string }[] | undefined }) {
  const five = rows.some((r) => r.disposition === DISPO[r.tier]) || rows.some((r) => r.tier === "uncommon" || r.tier === "masquerade");
  const all = [...rows];
  if (!rows.some((r) => r.tier === "masquerade")) for (const m of masquerades ?? []) all.push({ tier: "masquerade", condition: m.masquerade, features: m.clue, disposition: DISPO["masquerade"] });
  return (
    <div className="grid gap-[1.5mm]">
      {GROUPS.map(([g, label, bg, tc]) => {
        const list = all.filter((r) => groupOf(r.tier, five) === g);
        if (!list.length) return null;
        return (
          <div key={g} className="min-w-0 overflow-x-auto">
            <div className={`rounded-t-[1.5mm] px-[2mm] py-[0.6mm] text-[0.85em] font-bold text-primary-foreground ${bg}`}>{label}</div>
            <table className="grid-t w-full text-[0.8em] leading-[1.18] [&_td]:px-[0.5mm] [&_td]:py-[0.2mm] [&_th]:px-[0.5mm] [&_th]:py-[0.2mm]">
              <thead><tr><th>Condition</th><th>Cardinal features and distinguishing clues</th><th>Investigations → expected positive findings</th><th>Brief management</th><th>Disposition and follow-up</th></tr></thead>
              <tbody>{list.map((r, i) => (
                <tr key={i} className="break-inside-avoid">
                  <td className={`lbl font-bold ${tc}`}>{r.condition}</td>
                  <td>{r.features ? <Points text={r.features} /> : "—"}{r.discriminator ? <><br /><b>Clue:</b> {r.discriminator}</> : null}</td>
                  <td>{r.tests ? <span className="text-sec-blue"><Points text={r.tests.replace(/,\s+(?![^()]*\))/g, "; ")} /></span> : null}{r.expected ? <> → <b>{r.expected}</b></> : null}</td>
                  <td className="text-sec-green">{r.management ? <Points text={r.management} /> : "See Step 12"}</td>
                  <td>{r.disposition}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}
