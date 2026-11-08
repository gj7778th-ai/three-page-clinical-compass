import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** Shrinks the sheet's font until no section overflows, so every sheet fits one printed page. */
function FitSheet({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      let size = 7.4;
      el.style.fontSize = size + "pt";
      const over = () =>
        el.scrollHeight > el.clientHeight + 1 ||
        [...el.querySelectorAll<HTMLElement>(".sec-b")].some((b) => b.scrollHeight > b.clientHeight + 1);
      while (over() && size > 5.2) {
        size -= 0.15;
        el.style.fontSize = size.toFixed(2) + "pt";
      }
    };
    fit();
    document.fonts?.ready.then(fit);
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

type Color = "blue" | "red" | "green" | "orange" | "purple" | "teal";

function Sec({ n, title, color, children, className = "" }: { n?: string; title: string; color: Color; children: ReactNode; className?: string }) {
  return (
    <section className={`sec ${color} ${className}`}>
      <h3 className="sec-h">{n && <span>{n}.</span>}{title}</h3>
      <div className="sec-b">{children}</div>
    </section>
  );
}

const Ticks = ({ items, cross }: { items: string[]; cross?: boolean }) => (
  <ul className={cross ? "crosses" : "ticks"}>{items?.map((t, i) => <li key={i}><span>{t}</span></li>)}</ul>
);

const words = (t: string) => new Set((t.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((w) => !STOP.has(w)));
const STOP = new Set(["with", "your", "have", "does", "what", "when", "there", "that", "this", "from", "been", "pain", "patient", "check", "look", "signs", "about", "any", "other"]);
/** Picks the best keyword-overlap match for a history question or exam step. */
function bestMatch<T>(text: string, list: T[] | undefined, key: (x: T) => string): T | undefined {
  if (!list?.length) return;
  const w = words(text); let best: T | undefined; let score = 0;
  for (const x of list) { let c = 0; for (const k of words(key(x))) if (w.has(k)) c++; if (c > score) { score = c; best = x; } }
  return best;
}

function Header({ p, page, sub }: { p: Presentation; page: number; sub: string }) {
  return (
    <header className="sheet-header">
      <span className="text-[22pt]">❤</span>
      <div>
        <div className="sheet-title">“{p.presentation.replace(/\.$/, "")}” – GP Approach</div>
        <div className="font-display text-[10pt] font-semibold">{sub}</div>
      </div>
      <div className="sheet-badge">
        <div className="text-[12pt] font-bold">Page {page} of {p.discriminators && needsEcg(p.number, p.presentation) ? 4 : 3}</div>
        <div className="text-[7pt]">P{seqOf.get(p.number) ?? p.number} · Australian Guidelines · RACGP · AJGP · TG · AMH</div>
      </div>
    </header>
  );
}

export function SheetOne({ p }: { p: Presentation }) {
  const nc = isNonClinical(p.number, p.presentation);
  const [tab, setTab] = useState<"well" | "unwell">("well");
  return (
    <FitSheet>
      <Header p={p} page={1} sub="Assessment, focused history, examination, investigations & lead-up to diagnosis" />
      <div className="grid min-h-0 grid-cols-[1fr_1.15fr_1.1fr] gap-[2mm]">
        <div className="flex flex-col gap-[2mm] min-h-0">
          {!nc && <Sec title="Step 1 – Look at the patient" color="red">
            <div className="flex flex-wrap gap-[1mm] print:hidden" role="tablist">
              <button role="tab" aria-selected={tab === "unwell"} onClick={() => setTab("unwell")} className={`pill font-bold ${tab === "unwell" ? "bg-destructive text-destructive-foreground" : "bg-muted text-muted-foreground"}`}>Looks unwell / unstable → Step 2</button>
              <button role="tab" aria-selected={tab === "well"} onClick={() => setTab("well")} className={`pill font-bold ${tab === "well" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>Looks well / stable → Step 3</button>
            </div>
            <div className={tab === "unwell" ? "mt-[0.6mm]" : "mt-[0.6mm] hidden print:block"}>
              <b className="text-sec-red">Step 2 – Unwell / unstable:</b> call for help / 000, ABCDE, oxygen, IV access, monitor, transfer to ED.
              <table className="grid-t mt-[0.4mm]"><tbody>
                {p.triage?.abcde?.map((t, i) => <tr key={i}><td className="lbl whitespace-nowrap"><span className="letter mr-1">{t.letter}</span>{t.label}</td><td>{t.detail}</td></tr>)}
              </tbody></table>
              {p.triage?.call000?.length ? <><b className="text-sec-red">Transfer / 000 if:</b><Ticks items={p.triage.call000} cross /></> : null}
            </div>
            <div className={tab === "well" ? "mt-[0.6mm]" : "mt-[0.6mm] hidden print:block"}>
              <b className="text-navy">Step 3 – Well / stable:</b> discriminating questions → focused history → examination → selective tests (below).
              <p>Reassuring first observations do not exclude evolving serious disease – re-check if anything changes.</p>
            </div>
          </Sec>}
          <Sec n="1" title="Key Objectives (GP)" color="blue"><Ticks items={p.objectives} /></Sec>
          {!nc && p.variantDdx?.length ? <Sec title="Differentials by Presentation Variant" color="orange">
            <table className="grid-t"><tbody>
              {p.variantDdx.map((v, i) => <tr key={i}><td className="lbl whitespace-nowrap">{v.variant}</td><td><b>{v.ddx}</b></td><td className="text-sec-red">{v.clue}</td></tr>)}
            </tbody></table>
          </Sec> : null}
          {!nc && p.openingQuestions?.length ? <Sec title="Initial Discriminating Questions – What Does the Patient Mean?" color="red">
            <table className="grid-t"><tbody>
              {p.openingQuestions.map((q, i) => <tr key={i}><td className="lbl">“{q.patientSays}”</td><td>{q.ask}</td><td className="text-sec-red">{q.pointsTo}</td></tr>)}
            </tbody></table>
            {p.closingQuestions?.length ? <p className="mt-[0.6mm]"><b className="text-navy">Closing questions:</b> {p.closingQuestions.join(" · ")}</p> : null}
          </Sec> : null}
          <Sec n="3" title={`Focused History – ${p.history?.mnemonic}`} color="green">
            <table className="grid-t"><tbody>
              {p.history?.items?.map((h, i) => (
                { const d = bestMatch(h.label + " " + h.question, p.discriminators, (x) => x.cause + " " + x.question + " " + x.positive);
                  return <tr key={i}><td className="lbl whitespace-nowrap"><span className="letter mr-1">{h.letter}</span>{h.label}</td><td>{h.question}</td><td className="text-sec-red">{d ? <>If yes: {d.positive} → <b>{d.cause}</b></> : null}</td></tr>; }
              ))}
            </tbody></table>
          </Sec>
        </div>
        <div className="flex flex-col gap-[2mm] min-h-0">
          {!nc && (
          <Sec n="2" title="Immediate Triage – Is the Patient Unwell?" color="red">
            <div className="grid grid-cols-[1fr_1fr] gap-[1.5mm]">
              <table className="grid-t"><tbody>
                {p.triage?.abcde?.map((t, i) => (
                  <tr key={i}><td className="lbl whitespace-nowrap"><span className="letter mr-1">{t.letter}</span>{t.label}</td><td>{t.detail}</td></tr>
                ))}
              </tbody></table>
              <div className="rounded-[2mm] border border-destructive p-[1mm]">
                <div className="pill mb-[0.5mm] bg-destructive text-destructive-foreground">Call 000 / Urgent ED if ANY of:</div>
                <Ticks items={p.triage?.call000} cross />
              </div>
            </div>
          </Sec>
          )}
          <Sec n="5" title="Focused Examination" color="teal">
            <table className="grid-t"><tbody>
              {p.examination?.map((e, i) => { const f = bestMatch(e.area + " " + e.detail, p.positiveFindings?.exam, (x) => x.sign + " " + x.suggests);
                return <tr key={i}><td className="lbl">{e.area}</td><td>{e.detail}</td><td className="text-sec-red">{f ? <>Positive: {f.sign} → <b>{f.suggests}</b>{f.lr ? ` (LR ${f.lr})` : ""}</> : null}</td></tr>; })}
            </tbody></table>
          </Sec>
        </div>
        <div className="flex flex-col gap-[2mm] min-h-0">
          <Sec n="4" title="Risk Factors (Ask Specifically)" color="purple">
            {p.riskFactors?.map((r, i) => <p key={i} className="mb-[0.6mm]"><b className="text-navy">{r.group}:</b> {r.detail}</p>)}
          </Sec>
          <Sec n="6" title="Initial Investigations (GP / Same Day)" color="green">
            <table className="grid-t"><tbody>
              {p.investigations?.map((e, i) => <tr key={i}><td className="lbl">{e.test}</td><td>{e.detail}</td></tr>)}
            </tbody></table>
          </Sec>
        </div>
      </div>
      <div className="grid grid-cols-[2.1fr_1fr] gap-[2mm]">
        <Sec n="7" title={`Risk Stratification – ${p.riskTool?.name}`} color="purple">
          <table className="grid-t">
            <thead><tr>{p.riskTool?.columns?.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
            <tbody>{p.riskTool?.rows?.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={j === 0 ? "lbl" : ""}>{c}</td>)}</tr>)}</tbody>
          </table>
        </Sec>
        <Sec title="Score & Action" color="orange">
          {p.riskTool?.actions?.map((a, i) => <p key={i} className="mb-[0.6mm]"><b className="text-sec-red">{a.band}:</b> {a.action}</p>)}
        </Sec>
      </div>
      <Sec n="8" title="Lead-Up to Working Diagnosis – Decision Pathway" color="blue">
        <div className="flex items-stretch gap-[1mm]">
          {p.pathway?.map((s, i) => (
            <div key={i} className="flex flex-1 items-center gap-[1mm]">
              <div className="flex-1 rounded-[2mm] border-2 border-sec-orange bg-accent p-[1mm] text-center font-semibold">{s}</div>
              {i < p.pathway.length - 1 && <span className="font-bold text-sec-red">➜</span>}
            </div>
          ))}
        </div>
      </Sec>
    </FitSheet>
  );
}

export function SheetTwo({ p }: { p: Presentation }) {
  const d = p.differentials ?? { common: [], lessCommon: [], rare: [] };
  return (
    <FitSheet>
      <Header p={p} page={2} sub="Differential diagnosis, condition-specific treatment, doses, side effects, contraindications & monitoring" />
      <Sec title="A. Differential Diagnosis (with Likelihood)" color="blue">
        <div className="grid grid-cols-3 gap-[1.5mm]">
          {[["Common / Likely", d.common, "bg-sec-green"], ["Less Common", d.lessCommon, "bg-sec-orange"], ["Rarer – Must Not Miss", d.rare, "bg-sec-red"]].map(([t, list, bg]) => (
            <div key={t as string} className="rounded-[2mm] border">
              <div className={`pill rounded-b-none text-center text-primary-foreground ${bg}`}>{t as string}</div>
              <ul className="crosses p-[1mm]">{(list as string[])?.map((x, i) => <li key={i}><span>{x}</span></li>)}</ul>
            </div>
          ))}
        </div>
      </Sec>
      {(p.masquerades?.length || p.notToBeMissed?.length) ? (
        <div className="grid grid-cols-2 gap-[2mm]">
          <Sec title="Masquerades to Rule Out (Murtagh)" color="orange">
            <table className="grid-t"><tbody>{p.masquerades?.map((m, i) => <tr key={i}><td className="lbl">{m.masquerade}</td><td>{m.clue}</td></tr>)}</tbody></table>
          </Sec>
          <Sec title="Not To Be Missed – Actively Exclude" color="red">
            <table className="grid-t"><tbody>{p.notToBeMissed?.map((m, i) => <tr key={i}><td className="lbl">{m.condition}</td><td><b>{m.why}</b> · exclude with {m.ruleOut}</td></tr>)}</tbody></table>
          </Sec>
        </div>
      ) : null}
      <Sec title="B. Condition-Specific Management – Key Drugs, Doses, Side Effects, Contraindications & Monitoring" color="blue">
        <table className="grid-t">
          <thead><tr><th className="w-[14%]">Condition</th><th className="w-[30%]">Key Medicines & Adult Dose (Australia)</th><th>Common Side Effects</th><th>Contraindications / Cautions</th><th>Monitoring / Follow-Up</th></tr></thead>
          <tbody>{p.conditionMgmt?.map((c, i) => (
            <tr key={i}><td className="lbl">{c.condition}</td><td>{c.medicines}</td><td>{c.sideEffects}</td><td>{c.contraindications}</td><td>{c.monitoring}</td></tr>
          ))}</tbody>
        </table>
      </Sec>
      <div className="grid grid-cols-[1fr_1.25fr_1fr] gap-[2mm]">
        <Sec title="C. Chronic Prevention & Risk-Factor Management" color="green"><Ticks items={p.chronicPrevention} /></Sec>
        <Sec title="Follow-Up & Referral (Who Sees This?)" color="orange">
          <Ticks items={p.followUp} />
          <table className="grid-t mt-[1mm]"><tbody>{p.referral?.map((r, i) => <tr key={i}><td className="lbl">{r.specialist}</td><td>{r.when}</td></tr>)}</tbody></table>
        </Sec>
        <div className="flex flex-col gap-[2mm]">
          <Sec title="Patient Education" color="blue"><Ticks items={p.patientEducation} /></Sec>
          <Sec title="Key Safety-Netting (All Patients)" color="red"><Ticks items={p.safetyNet} /></Sec>
        </div>
      </div>
    </FitSheet>
  );
}

function FourBody({ p }: { p: Presentation }) {
  const f = p.positiveFindings;
  const nc = isNonClinical(p.number, p.presentation);
  if (!p.discriminators && !f) return null;
  const ecg = ["normal", ...(p.ecgPatterns ?? []).filter((k) => k !== "normal")];
  const signPics = findSignImagesFor((f?.exam ?? []).map((x) => `${x.sign} ${x.suggests}`));
  return (
    <>
      <div className="grid min-h-0 grid-cols-[1.35fr_1fr] gap-[2mm]">
        <div className="flex flex-col gap-[2mm] min-h-0">
          {!nc && (
          <Sec n="9" title="Discriminating Questions – Cascading Scrutiny" color="green">
            <table className="grid-t"><thead><tr><th>Possible cause</th><th>Focused history question</th><th>Positive answer ➜ inference</th><th>➜ Then probe / do</th></tr></thead>
              <tbody>{p.discriminators?.map((x, i) => <tr key={i}><td className="lbl">{x.cause}</td><td>{x.question}</td><td className="text-sec-red">{x.positive}</td><td>{x.followUp}</td></tr>)}</tbody></table>
          </Sec>
          )}
          <div className="grid grid-cols-2 gap-[2mm]">
            <Sec n="10" title="Positive Exam Findings" color="teal">
              <table className="grid-t"><thead><tr><th>Positive finding</th><th>Inference</th>{f?.exam?.some((x) => x.sn || x.sp || x.lr) && <th>Sn/Sp/LR</th>}</tr></thead><tbody>{f?.exam?.map((x, i) => <tr key={i}><td className="lbl">{x.sign}</td><td>{x.suggests}</td>{(x.sn || x.sp || x.lr) && <td className="whitespace-nowrap text-[0.72em]">{[x.sn, x.sp, x.lr].filter(Boolean).join(" · ")}</td>}</tr>)}</tbody></table>
            </Sec>
            <Sec n="11" title="Positive Bloods / Pathology" color="purple">
              <table className="grid-t"><tbody>{f?.bloods?.map((x, i) => <tr key={i}><td className="lbl">{x.test}</td><td><b>{x.result}</b> – {x.suggests}</td></tr>)}</tbody></table>
            </Sec>
          </div>
        </div>
        <div className="flex flex-col gap-[2mm] min-h-0">
          {needsEcg(p.number, p.presentation) && <Sec n="12" title="ECG – Normal vs Abnormal" color="red">
            <div className="grid grid-cols-2 gap-[1mm]">{ecg.map((k) => <EcgStrip key={k} kind={k} />)}</div>
            <table className="grid-t mt-[1mm]"><tbody>{f?.ecg?.map((x, i) => <tr key={i}><td className="lbl">{x.finding}</td><td>{x.suggests}</td></tr>)}</tbody></table>
          </Sec>}
          {f?.imaging && <Sec title="Imaging Signs" color="blue">
            <table className="grid-t"><tbody>{f.imaging.map((x, i) => <tr key={i}><td className="lbl">{x.modality}</td><td><b>{x.finding}</b> – {x.suggests}</td>{(x.sn || x.sp || x.lr) && <td className="whitespace-nowrap text-[0.72em]">{[x.sn, x.sp, x.lr].filter(Boolean).join(" · ")}</td>}</tr>)}</tbody></table>
          </Sec>}
          <Sec title="Home Remedies · Home Care · Procedures" color="orange">
            <p className="font-bold text-navy">Home remedies / self-care</p><Ticks items={p.homeRemedies ?? []} />
            <p className="font-bold text-navy">Home care & monitoring</p><Ticks items={p.homeCare ?? []} />
            <table className="grid-t mt-[0.5mm]"><tbody>{p.procedures?.map((x, i) => <tr key={i}><td className="lbl">{x.procedure}</td><td>{x.indication}</td></tr>)}</tbody></table>
          </Sec>
        </div>
      </div>
      {signPics.length > 0 && (
        <Sec title="Physical Signs – What You Are Looking For (illustrative)" color="teal">
          <div className="flex flex-wrap gap-[1.5mm]">
            {signPics.map((s) => (
              <figure key={s.src} className="w-[46mm]">
                <img src={s.src} alt={s.sign} loading="lazy" width={928} height={720} className="h-[20mm] w-full rounded-[1.5mm] border object-cover" />
                <figcaption className="text-[5.5pt] leading-[1.15]">{s.caption}</figcaption>
              </figure>
            ))}
          </div>
        </Sec>
      )}
      {p.drugSexHistory?.length ? (
        <Sec title="Sensitive History – Ask Where Relevant (drugs &amp; sexual activity)" color="purple">
          <table className="grid-t"><tbody>{p.drugSexHistory.map((x, i) => <tr key={i}><td className="lbl">{x.topic}</td><td>{x.ask}</td></tr>)}</tbody></table>
        </Sec>
      ) : null}
    </>
  );
}

export function SheetFour({ p }: { p: Presentation }) {
  if (!p.discriminators && !p.positiveFindings) return null;
  if (!needsEcg(p.number, p.presentation)) return null;
  const nc = isNonClinical(p.number, p.presentation);
  return (
    <FitSheet>
      <Header p={p} page={4} sub={nc ? "Positive findings, home care and GP domains" : "Discriminating history cascade, positive findings (exam · ECG · bloods · imaging), illustrations & home / procedural care"} />
      <FourBody p={p} />
    </FitSheet>
  );
}

export function SheetThree({ p }: { p: Presentation }) {
  return (
    <FitSheet>
      <Header p={p} page={3} sub="Detailed drug reference – doses, side effects, interactions, monitoring, PBS · Follow-up & referral" />
      <Sec title="D. Key Drug Reference – Doses, Side Effects, Contraindications, Interactions & Monitoring" color="purple">
        <table className="grid-t text-[0.88em] leading-[1.15]">
          <thead><tr><th>Drug (Class)</th><th>Indication</th><th className="w-[17%]">Dose (Adult)</th><th>Side Effects</th><th>Contraindications</th><th className="w-[17%]">Key Interactions</th><th>Monitoring</th><th>PBS / Schedule</th></tr></thead>
          <tbody>{p.drugs?.map((x, i) => (
            <tr key={i}><td className="lbl">{x.drug}<div className="font-normal text-muted-foreground">{x.class}</div></td><td>{x.indication}</td><td>{x.dose}</td><td>{x.sideEffects}</td><td>{x.contraindications}</td><td>{x.interactions}</td><td>{x.monitoring}</td><td>{x.pbs}</td></tr>
          ))}</tbody>
        </table>
      </Sec>
      <div className="grid grid-cols-[1fr_1.2fr_1fr] gap-[2mm]">
        <Sec title="⚠ High-Risk Interactions" color="red"><Ticks items={p.interactionAlerts} cross /></Sec>
        <Sec title="Special Populations" color="teal">
          {p.specialPopulations?.map((s, i) => <p key={i} className="mb-[0.5mm]"><b className="text-navy">{s.group}:</b> {s.advice}</p>)}
        </Sec>
        <Sec title="Key Take-Home Points" color="green"><Ticks items={p.takeHome} /></Sec>
      </div>
      {!needsEcg(p.number, p.presentation) && <FourBody p={p} />}
      <ConsultDomains p={p} />
      <p className="text-[6pt] text-muted-foreground"><b>References:</b> {p.references?.join(" · ")}</p>
      <p className="text-center text-[6pt] text-muted-foreground">Clinical reference only – verify doses against current Therapeutic Guidelines, AMH and product information before prescribing.</p>
    </FitSheet>
  );
}
