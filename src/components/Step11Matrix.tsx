// Step 11 decision matrix (owner standard, 14 Dec 2026): five coloured groups × five columns, rows never split across pages.
type Row = { tier: string; condition: string; features?: string; discriminator?: string; tests?: string; expected?: string; management?: string; disposition?: string };

const GROUPS: [string, string, string, string][] = [
  ["A", "A. Common and likely", "bg-sec-green", "text-sec-green"], ["B", "B. Uncommon but clinically important", "bg-sec-orange", "text-sec-orange"], ["C", "C. Rare and very rare", "bg-sec-purple", "text-sec-purple"],
  ["D", "D. Serious – not to be missed", "bg-sec-red", "text-sec-red"], ["E", "E. Masquerades and atypical presentations", "bg-sec-blue", "text-sec-blue"],
];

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
  const five = rows.some((r) => r.tier === "uncommon" || r.tier === "masquerade");
  const all = [...rows];
  if (!rows.some((r) => r.tier === "masquerade")) for (const m of masquerades ?? []) all.push({ tier: "masquerade", condition: m.masquerade, features: m.clue });
  return (
    <div className="grid gap-[1.5mm]">
      {GROUPS.map(([g, label, bg, tc]) => {
        const list = all.filter((r) => groupOf(r.tier, five) === g);
        if (!list.length) return null;
        return (
          <div key={g} className="min-w-0 overflow-x-auto">
            <div className={`rounded-t-[1.5mm] px-[2mm] py-[0.8mm] font-bold text-primary-foreground ${bg}`}>{label}</div>
            <table className="grid-t w-full">
              <thead><tr><th>Condition</th><th>Cardinal features and distinguishing clues</th><th>Investigations → expected positive findings</th><th>Brief management</th><th>Disposition and follow-up</th></tr></thead>
              <tbody>{list.map((r, i) => (
                <tr key={i} className="break-inside-avoid">
                  <td className={`lbl font-bold ${tc}`}>{r.condition}</td>
                  <td>{r.features}{r.discriminator ? <><br /><b>Clue:</b> {r.discriminator}</> : null}</td>
                  <td>{r.tests ? <span className="text-sec-blue">{r.tests}</span> : null}{r.expected ? <> → <b>{r.expected}</b></> : null}</td>
                  <td className="text-sec-green">{r.management}</td>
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
