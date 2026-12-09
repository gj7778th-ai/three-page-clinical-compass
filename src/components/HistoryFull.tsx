import { useEffect, useState } from "react";
import type { Presentation } from "@/lib/presentations";
import { HX, ICE } from "@/lib/historyTemplate";
import { mergeDiscriminatingQuestions, historyBucket } from "@/lib/discriminatingQuestions";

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
  <tr>{label !== undefined && <td className="lbl">{label}</td>}<td>{q}</td><td className="text-sec-red">{a ? <>If yes → {a}</> : null}</td></tr>
);
const Group = ({ t, children }: { t: string; children: React.ReactNode }) => (
  <div className="mb-[0.8mm] break-inside-avoid"><b className="text-navy">{t}</b><table className="grid-t"><tbody>{children}</tbody></table></div>
);

/** Complete GP history: HPI with discriminating questions, then PMH, meds, FH, social, occupational, mental health, ROS, ICE. */
export function HistoryFull({ p, nc }: { p: Presentation; nc: boolean }) {
  const [open, setOpen] = useState(true);
  useEffect(() => { const f = (e: Event) => setOpen((e as CustomEvent<boolean>).detail); window.addEventListener("sheet-steps", f); return () => window.removeEventListener("sheet-steps", f); }, []);
  const hx = HX.filter((g) => !(nc && g.clinicalOnly)).map((g, i) => ({ ...g, n: i + 2 }));
  const grp = (g: (typeof hx)[number]) => <Group key={g.key} t={`${g.n}. ${g.title}`}>{g.rows.map(([q, a], i) => <Row key={i} q={q} a={a} />)}</Group>;
  return (
    <section className="sec green step">
      <h3 className="sec-h cursor-pointer select-none" onClick={() => setOpen((o) => !o)} aria-expanded={open}><span>Step 2.</span>Focused & Complete History – ask in this order (question → if yes means)<span aria-hidden className="no-print ml-auto pl-2">{open ? "▾" : "▸"}</span></h3>
      <div className={`sec-b columns-2 gap-[2mm] ${open ? "" : "hidden print:block"}`}>
        <Group t="1. Presenting complaint – SOCRATES (ask first)">
          {SOCRATES.map(([l, q], i) => <tr key={i}><td className="lbl"><span className="letter mr-1">{l[0]}</span>{l}</td><td colSpan={2}>{typeof q === "string" ? q : String((q as { ask?: string }).ask ?? "")}</td></tr>)}
        </Group>
        {p.history?.items?.length ? <Group t={`Supplementary probes – ${p.history?.mnemonic ?? "topic-specific questions"}`}>
          {p.history.items.map((h, i) => <tr key={i}><td className="lbl"><span className="letter mr-1">{h.letter}</span>{h.label}</td><td colSpan={2}>{h.question ?? (h as { detail?: string }).detail}</td></tr>)}
        </Group> : null}
        {!nc ? (() => {
          const rows = mergeDiscriminatingQuestions(p);
          const by = (b: string) => rows.filter((d) => historyBucket(d.question) === b);
          const head = <tr><th>Question to ask</th><th>Possible condition</th><th>Positive answer means</th></tr>;
          const body = (list: typeof rows) => list.map((d, i) => <tr key={i}><td><b>{d.question}</b></td><td className="lbl">{d.cause}</td><td className="text-sec-red">{d.positive}{d.followUp ? <> → <i>then ask:</i> {d.followUp}</> : null}</td></tr>);
          return <>
            <Group t="Discriminating questions (ask → possible condition → what a yes means)">{head}{body(by("discriminator"))}</Group>
            {by("pmh").length ? <Group t="Past medical & surgical history">{head}{body(by("pmh"))}</Group> : null}
            {by("meds").length ? <Group t="Medications, allergies & drug triggers">{head}{body(by("meds"))}</Group> : null}
          </>;
        })() : null}
        {!nc && p.riskFactors?.length ? <Group t="Risk factors to ask specifically">
          {p.riskFactors.map((r, i) => <tr key={i}><td className="lbl">{r.group}</td><td colSpan={2}>{r.detail}</td></tr>)}
        </Group> : null}
        {hx.slice(0, 1).map(grp)}
        {hx.slice(1).map(grp)}
        {p.drugSexHistory?.length ? <Group t="Sensitive history (drugs, sexual) – where relevant">
          {p.drugSexHistory.map((x, i) => <tr key={i}><td className="lbl">{x.topic}</td><td colSpan={2}>{x.ask}</td></tr>)}
        </Group> : null}
        <Group t="ICE & closing">
          {ICE.map(([q, a], i) => <Row key={i} q={q} a={a} />)}
          {p.closingQuestions?.map((q, i) => <tr key={"c" + i}><td colSpan={2}>{typeof q === "string" ? q : String((q as { ask?: string }).ask ?? "")}</td></tr>)}
        </Group>
      </div>
    </section>
  );
}
