import type { Presentation } from "@/lib/presentations";
import { HX, ICE } from "@/lib/historyTemplate";

const SOCRATES: [string, string][] = [
  ["Site / onset", "Where exactly, and when and how did it start (sudden or gradual)?"],
  ["Character", "What is it like? Constant or comes and goes?"],
  ["Radiation / spread", "Does it spread or affect anywhere else?"],
  ["Associated symptoms", "Fever, weight loss, night sweats, other new symptoms?"],
  ["Timing / course", "Getting better, worse or the same? Episodes before?"],
  ["Exacerbating / relieving", "What makes it better or worse? What have you tried?"],
  ["Severity / impact", "How bad (0–10)? Effect on sleep, work, daily life?"],
];

const Row = ({ q, a, label }: { q: string; a?: string; label?: string }) => (
  <tr>{label !== undefined && <td className="lbl whitespace-nowrap">{label}</td>}<td>{q}</td><td className="text-sec-red">{a ? <>If yes → {a}</> : null}</td></tr>
);
const Group = ({ t, children }: { t: string; children: React.ReactNode }) => (
  <div className="mb-[0.8mm] break-inside-avoid"><b className="text-navy">{t}</b><table className="grid-t"><tbody>{children}</tbody></table></div>
);

/** Complete GP history: HPI with discriminating questions, then PMH, meds, FH, social, occupational, mental health, ROS, ICE. */
export function HistoryFull({ p, nc }: { p: Presentation; nc: boolean }) {
  const hx = HX.filter((g) => !(nc && g.clinicalOnly)).map((g, i) => ({ ...g, n: i + 2 }));
  const grp = (g: (typeof hx)[number]) => <Group key={g.key} t={`${g.n}. ${g.title}`}>{g.rows.map(([q, a], i) => <Row key={i} q={q} a={a} />)}</Group>;
  return (
    <section className="sec green">
      <h3 className="sec-h"><span>Step 2.</span>Focused & Complete History – ask in this order (question → if yes means)</h3>
      <div className="sec-b grid grid-cols-2 items-start gap-[2mm]"><div>
        <Group t={`1. Presenting complaint – ${p.history?.mnemonic ?? "history of present illness"}`}>
          {!p.history?.items?.length && SOCRATES.map(([l, q], i) => <tr key={i}><td className="lbl whitespace-nowrap"><span className="letter mr-1">{l[0]}</span>{l}</td><td colSpan={2}>{q}</td></tr>)}
          {p.history?.items?.map((h, i) => <tr key={i}><td className="lbl whitespace-nowrap"><span className="letter mr-1">{h.letter}</span>{h.label}</td><td colSpan={2}>{h.question ?? (h as { detail?: string }).detail}</td></tr>)}
        </Group>
        {!nc && p.openingQuestions?.length ? <Group t="Clarify what the patient means">
          {p.openingQuestions.map((q, i) => <Row key={i} label={`“${q.patientSays}”`} q={q.ask} a={q.pointsTo} />)}
        </Group> : null}
        {!nc && p.discriminators?.length ? <Group t="Discriminating questions (cause → ask → if yes → next probe)">
          {p.discriminators.map((d, i) => <tr key={i}><td className="lbl">{d.cause}</td><td>{d.question}</td><td className="text-sec-red">If yes: {d.positive}{d.followUp ? <> → <i>then ask:</i> {d.followUp}</> : null}</td></tr>)}
        </Group> : null}
        {!nc && p.riskFactors?.length ? <Group t="Risk factors to ask specifically">
          {p.riskFactors.map((r, i) => <tr key={i}><td className="lbl">{r.group}</td><td colSpan={2}>{r.detail}</td></tr>)}
        </Group> : null}
        {hx.slice(0, 1).map(grp)}
        </div><div>
        {hx.slice(1).map(grp)}
        {p.drugSexHistory?.length ? <Group t="Sensitive history (drugs, sexual) – where relevant">
          {p.drugSexHistory.map((x, i) => <tr key={i}><td className="lbl">{x.topic}</td><td colSpan={2}>{x.ask}</td></tr>)}
        </Group> : null}
        <Group t="ICE & closing">
          {ICE.map(([q, a], i) => <Row key={i} q={q} a={a} />)}
          {p.closingQuestions?.map((q, i) => <tr key={"c" + i}><td colSpan={2}>{q}</td></tr>)}
        </Group>
      </div></div>
    </section>
  );
}
