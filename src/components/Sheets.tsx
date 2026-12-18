import { Activity, AlertTriangle, BookOpen, ClipboardCheck, ClipboardList, FlaskConical, HeartPulse, ListChecks, Microscope, Pill, ScanLine, Search, ShieldCheck, Stethoscope, Syringe, Route, CalendarCheck, MessageCircle, Target } from "lucide-react";
import { SafeTop } from "@/components/SafeTop";
import { DiagnosticAccuracy } from "./DiagnosticAccuracy";
import { examinationFindings } from "@/lib/diagnosticAccuracy";
import { useEffect, useState } from "react";
import { ecgKeys } from "@/lib/ecgResolve";
import { ZoomImage } from "./ZoomImage";
import { Link, useHydrated } from "@tanstack/react-router";
import { evidenceFor } from "@/lib/evidence";
import { GreenDrugs } from "@/components/GreenDrugs";
import { highlight } from "@/lib/highlight";
import { useLayoutEffect, useRef, type ReactNode } from "react";

/** Screen sheets follow their content without shrinking text or reserving blank page space. */
export function FitSheet({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const hydrated = useHydrated();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    highlight(el);
  }, [children]);
  return <div ref={ref} className="sheet" data-sheet-hydrated={hydrated ? "true" : "false"}>{children}</div>;
}
import type { Presentation } from "@/lib/presentations";
import { presentationChapters } from "@/lib/chapters";
import { SheetOpening } from "./SheetOpening";
import { patientWords } from "@/lib/sheetHeader";
import { Points } from "@/components/studio/Points";
import { Step11Matrix, buildRows, VariantPatterns } from "./Step11Matrix";
const seqOf = new Map(presentationChapters.flatMap((c) => c.items.map((i) => [i.n, i.seq] as const)));
import { isNonClinical, isRoutineMentalHealth, needsEcg, consultTemplate, TEMPLATE_LABEL } from "@/lib/nonClinical";
import { splitDdx } from "@/lib/ddxTiers";
import { TemplateDetails } from "@/components/TemplateDetails";
import { EcgStrip, ECG_PATTERNS } from "@/components/Ecg";
import { ECG_FOR_STRIP } from "@/lib/ecgTopics";
import { findSignImagesFor } from "@/lib/signs";
import { picturesFor, autoPicturesFor } from "@/lib/presentationPictures";
import { useAllOverrides } from "@/lib/owner";
import { ConsultDomains } from "@/components/ConsultDomains";
import { atlasTags, familyPattern, adminWorkbook } from "@/lib/gpAtlas";
import { HistoryFull } from "@/components/HistoryFull";
import { findStandardTx, findAllDrugs, specialActionsFor } from "@/lib/standardTx";
import { presentationModules } from "@/lib/presentationClassification";
import { splitInvestigations, ecgIndicated, misplacedCardiacTool, isUnrecognisedTest, isAmbiguousTest, STEP5_TITLE, STEP6_TITLE, STEP7_TITLE, STEP8_TITLE, STEP9_TITLE, FURTHER_SETTING_NOTE, RISK_SETTING_NOTE, type InvestigationRow } from "@/lib/investigationSplit";
import { clinicalIdentity, namesCondition, matchingTest } from "@/lib/clinicalMatching";
import { investigationIcon } from "@/lib/clinicalIcons";

type Color = "blue" | "red" | "green" | "orange" | "purple" | "teal";

const STEP_SYMBOLS = { "1A": ShieldCheck, "1B": AlertTriangle, "2": ClipboardList, "2A": ClipboardList, "2B": ClipboardList, "19": ListChecks, "3": Stethoscope, "4": Search, "5": Activity, "6": ShieldCheck, "7": FlaskConical, "8": Microscope, "9": ScanLine, "10": Route, "11": Search, "12": Pill, "13": Syringe, "14": Pill, "15": ShieldCheck, "16": BookOpen, "17": CalendarCheck, "18": AlertTriangle } as const;
function sectionSymbol(n: string | undefined, title: string) {
  const k = n?.replace(/^Step\s*/i, "") as keyof typeof STEP_SYMBOLS | undefined;
  if (k && STEP_SYMBOLS[k]) return STEP_SYMBOLS[k];
  if (/emergency|red flags|safety.net|escalat/i.test(title)) return AlertTriangle;
  if (/history|question|background/i.test(title)) return ClipboardList;
  if (/differential|diagnos|masquerade/i.test(title)) return Search;
  if (/exam|physical/i.test(title)) return Stethoscope;
  if (/investigat|pathology|test result/i.test(title)) return FlaskConical;
  if (/medicine|drug|treat/i.test(title)) return Pill;
  if (/pathway|decision/i.test(title)) return Route;
  if (/education|counsell/i.test(title)) return MessageCircle;
  if (/follow.up|referral/i.test(title)) return CalendarCheck;
  if (/prevention|risk/i.test(title)) return ShieldCheck;
  if (/checklist|completion/i.test(title)) return ClipboardCheck;
  if (/objective|purpose|goal/i.test(title)) return Target;
  return ListChecks;
}

/** Stepladder plate: numbered steps join by a down arrow and fold open/closed (all open in print). */
export function Sec({ n, title, color, children, className = "" }: { n?: string; title: string; color: Color; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(true);
  const Symbol = sectionSymbol(n, title);
  useEffect(() => { const f = (e: Event) => setOpen((e as CustomEvent<boolean>).detail); window.addEventListener("sheet-steps", f); return () => window.removeEventListener("sheet-steps", f); }, []);
  return (
    <section data-sheet-section={title} data-step={n?.replace(/^Step\s*/i, "")} data-section-tone={color} className={`sec ${color} ${n ? "step" : ""} ${className}`}>
      <h3 className="sec-h"><button type="button" data-step-toggle="" className="sheet-heading-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}><Symbol aria-hidden="true" className="inline-block h-[1em] w-[1em] shrink-0 align-[-0.12em] mr-1" />{n && <span>{n.startsWith("Step") ? n : `Step ${n}`}.</span>}{title}<span aria-hidden className="no-print ml-auto pl-2">{open ? "▾" : "▸"}</span></button></h3>
      <div className={`sec-b ${open ? "" : "hidden print:block"}`}>{children}</div>
    </section>
  );
}
/** Expand all / Collapse all for the stepladder plates. */
export function StepControls() {
  const b = "rounded border bg-card px-2 py-1 text-xs font-semibold hover:bg-secondary";
  const all = (v: boolean) => window.dispatchEvent(new CustomEvent("sheet-steps", { detail: v }));
  return <div className="no-print mx-auto my-2 flex max-w-5xl justify-end gap-2 px-2"><button className={b} onClick={() => all(true)}>▾ Expand all steps</button><button className={b} onClick={() => all(false)}>▸ Collapse all steps</button></div>;
}

export const Ticks = ({ items, cross, check, drugs }: { items: string[]; cross?: boolean; check?: boolean; drugs?: boolean }) => (
  <ul className={cross ? "crosses" : check ? "ticks checklist" : "ticks"}>{items?.map((t, i) => <li key={i}><span>{drugs ? <GreenDrugs text={t} /> : t}</span></li>)}</ul>
);

const words = (t: string | undefined | null) => new Set(((t ?? "").toLowerCase().match(/[a-z]{3,}/g) ?? []).filter((w) => !STOP.has(w)));
const STOP = new Set(["with", "your", "have", "does", "what", "when", "there", "that", "this", "from", "been", "pain", "patient", "check", "look", "signs", "about", "any", "other", "and", "the", "for", "due", "not", "per"]);
/** Investigation results pair only with a result for the same test, never on one shared word. */
const sameTest = matchingTest;

/** One management row for every differential not already covered in conditionMgmt, matched to sheet drugs and procedures by shared words. */
function ddxRows(p: Presentation) {
  const d = p.differentials ?? { common: [], lessCommon: [], rare: [] };
  const all = [...(d.common ?? []), ...(d.lessCommon ?? []), ...(d.rare ?? [])];
  const covered = (x: string) => (p.conditionMgmt ?? []).some(c => clinicalIdentity(c.condition) === clinicalIdentity(x));
  return all.filter((x) => !covered(x)).map((ddx) => {
    const hit = (t: string) => namesCondition(t, ddx);
    return { ddx, drugs: (p.drugs ?? []).filter((x) => hit(x.indication)), proc: (p.procedures ?? []).filter((x) => hit(x.procedure + " " + x.indication)) };
  });
}

export function Header({ p, page, sub, total = 5 }: { p: Presentation; page: number | string; sub: string; total?: number }) {
  const title = (p.presentation ?? (p as any).title ?? "").replace(/\.$/, "");
  if (page !== 1) return (
    <div className="sheet-folio" title={sub}>
      <span>Page {page} of {total}</span><span>·</span><span>P{seqOf.get(p.number) ?? p.number}</span><span>·</span><span className="min-w-0 truncate">{title}</span>
    </div>
  );
  return (
    <header className="sheet-header">
      <span className="text-[22pt]">❤</span>
      <div>
        <div className="sheet-title">“{patientWords(p.presentation ?? (p as any).title ?? "").replace(/\.$/, "")}” – GP Approach</div>
        <div className="font-display text-[10pt] font-semibold">{sub}</div>
        {/* AI-drafted notice hidden: owner reviews each sheet (6 Dec 2026) */}
        <div className="text-[7pt] font-semibold">{TEMPLATE_LABEL[consultTemplate(p.number, p.presentation)]}</div>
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
  const triage = presentationModules(p).includes("triage") && !isRoutineMentalHealth(p.number, p.presentation);
  return (
    <>
    <FitSheet>
      <Header p={p} page={1} sub={triage ? "Objectives → Step 1A well → Step 2A history · Step 1B unwell → ABCDE" : "Consultation objectives → focused history and risk assessment"} />
      <SafeTop><SheetOpening p={p} triage={!nc && triage} /></SafeTop>
      {p.objectives?.length ? <Sec title="Key Objectives (GP)" color="blue"><ul className="ticks grid grid-cols-3 gap-x-[2mm]">{p.objectives?.map((t, i) => <li key={i}><span>{t}</span></li>)}</ul></Sec> : null}
      <div className="sheet-triage grid grid-cols-[1fr_1.8fr] gap-[1.5mm]">
          {!nc && triage && <div className="stable-triage-branch"><Sec n="Step 1A" title="Patient Looks Well / Stable" color="blue">
            <b className="text-navy">→ Go to Step 2A</b> (complete history, below). Re-check if anything changes.
          </Sec><button type="button" className="stable-history-arrow" aria-label="Go from Step 1A to Step 2A: focused history" onClick={e => {
              const target = e.currentTarget.closest(".sheet")?.querySelector<HTMLElement>('[data-step="2A"]');
              const toggle = target?.querySelector<HTMLButtonElement>("[data-step-toggle]");
              if (toggle?.getAttribute("aria-expanded") === "false") toggle.click();
              target?.scrollIntoView({ block: "start", behavior: "auto" });
              toggle?.focus({ preventScroll: true });
            }}><span className="stable-arrow-shaft" aria-hidden="true"/><span className="stable-arrow-head" aria-hidden="true"/><span className="stable-arrow-label">Step 2A</span></button></div>}
          {!nc && triage && <Sec n="Step 1B" title="Patient Looks Unwell / Unstable → Start ABCDE" color="red" className="abcde-panel">
            <span><b className="text-sec-red">Call for help / 000.</b> Follow the relevant emergency pathway for oxygen, access, monitoring and transfer.</span>
            {p.triage?.abcde?.length ? <ul className="mt-[0.4mm] grid grid-cols-2 gap-x-[2mm] gap-y-[0.3mm]">
              {p.triage.abcde.map((t, i) => <li key={i}><span className="letter mr-1">{t.letter}</span><b>{t.label}:</b> {t.detail}</li>)}
            </ul> : null}
            {p.triage?.call000?.length ? <div className="tight mt-[0.4mm]"><b className="text-sec-red">000 / transfer if ANY:</b> {p.triage.call000.join(" · ")}</div> : null}
          </Sec>}
      </div>
          {!nc && <HistoryFull p={p} nc={nc} />}
          {!nc && p.lesionMnemonics?.length ? <Sec title="Describe the Rash – Mnemonics" color="teal">
            <div className="grid grid-cols-2 gap-[1.5mm]">{p.lesionMnemonics.map((m) => <table key={m.name} className="grid-t ddx-compact"><colgroup><col className="w-[16%]" /><col className="w-[34%]" /><col /></colgroup><thead><tr><th colSpan={3}>{m.name}</th></tr></thead><tbody>
              {m.items.map(([l, a, b], i) => <tr key={i}><td className="lbl">{l.length <= 2 ? <span className="letter mr-1">{l}</span> : <b>{l}</b>}</td><td><b>{a}</b></td><td>{b}</td></tr>)}
            </tbody></table>)}</div>
          </Sec> : null}
          {nc && (() => { const w = adminWorkbook(p.presentation, p.subtitle ?? ""); return <Sec title={`Consultation Workbook – ${w.group}`} color="blue">
            <table className="grid-t"><thead><tr><th>Step</th><th>Ask</th><th>Assess / act</th></tr></thead><tbody>
              {w.steps.map(([k, q, a], i) => <tr key={k}><td className="lbl">{i + 1}. {k}</td><td>{q}</td><td>{a}</td></tr>)}
            </tbody></table>
            <p className="text-[0.8em] text-muted-foreground">Legal and eligibility rules vary by jurisdiction and date – verify before certifying, disclosing or reporting. Escalate clinical emergencies before paperwork.</p>
          </Sec>; })()}
          {nc && <HistoryFull p={p} nc={nc} />}
    </FitSheet>
    </>
  );
}

/** Shared source-row rendering: test results match the same named test, never a topic keyword. */
export function InvestigationRows({ p, rows }: { p: Presentation; rows: readonly InvestigationRow[] }) {
  const f = p.positiveFindings;
  return rows.length ? <table className="grid-t cp-table" data-v2=""><thead><tr><th>Investigation</th><th>Indication</th><th>Positive or abnormal finding → significance</th></tr></thead><tbody>{rows.map((e, i) => {
    const Icon = investigationIcon(e.test);
    const blood = sameTest(e.test, f?.bloods, x => x.test);
    const image = sameTest(e.test, f?.imaging, x => x.modality);
    const positive = e.positive ?? (blood ? `${blood.result} → ${blood.suggests}` : image ? `${image.finding} → ${image.suggests}` : undefined);
    return <tr key={i}><td className="lbl" data-label="Investigation"><Icon aria-hidden="true" className="cp-sys" />{e.test}{(isUnrecognisedTest(e.test) || isAmbiguousTest(e.test)) && <small className="block cp-prompt">Placement needs review; original combined or unrecognised test wording retained.</small>}</td><td data-label="Indication">{e.detail}</td><td data-label="Positive or abnormal finding">{positive}</td></tr>;
  })}</tbody></table> : null;
}

/** Existing ECG exhibits are displayed only when the source sheet names an ECG indication. */
export function PresentationEcg({ p }: { p: Presentation }) {
  const f = p.positiveFindings;
  const ecg = ecgKeys(p.ecgPatterns as unknown[] | undefined, ECG_PATTERNS);
  return ecgIndicated(p) ? <>
              <h4 className="font-semibold">ECG – Normal vs Abnormal</h4>
            <div className="grid grid-cols-2 gap-[1mm]">{ecg.map((k) => <EcgStrip key={k} kind={k} />)}</div>
            <table className="grid-t mt-[1mm]"><tbody>{f?.ecg?.map((x, i) => <tr key={i}><td className="lbl">{x.finding}</td><td>{x.suggests}</td></tr>)}</tbody></table>
            <p className="no-print mt-[1mm] text-[0.8em]">📈 Read more in the ECG Interpretation chapter: {ecg.filter((k) => ECG_FOR_STRIP[k]).map((k, i) => <span key={k}>{i ? " · " : ""}<Link to="/ecg/$slug" params={{ slug: ECG_FOR_STRIP[k]! }} className="font-semibold underline">{ECG_PATTERNS[k]?.label ?? k}</Link></span>)}{!ecg.some((k) => ECG_FOR_STRIP[k]) && <Link to="/ecg/$slug" params={{ slug: "normal-ecg-and-systematic-reading" }} className="font-semibold underline">Systematic reading</Link>}</p>
  </> : null;
}

/** Preserve supplied risk content; notices are not new scores or discharge rules. */
export function RiskAssessment({ p, assessments, master = false }: { p: Presentation; assessments: readonly InvestigationRow[]; master?: boolean }) {
  const tool = p.riskTool;
  const hasTool = !!tool?.rows?.length || !!tool?.actions?.length;
  return <>
    <p className="cp-clinical-caution">{RISK_SETTING_NOTE}</p>
    {hasTool && <>
      <h4 className="cp-sub">{tool.name}</h4>
      {misplacedCardiacTool(tool.name, p.presentation) && <p className="cp-clinical-caution">Source risk tool needs topic-specific clinical review; do not apply it to this presentation without checking suitability.</p>}
      {!!tool.rows?.length && <table className="grid-t"><thead><tr>{tool.columns?.map((c, i) => <th key={i}>{c}</th>)}</tr></thead><tbody>{tool.rows.map((r, i) => <tr key={i}>{(Array.isArray(r) ? r : Object.values(r ?? {})).map((c, j) => <td key={j} className={j === 0 ? "lbl" : ""}>{String(c ?? "")}</td>)}</tr>)}</tbody></table>}
      {!!tool.actions?.length && <><h4 className="cp-sub">Score and action</h4><ul className="cp-list">{tool.actions.map((a, i) => <li key={i}><b>{a.band}:</b> {a.action}</li>)}</ul></>}
      {/\bHEART\b|\bTIMI\b|\bGRACE\b|\bEDACS\b/i.test(tool.name ?? "") && <p className="cp-clinical-caution">A cardiac score is not a stand-alone GP discharge rule. Use the intended hospital assessment pathway with required ECG and troponin results, not instead of urgent transfer for suspected acute coronary syndrome.</p>}
    </>}
    <InvestigationRows p={p} rows={assessments} />
    {master && !hasTool && <div className="cp-risk-card" aria-label="Presentation-specific action prompts">
      <p className="cp-prompt">Action prompts from this sheet, not a validated risk score or discharge rule.</p>
      <div data-risk="red"><h4>Red · Emergency / transfer criteria</h4>{p.triage?.call000?.length ? <Ticks items={p.triage.call000} /> : <p>No criteria supplied.</p>}</div>
      <div data-risk="amber"><h4>Amber · Conditions to actively exclude</h4>{p.notToBeMissed?.length ? <ul className="cp-list">{p.notToBeMissed.map((x, i) => <li key={i}><b>{x.condition}:</b> {x.why} — {x.ruleOut}</li>)}</ul> : <p>No conditions supplied.</p>}</div>
      <div data-risk="green"><h4>Green · Safety-net after disposition</h4>{p.safetyNet?.length ? <Ticks items={p.safetyNet} /> : <p>No safety-net advice supplied.</p>}</div>
    </div>}
    {!hasTool && !assessments.length && <p className="cp-prompt">No structured risk tool supplied in this sheet. Use the presentation-specific emergency assessment and decision pathway; no score is implied.</p>}
  </>;
}

/** Page 3: examination, positive signs, tests and their interpretation, risk score, pathway to working diagnosis. */
export function SheetExam({ p, master = false }: { p: Presentation; master?: boolean }) {
  const f = p.positiveFindings;
  const { office, further, assessments } = splitInvestigations(p.investigations);
  const linkOv = useAllOverrides("plate-link");
  const removedLinks = new Set((linkOv.data ?? []).filter((o) => o.deleted).map((o) => o.key));
  const invPics = autoPicturesFor(p.number ?? p.id, removedLinks, "investigations");
  const signPics = [...picturesFor(p.number ?? p.id), ...autoPicturesFor(p.number ?? p.id, removedLinks, "examination"), ...findSignImagesFor((f?.exam ?? []).map((x) => `${x.sign} ${x.suggests}`))];
  return (
    <FitSheet>
      {!master && <Header p={p} page={2} sub="Examination → office tests → risk assessment → further tests → positive results → working diagnosis" />}
      <div className="sheet-exam-flow">
          <Sec n="3" title="Focused Examination – step → positive finding" color="teal">
            <table className="grid-t">{master && <thead><tr><th>Area</th><th>What to examine</th><th>Positive finding → significance</th></tr></thead>}<tbody>
              {(() => { const ms = examinationFindings(p.examination ?? [], f?.exam); return p.examination?.map((e, i) => { const m = ms[i];
                return <tr key={i}><td className="lbl">{e.area}</td><td>{e.detail}</td><td className="text-foreground">{m ? <>Positive: {m.sign} → <b>{m.suggests}</b></> : null}</td></tr>; }); })()}
            </tbody></table>
          </Sec>
          {f?.exam?.length || master ? <Sec n="4" title="Positive Exam Signs – accuracy" color="teal">
            <table className="grid-t"><thead><tr><th>Positive finding</th><th>Inference</th><th>Sn/Sp/LR</th></tr></thead><tbody>{f?.exam?.map((x, i) => <tr key={i}><td className="lbl">{x.sign}</td><td>{x.suggests}</td><td className="text-[0.72em]"><DiagnosticAccuracy claim={x} /></td></tr>)}</tbody></table>
          </Sec> : null}
          {signPics.length > 0 && (
            <Sec title="Physical Signs – What You Are Looking For" color="teal">
              <div className="grid grid-cols-2 gap-[1.2mm] sm:grid-cols-3">
                {signPics.map((s) => <ZoomImage key={s.src} src={s.src} alt={s.sign} caption={s.caption} />)}
              </div>
              <p className="text-[6.5pt] text-muted-foreground print:hidden">Double-click a picture to enlarge.</p>
            </Sec>
          )}
          <Sec n="5" title={STEP5_TITLE} color="green">
            <InvestigationRows p={p} rows={office} />
            {!office.length && <p>No immediate office test specified in this sheet.</p>}
            <PresentationEcg p={p} />
          </Sec>
          <Sec n="6" title={STEP6_TITLE} color="purple"><RiskAssessment p={p} assessments={assessments} master={master} /></Sec>
          <Sec n="7" title={STEP7_TITLE} color="green">
            <p className="cp-clinical-caution">{FURTHER_SETTING_NOTE}</p>
            <InvestigationRows p={p} rows={further} />
            {!further.length && <p>No further investigations specified in this sheet.</p>}
            {(() => { const fp = familyPattern(p.presentation); return fp ? <p className="mt-[0.4mm]"><b className="text-navy">Choose / avoid:</b> {fp.tests.join(" · ")}</p> : null; })()}
          </Sec>
          {invPics.length > 0 && (
            <Sec title="Imaging – What It Looks Like" color="green">
              <div className="grid grid-cols-2 gap-[1.2mm] sm:grid-cols-3">{invPics.map((s) => <ZoomImage key={s.src} src={s.src} alt={s.sign} caption={s.caption} />)}</div>
            </Sec>
          )}
          <Sec n="8" title={STEP8_TITLE} color="purple">
            <table className="grid-t">{master && <thead><tr><th>Test</th><th>Positive result → significance</th></tr></thead>}<tbody>{f?.bloods?.map((x, i) => <tr key={i}><td className="lbl">{x.test}</td><td><b>{x.result}</b> – {x.suggests}</td></tr>)}</tbody></table>
            {!f?.bloods?.length && <p>No positive pathology results supplied in this sheet.</p>}
          </Sec>
          <Sec n="9" title={STEP9_TITLE} color="blue">
            <table className="grid-t">{master && <thead><tr><th>Imaging</th><th>Positive finding → significance</th><th>Accuracy</th></tr></thead>}<tbody>{f?.imaging?.map((x, i) => <tr key={i}><td className="lbl">{x.modality}</td><td><b>{x.finding}</b> – {x.suggests}</td><td className="text-[0.72em]"><DiagnosticAccuracy claim={x} /></td></tr>)}</tbody></table>
            {!f?.imaging?.length && <p>No positive imaging findings supplied in this sheet.</p>}
          </Sec>
      </div>
      {p.pathway?.length || master ? <Sec n="10" title="Lead-Up to Working Diagnosis – Decision Pathway" color="blue">
        <div className="flex flex-wrap items-stretch gap-[1mm]">
          {p.pathway?.map((s, i) => (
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
export function SheetTwo({ p, master = false }: { p: Presentation; master?: boolean }) {
  const d = p.differentials ?? { common: [], lessCommon: [], rare: [] };
  const drugNames = (p.drugs ?? []).flatMap((x) => [x.drug?.split(/[ (,]/)[0] ?? ""]);
  return (
    <FitSheet>
      {!master && <Header p={p} page={3} sub="Differential diagnosis → treatment of each condition → procedures → home care" />}
          {!isNonClinical(p.number, p.presentation) && (() => { const f = familyPattern(p.presentation); return f ? <Sec title={`Pattern → Likely Cause → Action (${f.name})`} color="purple">
            <ul className="ticks">{f.branches.map((b, i) => <li key={i}><span>{b}</span></li>)}</ul>
            <p><b className="text-sec-red">Disposition:</b> {f.mgmt}</p>
          </Sec> : null; })()}
      {p.template?.ddxRows?.length || ((p as any).template?.template !== "B" && !isNonClinical(p.number, p.presentation) && (d.common?.length || d.lessCommon?.length || d.rare?.length || p.notToBeMissed?.length || p.variantDdx?.length || p.masquerades?.length)) ? <Sec n="11" title="Differential diagnosis — recognition, investigation and management" color="blue"><Step11Matrix rows={(p as any).template?.ddxRows?.length ? (p as any).template.ddxRows : buildRows(p as any, (l) => splitDdx(l))} masquerades={p.masquerades} variants={p.variantDdx} emphasis={master} /></Sec> : <Sec n="11" title="Differential Diagnosis (with Likelihood)" color="blue">
        <div className="grid gap-[1.5mm]">
          {(() => { const c = splitDdx(d.common), l = splitDdx(d.lessCommon), r = splitDdx(d.rare); const nm = [...c.mustNotMiss, ...l.mustNotMiss, ...r.mustNotMiss]; return [["Common / Likely", c.other, "bg-sec-green"], ["Less Common", l.other, "bg-sec-orange"], ["Rare / Very Rare", r.other, "bg-sec-purple"], ["Must Not Miss", nm, "bg-sec-red"]].filter(([, list]) => (list as string[]).length); })().map(([t, list, bg]) => (
            <div key={t as string} className="grid min-w-0 grid-cols-[minmax(0,1fr)] overflow-hidden rounded-[2mm] border sm:grid-cols-[28mm_minmax(0,1fr)]">
              <div className={`flex items-center justify-center px-[2mm] py-[1mm] text-center font-bold text-primary-foreground ${bg}`}>{t as string}</div>
              <ul className={`ddx-dots flex flex-wrap gap-x-[5mm] gap-y-[1mm] p-[2mm] pl-[5mm] ${t === "Common / Likely" ? "dot-green" : t === "Less Common" ? "dot-orange" : t === "Rare / Very Rare" ? "dot-purple" : "dot-red"}`}>{(list as string[])?.map((x, i) => <li className="max-w-full break-words pr-[1mm]" key={i}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
        {!isNonClinical(p.number, p.presentation) && <VariantPatterns variants={p.variantDdx} />}
      </Sec>}
      {(p.masquerades?.length || p.notToBeMissed?.length) ? (
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[2mm]">
          <Sec title="Masquerades to Rule Out (Murtagh)" color="orange">
            <table className="grid-t"><tbody>{p.masquerades?.map((m, i) => <tr key={i}><td className="lbl">{m.masquerade}</td><td><Points text={m.clue} /></td></tr>)}</tbody></table>
          </Sec>
          <Sec title="Not To Be Missed – Actively Exclude" color="red">
            <table className="grid-t"><tbody>{p.notToBeMissed?.map((m, i) => <tr key={i}><td className="lbl">{m.condition}</td><td><b><Points text={m.why} /></b><div className="mt-[0.5mm]">Exclude with:</div><Points text={(m.ruleOut ?? "").replace(/,\s+(?![^()]*\))/g, "; ")} /></td></tr>)}</tbody></table>
          </Sec>
        </div>
      ) : null}
      <Sec n="12" title="Treatment of Each Condition – Drugs, Doses, Side Effects, Contraindications & Monitoring" color="blue">
        {p.number === 26 && <p className="cp-clinical-caution"><strong>Original treatment content – clinical review required.</strong> The supplementary rows supplied in the original include mismatched treatments: aspirin under reflux, glyceryl trinitrate under pulmonary embolism, and non-zoster regimens under shingles. These are preserved for comparison, not endorsed as treatment for those conditions. Use the condition-specific Step 11 pathway and current Australian prescribing references; hospital protocols govern acute antithrombotic treatment.</p>}
        <table className="grid-t">
          <thead><tr><th className="w-[14%]">Condition</th><th className="w-[30%]">Key Medicines & Adult Dose (Australia)</th><th>Common Side Effects</th><th>Contraindications / Cautions</th><th>Monitoring / Follow-Up</th><th className="w-[11%]">Evidence</th></tr></thead>
          <tbody>{p.conditionMgmt?.map((c, i) => (
            <tr key={i}><td className="lbl">{c.condition}</td><td>{p.number === 26 ? <Points text={c.medicines} /> : <GreenDrugs text={c.medicines} names={drugNames} />}{!master && findAllDrugs(c.condition) ? <div><b>All drug options:</b> <GreenDrugs text={findAllDrugs(c.condition) ?? ""} names={drugNames} /></div> : null}</td><td>{p.number === 26 ? <Points text={c.sideEffects} /> : c.sideEffects}</td><td>{p.number === 26 ? <Points text={c.contraindications} /> : c.contraindications}</td><td>{p.number === 26 ? <Points text={c.monitoring} /> : c.monitoring}</td><td className="text-[0.8em]">{c.evidence ?? evidenceFor(c.condition + " " + c.medicines)}</td></tr>
          ))}
          {!master && ddxRows(p).map((r, i) => (
            <tr key={"d" + i}><td className="lbl">{r.ddx}</td><td colSpan={4}>{r.drugs.length ? <><b>Medicines:</b> <GreenDrugs text={r.drugs.map((x) => `${x.drug} ${x.dose}`).join("; ")} /> – see page 4. {findAllDrugs(r.ddx) ? <><b>All drug options:</b> <GreenDrugs text={findAllDrugs(r.ddx)} /> </> : null}</> : null}{r.proc.length ? <><b>Procedure:</b> {r.proc.map((x) => `${x.procedure} (${x.indication})`).join("; ")}. </> : null}{!r.drugs.length && !r.proc.length ? (() => { const t = findStandardTx(r.ddx); return t ? <><b>Standard:</b> <GreenDrugs text={t.tx} />. {t.proc ? <><b>Procedure:</b> {t.proc}. </> : null}{t.home ? <><b>Home:</b> {t.home}. </> : null}{t.refer ? <><b>Refer:</b> {t.refer}. </> : null}{t.all ? <><b>All drug options:</b> <GreenDrugs text={t.all} /></> : null}</> : <><b>Refer:</b> GP specialist referral for confirmation and specialist-led therapy (urgency per severity).</>; })() : null}</td><td className="text-[0.8em]">{evidenceFor(r.ddx + " " + r.drugs.map((x) => x.drug).join(" "))}</td></tr>
          ))}</tbody>
        </table>
        {master && !p.conditionMgmt?.length && <p className="cp-prompt">No treatment rows supplied in this sheet.</p>}
      </Sec>
      {(() => {
        const sa = master ? [] : specialActionsFor(p.title ?? "").slice(0, 4);
        const cols = [
          p.procedures?.length ? ["Procedures", <table className="grid-t"><tbody>{p.procedures.map((x, i) => <tr key={i}><td className="lbl">{x.procedure}</td><td><GreenDrugs text={x.indication} /></td></tr>)}</tbody></table>] : null,
          p.homeRemedies?.length ? ["Home Remedies / Self-Care", <Ticks items={p.homeRemedies} drugs />] : null,
          p.homeCare?.length ? ["Home Care & Monitoring", <Ticks items={p.homeCare} />] : null,
          sa.length ? ["Special Actions", <div>{sa.map((x) => <div key={x.key}><b>{x.key}:</b> {x.items.join("; ")}.</div>)}</div>] : null,
        ].filter(Boolean) as [string, ReactNode][];
        return cols.length || master ? (
          <Sec n="13" title="Treatment Extras – Procedures, Home Remedies, Home Care & Special Actions" color="purple">
            <div className={master ? "cp-source-extras" : "grid gap-[2mm]"} style={master || !cols.length ? undefined : { gridTemplateColumns: `repeat(${cols.length}, minmax(0,1fr))` }}>
              {cols.map(([t, c]) => <div key={t}><div className="font-bold">{t}</div>{c}</div>)}{!cols.length && <p className="cp-prompt">No procedures or home-care content supplied.</p>}
            </div>
          </Sec>
        ) : null;
      })()}
    </FitSheet>
  );
}

/** Page 5: medicines reference. */
export function SheetThree({ p, master = false }: { p: Presentation; master?: boolean }) {
  return (
    <FitSheet>
      {!master && <Header p={p} page={4} sub="All medicines together – doses, side effects, interactions, monitoring, PBS · special populations" />}
      {(() => { const names = [...new Set((p.drugs ?? []).map((x) => x.drug))]; return names.length ? <p><b className="text-navy">All drugs on this sheet:</b> {names.join(" · ")}</p> : null; })()}
      <Sec n="14" title="Drug Reference – Doses, Side Effects, Contraindications, Interactions & Monitoring" color="purple">
        <table className="grid-t text-[0.88em] leading-[1.15]">
          <thead><tr><th>Drug (Class)</th><th>Indication</th><th className="w-[17%]">Dose (Adult)</th><th>Side Effects</th><th>Contraindications</th><th className="w-[17%]">Key Interactions</th><th>Monitoring</th><th>PBS / Schedule</th></tr></thead>
          <tbody>{p.drugs?.map((x, i) => (
            <tr key={i}><td className="lbl"><span className="text-sec-green">{x.drug}</span><div className="font-normal text-sec-blue">{x.class}</div></td><td><GreenDrugs text={x.indication} /></td><td className="font-semibold text-sec-green">{p.number === 26 ? <Points text={x.dose} /> : x.dose}</td><td>{p.number === 26 ? <Points text={x.sideEffects} /> : x.sideEffects}</td><td>{p.number === 26 ? <Points text={x.contraindications} /> : x.contraindications}</td><td>{p.number === 26 ? <Points text={x.interactions} /> : <GreenDrugs text={x.interactions} />}</td><td>{p.number === 26 ? <Points text={x.monitoring} /> : x.monitoring}</td><td>{x.pbs}</td></tr>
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
export function SheetFour({ p, master = false }: { p: Presentation; master?: boolean }) {
  return (
    <FitSheet>
      {!master && <Header p={p} page={5} sub="Prevention → patient education → follow-up & referral → safety-netting → GP domains & closing the consultation" />}
      <div className={master ? "cp-source-closing" : "grid grid-cols-4 gap-[2mm]"}>
        <Sec n="15" title="Prevention & Risk Factors" color="green"><Ticks items={p.chronicPrevention} /></Sec>
        <Sec n="16" title="Patient Education" color="blue"><Ticks items={p.patientEducation} /></Sec>
        <Sec n="17" title="Follow-Up & Referral" color="orange">
          <Ticks items={p.followUp} />
          <table className="grid-t mt-[1mm]"><tbody>{p.referral?.map((r, i) => <tr key={i}><td className="lbl">{r.specialist}</td><td>{r.when}</td></tr>)}</tbody></table>
        </Sec>
        <Sec n="18" title="Safety-Netting" color="red"><Ticks items={p.safetyNet} check /></Sec>
        {!master && <TemplateDetails t={(p as any).template} />}
      </div>
      {!master && <ConsultDomains p={p} />}
      <Sec n={master ? "19" : undefined} title="Key Take-Home Points" color="green"><Ticks items={p.takeHome} /></Sec>
      {master && <><TemplateDetails t={p.template} />{p.completionChecklist?.length ? <Sec title="Completion checklist" color="green"><Ticks items={p.completionChecklist} check /></Sec> : null}<ConsultDomains p={p} /></>}
      <p className="text-[7.5pt] text-muted-foreground"><b>References:</b> {p.references?.join(" · ")}</p>
    </FitSheet>
  );
}

const GROUPS = [["Common causes", "common", "bg-sec-green", "dot-green"], ["Less common causes", "lessCommon", "bg-sec-orange", "dot-orange"], ["⚠ Rare / must not miss", "rare", "bg-sec-red", "dot-red"]] as const;
/** Sort a variant's comma-separated causes under the sheet's own common / less common / rare lists. */
export function groupByLikelihood(text: string, d?: { common?: string[]; lessCommon?: string[]; rare?: string[] }) {
  const out: { common: string[]; lessCommon: string[]; rare: string[]; other: string[] } = { common: [], lessCommon: [], rare: [], other: [] };
  // Explicitly labelled text ("Common: a; b · Less common: c · Rare: d") keeps the author's grouping.
  const LABEL = /^(common|less common|uncommon|rare|very rare)\s*:\s*/i;
  text = typeof text === "string" ? text : "";
  const parts = text.split(/\s*·\s*/);
  if (parts.some((x) => LABEL.test(x))) {
    for (const part of parts) {
      const m = part.match(LABEL); const lab = m?.[1]?.toLowerCase();
      const key: keyof typeof out = !lab ? "other" : lab === "common" ? "common" : lab.includes("rare") ? "rare" : "lessCommon";
      out[key].push(...part.replace(LABEL, "").split(/\s*;\s*/).map((x) => x.trim()).filter(Boolean));
    }
    return out;
  }
  const xs = text.split(/\s*[;,]\s*/).map((x) => x.trim()).filter(Boolean);
  const kw = (t: unknown) => new Set(String(t ?? "").toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3));
  for (const x of xs) {
    const w = kw(x); let best: keyof typeof out = "other"; let score = 0;
    for (const [, key] of GROUPS) for (const c of d?.[key] ?? []) { let n = 0; for (const k of kw(c)) if (w.has(k)) n++; if (n > score) { score = n; best = key; } }
    out[best].push(x);
  }
  return out;
}
