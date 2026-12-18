import { ClipboardList, Users } from "lucide-react";
import { batchHistoryFor, chronologyDetail, orderedDetailedHistory } from "@/lib/historyBatch001";
import { patientWords } from "@/lib/sheetHeader";
import { historyIcon, systemIcons } from "@/lib/clinicalIcons";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { Presentation } from "@/lib/presentations";
import { HX, ICE } from "@/lib/historyTemplate";
import { openingQuestions, ADAPTIVE } from "@/lib/complaintQuestions";
import { isRequestPresentation } from "@/lib/nonClinical";
import { chapterOfNumber } from "@/lib/chapterOf";
import { mergeDiscriminatingQuestions, historyBucket } from "@/lib/discriminatingQuestions";

const Row = ({ q, a, label }: { q: string; a?: string; label?: string }) => (
  <tr>{label !== undefined && <td className="lbl">{label}</td>}<td className="history-question">{q}</td><td>{a ? <>If yes → {a}</> : null}</td></tr>
);
type HistoryLayout = "label" | "question" | "discriminator" | "detailed";
const WIDTHS: Record<HistoryLayout, number[]> = { label: [20, 55, 25], question: [65, 35], discriminator: [55, 20, 25], detailed: [15, 55, 30] };
const Group = ({ t, children, layout = "label" }: { t: string; children: React.ReactNode; layout?: HistoryLayout }) => (
  <div className="mb-[1.5mm]"><b className="text-navy">{t}</b><table className="grid-t history-table"><colgroup>{WIDTHS[layout].map((width, i) => <col key={i} style={{ width: width + "%" }} />)}</colgroup><tbody>{children}</tbody></table></div>
);

/** Complete GP history: HPI with discriminating questions, then PMH, meds, FH, social, occupational, mental health, ROS, ICE. */
export function HistoryFull({ p, nc }: { p: Presentation; nc: boolean }) {
  const [open, setOpen] = useState(true);
  const [otherOpen, setOtherOpen] = useState(true);
  useEffect(() => { const f = (e: Event) => { const v = (e as CustomEvent<boolean>).detail; setOpen(v); setOtherOpen(v); }; window.addEventListener("sheet-steps", f); return () => window.removeEventListener("sheet-steps", f); }, []);
  const req = isRequestPresentation(p.number, p.presentation);
  const oq = openingQuestions(p.presentation, req, chapterOfNumber(p.number));
  // A sheet's own questions always show (owner 16 Dec 2026); a pain mnemonic name is dropped on a non-pain topic.
  const own = !req && (p.history?.items?.length ?? 0) > 0;
  const ownName = oq.archetype !== "pain" && /SOCRATES|PQRST|OPQRST/i.test(p.history?.mnemonic ?? "") ? "" : (p.history?.mnemonic ?? "");
  const seenOwn = new Set<string>();
  const ownItems = (p.history?.items ?? []).filter((h) => { const k = (h.question ?? (h as { detail?: string }).detail ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); if (!k || seenOwn.has(k)) return false; seenOwn.add(k); return true; });
  const batch = batchHistoryFor(p.number);
  const detailed = batch ? orderedDetailedHistory(p.template?.historyQuestions, batch) : [];
  const onset = batch ? chronologyDetail(detailed, batch) : undefined;
  const specific = detailed.filter(x => x !== onset);
  type QuestionLink = {q: string; answers: {answer: string; pointsTo: string; why?: string}[]};
  const rawLinks = p.template?.questionLinks;
  const existingLinks: QuestionLink[] = batch && Array.isArray(rawLinks) ? rawLinks.filter((x): x is QuestionLink => x && typeof x.q === "string" && Array.isArray(x.answers) && x.answers.length) : [];
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const linked = existingLinks.filter((x,i) => !detailed.some(d => norm(d.q) === norm(x.q)) && existingLinks.findIndex(y => norm(y.q) === norm(x.q)) === i);
  const clarifyingAnswers = (q:string) => existingLinks.filter(x=>norm(x.q)===norm(q)).flatMap(x=>x.answers);
  let otherNumber = specific.length + linked.length + 2;
  const nextNumber = () => ++otherNumber;
  const hx = HX.filter((g) => !(nc && g.clinicalOnly)).map((g, i) => ({ ...g, n: i + 2 }));
  const grp = (g: (typeof hx)[number]) => {
    if (!batch) return <Group key={g.key} t={`${g.n}. ${g.title}`} layout="question">{g.rows.map(([q, a], i) => <Row key={i} q={q} a={a} />)}</Group>;
    const I = historyIcon(g.title);
    return <section key={g.key} className="mb-1"><h4 className="cp-sub"><I aria-hidden="true" className="cp-sys" />{g.title}</h4><ol className="cp-hx">{g.rows.map(([q,a],i) => <li key={i} value={nextNumber()} className="history-question">{g.key === "ros" ? systemIcons(q).map((Icon,j)=><Icon key={j} aria-hidden="true" className="cp-sys" />) : null}{q}{a ? <span className="block text-[0.85em] text-slate-600 dark:text-slate-300">{a}</span> : null}</li>)}</ol></section>;
  };
  return (<>
    <section data-sheet-section="History and discriminating questions" data-step="2A" data-section-tone="green" className="sec green step">
      <h3 className="sec-h"><button type="button" data-step-toggle="" className="sheet-heading-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}><ClipboardList aria-hidden="true" className="h-[1em] w-[1em] shrink-0" /><span>Step 2A.</span>Adaptive and focused history<span aria-hidden className="no-print ml-auto pl-2">{open ? "▾" : "▸"}</span></button></h3>
      <div className={`sec-b history-flow ${open ? "" : "hidden print:block"}`}>
        <p className="text-[9pt] mb-1 print:hidden"><Link to="/guide/$slug" params={{ slug: "history-beyond-socrates" }} className="underline text-emerald-800">Which questions fit which problem – history-taking beyond SOCRATES</Link></p>
        {batch ? <>
          <ol className="cp-opening">
            <li><p className="cp-question"><span className="cp-num">1</span>What brings you in to see us today?</p><p className="cp-reply text-[0.9em]"><b>Patient:</b> “{patientWords(batch.complaint)}”</p></li>
            <li><p className="cp-question"><span className="cp-num">2</span>{oq.chronology}</p>{onset ? <div className="cp-clarify"><span className="cp-clarify-h">Focused clarification</span><p>{onset.q}</p>{onset.why?.trim() ? <p className="text-[0.85em] text-slate-600 dark:text-slate-300">{onset.why}</p> : null}{clarifyingAnswers(onset.q).map((a,i)=><p key={i} className="text-[0.85em]"><b>{a.answer}</b> → {a.pointsTo}. {a.why}</p>)}</div> : null}</li>
          </ol>
          <h4 className="cp-group-h">{batch.framework}</h4>
          {batch.priority.length ? <p className="cp-clinical-caution">If unstable or a time-critical cause is suspected, prioritise Step 1B; history must not delay emergency assessment or transfer.</p> : null}
          {specific.length ? <ol className="cp-asks" start={3}>{specific.map((q,i)=><li key={i} className="cp-ask" data-has-clarification={q.why?.trim() || clarifyingAnswers(q.q).length ? "" : undefined}><p className="cp-question"><span className="cp-num">{i+3}</span>{q.q}</p>{q.why?.trim() || clarifyingAnswers(q.q).length ? <div className="cp-clarify"><span className="cp-clarify-h">Focused clarification</span><p className="text-[0.85em] text-slate-600 dark:text-slate-300">{q.why}</p>{clarifyingAnswers(q.q).map((a,j)=><p key={j} className="text-[0.85em]"><b>{a.answer}</b> → {a.pointsTo}. {a.why}</p>)}</div> : null}</li>)}</ol> : <p className="cp-clinical-caution">Presentation-specific source history is missing; clinical review required.</p>}
          {linked.length ? <><h4 className="cp-group-h">Discriminating questions and focused clarification</h4><ol className="cp-asks" start={specific.length+3}>{linked.map((x,i)=><li key={i} className="cp-ask"><p className="cp-question"><span className="cp-num">{specific.length+i+3}</span>{x.q}</p><div className="cp-clarify">{x.answers.map((a,j)=><p key={j} className="text-[0.85em]"><b>{a.answer}</b> → {a.pointsTo}. {a.why}</p>)}</div></li>)}</ol></> : null}
        </> : <>
        <Group t={req ? "1. Opening – reason for the request (no SOCRATES)" : "1. Opening & adaptive questions"}>
          <tr><td className="lbl">Open</td><td colSpan={2} className="history-question">What brings you in to see us today?</td></tr>
          <tr><td className="lbl">Chronology</td><td colSpan={2} className="history-question">{oq.chronology}</td></tr>
          {ADAPTIVE.map(([l, q], i) => <tr key={`a${i}`}><td className="lbl">{l}</td><td colSpan={2} className="history-question">{q}</td></tr>)}
        </Group>
        <Group t={`2. Framework for this presentation – ${oq.name}`}>
          {oq.clarifiers.map(([l, q], i) => <tr key={i}><td className="lbl"><span className="letter mr-1">{l[0]}</span>{l}</td><td colSpan={2} className="history-question">{q}</td></tr>)}
        </Group>
        {own && ownItems.length ? <Group t={ownName ? `Topic-specific questions – ${ownName}` : "Topic-specific questions"}>
          {ownItems.map((h, i) => <tr key={i}><td className="lbl"><span className="letter mr-1">{h.letter}</span>{h.label}</td><td colSpan={2} className="history-question">{h.question ?? (h as { detail?: string }).detail}</td></tr>)}
        </Group> : null}
        {(p as any).template?.historyQuestions?.length ? <Group t="Detailed questions for this presentation" layout="detailed">
          {(p as any).template.historyQuestions.map((h: { area?: string; q: string; why?: string }, i: number) => <tr key={`hq${i}`}><td className="lbl">{h.area ?? ""}</td><td className="history-question">{h.q}</td><td className="text-[0.9em]">{h.why ?? ""}</td></tr>)}
        </Group> : null}
        {!nc && !req ? (() => {
          const rows = mergeDiscriminatingQuestions(p);
          const by = (b: string) => rows.filter((d) => historyBucket(d.question) === b);
          const head = <tr><th>Question to ask</th><th>Possible condition</th><th>Positive answer means</th></tr>;
          const body = (list: typeof rows) => list.map((d, i) => <tr key={i}><td className="history-question">{d.question}</td><td className="lbl">{d.cause}</td><td>{d.positive}{d.followUp ? <> → <i>then ask:</i> <span className="history-question">{d.followUp}</span></> : null}</td></tr>);
          return <>
            {by("discriminator").length ? <Group t="Discriminating questions (ask → possible condition → what a yes means)" layout="discriminator">{head}{body(by("discriminator"))}</Group> : null}
            {by("pmh").length ? <Group t="Past medical & surgical history" layout="discriminator">{head}{body(by("pmh"))}</Group> : null}
            {by("meds").length ? <Group t="Medications, allergies & drug triggers" layout="discriminator">{head}{body(by("meds"))}</Group> : null}
          </>;
        })() : null}
        </>}
      </div>
    </section>
    <section data-sheet-section="Other histories" data-step="2B" data-section-tone="teal" className="sec teal step">
      <h3 className="sec-h"><button type="button" data-step-toggle="" className="sheet-heading-toggle" onClick={() => setOtherOpen(o => !o)} aria-expanded={otherOpen}><Users aria-hidden="true" className="h-[1em] w-[1em] shrink-0" /><span>Step 2B.</span>Other histories – past, medicines, family, social, occupational, ICE<span aria-hidden className="no-print ml-auto pl-2">{otherOpen ? "▾" : "▸"}</span></button></h3>
      <div className={`sec-b history-flow ${otherOpen ? "" : "hidden print:block"}`}>
        {!nc && p.riskFactors?.length && batch ? <><h4 className="cp-sub">Risk factors to ask specifically</h4><ul className="cp-list cp-two">{p.riskFactors.map((r,i)=><li key={i}><b>{r.group}:</b> {r.detail}</li>)}</ul></> : null}
        {!batch && !nc && p.riskFactors?.length ? <Group t="Risk factors to ask specifically">
          {p.riskFactors.map((r, i) => <tr key={i}><td className="lbl">{r.group}</td><td colSpan={2} className="history-question">{r.detail}</td></tr>)}
        </Group> : null}
        {hx.slice(0, 1).map(grp)}
        {hx.slice(1).map(grp)}
        {p.drugSexHistory?.length ? <Group t="Sensitive history (drugs, sexual) – where relevant">
          {p.drugSexHistory.map((x, i) => <tr key={i}><td className="lbl">{x.topic}</td><td colSpan={2} className="history-question">{batch ? <span className="cp-num">{nextNumber()}</span> : null}{x.ask}</td></tr>)}
        </Group> : null}
        <Group t="ICE & closing" layout="question">
          {ICE.map(([q, a], i) => batch ? <tr key={i}><td className="history-question"><span className="cp-num">{nextNumber()}</span>{q}</td><td className="text-[0.85em] text-slate-600 dark:text-slate-300">{a}</td></tr> : <Row key={i} q={q} a={a} />)}
          {p.closingQuestions?.map((q, i) => <tr key={"c" + i}><td colSpan={2} className="history-question">{batch ? <span className="cp-num">{nextNumber()}</span> : null}{typeof q === "string" ? q : String((q as { ask?: string }).ask ?? "")}</td></tr>)}
        </Group>
      </div>
    </section>
  </>);
}
