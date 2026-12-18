import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useHydrated } from "@tanstack/react-router";
import { clinicalMeaning, emptyColumns, effectiveChestHistory } from "@/lib/chestPainFormatting";
import type { Presentation } from "@/lib/presentations";
import { Sec, FitSheet, SheetTwo, SheetThree, SheetFour } from "./Sheets";
import { HX, ICE } from "@/lib/historyTemplate";
import { Points } from "./studio/Points";
import { DiagnosticAccuracy } from "./DiagnosticAccuracy";
import { accuracyValues } from "@/lib/diagnosticAccuracy";
import { EcgStrip, ECG_PATTERNS } from "./Ecg";
import { ecgKeys } from "@/lib/ecgResolve";
import { ZoomImage } from "./ZoomImage";
import { picturesFor, autoPicturesFor } from "@/lib/presentationPictures";
import { findSignImagesFor } from "@/lib/signs";
import { familyPattern } from "@/lib/gpAtlas";
import { useAllOverrides } from "@/lib/owner";

type HistoryItem = import("@/lib/chestPainFormatting").ChestHistoryItem;
type HistoryData = { chestPainHistory?: HistoryItem[]; template?: Presentation["template"] & { questionLinks?: { q: string; answers: { answer: string; pointsTo: string; why: string }[] }[] } };
const RELATED = [
  { number: 30, title: "Palpitations", history: "Rate, rhythm, onset, duration, triggers, syncope, chest pain, dyspnoea and cardiac history.", exam: "Pulse rate and rhythm, blood pressure, perfusion, signs of heart failure and thyroid features." },
  { number: 1986, title: "Dyspnoea", history: "Onset, progression, exertional limitation, orthopnoea, nocturnal breathlessness, cough, wheeze, fever, pleuritic pain and thromboembolic risks.", exam: "Work of breathing, oxygen saturation, respiratory rate, air entry, crackles, wheeze, jugular venous pressure, oedema and perfusion." },
  { number: 2777, title: "Syncope / presyncope", history: "Circumstances, posture, prodrome, exertion, palpitations, duration, recovery, seizure features, injury and family history of sudden death.", exam: "Vital signs, postural blood pressure when appropriate, pulse, cardiovascular and neurological examination, and injuries." },
  { number: 59, title: "Cough / haemoptysis", history: "Duration, sputum, blood volume, fever, weight loss, smoking, tuberculosis exposure, anticoagulants and pulmonary embolism or malignancy risks.", exam: "Respiratory effort, oxygenation, chest expansion, percussion, auscultation, lymph nodes and signs of deep vein thrombosis." },
  { number: 82, title: "Upper abdominal / epigastric pain", history: "Relation to meals, radiation to the back or chest, vomiting, reflux, bowel symptoms, alcohol, anti-inflammatory medicines and cardiac risk.", exam: "Vital signs, hydration, abdominal tenderness, guarding, distension, jaundice and cardiopulmonary examination where indicated." },
] as const;
const NAV = [["Overview", "overview"], ["Triage", "1A"], ["History", "2A"], ["Examination", "3"], ["Investigations", "5"], ["Differentials", "11"], ["Treatment", "12"], ["Medicines", "14"], ["Follow-up", "17"], ["Safety net", "18"], ["GP domains", "domains"]] as const;

export function ChestPainPoints({ text }: { text?: string | undefined }) {
  if (!text) return null;
  return <Points text={clinicalMeaning(text)} />;
}
function Field({ name, children }: { name: string; children: ReactNode }) {
  return <div className="cp-field"><strong>{name}</strong><div>{children}</div></div>;
}
function History({ p }: { p: Presentation & HistoryData }) {
  const groups = effectiveChestHistory(p as Presentation & HistoryData & { template?: { historyQuestions?: {area?: string; q: string; why?: string}[] } });
  return <>
    <Sec n="2A" title="History & discriminating questions – open first, then clarify" color="green">
      <div className="cp-opening-questions">
        <strong>Begin with the patient's own account</strong>
        <ul><li>What brings you in to see us today?</li><li>Can you tell me more about what has been happening?</li><li>When did it start? How has it changed since then?</li></ul>
      </div>
      <p className="cp-note">Let the patient describe the discomfort before offering examples. Use the focused prompts below to clarify their account, not as a compulsory yes/no checklist.</p>
      <div className="cp-history-groups">{groups.map(h => <article className="cp-history-item" key={h.area}>
        <h4>{h.area}</h4><p className="cp-question">“{h.question}”</p>
        <div className="cp-history-meaning">
          <Field name="Clinical significance"><ChestPainPoints text={h.meaning} /></Field>
          <Field name="Absence / limitations"><ChestPainPoints text={h.limitations} /></Field>
          <Field name="Alternative clues / next prompts"><ChestPainPoints text={h.alternatives} /></Field>
        </div>
        <details className="cp-source-detail"><summary>Focused clarification and diagnostic cues</summary>
          {h.original.map(i => p.history?.items[i]).filter(x => !!x).map(x => <p key={x.question}>{x.question}</p>)}
          {h.discriminators.map(i => p.discriminators?.[i]).filter(x => !!x).map(x => <div key={x.cause}><strong>{x.cause}</strong><p>{x.question}</p><ChestPainPoints text={x.positive}/><Field name="Next clinical action"><ChestPainPoints text={x.followUp}/></Field></div>)}
          {h.links.map(i => p.template?.questionLinks?.[i]).filter(x => !!x).map(x => <div key={x.q}><p>{x.q}</p><ul>{x.answers.map(a => <li key={a.pointsTo}><strong>{clinicalMeaning(a.answer) === "Yes" ? a.pointsTo : clinicalMeaning(a.answer)}</strong> → {a.pointsTo}. {a.why}</li>)}</ul></div>)}
        </details>
      </article>)}</div>
      <details className="cp-source-detail"><summary>Patient concerns, impact and consultation goals</summary><ul><li>What concerns you most about it?</li><li>How is it affecting your everyday life?</li><li>What do you think may be causing it?</li><li>What were you hoping we could achieve today?</li></ul></details>
    </Sec>
    <Sec n="2B" title="Other histories – background, medicines, family, social, occupational and ICE" color="teal">
      <p className="cp-note">Explore the relevant background without delaying emergency care. Clarify details rather than requiring a “yes” answer.</p>
      <h4>Risk factors to ask specifically</h4><div className="cp-card-grid">{p.riskFactors?.map(r => <Field key={r.group} name={r.group}><ChestPainPoints text={r.detail}/></Field>)}</div>
      <div className="cp-card-grid">{HX.map(g => <article className="cp-background" key={g.key}><h4>{g.title}</h4>{g.rows.map(([q,a]) => <div key={q}><p className="cp-question">{q}</p><ChestPainPoints text={a}/></div>)}</article>)}</div>
      {p.drugSexHistory?.length ? <><h4>Sensitive history – drugs, hormonal treatment and sexual medicines</h4><div className="cp-card-grid">{p.drugSexHistory.map(r => <Field key={r.topic} name={r.topic}><p>{r.ask}</p></Field>)}</div></> : null}
      <h4>Ideas, concerns, expectations and closing</h4><div className="cp-card-grid">{ICE.map(([q,a]) => <Field key={q} name={q}><ChestPainPoints text={a}/></Field>)}</div>
      {p.closingQuestions?.map(q => <p key={q}>{q}</p>)}
    </Sec>
  </>;
}
function Examination({ p }: { p: Presentation }) {
  const f = p.positiveFindings;
  const overrides = useAllOverrides("plate-link");
  const removed = new Set((overrides.data ?? []).filter(o => o.deleted).map(o => o.key));
  const signPics = [...picturesFor(p.number), ...autoPicturesFor(p.number, removed, "examination"), ...findSignImagesFor((f?.exam ?? []).map(x => `${x.sign} ${x.suggests}`))];
  const invPics = autoPicturesFor(p.number, removed, "investigations");
  // Authored chest pain links: general, cardiovascular, respiratory, chest wall, vascular.
  const findingIndices = [[0,1], [2], [4], [3], []];
  const ecg = ecgKeys(p.ecgPatterns as unknown[] | undefined, ECG_PATTERNS);
  return <FitSheet>
    <Sec n="3" title="Focused Examination – technique, positive finding and significance" color="teal">
      <div className="cp-card-grid">{p.examination?.map((e,i) => <article className="cp-exam-item" key={e.area}><h4>{e.area}</h4>
        <Field name="What to examine"><ChestPainPoints text={e.detail}/></Field>
        {(findingIndices[i] ?? []).map(j => f?.exam[j]).filter(x => !!x).map(x => <Field key={x.sign} name="Positive finding → diagnosis suggested"><p><strong>{x.sign}</strong> → {x.suggests}</p></Field>)}
        <Field name="Limitations">{i === 3 ? "Reproducible tenderness supports chest wall pain but does not exclude acute coronary syndrome." : i === 4 || i === 0 ? "Normal pulses or an apparently stable examination do not exclude an acute aortic syndrome or acute coronary syndrome." : "Interpret the finding with the history, vital signs and investigations; an absent sign does not independently exclude serious disease."}</Field>
      </article>)}</div>
    </Sec>
    <Sec n="4" title="Positive Exam Signs – diagnostic significance and sourced accuracy" color="teal">
      <p className="cp-note">The original findings are retained. Numerical accuracy is displayed only where an individual study source is supplied.</p>
      <div className="cp-card-grid">{f?.exam.map(x => <article className="cp-exam-item" key={x.sign}><h4>{x.sign}</h4><p>{x.suggests}</p>{accuracyValues(x).length ? <DiagnosticAccuracy claim={x}/> : null}</article>)}</div>
    </Sec>
    {signPics.length ? <Sec title="Physical Signs – What You Are Looking For" color="teal"><div className="cp-card-grid">{signPics.map((s,i) => <ZoomImage key={`${s.src}-${i}`} src={s.src} alt={s.sign} caption={s.caption}/>)}</div></Sec> : null}
    <Sec n="5" title="Investigations (GP / Same Day)" color="green"><div className="cp-card-grid">{p.investigations?.map(e => <article key={e.test} className="cp-exam-item"><h4>{e.test}</h4><Field name="Why / when"><ChestPainPoints text={e.detail}/></Field>{e.positive && <Field name="Possible positive → meaning"><ChestPainPoints text={e.positive}/></Field>}</article>)}</div>{familyPattern(p.presentation)?.tests.length ? <Field name="Choose / avoid"><ul>{familyPattern(p.presentation)?.tests.map(t => <li key={t}>{t}</li>)}</ul></Field> : null}</Sec>
    {invPics.length ? <Sec title="Imaging – What It Looks Like" color="green"><div className="cp-card-grid">{invPics.map((s,i) => <ZoomImage key={`${s.src}-${i}`} src={s.src} alt={s.sign} caption={s.caption}/>)}</div></Sec> : null}
    <Sec n="6" title="Pathology – positive results" color="purple"><div className="cp-card-grid">{f?.bloods.map(x => <Field name={x.test} key={x.test}><p><strong>{x.result}</strong> → {x.suggests}</p></Field>)}</div></Sec>
    <Sec n="7" title="Imaging – positive signs" color="blue"><div className="cp-card-grid">{f?.imaging?.map(x => <Field name={x.modality} key={x.modality}><p><strong>{x.finding}</strong> → {x.suggests}</p>{accuracyValues(x).length ? <DiagnosticAccuracy claim={x}/> : null}</Field>)}</div></Sec>
    <Sec n="8" title="ECG – Normal vs Abnormal" color="blue"><div className="cp-card-grid">{ecg.map(k => <EcgStrip key={k} kind={k}/>)}</div>
      <div className="cp-card-grid">{f?.ecg?.map((x,i) => { const finding = x.finding ?? (x as unknown as { pattern?: string }).pattern; return <Field key={i} name={finding ?? "ECG finding"}><ChestPainPoints text={x.suggests}/></Field>; })}</div>
      <p className="cp-clinical-caution"><strong>Interpretation caution:</strong> The original threshold wording above is retained for comparison, not newly validated. Use the current Australian guideline's lead-, age- and sex-specific criteria; a normal initial ECG does not exclude acute coronary syndrome.</p>
    </Sec>
    <Sec n="9" title={`Risk Stratification – ${p.riskTool.name}`} color="purple"><table className="grid-t"><thead><tr>{p.riskTool.columns.map(c => <th key={c}>{c}</th>)}</tr></thead><tbody>{p.riskTool.rows.map((row,i) => <tr key={i}>{row.map((c,j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></Sec>
    <Sec title="Score & Action" color="orange"><div className="cp-card-grid">{p.riskTool.actions.map(a => <Field name={a.band} key={a.band}><ChestPainPoints text={a.action}/></Field>)}</div><p className="cp-clinical-caution">A HEART score is not a stand-alone GP discharge rule. Use it within an appropriate hospital assessment pathway, not instead of urgent transfer for suspected acute coronary syndrome.</p></Sec>
    <Sec n="10" title="Lead-Up to Working Diagnosis – Decision Pathway" color="blue"><ol className="cp-pathway">{p.pathway.map((s,i) => <li key={s}><span>{i+1}</span><ChestPainPoints text={s}/></li>)}</ol></Sec>
  </FitSheet>;
}

export function ChestPainSheet({ p }: { p: Presentation }) {
  const root = useRef<HTMLDivElement>(null);
  const hydrated = useHydrated();
  const [active, setActive] = useState("overview");
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // Presentation-only labels; clinical text never decides its own destination.
    const prepare = () => {
      for (const table of el.querySelectorAll<HTMLTableElement>("table")) {
        const headers = Array.from(table.querySelectorAll("thead th")).map(h => h.textContent ?? "");
        const rows = Array.from(table.querySelectorAll<HTMLTableRowElement>("tbody > tr"));
        for (const row of rows) { let column = 0; Array.from(row.cells).forEach(cell => { if (headers[column]) cell.dataset["columnLabel"] = cell.colSpan > 1 ? "Management details" : headers[column]; column += cell.colSpan; }); }
        const empty = rows.some(r => Array.from(r.cells).some(c => c.colSpan > 1)) ? [] : emptyColumns(rows.map(r => Array.from(r.cells).map(c => c.textContent ?? "")), headers.length);
        for (const i of empty) { table.querySelectorAll(`tr > :nth-child(${i+1})`).forEach(cell => cell.setAttribute("data-empty-column", "true")); }
        if (headers.length >= 5) table.dataset["wideTable"] = "true";
      }
    };
    prepare();
    const mutation = new MutationObserver(prepare);
    mutation.observe(el, {childList:true, subtree:true});
    const observed = Array.from(el.querySelectorAll<HTMLElement>("[data-step], [data-cp-anchor]"));
    const observer = new IntersectionObserver(entries => { for (const e of entries) if (e.isIntersecting) { const node = e.target as HTMLElement; const key = node.dataset["cpAnchor"] ?? node.dataset["step"]; if (NAV.some(([,v]) => v === key)) setActive(key!); } }, {rootMargin:"-12% 0px -72% 0px"});
    observed.forEach(n => observer.observe(n));
    return () => { observer.disconnect(); mutation.disconnect(); };
  }, [p]);
  const jump = (key: string) => {
    const node = root.current?.querySelector<HTMLElement>(`[data-step="${key}"], [data-cp-anchor="${key}"]`);
    const toggle = node?.querySelector<HTMLButtonElement>("[data-step-toggle]");
    if (toggle?.getAttribute("aria-expanded") === "false") toggle.click();
    node?.scrollIntoView({block:"start", behavior: "instant"});
    toggle?.focus({preventScroll:true}); setActive(key);
  };
  return <div ref={root} className="chest-pain-reference" data-testid="chest-pain-reference" data-no-picture-tools={hydrated ? undefined : ""}>
    <header className="cp-title" data-cp-anchor="overview"><p>GP ATLAS · CARDIOVASCULAR · P1</p><h1>I have chest pain</h1><p>{p.subtitle}</p><details><summary>Consultation orientation and alternative patient wording</summary><p>General practice / urgent care / telehealth · Clinical presentation</p><p>“Doctor, I have chest pain.” · “It really hurts – chest pain.” · “I can't get comfortable because of this chest pain.” · “Doctor, I have pain in…”</p></details></header>
    <nav className="cp-navigation no-print" aria-label="Chest pain sections">{NAV.map(([name,key]) => <button key={key} onClick={() => jump(key)} aria-current={active === key ? "location" : undefined}>{name}</button>)}</nav>
    <FitSheet>
      <Sec title="Key Objectives (GP)" color="blue"><ul className="cp-objectives">{p.objectives.map(o => <li key={o}>{o}</li>)}</ul></Sec>
      <p className="cp-clinical-caution"><strong>First decision – well or unwell?</strong> Unwell / unstable → ABCDE, immediate management and escalation. Well / stable → focused assessment; reassess if anything changes. A normal initial ECG does not exclude acute coronary syndrome. Do not delay emergency transfer for investigations.</p>
      <div className="cp-triage"><Sec n="1A" title="Patient Looks Well / Stable" color="green"><p>Go to Step 2A for complete focused history. Re-check if anything changes.</p><button className="cp-action" onClick={() => jump("2A")}>Continue to focused history</button></Sec>
        <Sec n="1B" title="Patient Looks Unwell / Unstable → Start ABCDE" color="red"><p><strong>Call for help / 000.</strong> Follow the relevant emergency pathway for oxygen, access, monitoring and transfer.</p><ul>{p.triage.abcde.map(t => <li key={t.letter}><strong>{t.letter} · {t.label}:</strong> {t.detail}</li>)}</ul><h4>000 / transfer if ANY:</h4><ul>{p.triage.call000.map(t => <li key={t}>{t}</li>)}</ul></Sec></div>
      <History p={p as Presentation & HistoryData}/>
    </FitSheet>
    <Examination p={p}/><SheetTwo p={p}/><SheetThree p={p}/><SheetFour p={p}/>
    <section className="cp-related" aria-label="Other similar clinical presentations"><h2>Other similar clinical presentations</h2><p>These existing sheets have their own focused assessment. They follow the complete chest pain reference.</p><div className="cp-card-grid">{RELATED.map(r => <article key={r.number}><h3><Link to="/p/$num" params={{num:String(r.number)}}>{r.title} →</Link></h3><Field name="Focused history">{r.history}</Field><Field name="Focused examination">{r.exam}</Field><p>Open the existing sheet for diagnostic cues, investigations, management and red flags.</p></article>)}</div></section>
    <aside className="cp-reference-note"><strong>Clinical education/reference only.</strong> The original clinical material and medication details are retained; this layout update is not a complete clinical validation. Verify prescribing against current Australian references and individual assessment.</aside>
  </div>;
}
