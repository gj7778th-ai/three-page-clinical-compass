import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { Presentation } from "@/lib/presentations";
import { HX, ICE } from "@/lib/historyTemplate";
import { openingQuestions, ADAPTIVE } from "@/lib/complaintQuestions";
import { isRequestPresentation } from "@/lib/nonClinical";
import { chapterOfNumber } from "@/lib/chapterOf";
import { mergeDiscriminatingQuestions, historyBucket } from "@/lib/discriminatingQuestions";
import { AdaptiveHistory } from "./AdaptiveHistory";

const Row = ({ q, a, label }: { q: string; a?: string; label?: string }) => (
  <tr>{label !== undefined && <td className="lbl">{label}</td>}<td>{q}</td><td>{a ? <>If yes → {a}</> : null}</td></tr>
);
const Group = ({ t, children }: { t: string; children: React.ReactNode }) => (
  <div className="mb-[0.8mm] break-inside-avoid"><b className="text-navy">{t}</b><table className="grid-t"><tbody>{children}</tbody></table></div>
);

/** Complete GP history: HPI with discriminating questions, then PMH, meds, FH, social, occupational, mental health, ROS, ICE. */
export function HistoryFull({ p, nc }: { p: Presentation; nc: boolean }) {
  const [open, setOpen] = useState(true);
  useEffect(() => { const f = (e: Event) => setOpen((e as CustomEvent<boolean>).detail); window.addEventListener("sheet-steps", f); return () => window.removeEventListener("sheet-steps", f); }, []);
  const req = isRequestPresentation(p.number, p.presentation);
  const oq = openingQuestions(p.presentation, req, chapterOfNumber(p.number));
  // Sheet's own questions replace the general set, unless they are a pain mnemonic on a non-pain topic.
  const own = !req && (p.history?.items?.length ?? 0) > 0 && !(oq.archetype !== "pain" && /SOCRATES|PQRST|OPQRST/i.test(p.history?.mnemonic ?? ""));
  const hx = HX.filter((g) => !(nc && g.clinicalOnly)).map((g, i) => ({ ...g, n: i + 2 }));
  const grp = (g: (typeof hx)[number]) => <Group key={g.key} t={`${g.n}. ${g.title}`}>{g.rows.map(([q, a], i) => <Row key={i} q={q} a={a} />)}</Group>;
  return (<>
    <section className="sec green step">
      <h3 className="sec-h cursor-pointer select-none" onClick={() => setOpen((o) => !o)} aria-expanded={open}><span>Step 2.</span>History & discriminating questions – ask in this order (question → if yes means)<span aria-hidden className="no-print ml-auto pl-2">{open ? "▾" : "▸"}</span></h3>
      <div className={`sec-b columns-2 gap-[2mm] ${open ? "" : "hidden print:block"}`}>
        <p className="text-[9pt] mb-1 print:hidden"><Link to="/guide/$slug" params={{ slug: "history-beyond-socrates" }} className="underline text-emerald-800">Which questions fit which problem – history-taking beyond SOCRATES</Link></p>
        <Group t={req ? "1. Opening – reason for the request (no SOCRATES)" : "1. Opening & adaptive questions"}>
          <tr><td className="lbl">Open</td><td colSpan={2}><b>{"What brings you in to see us today?"}</b></td></tr>
          <tr><td className="lbl">Chronology</td><td colSpan={2}>{oq.chronology}</td></tr>
          {ADAPTIVE.map(([l, q], i) => <tr key={`a${i}`}><td className="lbl">{l}</td><td colSpan={2}>{q}</td></tr>)}
        </Group>
        <Group t={`2. Framework for this presentation – ${oq.name}`}>
          {oq.clarifiers.map(([l, q], i) => <tr key={i}><td className="lbl"><span className="letter mr-1">{l[0]}</span>{l}</td><td colSpan={2}>{q}</td></tr>)}
        </Group>
        {own && p.history?.items?.length ? <Group t={`Topic-specific questions – ${p.history?.mnemonic ?? "topic-specific questions"}`}>
          {p.history.items.map((h, i) => <tr key={i}><td className="lbl"><span className="letter mr-1">{h.letter}</span>{h.label}</td><td colSpan={2}>{h.question ?? (h as { detail?: string }).detail}</td></tr>)}
        </Group> : null}
        {(p as any).template?.historyQuestions?.length ? <Group t="Detailed questions for this presentation">
          {(p as any).template.historyQuestions.map((h: { area?: string; q: string; why?: string }, i: number) => <tr key={`hq${i}`}><td className="lbl">{h.area ?? ""}</td><td><b>{h.q}</b></td><td className="text-[0.9em]">{h.why ?? ""}</td></tr>)}
        </Group> : null}
        <AdaptiveHistory p={p} />
        {!nc && !req ? (() => {
          const rows = mergeDiscriminatingQuestions(p);
          const by = (b: string) => rows.filter((d) => historyBucket(d.question) === b);
          const head = <tr><th>Question to ask</th><th>Possible condition</th><th>Positive answer means</th></tr>;
          const body = (list: typeof rows) => list.map((d, i) => <tr key={i}><td><b>{d.question}</b></td><td className="lbl">{d.cause}</td><td>{d.positive}{d.followUp ? <> → <i>then ask:</i> {d.followUp}</> : null}</td></tr>);
          return <>
            <Group t="Discriminating questions (ask → possible condition → what a yes means)">{head}{body(by("discriminator"))}</Group>
            {by("pmh").length ? <Group t="Past medical & surgical history">{head}{body(by("pmh"))}</Group> : null}
            {by("meds").length ? <Group t="Medications, allergies & drug triggers">{head}{body(by("meds"))}</Group> : null}
          </>;
        })() : null}
      </div>
    </section>
    <section className="sec teal step">
      <h3 className="sec-h"><span>Step 2B.</span>Other histories – past, medicines, family, social, occupational, ICE</h3>
      <div className={`sec-b columns-2 gap-[2mm] ${open ? "" : "hidden print:block"}`}>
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
  </>);
}
