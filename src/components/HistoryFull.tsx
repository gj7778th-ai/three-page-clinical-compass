import { ClipboardList, Users } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { Presentation } from "@/lib/presentations";
import { HX, ICE } from "@/lib/historyTemplate";
import { openingQuestions, ADAPTIVE, TELL_ME_MORE } from "@/lib/complaintQuestions";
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
  const ownBy = (bucket: string) => ownItems.filter(h => historyBucket(h.question ?? (h as {detail?: string}).detail ?? "") === bucket);
  const detailed = ((p.template as {historyQuestions?: {area?: string; q: string; why?: string}[]} | undefined)?.historyQuestions ?? []);
  const detailBy = (bucket: string) => detailed.filter(h => historyBucket(h.q) === bucket);
  const ownBody = (rows: typeof ownItems) => rows.map((h, i) => <tr key={i}><td className="lbl"><span className="letter mr-1">{h.letter}</span>{h.label}</td><td colSpan={2} className="history-question">{h.question ?? (h as {detail?: string}).detail}</td></tr>);
  const detailBody = (rows: typeof detailed) => rows.map((h, i) => <tr key={i}><td className="lbl">{h.area ?? ""}</td><td className="history-question">{h.q}</td><td className="text-[0.9em]">{h.why ?? ""}</td></tr>);
  const discriminating = !nc && !req ? mergeDiscriminatingQuestions(p) : [];
  const by = (bucket: string) => discriminating.filter(d => historyBucket(d.question) === bucket);
  const questionHead = <tr><th>Question to ask</th><th>Possible condition</th><th>Positive answer means</th></tr>;
  const questionBody = (rows: typeof discriminating) => rows.map((d, i) => <tr key={i}><td className="history-question">{d.question}</td><td className="lbl">{d.cause}</td><td>{d.positive}{d.followUp ? <> → <i>then ask:</i> <span className="history-question">{d.followUp}</span></> : null}</td></tr>);
  const hx = HX.filter((g) => !(nc && g.clinicalOnly)).map((g, i) => ({ ...g, n: i + 2 }));
  const grp = (g: (typeof hx)[number]) => <Group key={g.key} t={`${g.n}. ${g.title}`} layout="question">{g.rows.map(([q, a], i) => <Row key={i} q={q} a={a} />)}</Group>;
  return (<>
    <section data-sheet-section="History and discriminating questions" data-step="2A" data-section-tone="green" className="sec green step">
      <h3 className="sec-h"><button type="button" data-step-toggle="" className="sheet-heading-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}><ClipboardList aria-hidden="true" className="h-[1em] w-[1em] shrink-0" /><span>Step 2A.</span>History & discriminating questions – ask in this order (question → if yes means)<span aria-hidden className="no-print ml-auto pl-2">{open ? "▾" : "▸"}</span></button></h3>
      <div className={`sec-b history-flow ${open ? "" : "hidden print:block"}`}>
        <div className="grid grid-cols-1 gap-[2mm] lg:grid-cols-[minmax(0,1fr)_42mm] print:grid-cols-[minmax(0,1fr)_42mm] print:items-start">
          <div className="min-w-0">
        <p className="text-[9pt] mb-1 print:hidden"><Link to="/guide/$slug" params={{ slug: "history-beyond-socrates" }} className="underline text-emerald-800">Which questions fit which problem – history-taking beyond SOCRATES</Link></p>
        <Group t={req ? "1. Opening – reason for the request (no SOCRATES)" : "1. Opening & adaptive questions"}>
          <tr><td className="lbl">Open</td><td colSpan={2} className="history-question">What brings you in to see us today?</td></tr>
          <tr><td className="lbl">Explore</td><td colSpan={2} className="history-question">{TELL_ME_MORE}</td></tr>
          <tr><td className="lbl">Chronology</td><td colSpan={2} className="history-question">{oq.chronology}</td></tr>
          {ADAPTIVE.map(([l, q], i) => <tr key={`a${i}`}><td className="lbl">{l}</td><td colSpan={2} className="history-question">{q}</td></tr>)}
        </Group>
        <Group t={`2. Framework for this presentation – ${oq.name}`}>
          {oq.clarifiers.map(([l, q], i) => <tr key={i}><td className="lbl"><span className="letter mr-1">{l[0]}</span>{l}</td><td colSpan={2} className="history-question">{q}</td></tr>)}
        </Group>
        {own && ownBy("discriminator").length ? <Group t={ownName ? `Topic-specific questions – ${ownName}` : "Topic-specific questions"}>{ownBody(ownBy("discriminator"))}</Group> : null}
        {detailBy("discriminator").length ? <Group t="Detailed questions for this presentation" layout="detailed">{detailBody(detailBy("discriminator"))}</Group> : null}
        {by("discriminator").length ? <Group t="Discriminating questions (ask → possible condition → what a yes means)" layout="discriminator">{questionHead}{questionBody(by("discriminator"))}</Group> : null}
        {!nc ? <div aria-label="Question formulation prompts" className="mt-[2mm] w-full rounded border border-slate-300 bg-white px-[2mm] py-[1.2mm] text-[7.5pt] leading-tight print:break-inside-avoid">
          <span className="font-semibold text-navy">Question prompts:</span> What common cause would explain this? What less common or rare cause should I consider? What must I actively exclude? Could another condition be masquerading as this presentation?
        </div> : null}
          </div>
        {!nc ? <aside aria-label="Possible causes of this presentation" className="min-w-0 self-start rounded border border-slate-300 bg-slate-50 p-[1.5mm] text-[7.5pt] leading-tight print:break-inside-avoid">
            <h4 className="mb-[1mm] border-b border-slate-300 pb-[1mm] text-[8.5pt] font-bold text-navy">Possible causes of these symptoms</h4>
            {[
              { title: "Common", items: p.differentials?.common ?? [], tone: "text-emerald-800" },
              { title: "Less common", items: p.differentials?.lessCommon ?? [], tone: "text-amber-800" },
              { title: "Rare", items: p.differentials?.rare ?? [], tone: "text-violet-800" },
            ].map((g) => g.items.length ? <section key={g.title} className="mb-[1.2mm]">
              <h5 className={"mb-[0.5mm] font-bold " + g.tone}>{g.title}</h5>
              <ul className="list-disc space-y-[0.35mm] pl-[3mm]">{g.items.map((x, i) => <li key={i}>{x}</li>)}</ul>
            </section> : null)}
            {p.notToBeMissed?.length ? <section className="mb-[1.2mm] border-t border-red-300 pt-[1mm]">
              <h5 className="mb-[0.5mm] font-bold text-red-800">Not to be missed</h5>
              <ul className="list-disc space-y-[0.6mm] pl-[3mm]">{p.notToBeMissed.map((x, i) => <li key={i}><b>{x.condition}</b>{x.why ? <span className="block text-slate-600">{x.why}</span> : null}</li>)}</ul>
            </section> : null}
            {p.masquerades?.length ? <section className="border-t border-sky-300 pt-[1mm]">
              <h5 className="mb-[0.5mm] font-bold text-sky-800">Masquerades</h5>
              <ul className="list-disc space-y-[0.6mm] pl-[3mm]">{p.masquerades.map((x, i) => <li key={i}><b>{x.masquerade}</b>{x.clue ? <span className="block text-slate-600">{x.clue}</span> : null}</li>)}</ul>
            </section> : null}
            {!p.differentials?.common?.length && !p.differentials?.lessCommon?.length && !p.differentials?.rare?.length && !p.notToBeMissed?.length && !p.masquerades?.length ? <p className="text-slate-600">No cause list has been entered for this presentation yet. Do not assume the list is exhaustive.</p> : null}
          </aside> : null}

        </div>
      </div>
    </section>
    <section data-sheet-section="Other histories" data-step="2B" data-section-tone="teal" className="sec teal step">
      <h3 className="sec-h"><button type="button" data-step-toggle="" className="sheet-heading-toggle" onClick={() => setOtherOpen(o => !o)} aria-expanded={otherOpen}><Users aria-hidden="true" className="h-[1em] w-[1em] shrink-0" /><span>Step 2B.</span>Other histories – past, medicines, family, social, occupational, ICE<span aria-hidden className="no-print ml-auto pl-2">{otherOpen ? "▾" : "▸"}</span></button></h3>
      <div className={`sec-b history-flow ${otherOpen ? "" : "hidden print:block"}`}>
        {!nc && p.riskFactors?.length ? <Group t="Risk factors to ask specifically">
          {p.riskFactors.map((r, i) => <tr key={i}><td className="lbl">{r.group}</td><td colSpan={2} className="history-question">{r.detail}</td></tr>)}
        </Group> : null}
        {own && ownBy("pmh").length ? <Group t="Topic-specific past medical & surgical history">{ownBody(ownBy("pmh"))}</Group> : null}
        {own && ownBy("meds").length ? <Group t="Topic-specific medicines & allergies">{ownBody(ownBy("meds"))}</Group> : null}
        {detailBy("pmh").length ? <Group t="Detailed past medical & surgical history" layout="detailed">{detailBody(detailBy("pmh"))}</Group> : null}
        {detailBy("meds").length ? <Group t="Detailed medicine & allergy questions" layout="detailed">{detailBody(detailBy("meds"))}</Group> : null}
        {by("pmh").length ? <Group t="Presentation-specific past medical & surgical questions" layout="discriminator">{questionHead}{questionBody(by("pmh"))}</Group> : null}
        {by("meds").length ? <Group t="Presentation-specific medication, allergy & trigger questions" layout="discriminator">{questionHead}{questionBody(by("meds"))}</Group> : null}
        {hx.slice(0, 1).map(grp)}
        {hx.slice(1).map(grp)}
        {p.drugSexHistory?.length ? <Group t="Sensitive history (drugs, sexual) – where relevant">
          {p.drugSexHistory.map((x, i) => <tr key={i}><td className="lbl">{x.topic}</td><td colSpan={2} className="history-question">{x.ask}</td></tr>)}
        </Group> : null}
        <Group t="ICE & closing" layout="question">
          {ICE.map(([q, a], i) => <Row key={i} q={q} a={a} />)}
          {p.closingQuestions?.map((q, i) => <tr key={"c" + i}><td colSpan={2} className="history-question">{typeof q === "string" ? q : String((q as { ask?: string }).ask ?? "")}</td></tr>)}
        </Group>
      </div>
    </section>
  </>);
}
