import { evidenceFor } from "@/lib/evidence";
import { GreenDrugs } from "@/components/GreenDrugs";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** Shrinks the sheet's font until no section overflows, so every sheet fits one printed page. */
const HL = /(\b\d+(?:[.,]\d+)?(?:\s?(?:–|-|to)\s?\d+(?:[.,]\d+)?)?\s?(?:mg\/kg|mg|mcg|g\/L|g|mL|L\/min|L|mmol\/L|micromol\/L|U\/L|IU|units?|mmHg|bpm|%|°C|kg|cm|mm|hours?|hrs?|h|days?|weeks?|months?|years?|yrs?|min(?:utes)?)\b|≥\s?\d+(?:\.\d+)?|≤\s?\d+(?:\.\d+)?|[<>]\s?\d+(?:\.\d+)?)|(\b(?:red flags?|urgent(?:ly)?|emergency|immediately|000|ED|avoid|contraindicated|do not|never|must not miss|not to be missed|life-threatening|sepsis|refer(?:ral)?)\b)|(\b(?:first[- ]line|second[- ]line|gold standard|diagnostic|investigation of choice|treatment of choice|most common|commonest|classic(?:ally)?|pathognomonic|hallmark)\b)/gi;
/** Colour figures, warnings and key phrases in a sheet's static text so it scans easily (DOM only, runs once per text node). */
function highlight(root: HTMLElement) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => {
    const e = n.parentElement;
    return !e || e.closest(".sheet-header,.sec-h,th,[class*=bg-sec-],[class*=bg-destructive],[class*=bg-primary],button,input,textarea,select,.hl-num,.hl-warn,.hl-key,[data-nohl]") || !n.nodeValue?.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
  } });
  const nodes: Text[] = [];
  while (w.nextNode()) nodes.push(w.currentNode as Text);
  for (const t of nodes) {
    const v = t.nodeValue!; HL.lastIndex = 0;
    if (!HL.test(v)) continue;
    HL.lastIndex = 0;
    const frag = document.createDocumentFragment(); let last = 0; let m: RegExpExecArray | null;
    while ((m = HL.exec(v))) {
      if (m.index > last) frag.append(v.slice(last, m.index));
      const s = document.createElement("span");
      s.className = m[1] ? "hl-num" : m[2] ? "hl-warn" : "hl-key"; s.textContent = m[0]; frag.append(s);
      last = m.index + m[0].length;
    }
    if (last < v.length) frag.append(v.slice(last));
    t.replaceWith(frag);
  }
}

export function FitSheet({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      let size = 9.6;
      el.style.fontSize = size + "pt";
      const over = () =>
        el.scrollHeight > el.clientHeight + 1 ||
        [...el.querySelectorAll<HTMLElement>(".sec-b")].some((b) => b.scrollHeight > b.clientHeight + 1);
      el.classList.remove("sheet-grow");
      while (over() && size > 7.6) {
        size -= 0.15;
        el.style.fontSize = size.toFixed(2) + "pt";
      }
      // Never shrink below a readable size: let the page grow instead.
      if (over()) el.classList.add("sheet-grow");
    };
    highlight(el);
    fit();
    document.fonts?.ready.then(fit);
    // Re-fit when content inside changes (e.g. a domains table is expanded), so the bottom is never clipped.
    let raf = 0;
    const mo = new MutationObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { mo.disconnect(); fit(); mo.observe(el, { childList: true, subtree: true }); }); });
    mo.observe(el, { childList: true, subtree: true });
    return () => { mo.disconnect(); cancelAnimationFrame(raf); };
  }, [children]);
  return <div ref={ref} className="sheet">{children}</div>;
}
import type { Presentation } from "@/lib/presentations";
import { presentationChapters } from "@/lib/chapters";
const seqOf = new Map(presentationChapters.flatMap((c) => c.items.map((i) => [i.n, i.seq] as const)));
import { isNonClinical, needsEcg } from "@/lib/nonClinical";
import { EcgStrip } from "@/components/Ecg";
import { findSignImagesFor } from "@/lib/signs";
import { ConsultDomains } from "@/components/ConsultDomains";
import { atlasTags, familyPattern, adminWorkbook, keyQuestions } from "@/lib/gpAtlas";
import { HistoryFull } from "@/components/HistoryFull";
import { findStandardTx, findAllDrugs, specialActionsFor } from "@/lib/standardTx";

type Color = "blue" | "red" | "green" | "orange" | "purple" | "teal";

export function Sec({ n, title, color, children, className = "" }: { n?: string; title: string; color: Color; children: ReactNode; className?: string }) {
  return (
    <section className={`sec ${color} ${className}`}>
      <h3 className="sec-h">{n && <span>{n.startsWith("Step") ? n : `Step ${n}`}.</span>}{title}</h3>
      <div className="sec-b">{children}</div>
    </section>
  );
}

export const Ticks = ({ items, cross, check, drugs }: { items: string[]; cross?: boolean; check?: boolean; drugs?: boolean }) => (
  <ul className={cross ? "crosses" : check ? "ticks checklist" : "ticks"}>{items?.map((t, i) => <li key={i}><span>{drugs ? <GreenDrugs text={t} /> : t}</span></li>)}</ul>
);

const words = (t: string | undefined | null) => new Set(((t ?? "").toLowerCase().match(/[a-z]{3,}/g) ?? []).filter((w) => !STOP.has(w)));
const STOP = new Set(["with", "your", "have", "does", "what", "when", "there", "that", "this", "from", "been", "pain", "patient", "check", "look", "signs", "about", "any", "other", "and", "the", "for", "due", "not", "per"]);
/** Picks the best keyword-overlap match for a history question or exam step. */
function bestMatch<T>(text: string, list: T[] | undefined, key: (x: T) => string): T | undefined {
  if (!list?.length) return;
  const w = words(text); let best: T | undefined; let score = 0;
  for (const x of list) { let c = 0; for (const k of words(key(x))) if (w.has(k)) c++; if (c > score) { score = c; best = x; } }
  return best;
}

/** One management row for every differential not already covered in conditionMgmt, matched to sheet drugs and procedures by shared words. */
function ddxRows(p: Presentation) {
  const d = p.differentials ?? { common: [], lessCommon: [], rare: [] };
  const all = [...(d.common ?? []), ...(d.lessCommon ?? []), ...(d.rare ?? [])];
  const covered = (x: string) => (p.conditionMgmt ?? []).some((c) => { const w = words(c.condition); return [...words(x)].some((k) => w.has(k)); });
  return all.filter((x) => !covered(x)).map((ddx) => {
    const w = words(ddx);
    const hit = (t: string) => [...words(t)].some((k) => w.has(k));
    return { ddx, drugs: (p.drugs ?? []).filter((x) => hit(x.indication)), proc: (p.procedures ?? []).filter((x) => hit(x.procedure + " " + x.indication)) };
  });
}

export function Header({ p, page, sub, total = 5 }: { p: Presentation; page: number | string; sub: string; total?: number }) {
  return (
    <header className="sheet-header">
      <span className="text-[22pt]">❤</span>
      <div>
        <div className="sheet-title">“{(p.presentation ?? (p as any).title ?? "").replace(/\.$/, "")}” – GP Approach</div>
        <div className="font-display text-[10pt] font-semibold">{sub}</div>
        {(p as any).review ? <div className="text-[7pt] font-bold text-red-700">⚠ {(p as any).review} — check before clinical use</div> : null}
        {atlasTags(p.number) ? <div className="text-[7pt]">{atlasTags(p.number)!.category} · Curriculum: {atlasTags(p.number)!.context}</div> : null}
      </div>
      <div className="sheet-badge">
        <div className="text-[12pt] font-bold">Page {page} of {total}</div>
        <div className="text-[7pt]">P{seqOf.get(p.number) ?? p.number} · Australian Guidelines · RACGP · AJGP · TG · AMH</div>
      </div>
    </header>
  );
}

export function SheetOne({ p }: { p: Presentation }) {
  const nc = isNonClinical(p.number, p.presentation);
  const [tab, setTab] = useState<"well" | "unwell">("well");
  return (
    <>
    <FitSheet>
      <Header p={p} page={1} sub="Objectives → Step 1A well → Step 2 history · Step 1B unwell → ABCDE" />
      <Sec title="Key Objectives (GP)" color="blue"><ul className="ticks grid grid-cols-3 gap-x-[2mm]">{p.objectives?.map((t, i) => <li key={i}><span>{t}</span></li>)}</ul></Sec>
      <div className="grid min-h-0 flex-1 grid-cols-[1fr_2.6fr] gap-[1.5mm]">
        <div className="flex flex-col gap-[1.5mm] min-h-0">
          {!nc && <Sec n="Step 1A" title="Patient Looks Well / Stable" color="blue">
            <b className="text-navy">→ Go to Step 2</b> (complete history, right). Re-check if anything changes.
          </Sec>}
          {!nc && <Sec n="Step 1B" title="Patient Looks Unwell / Unstable → Start ABCDE" color="red">
            <span className="text-sec-red">Call for help / 000 · O₂ · IV access · monitor · transfer to ED.</span>
            {p.triage?.abcde?.length ? <ul className="mt-[0.4mm] grid gap-y-[0.3mm]">
              {p.triage.abcde.map((t, i) => <li key={i} className="truncate print:whitespace-normal" title={`${t.label}: ${t.detail}`}><span className="letter mr-1">{t.letter}</span><b>{t.label}:</b> {t.detail}</li>)}
            </ul> : null}
            {p.triage?.call000?.length ? <div className="mt-[0.4mm]"><b className="text-sec-red">000 / transfer if ANY:</b> {p.triage.call000.join(" · ")}</div> : null}
          </Sec>}
          {!nc && p.variantDdx?.length ? <Sec className="flex-1" title="What It Can Mean – Differentials by Variant" color="orange">
            <table className="grid-t"><tbody>
              {p.variantDdx.map((v, i) => <tr key={i}><td className="lbl">{v.variant}</td><td><DdxGroups text={v.ddx} d={p.differentials} /></td><td className="text-sec-red">{v.clue}</td></tr>)}
            </tbody></table>
          </Sec> : null}
          {!nc && (() => { const f = familyPattern(p.presentation); return f ? <Sec title={`Pattern → Likely Cause → Action (${f.name})`} color="purple">
            <ul className="ticks">{f.branches.map((b, i) => <li key={i}><span>{b}</span></li>)}</ul>
            <p className="text-sec-red"><b>Disposition:</b> {f.mgmt}</p>
          </Sec> : null; })()}
          {!nc && (() => { const own = (p.discriminators ?? []).slice(0, 3).map((d) => [d.question, d.positive, d.cause + (d.followUp ? " – " + d.followUp : "")] as [string, string, string]);
            const rows = [...own, ...keyQuestions(p.presentation, atlasTags(p.number)?.category)].slice(0, 7);
            return rows.length ? <Sec className="flex-1 keyq" title="Key Discriminating Questions → Importance if Positive" color="purple">
            <table className="grid-t"><thead><tr><th>Ask</th><th>Possible positive answer</th><th>Importance</th></tr></thead><tbody>
              {rows.map(([q, a, s], i) => <tr key={i}><td className="lbl">{q}</td><td>{a}</td><td className="text-sec-red font-semibold">{s}</td></tr>)}
            </tbody></table>
          </Sec> : null; })()}
          {nc && (() => { const w = adminWorkbook(p.presentation, p.subtitle ?? ""); return <Sec className="flex-1" title={`Consultation Workbook – ${w.group}`} color="blue">
            <table className="grid-t"><thead><tr><th>Step</th><th>Ask</th><th>Assess / act</th></tr></thead><tbody>
              {w.steps.map(([k, q, a], i) => <tr key={k}><td className="lbl">{i + 1}. {k}</td><td>{q}</td><td>{a}</td></tr>)}
            </tbody></table>
            <p className="text-[0.8em] text-muted-foreground">Legal and eligibility rules vary by jurisdiction and date – verify before certifying, disclosing or reporting. Escalate clinical emergencies before paperwork.</p>
          </Sec>; })()}
        </div>
        <div className="min-h-0 flex flex-col">
          <HistoryFull p={p} nc={nc} />
        </div>
      </div>
    </FitSheet>
    </>
  );
}

/** Page 3: examination, positive signs, tests and their interpretation, risk score, pathway to working diagnosis. */
export function SheetExam({ p }: { p: Presentation }) {
  const f = p.positiveFindings;
  const ecg = ["normal", ...(p.ecgPatterns ?? []).filter((k) => k !== "normal")];
  const signPics = findSignImagesFor((f?.exam ?? []).map((x) => `${x.sign} ${x.suggests}`));
  return (
    <FitSheet>
      <Header p={p} page={2} sub="Examination → positive signs → investigations & interpretation → risk score → working diagnosis" />
      <div className="grid min-h-0 grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-[2mm]">
        <div className="flex min-w-0 flex-col gap-[2mm] min-h-0">
          <Sec n="3" title="Focused Examination – step → positive finding" color="teal">
            <table className="grid-t"><tbody>
              {p.examination?.map((e, i) => { const m = bestMatch(e.area + " " + e.detail, f?.exam, (x) => x.sign + " " + x.suggests);
                return <tr key={i}><td className="lbl">{e.area}</td><td>{e.detail}</td><td className="text-sec-red">{m ? <>Positive: {m.sign} → <b>{m.suggests}</b></> : null}</td></tr>; })}
            </tbody></table>
          </Sec>
          {f?.exam?.length ? <Sec n="4" title="Positive Exam Signs – accuracy" color="teal">
            <table className="grid-t"><thead><tr><th>Positive finding</th><th>Inference</th><th>Sn/Sp/LR</th></tr></thead><tbody>{f.exam.map((x, i) => <tr key={i}><td className="lbl">{x.sign}</td><td>{x.suggests}</td><td className="text-[0.72em]">{[x.sn, x.sp, x.lr].filter(Boolean).join(" · ")}</td></tr>)}</tbody></table>
          </Sec> : null}
          {signPics.length > 0 && (
            <Sec title="Physical Signs – What You Are Looking For" color="teal">
              <div className="grid gap-[1.5mm]">
                {signPics.map((s) => (
                  <figure key={s.src} className="w-full">
                    <img src={s.src} alt={s.sign} loading="lazy" width={928} height={720} className="h-auto w-full rounded-[1.5mm] border object-contain" />
                    <figcaption className="text-[7pt] leading-[1.2]">{s.caption}</figcaption>
                  </figure>
                ))}
              </div>
            </Sec>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-[2mm] min-h-0">
          <Sec n="5" title="Investigations (GP / Same Day)" color="green">
            <table className="grid-t"><thead><tr><th>Test</th><th>Why / when</th><th>Possible positive → meaning</th></tr></thead><tbody>{p.investigations?.map((e, i) => { const pos = e.positive ?? (() => { const b = bestMatch(e.test, f?.bloods, (x) => x.test); if (b) return `${b.result} → ${b.suggests}`; const m = bestMatch(e.test, f?.imaging, (x) => x.modality + " " + x.finding); return m ? `${m.finding} → ${m.suggests}` : undefined; })();
                return <tr key={i}><td className="lbl">{e.test}</td><td>{e.detail}</td><td className="text-sec-red">{pos}</td></tr>; })}</tbody></table>
            {(() => { const fp = familyPattern(p.presentation); return fp ? <p className="mt-[0.4mm]"><b className="text-navy">Choose / avoid:</b> {fp.tests.join(" · ")}</p> : null; })()}
          </Sec>
          {f?.bloods?.length ? <Sec n="6" title="Pathology – positive results" color="purple">
            <table className="grid-t"><tbody>{f.bloods.map((x, i) => <tr key={i}><td className="lbl">{x.test}</td><td><b>{x.result}</b> – {x.suggests}</td></tr>)}</tbody></table>
          </Sec> : null}
          {f?.imaging?.length ? <Sec n="7" title="Imaging – positive signs" color="blue">
            <table className="grid-t"><tbody>{f.imaging.map((x, i) => <tr key={i}><td className="lbl">{x.modality}</td><td><b>{x.finding}</b> – {x.suggests}</td><td className="text-[0.72em]">{[x.sn, x.sp, x.lr].filter(Boolean).join(" · ")}</td></tr>)}</tbody></table>
          </Sec> : null}
          {needsEcg(p.number, p.presentation) && <Sec n="8" title="ECG – Normal vs Abnormal" color="red">
            <div className="grid grid-cols-2 gap-[1mm]">{ecg.map((k) => <EcgStrip key={k} kind={k} />)}</div>
            <table className="grid-t mt-[1mm]"><tbody>{f?.ecg?.map((x, i) => <tr key={i}><td className="lbl">{x.finding}</td><td>{x.suggests}</td></tr>)}</tbody></table>
          </Sec>}
        </div>
      </div>
      {p.riskTool?.rows?.length ? <div className="grid grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)] gap-[2mm]">
        <Sec n="9" title={`Risk Stratification – ${p.riskTool.name}`} color="purple">
          <table className="grid-t">
            <thead><tr>{p.riskTool.columns?.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
            <tbody>{p.riskTool.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={j === 0 ? "lbl" : ""}>{c}</td>)}</tr>)}</tbody>
          </table>
        </Sec>
        <Sec title="Score & Action" color="orange">
          {p.riskTool.actions?.map((a, i) => <p key={i} className="mb-[0.6mm]"><b className="text-sec-red">{a.band}:</b> {a.action}</p>)}
        </Sec>
      </div> : null}
      {p.pathway?.length ? <Sec n="10" title="Lead-Up to Working Diagnosis – Decision Pathway" color="blue">
        <div className="flex flex-wrap items-stretch gap-[1mm]">
          {p.pathway.map((s, i) => (
            <div key={i} className="flex min-w-[28mm] flex-1 items-center gap-[1mm]">
              <div className="min-w-0 flex-1 break-words rounded-[2mm] border-2 border-sec-orange bg-accent p-[1mm] text-center font-semibold leading-tight">{s}</div>
              {i < p.pathway.length - 1 && <span className="font-bold text-sec-red">➜</span>}
            </div>
          ))}
        </div>
      </Sec> : null}
    </FitSheet>
  );
}

/** Page 4: differentials, then treatment for each, procedures and home care. */
export function SheetTwo({ p }: { p: Presentation }) {
  const d = p.differentials ?? { common: [], lessCommon: [], rare: [] };
  const drugNames = (p.drugs ?? []).flatMap((x) => [x.drug?.split(/[ (,]/)[0] ?? ""]);
  return (
    <FitSheet>
      <Header p={p} page={3} sub="Differential diagnosis → treatment of each condition → procedures → home care" />
      <Sec n="11" title="Differential Diagnosis (with Likelihood)" color="blue">
        <div className="grid grid-cols-3 gap-[1.5mm]">
          {[["Common / Likely", d.common, "bg-sec-green"], ["Less Common", d.lessCommon, "bg-sec-orange"], ["Rarer – Must Not Miss", d.rare, "bg-sec-red"]].map(([t, list, bg]) => (
            <div key={t as string} className="rounded-[2mm] border">
              <div className={`pill rounded-b-none text-center text-primary-foreground ${bg}`}>{t as string}</div>
              <ul className={`ddx-dots p-[1mm] ${t === "Common / Likely" ? "dot-green" : t === "Less Common" ? "dot-orange" : "dot-red"}`}>{(list as string[])?.map((x, i) => <li key={i}><span className={t === "Common / Likely" ? "font-semibold text-sec-green" : t === "Less Common" ? "font-semibold text-sec-orange" : "font-semibold text-sec-red"}>{x}</span></li>)}</ul>
            </div>
          ))}
        </div>
      </Sec>
      {(p.masquerades?.length || p.notToBeMissed?.length) ? (
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[2mm]">
          <Sec title="Masquerades to Rule Out (Murtagh)" color="orange">
            <table className="grid-t"><tbody>{p.masquerades?.map((m, i) => <tr key={i}><td className="lbl">{m.masquerade}</td><td>{m.clue}</td></tr>)}</tbody></table>
          </Sec>
          <Sec title="Not To Be Missed – Actively Exclude" color="red">
            <table className="grid-t"><tbody>{p.notToBeMissed?.map((m, i) => <tr key={i}><td className="lbl">{m.condition}</td><td><b>{m.why}</b> · exclude with {m.ruleOut}</td></tr>)}</tbody></table>
          </Sec>
        </div>
      ) : null}
      <Sec n="12" title="Treatment of Each Condition – Drugs, Doses, Side Effects, Contraindications & Monitoring" color="blue">
        <table className="grid-t">
          <thead><tr><th className="w-[14%]">Condition</th><th className="w-[30%]">Key Medicines & Adult Dose (Australia)</th><th>Common Side Effects</th><th>Contraindications / Cautions</th><th>Monitoring / Follow-Up</th><th className="w-[11%]">Evidence</th></tr></thead>
          <tbody>{p.conditionMgmt?.map((c, i) => (
            <tr key={i}><td className="lbl">{c.condition}</td><td><GreenDrugs text={c.medicines} names={drugNames} />{findAllDrugs(c.condition) ? <div><b>All drug options:</b> <GreenDrugs text={findAllDrugs(c.condition) ?? ""} names={drugNames} /></div> : null}</td><td>{c.sideEffects}</td><td>{c.contraindications}</td><td>{c.monitoring}</td><td className="text-[0.8em]">{c.evidence ?? evidenceFor(c.condition + " " + c.medicines)}</td></tr>
          ))}
          {ddxRows(p).map((r, i) => (
            <tr key={"d" + i}><td className="lbl">{r.ddx}</td><td colSpan={4}>{r.drugs.length ? <><b>Medicines:</b> <GreenDrugs text={r.drugs.map((x) => `${x.drug} ${x.dose}`).join("; ")} /> – see page 4. {findAllDrugs(r.ddx) ? <><b>All drug options:</b> <GreenDrugs text={findAllDrugs(r.ddx)} /> </> : null}</> : null}{r.proc.length ? <><b>Procedure:</b> {r.proc.map((x) => `${x.procedure} (${x.indication})`).join("; ")}. </> : null}{!r.drugs.length && !r.proc.length ? (() => { const t = findStandardTx(r.ddx); return t ? <><b>Standard:</b> <GreenDrugs text={t.tx} />. {t.proc ? <><b>Procedure:</b> {t.proc}. </> : null}{t.home ? <><b>Home:</b> {t.home}. </> : null}{t.refer ? <><b>Refer:</b> {t.refer}. </> : null}{t.all ? <><b>All drug options:</b> <GreenDrugs text={t.all} /></> : null}</> : <><b>Refer:</b> GP specialist referral for confirmation and specialist-led therapy (urgency per severity).</>; })() : null}</td><td className="text-[0.8em]">{evidenceFor(r.ddx + " " + r.drugs.map((x) => x.drug).join(" "))}</td></tr>
          ))}</tbody>
        </table>
      </Sec>
      {(() => {
        const sa = specialActionsFor([p.title, ...(p.differentials?.common ?? []), ...(p.differentials?.lessCommon ?? [])].join(" ")).slice(0, 4);
        const cols = [
          p.procedures?.length ? ["Procedures", <table className="grid-t"><tbody>{p.procedures.map((x, i) => <tr key={i}><td className="lbl">{x.procedure}</td><td><GreenDrugs text={x.indication} /></td></tr>)}</tbody></table>] : null,
          p.homeRemedies?.length ? ["Home Remedies / Self-Care", <Ticks items={p.homeRemedies} drugs />] : null,
          p.homeCare?.length ? ["Home Care & Monitoring", <Ticks items={p.homeCare} />] : null,
          sa.length ? ["Special Actions", <div>{sa.map((x) => <div key={x.key}><b>{x.key}:</b> {x.items.join("; ")}.</div>)}</div>] : null,
        ].filter(Boolean) as [string, ReactNode][];
        return cols.length ? (
          <Sec n="13" title="Treatment Extras – Procedures, Home Remedies, Home Care & Special Actions" color="purple">
            <div className="grid gap-[2mm]" style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(0,1fr))` }}>
              {cols.map(([t, c]) => <div key={t}><div className="font-bold">{t}</div>{c}</div>)}
            </div>
          </Sec>
        ) : null;
      })()}
    </FitSheet>
  );
}

/** Page 5: medicines reference. */
export function SheetThree({ p }: { p: Presentation }) {
  return (
    <FitSheet>
      <Header p={p} page={4} sub="All medicines together – doses, side effects, interactions, monitoring, PBS · special populations" />
      {(() => { const names = [...new Set((p.drugs ?? []).map((x) => x.drug))]; return names.length ? <p><b className="text-navy">All drugs on this sheet:</b> {names.join(" · ")}</p> : null; })()}
      <Sec n="14" title="Drug Reference – Doses, Side Effects, Contraindications, Interactions & Monitoring" color="purple">
        <table className="grid-t text-[0.88em] leading-[1.15]">
          <thead><tr><th>Drug (Class)</th><th>Indication</th><th className="w-[17%]">Dose (Adult)</th><th>Side Effects</th><th>Contraindications</th><th className="w-[17%]">Key Interactions</th><th>Monitoring</th><th>PBS / Schedule</th></tr></thead>
          <tbody>{p.drugs?.map((x, i) => (
            <tr key={i}><td className="lbl"><span className="text-sec-green">{x.drug}</span><div className="font-normal text-sec-blue">{x.class}</div></td><td><GreenDrugs text={x.indication} /></td><td className="font-semibold text-sec-green">{x.dose}</td><td>{x.sideEffects}</td><td>{x.contraindications}</td><td><GreenDrugs text={x.interactions} /></td><td>{x.monitoring}</td><td>{x.pbs}</td></tr>
          ))}</tbody>
        </table>
      </Sec>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[2mm]">
        <Sec title="⚠ High-Risk Interactions" color="red"><Ticks items={p.interactionAlerts} cross /></Sec>
        <Sec title="Special Populations" color="teal">
          {p.specialPopulations?.map((s, i) => <p key={i} className="mb-[0.5mm]"><b className="text-navy">{s.group}:</b> <GreenDrugs text={s.advice} /></p>)}
        </Sec>
      </div>
      <p className="text-center text-[6pt] text-muted-foreground">Clinical reference only – verify doses against current Therapeutic Guidelines, AMH and product information before prescribing.</p>
    </FitSheet>
  );
}

/** Page 6: prevention, education, follow-up, referral, safety-net, GP domains and closure. */
export function SheetFour({ p }: { p: Presentation }) {
  return (
    <FitSheet>
      <Header p={p} page={5} sub="Prevention → patient education → follow-up & referral → safety-netting → GP domains & closing the consultation" />
      <div className="grid grid-cols-4 gap-[2mm]">
        <Sec n="15" title="Prevention & Risk Factors" color="green"><Ticks items={p.chronicPrevention} /></Sec>
        <Sec n="16" title="Patient Education" color="blue"><Ticks items={p.patientEducation} /></Sec>
        <Sec n="17" title="Follow-Up & Referral" color="orange">
          <Ticks items={p.followUp} />
          <table className="grid-t mt-[1mm]"><tbody>{p.referral?.map((r, i) => <tr key={i}><td className="lbl">{r.specialist}</td><td>{r.when}</td></tr>)}</tbody></table>
        </Sec>
        <Sec n="18" title="Safety-Netting" color="red"><Ticks items={p.safetyNet} check /></Sec>
      </div>
      <ConsultDomains p={p} />
      <Sec title="Key Take-Home Points" color="green"><Ticks items={p.takeHome} /></Sec>
      <p className="text-[7.5pt] text-muted-foreground"><b>References:</b> {p.references?.join(" · ")}</p>
    </FitSheet>
  );
}

const GROUPS = [["Common causes", "common", "text-sec-green", "dot-green"], ["Less common causes", "lessCommon", "text-sec-orange", "dot-orange"], ["Rare / must not miss", "rare", "text-sec-red", "dot-red"]] as const;
/** Sort a variant's comma-separated causes under the sheet's own common / less common / rare lists. */
export function groupByLikelihood(text: string, d?: { common?: string[]; lessCommon?: string[]; rare?: string[] }) {
  const xs = text.split(/\s*[;,]\s*/).map((x) => x.trim()).filter(Boolean);
  const out: { common: string[]; lessCommon: string[]; rare: string[]; other: string[] } = { common: [], lessCommon: [], rare: [], other: [] };
  const kw = (t: string) => new Set(t.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3));
  for (const x of xs) {
    const w = kw(x); let best: keyof typeof out = "other"; let score = 0;
    for (const [, key] of GROUPS) for (const c of d?.[key] ?? []) { let n = 0; for (const k of kw(c)) if (w.has(k)) n++; if (n > score) { score = n; best = key; } }
    out[best].push(x);
  }
  return out;
}
function DdxGroups({ text, d }: { text: string; d?: { common?: string[]; lessCommon?: string[]; rare?: string[] } }) {
  const g = groupByLikelihood(text, d);
  const rows = [...GROUPS.map(([label, key, c, dot]) => [label, g[key], c, dot] as const), ["Other causes", g["other"], "text-muted-foreground", "dot-grey"] as const].filter(([, l]) => l.length);
  return <>{rows.map(([label, list, c, dot]) => <div key={label}><div className={`text-[0.85em] font-bold ${c}`}>{label}</div><ul className={`ddx-dots ${dot}`}>{list.map((x, j) => <li key={j}><b>{x}</b></li>)}</ul></div>)}</>;
}
