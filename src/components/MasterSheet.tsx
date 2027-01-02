import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useHydrated } from "@tanstack/react-router";
import { clinicalMeaning, emptyColumns, effectiveChestHistory, type ChestHistoryItem } from "@/lib/chestPainFormatting";
import { DeviceBrand } from "./DeviceBrand";
import { AGENDA_QUESTION, CLOSING_CONCERN, TELL_ME_MORE } from "@/lib/complaintQuestions";
import { workKind, workHistory, workExamination, workCertificate, workPlan, WORK_LINKS } from "@/lib/workInjury";
import { genericName, redesignFor, type Redesign, type HistoryAsk } from "@/lib/masterTemplate";
import { highlightClinical, termsFromNames } from "@/lib/clinicalHighlight";
import { CLINICAL_ICONS, historyIcon, systemIcons, investigationIcon } from "@/lib/clinicalIcons";
import type { Presentation } from "@/lib/presentations";
import { presentationChapters } from "@/lib/chapters";
import { complaintOf, otherWordings, patientWords } from "@/lib/sheetHeader";
import { Sec, FitSheet } from "./Sheets";
import { SheetBanner } from "./SheetBanner";
import { HX, ICE } from "@/lib/historyTemplate";
import { DiagnosticAccuracy } from "./DiagnosticAccuracy";
import { accuracyValues } from "@/lib/diagnosticAccuracy";
import { EcgStrip, ECG_PATTERNS } from "./Ecg";
import { ecgKeys } from "@/lib/ecgResolve";
import { ZoomImage } from "./ZoomImage";
import { picturesFor, autoPicturesFor, examFindingPlates, isApproachPoster } from "@/lib/presentationPictures";
import { findSignImagesFor } from "@/lib/signs";
import { familyPattern } from "@/lib/gpAtlas";
import { useAllOverrides } from "@/lib/owner";
import { Step11Matrix, buildRows } from "./Step11Matrix";
import { namedInStep11Only } from "@/lib/step13Named";
import { usePathophysiologyIndex, withPathophysiology } from "@/lib/step11Pathophysiology";
import { finishDiagnosticRows, completeDiagnosticRows, mergeManagement } from "@/lib/mergedManagement";
import { splitDdx } from "@/lib/ddxTiers";
import { TemplateDetails } from "./TemplateDetails";
import { ConsultDomains } from "./ConsultDomains";
import { splitInvestigations, ecgIndicated, STEP5_TITLE, STEP6_TITLE, STEP7_TITLE, STEP8_TITLE, STEP9_TITLE, FURTHER_SETTING_NOTE } from "@/lib/investigationSplit";
import { InvestigationRows, RiskAssessment } from "./Sheets";
import { ActionDisclosure } from "./ActionDisclosure";
import { Safety } from "./SafetyLines";
import { sameQuestion, isPurpose } from "@/lib/questionOverlap";
import { assessmentPathway } from "@/lib/assessmentPathway";

/**
 * Master presentation template (owner, 18 Dec 2026). Chest pain is the model sheet.
 * Every clinical sheet renders here: chest pain and asthma from hand-built `redesign` blocks, the rest from their own fields (redesignFor); see docs/templates/presentation-master-template.md.
 */
type Link5 = { q: string; answers: { answer: string; pointsTo: string; why: string }[] };
type Sheet = Presentation & { redesign?: Redesign; chestPainHistory?: ChestHistoryItem[]; shortTitle?: string };
const chapterOf = new Map(presentationChapters.flatMap((c) => c.items.map((i) => [i.n, { name: c.name, seq: i.seq }] as const)));
const NAV = [["Overview", "overview"], ["Triage", "1A"], ["History", "2A"], ["Examination", "3"], ["Office tests", "5"], ["Risk assessment", "6"], ["Further tests", "7"], ["Pathology", "8"], ["Imaging", "9"], ["Diagnosis & management", "11"], ["Home care", "12"], ["Medicines", "13"], ["Follow-up", "16"], ["Safety net", "17"], ["Domains", "domains"]] as const;

function Field({ name, children, tone }: { name: string; children: ReactNode; tone?: "limit" | "ask" }) {
  return <div className="cp-field" data-tone={tone}><strong>{name}</strong><div>{children}</div></div>;
}
const Bullets = ({ items, className = "" }: { items?: string[] | undefined; className?: string }) => items?.length ? <ul className={`cp-list ${className}`}>{items.map((t, i) => <li key={`${i}-${t}`}>{t}</li>)}</ul> : null;
const Icons = ({ of }: { of: string }) => <>{systemIcons(of).map((I, i) => <I key={i} aria-hidden="true" className="cp-sys" />)}</>;
const TestIcon = ({ of }: { of: string }) => { const I = investigationIcon(of); return <I aria-hidden="true" className="cp-sys" />; };
const Flagged = () => <CLINICAL_ICONS.redFlag aria-label="Red flag – not to be missed" className="cp-flag" />;
/** Device-form products keep their recognised name (owner, 20 Dec 2026): inhalers, implants, injection devices, monitoring systems. */
const isDeviceProduct = (s: string) => /(?<![A-Za-z])(?:SABA|SAMA|ICS|LABA|LAMA|inhal\w*|device|implant\w*|autoinjector|auto-injector|pen injector|intrauterine|nebulis\w*|spacer|patch|glucose monitor\w*)(?![A-Za-z])/i.test(s);
const ECG_VALUE = /((?:>=|<=|≥|≤|>|<)?\s?\d+(?:\.\d+)?(?:[–-]\d+(?:\.\d+)?)?\s?(?:mm|ms|mV)\b)/;
/** ECG measurements in red; wording unchanged. */
const EcgValues = ({ text }: { text: string }) => <>{text.split(ECG_VALUE).map((t, i) => i % 2 ? <span key={i} className="cp-ecg-abn" data-nohl="">{t}</span> : t)}</>;
const Sub = ({ icon, children }: { icon: keyof typeof CLINICAL_ICONS; children: ReactNode }) => { const I = CLINICAL_ICONS[icon]; return <h4 className="cp-sub"><I aria-hidden="true" />{children}</h4>; };

function History({ p, r }: { p: Sheet; r: Redesign }) {
  const rows = effectiveChestHistory(p as Parameters<typeof effectiveChestHistory>[0]);
  const areas = new Map(rows.map((h) => [h.area, h]));
  const links = (p.template as { questionLinks?: Link5[] } | undefined)?.questionLinks;
  let n = 4;
  // Owner (2 Jan 2027): no repeats and no separate clarification heading; each question carries "If yes" (possible cause) and, where the sheet states it, "If no".
  const isNo = (t: string) => /^(?:no\b|none\b|absent\b|negative\b|not\b)/i.test(t.trim());
  const extra: { q: string; yes: string[]; no: string[]; same?: string[] }[] = r.derived ? [
    ...(p.discriminators ?? []).filter((d) => d.question?.trim()).map((d) => ({ q: d.question, yes: [`${d.cause}${d.positive ? ` — ${d.positive}` : ""}${d.followUp ? ` → then ask: ${d.followUp}` : ""}`], no: [] as string[] })),
    ...(links ?? []).filter((l) => l.q?.trim()).map((l) => ({ q: l.q, yes: l.answers.filter((a) => !isNo(a.answer)).map((a) => `${l.answers.length > 1 || !/^yes\b/i.test(a.answer.trim()) ? `${a.answer}: ` : ""}${a.pointsTo}${a.why ? ` — ${a.why}` : ""}`), no: l.answers.filter((a) => isNo(a.answer)).map((a) => `${a.pointsTo}${a.why ? ` — ${a.why}` : ""}`) })),
  ] : [];
  const shown = r.history.flatMap((g) => g.items.map((item) => item.q ?? (item.idx !== undefined ? rows[item.idx]?.question : item.area ? areas.get(item.area)?.question : "") ?? ""));
  const attached = new Map<string, typeof extra>();
  const standalone: typeof extra = [];
  for (const e of extra) {
    const home = shown.find((q) => q && sameQuestion(q, e.q)) ?? standalone.find((x) => sameQuestion(x.q, e.q))?.q;
    const twin = standalone.find((x) => x.q === home);
    if (twin) { twin.same = [...(twin.same ?? []), e.q]; twin.yes.push(...e.yes.filter((y) => !twin.yes.includes(y))); twin.no.push(...e.no.filter((y) => !twin.no.includes(y))); }
    else if (home) attached.set(home, [...(attached.get(home) ?? []), e]);
    else standalone.push({ ...e, yes: [...e.yes], no: [...e.no] });
  }
  const YesNo = ({ yes, no }: { yes: string[]; no: string[] }) => <>
    {yes.length ? <p className="cp-yes"><b>If yes:</b> {yes.length === 1 ? yes[0] : <span className="cp-yn-list">{yes.map((y) => <span key={y}>{y}</span>)}</span>}</p> : null}
    {no.length ? <p className="cp-no"><b>If no:</b> {no.length === 1 ? no[0] : <span className="cp-yn-list">{no.map((y) => <span key={y}>{y}</span>)}</span>}</p> : null}
  </>;
  const ask = (item: HistoryAsk & { no?: string[] }) => {
    const h = item.idx !== undefined ? rows[item.idx] : item.area ? areas.get(item.area) : undefined;
    const question = item.q ?? h?.question ?? "";
    const cues = h ? [...h.original.map((i) => p.history?.items[i]?.question), ...h.discriminators.map((i) => { const d = p.discriminators?.[i]; return d ? `${d.cause}: ${clinicalMeaning(d.positive)} → ${d.followUp}` : undefined; }), ...h.links.flatMap((i) => links?.[i]?.answers.map((a) => `${clinicalMeaning(a.answer)} → ${a.pointsTo}. ${a.why}`) ?? [])].filter((x): x is string => !!x) : [];
    const more = attached.get(question) ?? [];
    const reasons = [...(r.derived && h?.meaning ? [h.meaning] : []), ...(item.yes ?? [])];
    const why = reasons.filter((x) => isPurpose(x));
    const yes = [...reasons.filter((x) => !isPurpose(x)), ...more.flatMap((m) => m.yes)].filter((x, i, all) => x.trim() && all.indexOf(x) === i);
    const no = [...(item.no ?? []), ...more.flatMap((m) => m.no)].filter((x, i, all) => x.trim() && all.indexOf(x) === i);
    const same = [...(item.same ?? []), ...more.map((m) => m.q), ...more.flatMap((m) => m.same ?? [])].filter((x, i, all) => x.trim() && x !== question && all.indexOf(x) === i);
    const area = r.derived && h?.area && h.area !== "Focused history" ? h.area : "";
    const hasClarification = !!(item.clarify?.length || h || yes.length || no.length || same.length || area || why.length);
    n += 1;
    return <li className="cp-ask" key={`${n}-${question}`} data-has-clarification={hasClarification ? "" : undefined}>
      <p className="cp-question"><span className="cp-num">{n}</span>{question}</p>
      {hasClarification ? <div className="cp-clarify">
        {item.clarify?.length ? <ul className="cp-answers">{item.clarify.map(([a, c]) => <li key={a}><span className="cp-answer">{a}</span> → <span className="hl-condition" data-nohl="">{c}</span></li>)}</ul> : null}
        {h && !r.derived ? <>
          <p className="cp-yes"><b>If yes:</b> {h.meaning}</p>
          <p className="cp-no"><b>If no:</b> does not exclude — {h.limitations}</p>
          <p className="cp-also"><b>Also ask:</b> {h.alternatives}</p>
        </> : null}
        {area ? <p className="cp-prompt" data-nohl=""><b>{area}</b></p> : null}
        {why.length ? <p className="cp-why"><b>Why ask:</b> {why.join(" ")}</p> : null}
        <YesNo yes={yes} no={no} />
        {same.length ? <details className="cp-source-detail"><summary>Same question, other wording ({same.length})</summary><ul className="cp-list">{same.map((c) => <li key={c}>{c}</li>)}</ul></details> : null}
        {cues.length ? <details className="cp-source-detail"><summary>More diagnostic cues ({cues.length})</summary><ul className="cp-list">{cues.map((c) => <li key={c}>{c}</li>)}</ul></details> : null}
      </div> : null}
    </li>;
  };
  return <>
    <Sec n="2A" title={`Adaptive and focused history – ${r.framework}`} color="green">
      {r.derived && p.history?.mnemonic && p.history.mnemonic !== r.framework ? <details className="cp-prompt"><summary>Earlier source mnemonic (not applied to this topic)</summary><p>{p.history.mnemonic}</p></details> : null}
      <ol className="cp-opening">
        <li><p className="cp-question"><span className="cp-num">1</span>What brings you in today?</p><p className="cp-reply"><b>Patient:</b> “{r.patientReply}”</p></li>
        <li><p className="cp-question"><span className="cp-num">2</span>{TELL_ME_MORE}</p></li>
        <li><p className="cp-question"><span className="cp-num">3</span>{AGENDA_QUESTION}</p></li>
        
      </ol>
      {r.history.map((g) => <section className="cp-history-group" key={g.group}><h4 className="cp-group-h">{g.group === "Original focused respiratory questions" ? "Additional respiratory questions" : g.group}</h4><ol className="cp-asks">{g.items.map(ask)}</ol></section>)}
      {standalone.length ? <section className="cp-history-group" data-testid="discriminating-questions"><h4 className="cp-group-h">Discriminating questions</h4><ol className="cp-asks">{standalone.map(ask)}</ol></section> : null}
      {r.derived && (standalone.length || attached.size) ? <p className="cp-prompt">A “no” answer makes the linked cause less likely but does not exclude it unless the line says so.</p> : null}
      {(r.actionCard || r.derived) && (p.openingQuestions?.length || (!r.derived && p.discriminators?.length)) ? <details className="cp-source-detail"><summary>Additional questions</summary>
        {(p.openingQuestions as unknown as (string | { patientSays: string; ask: string; pointsTo: string })[] | undefined)?.map((x, i) => typeof x === "string" ? <p className="cp-question" key={i}>{x}</p> : <div className="cp-field" key={i}><strong>“{x.patientSays}”</strong><p>{x.ask}</p><p className="cp-prompt">{x.pointsTo}</p></div>)}
        {r.derived ? null : p.discriminators?.map((x, i) => <div className="cp-field" key={i}><strong>{x.cause}</strong><p>{x.question}</p><p className="cp-positive-finding" data-nohl="">{x.positive}</p><p>{x.followUp}</p></div>)}
      </details> : null}
      <p className="cp-question cp-history-close">{CLOSING_CONCERN}</p>
    </Sec>
    <Sec n="2B" title="Risk factors and other histories" color="teal" className="cp-step2b">
      {p.riskFactors?.length ? <><Sub icon="riskFactors">Risk factors to ask about</Sub>
      <ul className="cp-list cp-two">{p.riskFactors.map((x, i) => <li key={`${x.group}-${i}`}><b>{x.group}:</b> {x.detail}</li>)}</ul></> : null}
      <Sub icon="history">Other histories</Sub>
      <div className="cp-histories">{HX.map((g) => { const I = historyIcon(g.title); return <section key={g.key}><h5><I aria-hidden="true" />{g.title}</h5><ol className="cp-hx" start={n + 1}>{g.rows.map(([q, a]) => { n += 1; return <li key={q} value={n}>{g.key === "ros" ? <Icons of={`${q} ${a}`} /> : null}{q}<span className="cp-prompt">{a}</span></li>; })}</ol></section>; })}</div>
      {p.drugSexHistory?.length ? <><Sub icon="medicines">Medicines, substances and hormonal treatment</Sub><ol className="cp-hx cp-two" start={n + 1}>{(p.drugSexHistory as { topic: string; ask: string; why?: string }[]).map((x) => { n += 1; return <li key={x.topic} value={n}><b>{x.topic}:</b> {x.ask}<span className="cp-prompt">{x.why}</span></li>; })}</ol></> : null}
      <Sub icon="clarification">Ideas, concerns and expectations</Sub>
      <ol className="cp-hx cp-two" start={n + 1}>{ICE.map(([q, a]) => { n += 1; return <li key={q} value={n}>{q}<span className="cp-prompt">{a}</span></li>; })}</ol>
      {(p.closingQuestions as unknown as (string | { patientSays: string; ask: string; pointsTo: string })[] | undefined)?.length ? <ul className="cp-list">{(p.closingQuestions as unknown as (string | { patientSays: string; ask: string; pointsTo: string })[]).map((x, i) => typeof x === "string" ? <li key={i}>{x}</li> : <li key={i}><b>“{x.patientSays}”</b> {x.ask} <span className="cp-prompt">{x.pointsTo}</span></li>)}</ul> : null}
    </Sec>
  </>;
}

function Examination({ p, r }: { p: Sheet; r: Redesign }) {
  const pathway = assessmentPathway(p);
  const f = p.positiveFindings;
  const overrides = useAllOverrides("plate-link");
  const removed = new Set((overrides.data ?? []).filter((o) => o.deleted).map((o) => o.key));
  const plates = examFindingPlates(p.number);
  const allSign = [...picturesFor(p.number), ...autoPicturesFor(p.number, removed, "examination"), ...findSignImagesFor((f?.exam ?? []).map((x) => `${x.sign} ${x.suggests}`))];
  // Owner (24 Dec 2026): no posters on presentation sheets, so approach posters are no longer shown anywhere on the sheet.
  const approachPics: typeof allSign = [];
  const signPics = [...plates, ...allSign.filter((x) => !isApproachPoster(x.sign))];
  const invPics = autoPicturesFor(p.number, removed, "investigations");
  const ecg = ecgKeys(p.ecgPatterns as unknown[] | undefined, ECG_PATTERNS);
  const { office, further, assessments } = splitInvestigations(p.investigations);
  const linked = !!(r.examLinks || r.examLimits);
  // A finding is tied to an examination row only by an explicit index in the sheet, never by matching words.
  const ownFinding = (e: { findingIndex?: number }) => e.findingIndex === undefined ? undefined : f?.exam?.[e.findingIndex];
  const anyOwn = !linked && !!p.examination?.some((e) => ownFinding(e));
  const signAccuracy = !!f?.exam?.some((x) => accuracyValues(x).length || x.context);
  return <FitSheet>
    {p.examination?.length ? <Sec n="3" title={linked || anyOwn ? "Focused examination – what to examine, positive finding, what it suggests" : "Focused examination – what to examine"} color="teal">
      <table className="grid-t cp-table" data-v2=""><thead><tr><th>Area</th><th>What to examine</th>{linked || anyOwn ? <th>Positive finding → suggests</th> : null}{linked ? <th>Limitations</th> : null}</tr></thead>
        <tbody>{p.examination.map((e, i) => <tr key={`${e.area}-${i}`}><td className="lbl" data-label="Area"><Icons of={e.area} />{e.area}</td><td data-label="What to examine">{e.detail}</td>
          {linked ? <td data-label="Positive finding → suggests">{(r.examLinks?.[i] ?? []).map((j) => f?.exam[j]).filter((x) => !!x).map((x) => <p key={x.sign}><span className="cp-positive-finding" data-nohl="">{x.sign}</span> → {x.suggests}</p>)}</td> : anyOwn ? <td data-label="Positive finding → suggests">{ownFinding(e) ? <p><span className="cp-positive-finding" data-nohl="">{ownFinding(e)!.sign}</span> → {ownFinding(e)!.suggests}</p> : null}</td> : null}
          {linked ? <td data-label="Limitations" className="cp-limit">{r.examLimits?.[i]}</td> : null}</tr>)}</tbody></table>
    </Sec> : null}
    {p.lesionMnemonics?.length ? <Sec title="Describe the lesion – mnemonics" color="teal"><div className="cp-card-grid">{p.lesionMnemonics.map((m) => <table key={m.name} className="grid-t cp-table" data-v2=""><thead><tr><th colSpan={3}>{m.name}</th></tr></thead><tbody>{m.items.map(([a, b, c], i) => <tr key={i}><td className="lbl">{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody></table>)}</div></Sec> : null}
    {f?.exam?.length ? <Sec n="4" title="Positive examination signs – significance" color="teal">
      <table className="grid-t cp-table" data-v2=""><thead><tr><th>Positive sign</th><th>Suggests</th>{signAccuracy ? <th>Accuracy</th> : null}</tr></thead>
        <tbody>{f.exam.map((x, i) => <tr key={`${x.sign}-${i}`}><td className="lbl" data-label="Positive sign"><span className="cp-positive-finding" data-nohl="">{x.sign}</span></td><td data-label="Suggests">{x.suggests}</td>{signAccuracy ? <td data-label="Accuracy">{accuracyValues(x).length ? <DiagnosticAccuracy claim={x} /> : x.context ? <span className="cp-prompt">{x.context}</span> : null}</td> : null}</tr>)}</tbody></table>
    </Sec> : null}
    {signPics.length ? <Sec title="Physical signs – what you are looking for" color="teal"><div className="cp-card-grid">{signPics.map((s, i) => <ZoomImage key={`${s.src}-${i}`} src={s.src} alt={s.sign} caption={s.caption} />)}</div></Sec> : null}
    <Sec n="5" title={STEP5_TITLE} color="green">
      <InvestigationRows p={p} rows={office} />
      {!office.length && <p className="cp-prompt">No immediate office test specified in this sheet.</p>}
      {ecgIndicated(p) ? <>
        <Sub icon="ecg">ECG – normal versus abnormal</Sub>
      {r.ecgNormal ? <p className="cp-normal"><CLINICAL_ICONS.normal aria-hidden="true" /><span>{r.ecgNormal}</span></p> : null}
      <div className="cp-card-grid">{ecg.map((k) => <EcgStrip key={k} kind={k} />)}</div>
      <table className="grid-t cp-table" data-v2=""><thead><tr><th>Abnormal ECG pattern</th><th>Significance</th></tr></thead><tbody>{f?.ecg?.map((x, i) => { const finding = x.finding ?? (x as unknown as { pattern?: string }).pattern; return <tr key={i}><td className="lbl" data-label="Abnormal ECG pattern"><CLINICAL_ICONS.ecg aria-hidden="true" className="cp-sys cp-ecg-abn" /><span className="cp-ecg-abn" data-nohl="">{finding}</span></td><td data-label="Significance">{x.suggests}</td></tr>; })}</tbody></table>
      {(p.ecgPatterns as unknown[] | undefined)?.some((x) => typeof x === "string") ? <><Sub icon="ecg">ECG patterns to recognise</Sub><ul className="cp-list cp-two">{(p.ecgPatterns as unknown[]).filter((x): x is string => typeof x === "string").map((x) => { const [name, ...rest] = x.split(": "); return <li key={x}><b className="cp-ecg-abn" data-nohl="">{name}:</b> <EcgValues text={rest.join(": ")} /></li>; })}</ul></> : null}
      <p className="cp-clinical-caution"><strong>Interpretation caution:</strong> {r.derived ? "interpret the ECG with the whole clinical picture; a normal ECG does not exclude serious disease. Never delay emergency care for testing." : r.actionCard ? "An ECG evaluates relevant cardiac alternatives or complications; it does not diagnose or exclude asthma. Never delay emergency care for testing." : "use the current Australian guideline's lead-, age- and sex-specific criteria. A normal initial ECG does not exclude acute coronary syndrome."}</p>
      </> : null}
    </Sec>
    <Sec n="6" title={STEP6_TITLE} color="purple">
      <RiskAssessment p={p} assessments={assessments} />
    </Sec>
    <Sec n="7" title={STEP7_TITLE} color="green">
      <p className="cp-clinical-caution">{FURTHER_SETTING_NOTE}</p>
      <InvestigationRows p={p} rows={further} />
      {!further.length && <p className="cp-prompt">No further investigations specified in this sheet.</p>}
      {familyPattern(p.presentation)?.tests.length ? <Field name="Choose / avoid"><Bullets items={familyPattern(p.presentation)?.tests} /></Field> : null}
    </Sec>
    {invPics.length ? <Sec title="Imaging – what it looks like" color="green"><div className="cp-card-grid">{invPics.map((s, i) => <ZoomImage key={`${s.src}-${i}`} src={s.src} alt={s.sign} caption={s.caption} />)}</div></Sec> : null}
    <Sec n="8" title={STEP8_TITLE} color="purple">
      <table className="grid-t cp-table" data-v2=""><thead><tr><th>Test</th><th>Positive result</th><th>Significance</th></tr></thead><tbody>{f?.bloods?.map((x) => <tr key={x.test}><td className="lbl" data-label="Test"><CLINICAL_ICONS.bloods aria-hidden="true" className="cp-sys" />{x.test}</td><td data-label="Positive result"><span className="cp-positive-finding" data-nohl="">{x.result}</span></td><td data-label="Significance">{x.suggests}</td></tr>)}</tbody></table>
      {!f?.bloods?.length && <p className="cp-prompt">No positive pathology results supplied in this sheet.</p>}
    </Sec>
    <Sec n="9" title={STEP9_TITLE} color="blue">
      <table className="grid-t cp-table" data-v2=""><thead><tr><th>Imaging</th><th>Positive sign</th><th>Significance</th><th>Accuracy</th></tr></thead><tbody>{f?.imaging?.map((x) => <tr key={x.modality}><td className="lbl" data-label="Imaging"><CLINICAL_ICONS.imaging aria-hidden="true" className="cp-sys" />{x.modality}</td><td data-label="Positive sign"><span className="cp-positive-finding" data-nohl="">{x.finding}</span></td><td data-label="Significance">{x.suggests}</td><td data-label="Accuracy">{accuracyValues(x).length ? <DiagnosticAccuracy claim={x} /> : <span className="cp-prompt">No individually sourced figure</span>}</td></tr>)}</tbody></table>
      {!f?.imaging?.length && <p className="cp-prompt">No positive imaging findings supplied in this sheet.</p>}
    </Sec>
    {pathway.steps.length || approachPics.length ? <Sec n="10" title="Lead-up to working diagnosis – decision pathway" color="blue">
      {approachPics.length ? <div className="cp-card-grid" data-testid="approach-posters">{approachPics.map((x, i) => <ZoomImage key={`${x.src}-${i}`} src={x.src} alt={x.sign} caption={x.caption} />)}</div> : null}
      {pathway.origin !== 'authored' && <p className="cp-prompt">{pathway.origin === 'assessment' ? "Assessment branches from this sheet’s existing questions and answer cues; not a validated decision rule." : "Assembled from this sheet’s existing actions and follow-up."}</p>}
      <ol className="cp-pathway">{pathway.steps.map((s, i) => <li key={`${i}-${s}`}><span>{i + 1}</span><div>{s}</div></li>)}</ol>
    </Sec> : null}
  </FitSheet>;
}

/** Step 13: everything after the dose sits under it in small type with colour-coded labels (owner 1 Jan 2027); empty items are not listed. */
function Management({ p, r }: { p: Sheet; r: Redesign }) {
  const pathoIndex = usePathophysiologyIndex();
  const d = p.differentials ?? { common: [], lessCommon: [], rare: [] };
  // Authored redesigns deliberately replace some unsafe legacy regimens: never revive those through the differential-list path.
  const rows = finishDiagnosticRows(completeDiagnosticRows(p.template?.ddxRows ?? [], buildRows({ ...p, conditionMgmt: r.derived ? p.conditionMgmt : [] } as Parameters<typeof buildRows>[0], (l) => splitDdx(l))), p);
  const treatment = r.treatment.map(t => { const src = t.source === undefined ? undefined : p.conditionMgmt?.[t.source]; const monitoring = t.monitoring ?? src?.monitoring; const evidence = t.evidence ?? src?.evidence; return { ...t, ...(monitoring ? { monitoring } : {}), ...(evidence ? { evidence } : {}) }; });
  const merged = mergeManagement(rows, treatment);
  const covered = new Set(r.treatment.flatMap((t) => t.covers ?? []));
  const others = r.derived ? [] : (p.template?.ddxRows ?? []).filter((x) => !covered.has(x.condition));
  const own = !!(r.actionCard || r.derived);
  // Step 13 lists every known medicine that Step 11 names for a diagnosis (masquerade rows carry no new treatment).
  const named = namedInStep11Only(merged.table.filter(x => x.tier !== "masquerade").flatMap(x => (x.treatments ?? []).flatMap(t => t.rows.map(o => o.drug))), [...(p.drugs ?? []).map(x => `${x.drug} ${x.class}`), ...(r.drugRef ?? []).map(x => x.drug)]);
  const asthma = !!r.actionCard && !r.derived;
  const fam = familyPattern(p.presentation);
  const home = [["Home care and monitoring", "monitoring", p.homeCare], ["Home remedies and self-care", "homeCare", p.homeRemedies]] as const;
  const hasHome = home.some(([, , items]) => items?.length);
  return <FitSheet>
    {fam ? <Sec title={`Pattern → likely cause → action (${fam.name})`} color="purple"><Bullets items={fam.branches} /><p><b>Disposition:</b> {fam.mgmt}</p></Sec> : null}
    <Sec n="11" pictureStep="11" extraPictureStep="12" title="Differential diagnoses, investigations and management" color="blue">
      <Step11Matrix rows={withPathophysiology(merged.table, pathoIndex, p.number)} masquerades={p.masquerades} variants={p.variantDdx} emphasis merged />
      {own && (d.common?.length || d.lessCommon?.length || d.rare?.length) ? <details className="cp-source-detail" open={asthma}><summary>Additional differential descriptions</summary>
        <div className="cp-card-grid">{([["Common", d.common], ["Less common", d.lessCommon], ["Rare", d.rare]] as const).filter(([, items]) => items?.length).map(([name, items]) => <div key={name}><h4 className="cp-sub">{name}</h4><Bullets items={items} /></div>)}</div>
      </details> : null}
      {r.ddxLinks?.length ? <p className="cp-links"><b>Related sheets for these differentials:</b> {r.ddxLinks.map((l) => <span key={l.number}><Link to="/p/$num" params={{ num: String(l.number) }}>{l.label}</Link> ({l.with})</span>)}</p> : null}
      {(d.common?.length || p.notToBeMissed?.length) ? <div className="cp-two-col">
        {p.masquerades?.length ? <div><Sub icon="differential">Masquerades to rule out</Sub><ul className="cp-list">{p.masquerades.map((m) => <li key={m.masquerade}><b>{m.masquerade}:</b> {m.clue}</li>)}</ul></div> : null}
        {p.notToBeMissed?.length ? <div><Sub icon="redFlag">Not to be missed – actively exclude</Sub><ul className="cp-list">{p.notToBeMissed.map((m) => <li key={m.condition}><Flagged /><b className="hl-warn">{m.condition}:</b> {m.why} <span className="cp-prompt">Exclude with: {m.ruleOut}</span></li>)}</ul></div> : null}
      </div> : null}
      {others.length ? <><Sub icon="referral">Other causes – medicines are not the first step</Sub>
        <table className="grid-t cp-table cp-striped" data-v2=""><thead><tr><th>Condition</th><th>Initial management</th><th>Disposition</th></tr></thead><tbody>{others.map((x) => <tr key={x.condition}><td className="lbl cp-condition" data-label="Condition" data-urgent={x.tier === "mustNotMiss" ? "" : undefined}><span className="cp-cond" data-nohl="">{x.tier === "mustNotMiss" ? <Flagged /> : null}{x.condition}</span></td><td data-label="Initial management">{x.management}</td><td data-label="Disposition">{x.disposition}</td></tr>)}</tbody></table></> : null}
      {r.keyMeds?.map((k) => <div key={k.indication}><Sub icon="medicines">Key medication table – {k.indication}</Sub>
        <table className="grid-t cp-table cp-striped cp-keymeds" data-v2=""><thead><tr><th>Drug class</th><th>All options and adult dose</th></tr></thead><tbody>{k.classes.map(([c, o]) => <tr key={c}><td className="lbl" data-label="Drug class">{c}</td><td data-label="All options and adult dose"><ul className="cp-inline">{o.split(" · ").map((x) => <li key={x}>{x}</li>)}</ul></td></tr>)}</tbody></table></div>)}
      {r.medNotes?.length ? <><Sub icon="caution">Dose adjustments and special groups</Sub><ul className="cp-list cp-two">{r.medNotes.map(([g, t]) => <li key={g}><b>{g}:</b> {t}</li>)}</ul></> : null}
      {r.medFootnote ? <p className="cp-prompt">{r.medFootnote}</p> : null}
    </Sec>
    {p.procedures?.length || hasHome || r.pbs?.length ? <Sec n="12" pictureStep="13" title="Procedures, home care, monitoring and self-care" color="purple">
      <div className={p.procedures?.length && hasHome ? "cp-two-col" : undefined}>
        {p.procedures?.length ? <div><Sub icon="procedure">Procedures and clinical interventions</Sub>
          <ul className="cp-list">{p.procedures.map((x, i) => <li key={`${x.procedure}-${i}`}><b>{x.procedure}:</b> {x.indication}</li>)}</ul>
          <p className="cp-links"><Link to="/procedures">Open procedures in GP Atlas Part 4 →</Link></p></div> : null}
        {hasHome ? <div>{home.map(([title, icon, items]) => items?.length ? <div key={title}><Sub icon={icon}>{title}</Sub><Bullets items={[...items]} /></div> : null)}
          <p className="cp-prompt">Home measures never replace emergency assessment or prescribed treatment.</p></div> : null}
      </div>
      {r.pbs?.length ? <div className="cp-pbs"><Sub icon="pbs">Pharmaceutical Benefits Scheme</Sub>
        <ul>{r.pbs.map((x) => <li key={x.drug}><b>{x.drug}:</b> {x.listing}. {x.note} <a href={x.url} target="_blank" rel="noreferrer">pbs.gov.au</a></li>)}</ul>
        <p>Checked {r.pbsChecked}. Subsidy rules are separate from clinical indication. {r.pbsUnverified}</p></div> : null}
    </Sec> : null}
    {p.drugs?.length || r.drugRef?.length || named.length || p.interactionAlerts?.length || p.specialPopulations?.length ? <Sec n="13" pictureStep="14" title="Drug reference – indication, dose and safety (contraindications, side effects, interactions, monitoring)" color="purple">
      <table className="grid-t cp-table cp-striped cp-drugref" data-v2=""><thead><tr><th>Drug and class</th><th>Indication</th><th>Dose and safety</th></tr></thead>
        <tbody>{p.drugs?.map((x, i) => <tr key={`${x.drug}-${i}`}><td className="lbl" data-label="Drug"><span className="hl-drug" data-nohl="">{r.derived || isDeviceProduct(`${x.class} ${x.drug}`) ? x.drug : genericName(x.drug)}</span><DeviceBrand drug={x.drug} cls={x.class} dose={x.dose} />{x.brand && isDeviceProduct(`${x.class} ${x.drug}`) ? <span className="cp-prompt">Device names in supplied sheet: {x.brand}</span> : null}<span className="cp-prompt">{x.class}</span>{x.pbs ? <span className="cp-prompt">{asthma ? "Original PBS label (not reverified)" : "PBS (as recorded – check the current listing)"}: {x.pbs}</span> : null}</td><td data-label="Indication">{x.indication}</td>
            <td data-label="Dose and safety"><div className="step13-dose">{x.dose || "—"}</div><Safety doseNote={x.doseNote} contra={x.contraindications} se={x.sideEffects} interactions={x.interactions} monitoring={x.monitoring} /></td></tr>)}
          {r.drugRef?.map((x) => <tr key={x.drug}><td className="lbl" data-label="Drug"><span className="hl-drug" data-nohl="">{x.drug}</span><span className="cp-prompt">{x.cls}</span></td><td data-label="Indication">{x.indication}</td>
            <td data-label="Dose and safety"><div className="step13-dose">See Step 11 for the regimen</div><Safety se={x.se} serious={x.serious} interactions={x.interactions} monitoring={x.monitoring} /></td></tr>)}
          {named.map((drug) => <tr key={`named-${drug}`} data-step11-named=""><td className="lbl" data-label="Drug"><span className="hl-drug" data-nohl="">{drug}</span></td><td data-label="Details" colSpan={2}>Named in the Step 11 treatment column of this sheet. Regimen: see Step 11. Full details: consult current Australian or authoritative UK prescribing guidance and the exact product information. UK-specific regimens must be labelled; Australian PBS eligibility requires separate verification.</td></tr>)}</tbody></table>
      <div className="cp-two-col">
        {p.interactionAlerts?.length ? <div className="cp-warning"><Sub icon="contraindication">High-risk interactions</Sub><Bullets items={p.interactionAlerts} /></div> : null}
        {p.specialPopulations?.length ? <div><Sub icon="paediatric">Special populations</Sub><ul className="cp-list">{p.specialPopulations.map((s, i) => <li key={`${s.group}-${i}`}><b>{s.group}:</b> {s.advice}</li>)}</ul></div> : null}
      </div>
      <p className="cp-prompt">Verify doses against current Australian guidance or explicitly labelled authoritative UK guidance and the exact product information before prescribing. A medicine need not appear in the Australian Medicines Handbook; verify Australian availability and PBS eligibility separately.</p>
    </Sec> : null}
  </FitSheet>;
}

function Closing({ p, r }: { p: Sheet; r: Redesign }) {
  return <FitSheet>
    {p.chronicPrevention?.length ? <Sec n="14" pictureStep="15" title="Prevention and risk factors" color="green"><Bullets items={p.chronicPrevention} /></Sec> : null}
    {p.patientEducation?.length ? <Sec n="15" pictureStep="16" title="Patient education" color="blue"><Bullets items={p.patientEducation} /></Sec> : null}
    {p.followUp?.length || p.referral?.length ? <Sec n="16" pictureStep="17" title="Follow-up and referral" color="orange">
      <Bullets items={p.followUp} />
      {p.referral?.length ? <table className="grid-t cp-table cp-striped" data-v2=""><thead><tr><th>Refer to</th><th>When</th></tr></thead><tbody>{p.referral.map((x, i) => <tr key={`${x.specialist}-${i}`}><td className="lbl" data-label="Refer to"><span className="hl-refer" data-nohl="">{x.specialist}</span></td><td data-label="When">{x.when}</td></tr>)}</tbody></table> : null}
    </Sec> : null}
    {p.safetyNet?.length || r.actionCard?.amber?.length ? <Sec n="17" pictureStep="18" title="Safety-netting" color="red">
      <ActionDisclosure tone="unwell" title="AMBER — Safety-netting and review advice" items={r.actionCard?.amber ?? []} />
      <Bullets items={p.safetyNet} />
    </Sec> : null}
    {p.takeHome?.length ? <Sec n="18" pictureStep="19" title="Key take-home points" color="green"><Bullets items={p.takeHome} /></Sec> : null}
    <TemplateDetails t={p.template} />
    <ConsultDomains p={p} carePlanVerified={!r.actionCard && !r.derived} />
    {p.references?.length ? <p className="cp-prompt"><b>References:</b> {p.references.join(" · ")}</p> : null}
  </FitSheet>;
}

export function MasterSheet({ p }: { p: Presentation }) {
  const sheet = p as Sheet;
  const r = redesignFor(sheet);
  const root = useRef<HTMLDivElement>(null);
  // The red arrow stays level with the RED box in Step 1A, whatever sits above it or however it folds.
  const triage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = triage.current; if (!el || typeof ResizeObserver === "undefined") return;
    const place = () => {
      const red = el.querySelector<HTMLElement>('.cp-1a [data-urgency="emergency"]'); if (!red) return;
      const top = red.getBoundingClientRect().top - el.getBoundingClientRect().top + red.offsetHeight / 2 - (el.querySelector<HTMLElement>(".cp-arrow-red")?.offsetHeight ?? 30) / 2;
      el.style.setProperty("--red-arrow-top", `${Math.max(0, Math.round(top))}px`);
    };
    const ro = new ResizeObserver(place); ro.observe(el); const a = el.querySelector(".cp-1a"); if (a) ro.observe(a); place();
    return () => ro.disconnect();
  }, []);
  const hydrated = useHydrated();
  const [active, setActive] = useState("overview");
  const [present, setPresent] = useState<Set<string> | null>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || !r) return;
    const terms = { conditions: termsFromNames([...(sheet.template?.ddxRows ?? []).map((x) => x.condition), ...(sheet.notToBeMissed ?? []).map((x) => x.condition), ...(sheet.masquerades ?? []).map((x) => x.masquerade)]), drugs: [...(sheet.drugs ?? []).map((x) => genericName(x.drug)), ...r.treatment.flatMap((t) => t.rows.flatMap((x) => x.drug.split(/\s+or\s+/))), ...(r.drugRef ?? []).flatMap((x) => x.drug.split(/,\s*|\s*\/\s*/))].map((x) => x.replace(/\s*\d.*$/, "").toLowerCase()).filter(Boolean) };
    // Presentation-only labels; clinical text never decides its own destination.
    const prepare = () => {
      for (const table of el.querySelectorAll<HTMLTableElement>("table:not([data-v2])")) {
        const headers = Array.from(table.querySelectorAll("thead th")).map((h) => h.textContent ?? "");
        const rows = Array.from(table.querySelectorAll<HTMLTableRowElement>("tbody > tr"));
        for (const row of rows) { let column = 0; Array.from(row.cells).forEach((cell) => { if (headers[column]) cell.dataset["label"] = cell.colSpan > 1 ? "Details" : headers[column]; column += cell.colSpan; }); }
        const empty = rows.some((x) => Array.from(x.cells).some((c) => c.colSpan > 1)) ? [] : emptyColumns(rows.map((x) => Array.from(x.cells).map((c) => c.textContent ?? "")), headers.length);
        for (const i of empty) table.querySelectorAll(`tr > :nth-child(${i + 1})`).forEach((cell) => cell.setAttribute("data-empty-column", "true"));
        if (headers.length >= 3) table.classList.add("cp-table");
      }
      mutation.disconnect();
      highlightClinical(el, terms);
      mutation.observe(el, { childList: true, subtree: true });
    };
    const mutation = new MutationObserver(prepare);
    prepare();
    const observed = Array.from(el.querySelectorAll<HTMLElement>("[data-step], [data-cp-anchor]"));
    setPresent(new Set(observed.map((x) => x.dataset["cpAnchor"] ?? x.dataset["step"] ?? "")));
    const observer = new IntersectionObserver((entries) => { for (const e of entries) if (e.isIntersecting) { const node = e.target as HTMLElement; const key = node.dataset["cpAnchor"] ?? node.dataset["step"]; if (NAV.some(([, v]) => v === key)) setActive(key!); } }, { rootMargin: "-12% 0px -72% 0px" });
    observed.forEach((x) => observer.observe(x));
    return () => { observer.disconnect(); mutation.disconnect(); };
  }, [p]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!r) return null;
  const jump = (key: string) => {
    const node = root.current?.querySelector<HTMLElement>(`[data-step="${key}"], [data-cp-anchor="${key}"]`);
    const toggle = node?.querySelector<HTMLButtonElement>("[data-step-toggle]");
    if (toggle?.getAttribute("aria-expanded") === "false") toggle.click();
    node?.scrollIntoView({ block: "start", behavior: "instant" });
    toggle?.focus({ preventScroll: true }); setActive(key);
  };
  const raw = p.presentation ?? "";
  const ch = chapterOf.get(p.number);
  const work = workKind(p.number) === "initial";
  return <div ref={root} className="chest-pain-reference master-sheet" data-testid="master-sheet" data-no-picture-tools={hydrated ? undefined : ""}>
    <SheetBanner anchor="overview" eyebrow={`GP ATLAS · THREE PAGE CLINICAL COMPASS · ${(ch?.name ?? "General practice").toUpperCase()} · P${ch?.seq ?? p.number}`} title={sheet.shortTitle || complaintOf(raw)} quote={patientWords(raw)}>
      <span><b>Visit:</b> Clinical presentation</span><span><b>Setting:</b> General practice · urgent care · telehealth</span>
      {otherWordings(raw).length ? <span><b>Patients may also say:</b> {otherWordings(raw).map((w) => `“${w}”`).join(" · ")}</span> : null}
    </SheetBanner>
    <nav className="cp-navigation no-print" aria-label="Sheet sections">{NAV.filter(([, key]) => !present || present.has(key)).map(([name, key]) => <button key={key} onClick={() => jump(key)} aria-current={active === key ? "location" : undefined}>{name}</button>)}</nav>
    <FitSheet>
      <Sec title="Key objectives" color="blue" className="cp-objectives-card"><ul className="cp-list cp-two">{(p.objectives ?? []).map((o, i) => <li key={`${i}-${o}`}>{o}</li>)}</ul></Sec>
      <div ref={triage} className="cp-triage" data-action-card={r.actionCard ? "" : undefined}>
        <Sec n="1A" title="Initial assessment – well or unwell?" color="green" className="cp-1a">
          {r.actionCard ? <div aria-label={r.derived ? "Clinical action card" : "Asthma clinical action card"}>
            <h4 className="cp-sub" data-nohl="">{r.derived ? sheet.shortTitle || complaintOf(raw) : "Asthma"} — red / green actions</h4>
            <ul className="cp-urgency">{([
              ["emergency", "RED — Emergency / call 000", r.actionCard.red, CLINICAL_ICONS.emergency],
              ["well", "GREEN — Stable / planned care", r.actionCard.green, CLINICAL_ICONS.well],
            ] as const).filter(([, , items]) => items.length).map(([tone, title, items]) => <li data-urgency={tone} key={tone}><ActionDisclosure tone={tone} title={title} items={items} /></li>)}</ul>
            <p className="cp-prompt">Use the most urgent applicable action. Do not use the green pathway when red flags are present. {r.derived ? "These actions use this sheet's own safety-net wording." : "These actions retain the existing asthma safety-net wording."}</p>
          </div> : <ul className="cp-urgency">
            <li data-urgency="emergency"><ActionDisclosure tone="emergency" title="RED — Unwell / emergency" items={["Unwell – Step 1B now; do not delay transfer for tests.", r.derived ? "Emergency – call 000 and start ABCDE." : "Emergency – call 000, ABCDE, defibrillator ready."]} /></li>
            <li data-urgency="well"><ActionDisclosure tone="well" title="GREEN — Well / stable" items={["Well / stable – go to Step 2A; reassess if anything changes."]} /></li>
          </ul>}
        </Sec>
        <button type="button" className="cp-arrow-red" data-testid="arrow-1b" onClick={() => jump("1B")} aria-label="Unwell or emergency: go to Step 1B now"><svg viewBox="0 0 46 30" aria-hidden="true"><path d="M0 10h28V0l18 15-18 15V20H0z" /></svg></button>
        <button type="button" className="cp-arrow" onClick={() => jump("2A")} aria-label="Well or stable patient: continue to Step 2A, adaptive history"><span className="cp-arrow-shaft" aria-hidden="true" /><span className="cp-arrow-label">Well / stable → Step 2A</span><span className="cp-arrow-head" aria-hidden="true" /></button>
        <Sec n="1B" title="Unwell or unstable – immediate assessment and action" color="red" className="cp-1b">
          <p><CLINICAL_ICONS.emergency aria-hidden="true" className="cp-inline-icon" /><b className="hl-warn">Call for help and 000.</b> {r.derived ? "Start immediate care and arrange transfer; do not delay emergency care for tests." : r.actionCard ? "Treat suspected acute asthma promptly; do not delay emergency care for diagnostic spirometry. Follow the acute asthma emergency pathway and the patient's action plan while arranging transfer." : "Oxygen only if hypoxaemic, intravenous access, monitoring and transfer per the emergency pathway."}</p>
          <details className="cp-source-detail cp-abcde-detail">
            <summary>ABCDE — full assessment</summary>
            <ol className="cp-abcde">{(p.triage?.abcde ?? []).map((t, i) => <li key={`${t.letter}-${i}`}><b>{t.letter} · {t.label}:</b> {t.detail}</li>)}</ol>
          </details>
          {p.triage?.call000?.length ? <><Sub icon="redFlag">000 and transfer if any</Sub>
          <Bullets items={p.triage.call000} /></> : null}
        </Sec>
      </div>
      {r.actionCard && !r.derived && <details className="cp-source-detail"><summary>Asthma consultation pearls and safety notes</summary><Bullets items={sheet.template?.["pearls"] as string[] | undefined} /></details>}
      <History p={sheet} r={r} />
      {work ? <Sec title="Work injury – add to the history" color="orange" className="cp-work" >
        <table className="grid-t cp-table cp-striped" data-v2="" data-testid="work-history"><thead><tr><th>Area</th><th>Ask</th><th>Why it matters</th></tr></thead>
          <tbody>{workHistory("initial").map((x) => <tr key={x.area}><td className="lbl" data-label="Area">{x.area}</td><td data-label="Ask">{x.ask}</td><td data-label="Why it matters">{x.why}</td></tr>)}</tbody></table>
        <Sub icon="clarification">Work injury – how to examine and record</Sub><Bullets items={workExamination("initial")} />
      </Sec> : null}
    </FitSheet>
    <Examination p={sheet} r={r} /><Management p={sheet} r={r} /><Closing p={sheet} r={r} />
    {work ? <FitSheet><Sec title="Workers compensation certificate – after the clinical assessment" color="green" className="cp-work">
      <div data-testid="work-certificate"><Sub icon="clarification">Certificate of capacity</Sub><Bullets items={workCertificate("initial")} />
      <Sub icon="clarification">Work-related plan</Sub><Bullets items={workPlan("initial")} />
      <p className="cp-prompt no-print" data-nohl="">See also: <Link to="/p/$num" params={{ num: String(WORK_LINKS.certificate) }} className="underline">I need a workers compensation medical certificate</Link> · <Link to="/p/$num" params={{ num: String(WORK_LINKS.review) }} className="underline">progress certificate following a workplace injury</Link>.</p></div>
    </Sec></FitSheet> : null}
    {r.reviewSources?.length ? <aside className="cp-reference-note"><strong>Action-card source cross-check — 20 December 2026:</strong><ul className="cp-list">{r.reviewSources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>)}</ul><p>This targeted check does not validate every original medicine, dose, numerical claim or billing item.</p></aside> : null}
    <aside className="cp-reference-note"><strong>Clinical education and reference only.</strong> Not a substitute for individual assessment. Verify prescribing against current Australian references.</aside>
  </div>;
}
