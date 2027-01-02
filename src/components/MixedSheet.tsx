import { useEffect, useRef, useState, type ReactNode } from "react";
import { Safety } from "./SafetyLines";
import { dropRepeats, isPurpose } from "@/lib/questionOverlap";
import { mergeDiscriminatingQuestions } from "@/lib/discriminatingQuestions";
import { useHydrated } from "@tanstack/react-router";
import formats from "@/data/refs/admin-formats.json";
import type { Presentation } from "@/lib/presentations";
import { mixedGroup, SAFEGUARDING_GROUP } from "@/lib/mixedSheets";
import { isAssessmentVisit } from "@/lib/assessmentVisits";
import { adminKind, type AdminKind } from "@/lib/nonClinical";
import { presentationModules, substantive } from "@/lib/presentationClassification";
import { highlightClinical, termsFromNames } from "@/lib/clinicalHighlight";
import { CLINICAL_ICONS } from "@/lib/clinicalIcons";
import { splitInvestigations, ecgIndicated } from "@/lib/investigationSplit";
import { accuracyValues } from "@/lib/diagnosticAccuracy";
import { splitDdx } from "@/lib/ddxTiers";
import { Sec, FitSheet, InvestigationRows, RiskAssessment, PresentationEcg } from "./Sheets";
import { PresentationBanner } from "./PresentationBanner";
import { DiagnosticAccuracy } from "./DiagnosticAccuracy";
import { Step11Matrix, buildRows } from "./Step11Matrix";
import { TemplateDetails } from "./TemplateDetails";
import { ConsultDomains } from "./ConsultDomains";
import { ActionDisclosure } from "./ActionDisclosure";
import { assessmentPathway } from "@/lib/assessmentPathway";
import { Link } from "@tanstack/react-router";
import { workKind, isWorkMentalHealth, stageTwo, decisionOptions, workExamination, workCertificate, workPlan, WORK_LINKS } from "@/lib/workInjury";

/**
 * Mixed clinical + administrative layout (owner, 21 Dec 2026): the request and its rules, the targeted clinical assessment, then the decision and the document.
 * Every statement comes from the sheet itself; a step with no content is left out. No well/unwell triage, ABCDE or SOCRATES is imposed.
 */
type Row = Record<string, unknown>;
type Fmt = { label: string; pages: { sub: string; steps: [string, string, string[]][] }[] };
/** Mental state rows inside a sheet's examination list are shown under their own heading on safeguarding sheets. */
const MENTAL_STATE = /\b(?:mental state|mental health|psychological|psychiatric|cognit\w*|affect|mood|suicid\w*|self-harm|emotional|trauma response)\b/i;
const NAV_REST = [ ["History", "4"], ["Examination", "6"], ["Tests", "7"], ["Decision", "10"], ["Document", "12"], ["Treatment", "13"], ["Follow-up", "14"], ["Domains", "domains"]] as const;
const NAV_REQUEST = [["Overview", "overview"], ["Request", "1"], ["Rules", "2"], ["Safety", "3"], ...NAV_REST] as const;
const NAV_SAFETY = [["Overview", "overview"], ["Safety", "1"], ["Setting", "2"], ["Duties", "3"], ...NAV_REST] as const;

const text = (v: unknown) => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");
/** Sheet fields arrive as a text list, a table of rows, or a single line; all three are shown as written. */
function asList(v: unknown): (string | Row)[] {
  const list = Array.isArray(v) ? v : v === undefined || v === null ? [] : [v];
  return substantive(list.filter((x): x is string | Row => typeof x === "string" ? !!x.trim() : !!x && typeof x === "object" && !Array.isArray(x)));
}
const any = (...vs: unknown[]) => vs.some((v) => asList(v).length > 0);

function Items({ v, cols, positive }: { v: unknown; cols?: [string, string][]; positive?: string }) {
  const list = asList(v);
  if (!list.length) return null;
  const strings = list.filter((x): x is string => typeof x === "string");
  const rows = list.filter((x): x is Row => typeof x !== "string");
  const known = (cols ?? []).filter(([k]) => rows.some((r) => text(r[k])));
  const extra = [...new Set(rows.flatMap((r) => Object.keys(r)))].filter((k) => !known.some(([c]) => c === k) && rows.some((r) => text(r[k])));
  const all: [string, string][] = [...known, ...extra.map((k) => [k, k.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase())] as [string, string])];
  return <>
    {strings.length ? <ul className="cp-list">{strings.map((s, i) => <li key={i}>{s}</li>)}</ul> : null}
    {rows.length ? <table className="grid-t cp-table cp-striped" data-v2=""><thead><tr>{all.map(([k, label]) => <th key={k}>{label}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{all.map(([k, label], j) => <td key={k} data-label={label} className={j === 0 ? "lbl" : undefined}>{k === positive ? <span className="cp-positive-finding" data-nohl="">{text(r[k])}</span> : text(r[k])}</td>)}</tr>)}</tbody></table> : null}
  </>;
}
const Sub = ({ icon, children }: { icon: keyof typeof CLINICAL_ICONS; children: ReactNode }) => { const I = CLINICAL_ICONS[icon]; return <h4 className="cp-sub"><I aria-hidden="true" />{children}</h4>; };
const Part = ({ children }: { children: ReactNode }) => <h2 className="cp-part" data-nohl="">{children}</h2>;

export function MixedSheet({ p }: { p: Presentation }) {
  const root = useRef<HTMLDivElement>(null);
  const hydrated = useHydrated();
  const [active, setActive] = useState("overview");
  const [present, setPresent] = useState<Set<string> | null>(null);
  const raw = p.presentation ?? "";
  const t = (p.template ?? {}) as Row;
  const group = mixedGroup(p) ?? "Mixed clinical and administrative consultation";
  const sg = group === SAFEGUARDING_GROUP;
  const wk = workKind(p.number);
  const mh = isWorkMentalHealth(p.number);
  const NAV = sg || mh ? NAV_SAFETY : NAV_REQUEST;
  const stage2 = sg ? [] : stageTwo(group, p.number);
  const options = sg ? [] : decisionOptions(group, p.number);
  const no = sg || mh ? { safety: "1", request: "2", rules: "3" } : { request: "1", rules: "2", safety: "3" };
  const modules = presentationModules(p);
  const kind = adminKind(p.number, raw) as AdminKind | null;
  const fmt = kind ? (formats as unknown as Record<AdminKind, Fmt>)[kind] : undefined;
  const sn = t["safetyNet"] as { red?: string[]; amber?: string[]; green?: string[] } | string[] | undefined;
  const card = sn && !Array.isArray(sn) && (sn.red?.length || sn.amber?.length || sn.green?.length) ? sn : undefined;
  const hq = asList(t["historyQuestions"]);
  const hx = asList(p.history?.items);
  const f = p.positiveFindings;
  const { office, further, assessments } = splitInvestigations(substantive(p.investigations));
  const hasTool = !!p.riskTool?.rows?.length || !!p.riskTool?.actions?.length || assessments.length > 0;
  const d = p.differentials;
  const hasDdx = !!p.template?.ddxRows?.length || any(d?.common, d?.lessCommon, d?.rare, p.notToBeMissed, p.masquerades);
  const plainDdx = [...(d?.common ?? []), ...(d?.lessCommon ?? []), ...(d?.rare ?? [])].every((x) => typeof x === "string");
  const ddxRows = p.template?.ddxRows?.length ? p.template.ddxRows : hasDdx && plainDdx ? buildRows(p as Parameters<typeof buildRows>[0], (l) => splitDdx(l)) : [];
  const drugs = substantive(p.drugs);
  const mgmt = substantive(p.conditionMgmt);
  // Owner (2 Jan 2027): mnemonic first, then only questions not already asked; discriminating questions carry "If yes".
  const qText = (x: string | Row) => typeof x === "string" ? x : text(x["q"]) || text(x["question"]) || text(x["detail"]);
  const mnemonicAsked = p.history?.mnemonic ? hx.map(qText) : [];
  const hqShown = dropRepeats(hq, qText, mnemonicAsked);
  const hqRepeated = hq.filter((x) => !hqShown.includes(x));
  const hxShown = p.history?.mnemonic ? hx : dropRepeats(hx, qText, hq.map(qText));
  const discShown = dropRepeats(mergeDiscriminatingQuestions(p), (d) => d.question, [...mnemonicAsked, ...hqShown.map(qText)]).filter((d) => d.question.trim());
  const emergency = !mh && (modules.includes("triage") || sg) ? substantive(p.triage?.abcde) : [];
  const examRows = asList(p.examination);
  const mse = sg || mh ? examRows.filter((x) => typeof x !== "string" && MENTAL_STATE.test(text(x["area"]))) : [];
  const physical = examRows.filter((x) => !mse.includes(x));
  /** A sheet without a written pathway gets one assembled, in order, from its own agreed actions and follow-up. */
  const pathwayInfo = assessmentPathway(p);
  const pathway = pathwayInfo.steps;
  const assembled = pathwayInfo.origin !== 'authored' && pathway.length > 0;
  const call000 = substantive(p.triage?.call000);
  const rest = Object.fromEntries(Object.entries(t).filter(([k]) => !["context", "duties", "issues", "actions", "historyQuestions", "ddxRows", ...(card ? ["safetyNet"] : [])].includes(k)));

  const safety = card || call000.length || emergency.length ? <Sec n={no.safety} title={mh ? "Safety and risk first – self-harm, suicide and safety at work" : sg ? "Immediate safety and emergency features – before anything else" : "Safety check first – clinical risk comes before the paperwork"} color="red">

        {card ? <ul className="cp-urgency">{([
          ["emergency", "RED — Emergency / call 000", card.red ?? [], CLINICAL_ICONS.emergency],
          ["well", "GREEN — Stable / planned care", card.green ?? [], CLINICAL_ICONS.well],
        ] as const).filter(([, , items]) => items.length).map(([tone, title, items]) => <li data-urgency={tone} key={tone}><ActionDisclosure tone={tone} title={title} items={items} /></li>)}</ul> : null}
        {call000.length ? <><Sub icon="redFlag">000 and transfer if any</Sub><Items v={call000} /></> : null}
        {emergency.length ? <details className="cp-source-detail cp-abcde-detail"><summary>Emergency assessment — full detail</summary><ol className="cp-abcde">{emergency.map((x, i) => <li key={i}><b>{x.letter} · {x.label}:</b> {x.detail}</li>)}</ol></details> : null}
      </Sec> : null;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const terms = { conditions: termsFromNames([...(p.template?.ddxRows ?? []).map((x) => x.condition), ...(p.notToBeMissed ?? []).map((x) => x.condition), ...(p.masquerades ?? []).map((x) => x.masquerade)]) };
    const paint = () => { mutation.disconnect(); highlightClinical(el, terms); mutation.observe(el, { childList: true, subtree: true }); };
    const mutation = new MutationObserver(paint);
    paint();
    const observed = Array.from(el.querySelectorAll<HTMLElement>("[data-step], [data-cp-anchor]"));
    setPresent(new Set(observed.map((x) => x.dataset["cpAnchor"] ?? x.dataset["step"] ?? "")));
    const observer = new IntersectionObserver((entries) => { for (const e of entries) if (e.isIntersecting) { const node = e.target as HTMLElement; const key = node.dataset["cpAnchor"] ?? node.dataset["step"]; if (NAV.some(([, v]) => v === key)) setActive(key!); } }, { rootMargin: "-12% 0px -72% 0px" });
    observed.forEach((x) => observer.observe(x));
    return () => { observer.disconnect(); mutation.disconnect(); };
  }, [p]);
  const jump = (key: string) => {
    const node = root.current?.querySelector<HTMLElement>(`[data-step="${key}"], [data-cp-anchor="${key}"]`);
    const toggle = node?.querySelector<HTMLButtonElement>("[data-step-toggle]");
    if (toggle?.getAttribute("aria-expanded") === "false") toggle.click();
    node?.scrollIntoView({ block: "start", behavior: "instant" });
    toggle?.focus({ preventScroll: true }); setActive(key);
  };

  return <div ref={root} className="chest-pain-reference master-sheet mixed-sheet" data-testid="mixed-sheet" data-no-picture-tools={hydrated ? undefined : ""}>
<PresentationBanner p={p} anchor="overview" visit={mh ? "Mental health assessment with work-related additions" : wk === "review" ? "Work injury review – brief clinical review and progress certificate" : sg ? "Safeguarding consultation – clinical and protective" : isAssessmentVisit(p.number) ? "Assessment visit – purpose, focused assessment, decision and advice" : "Mixed clinical and administrative consultation"}><span><b>Type:</b> {group}</span></PresentationBanner>
    <nav className="cp-navigation no-print" aria-label="Sheet sections">{NAV.filter(([, key]) => !present || present.has(key)).map(([name, key]) => <button key={key} onClick={() => jump(key)} aria-current={active === key ? "location" : undefined}>{name}</button>)}</nav>
    <FitSheet>
      {p.subtitle ? <p className="cp-prompt">{p.subtitle}</p> : null}
      {any(p.objectives) ? <Sec title="Key objectives" color="blue" className="cp-objectives-card"><Items v={p.objectives} /></Sec> : null}

      <Part>{mh ? "Stage 1 — Safety, the problem and the rules" : sg ? "Part 1 — Safety, authority and duties" : "Stage 1 — The request and its rules"}</Part>
      {sg || mh ? safety : null}
      {any(t["context"], p.openingQuestions, t["note"]) || fmt ? <Sec n={no.request} title={sg ? "Setting, confidentiality and consent – who is present and what can be shared" : "Purpose and authority – who is asking, for what, and with whose consent"} color="blue">
        <Items v={t["context"]} cols={[["step", "Step"], ["ask", "Ask"]]} />
        {any(p.openingQuestions) ? <><Sub icon="clarification">Clarifying questions</Sub><Items v={p.openingQuestions} cols={[["patientSays", "Patient says"], ["ask", "Ask"], ["pointsTo", "Why it matters"]]} /></> : null}
        <Items v={t["note"]} />
        {fmt ? <details className="cp-source-detail"><summary>General steps for this type of request – {fmt.label}</summary>{fmt.pages.flatMap((pg) => pg.steps).map(([title, , items]) => <div key={title}><h4 className="cp-sub">{title}</h4><Items v={items} /></div>)}</details> : null}
      </Sec> : null}
      {any(t["duties"]) || p.professionalSections?.length ? <Sec n={no.rules} title={sg ? "Duties that apply – reporting, standards and sources" : "Rules that apply – duties, standards and sources"} color="purple">
        <Items v={t["duties"]} cols={[["duty", "Duty"], ["detail", "Detail"], ["source", "Source"]]} />
        {p.professionalSections?.map((s, i) => any(s.items) ? <div key={i}><Sub icon="clarification">{s.title}</Sub><Items v={s.items} /></div> : null)}
      </Sec> : null}
      {sg || mh ? null : safety}

      {hq.length || hx.length || any(p.discriminators, p.riskFactors, p.drugSexHistory, p.examination, f?.exam) || office.length || further.length || hasTool || any(f?.bloods, f?.imaging) || hasDdx || stage2.length ? <Part>{mh ? "Stage 2 — Mental health assessment with work-related additions" : sg ? "Part 2 — Targeted clinical assessment" : "Stage 2 — Adapted clinical assessment"}</Part> : null}
      {hq.length || hx.length || stage2.length || any(p.discriminators, p.closingQuestions) ? <Sec n="4" title={mh ? "History – what has happened, work factors and what has been done" : sg ? "Focused history – safety, risk and what has happened" : "Focused history – what the decision depends on"} color="green">
        {stage2.length ? <div data-testid="stage-two"><Sub icon="clarification">{wk === "review" ? "Since the last visit – events, tests, treatment and rehabilitation" : "Chronology, background and what has already been done"}</Sub><Items v={stage2} cols={[["area", "Area"], ["ask", "Ask"], ["why", "Why it matters"]]} /></div> : null}
        {hx.length && p.history?.mnemonic ? <><Sub icon="clarification">{p.history.mnemonic} questions</Sub><Items v={hx} cols={[["letter", ""], ["label", "Area"], ["question", "Question"], ["detail", "Detail"]]} /></> : null}
        {hqShown.length ? <Sub icon="clarification">{hx.length && p.history?.mnemonic ? "Other questions specific to this visit" : "Questions specific to this visit"}</Sub> : null}
        {hqShown.length ? <ol className="cp-asks">{hqShown.map((x, i) => typeof x === "string" ? <li className="cp-ask" key={i}><p className="cp-question"><span className="cp-num">{i + 1}</span>{x}</p></li> : <li className="cp-ask" key={i} data-has-clarification={text(x["why"]) || text(x["area"]) ? "" : undefined}><p className="cp-question"><span className="cp-num">{i + 1}</span>{text(x["q"])}</p>{text(x["why"]) || text(x["area"]) ? <div className="cp-clarify">{text(x["area"]) ? <p className="cp-prompt" data-nohl=""><b>{text(x["area"])}</b></p> : null}{text(x["why"]) ? (isPurpose(text(x["why"])) ? <p className="cp-why"><b>Why ask:</b> {text(x["why"])}</p> : <p className="cp-yes"><b>If yes:</b> {text(x["why"])}</p>) : null}</div> : null}</li>)}</ol> : null}
        {hx.length && !p.history?.mnemonic ? (hq.length ? <details className="cp-source-detail"><summary>Additional questions</summary><Items v={hxShown} cols={[["letter", ""], ["label", "Area"], ["question", "Question"], ["detail", "Detail"]]} /></details> : <Items v={hx} cols={[["letter", ""], ["label", "Area"], ["question", "Question"], ["detail", "Detail"]]} />) : null}
        {discShown.length ? <><Sub icon="differential">Discriminating questions</Sub><ol className="cp-asks">{discShown.map((d, i) => <li className="cp-ask" key={i} data-has-clarification=""><p className="cp-question"><span className="cp-num">{hqShown.length + i + 1}</span>{d.question}</p><div className="cp-clarify"><p className="cp-yes"><b>If yes:</b> {[d.cause, d.positive].filter(Boolean).join(" — ")}{d.followUp ? ` → then ask: ${d.followUp}` : ""}</p></div></li>)}</ol><p className="cp-prompt">A “no” answer makes the linked cause less likely but does not exclude it unless the line says so.</p></> : null}
        {any(p.discriminators) && asList(p.discriminators).some((d) => typeof d !== "string" && !discShown.some((x) => x.question === text(d["question"]))) ? <details className="cp-source-detail"><summary>Discriminating questions – same questions, other wording</summary><Items v={asList(p.discriminators).filter((d) => typeof d !== "string" && !discShown.some((x) => x.question === text(d["question"])))} cols={[["cause", "Cause"], ["question", "Question"], ["positive", "Positive answer"], ["followUp", "Then ask"]]} positive="positive" /></details> : null}
        {hqRepeated.length ? <details className="cp-source-detail"><summary>Same questions, other wording ({hqRepeated.length})</summary><Items v={hqRepeated} cols={[["area", "Area"], ["q", "Question"], ["why", "Why it matters"]]} /></details> : null}
        <Items v={p.closingQuestions} cols={[["patientSays", "Patient says"], ["ask", "Ask"], ["pointsTo", "Why it matters"]]} />
      </Sec> : null}
      {any(p.riskFactors, p.drugSexHistory) ? <Sec n="5" title="Function, background and risk factors" color="teal">
        <Items v={p.riskFactors} cols={[["group", "Area"], ["detail", "Detail"]]} />
        {any(p.drugSexHistory) ? <><Sub icon="medicines">Medicines, substances and sensitive history</Sub><Items v={p.drugSexHistory} cols={[["topic", "Topic"], ["ask", "Ask"], ["why", "Why"]]} /></> : null}
      </Sec> : null}
      {any(p.examination, f?.exam) || (wk && wk !== "certificate") ? <Sec n="6" title={mh ? "Mental state examination and focused physical check" : sg ? "Targeted examination – injuries, physical findings and mental state" : "Focused examination – only what the decision needs"} color="teal">
        {wk && wk !== "certificate" ? <><Sub icon="clarification">{mh ? "What to assess" : "Work injury – how to examine and record"}</Sub><Items v={workExamination(wk)} /></> : null}
        {mse.length && physical.length ? <Sub icon="clarification">Physical examination</Sub> : null}
        <Items v={physical} cols={[["area", "Area"], ["detail", "What to examine"]]} />
        {mse.length ? <><Sub icon="clarification">Mental state examination</Sub><Items v={mse} cols={[["area", "Area"], ["detail", "What to assess"]]} /></> : null}
        {f?.exam?.length ? <><Sub icon="clarification">Positive findings – significance</Sub>
          <table className="grid-t cp-table" data-v2=""><thead><tr><th>Positive finding</th><th>Suggests</th>{f.exam.some((x) => accuracyValues(x).length || x.context) ? <th>Accuracy</th> : null}</tr></thead>
            <tbody>{f.exam.map((x, i) => <tr key={i}><td className="lbl" data-label="Positive finding"><span className="cp-positive-finding" data-nohl="">{x.sign}</span></td><td data-label="Suggests">{x.suggests}</td>{f.exam.some((y) => accuracyValues(y).length || y.context) ? <td data-label="Accuracy">{accuracyValues(x).length ? <DiagnosticAccuracy claim={x} /> : x.context ? <span className="cp-prompt">{x.context}</span> : null}</td> : null}</tr>)}</tbody></table></> : null}
      </Sec> : null}
      {office.length || hasTool || ecgIndicated(p) ? <Sec n="7" title="Office tests and scoring tools" color="green">
        <InvestigationRows p={p} rows={office} />
        <PresentationEcg p={p} />
        {hasTool ? <RiskAssessment p={p} assessments={assessments} /> : null}
      </Sec> : null}
      {further.length || any(f?.bloods, f?.imaging) ? <Sec n="8" title="Further investigations, pathology and imaging – only when they change the decision" color="purple">
        <InvestigationRows p={p} rows={further} />
        {any(f?.bloods) ? <><Sub icon="bloods">Pathology – positive results</Sub><Items v={f?.bloods} cols={[["test", "Test"], ["result", "Positive result"], ["suggests", "Significance"]]} positive="result" /></> : null}
        {any(f?.imaging) ? <><Sub icon="imaging">Imaging – positive signs</Sub><Items v={f?.imaging} cols={[["modality", "Imaging"], ["finding", "Positive sign"], ["suggests", "Significance"]]} positive="finding" /></> : null}
      </Sec> : null}
      {hasDdx ? <Sec n="9" title="Conditions that change the decision" color="blue">
        {ddxRows.length ? <Step11Matrix rows={ddxRows} masquerades={p.masquerades} variants={p.variantDdx} emphasis /> : null}
        {any(d?.common, d?.lessCommon, d?.rare) ? <details className="cp-source-detail" open={!plainDdx}><summary>Additional differential descriptions</summary><Items v={[...(d?.common ?? []), ...(d?.lessCommon ?? []), ...(d?.rare ?? [])]} /></details> : null}
        {any(p.notToBeMissed) ? <><Sub icon="redFlag">Not to be missed</Sub><Items v={p.notToBeMissed} cols={[["condition", "Condition"], ["why", "Why"], ["ruleOut", "Exclude with"]]} /></> : null}
        {any(p.masquerades) ? <><Sub icon="differential">Masquerades</Sub><Items v={p.masquerades} cols={[["masquerade", "Masquerade"], ["clue", "Clue"]]} /></> : null}
      </Sec> : null}

      <Part>{mh ? "Stage 3 — Formulation, plan and certificate" : sg ? "Part 3 — Decision, documentation and referral" : "Stage 3 — Decision, document and plan"}</Part>
      {pathway.length || options.length || any(t["switchToClinical"]) ? <Sec n="10" title="Decision pathway" color="blue">
        {options.length ? <div data-testid="decision-options"><Sub icon="clarification">The visit ends in one of these</Sub><Items v={options} /></div> : null}
        {assembled ? <p className="cp-prompt" data-nohl="">{pathwayInfo.origin === 'assessment' ? "Assessment branches from this sheet’s existing questions and answer cues; not a validated decision rule." : "Assembled in order from this sheet's agreed actions and follow-up."}</p> : null}
        {pathway.length ? <ol className="cp-pathway">{pathway.map((s, i) => <li key={i}><span>{i + 1}</span><div>{s}</div></li>)}</ol> : null}
        {any(t["switchToClinical"]) ? <><Sub icon="redFlag">Switch to a full clinical assessment when</Sub><Items v={t["switchToClinical"]} /></> : null}
      </Sec> : null}
      {any(t["issues"]) ? <Sec n="11" title="Issues and how to resolve them" color="orange"><Items v={t["issues"]} cols={[["issue", "Issue"], ["need", "Need"], ["solution", "Solution"], ["detail", "Detail"]]} /></Sec> : null}
      {any(t["sampleWording"], t["documents"]) || wk ? <Sec n="12" title={wk ? "The certificate – what to write, wording and documents" : "What to write – wording and documents"} color="green">
        {wk ? <div data-testid="work-certificate"><Sub icon="clarification">{wk === "review" ? "Progress certificate" : "Certificate of capacity"}</Sub><Items v={workCertificate(wk)} />
          {wk === "certificate" ? <p className="cp-prompt no-print" data-nohl="">New injury not yet assessed: <Link to="/p/$num" params={{ num: String(WORK_LINKS.initial) }} className="underline">I injured myself at work</Link>. Review of a known injury: <Link to="/p/$num" params={{ num: String(WORK_LINKS.review) }} className="underline">progress certificate following a workplace injury</Link>.</p>
            : <p className="cp-prompt no-print" data-nohl="">See also: <Link to="/p/$num" params={{ num: String(WORK_LINKS.certificate) }} className="underline">I need a workers compensation medical certificate</Link>.</p>}</div> : null}
        {any(t["sampleWording"]) ? <><Sub icon="clarification">Sample wording</Sub><Items v={t["sampleWording"]} /></> : null}
        {any(t["documents"]) ? <><Sub icon="clarification">Documents</Sub><Items v={t["documents"]} cols={[["document", "Document"], ["purpose", "Purpose"], ["detail", "Detail"]]} /></> : null}
      </Sec> : null}
      {mgmt.length || drugs.length || any(p.interactionAlerts, p.specialPopulations, p.procedures, p.homeCare, p.homeRemedies) ? <Sec n="13" title="Treatment where clinically indicated – secondary to the assessment" color="purple">
        {mgmt.length ? <table className="grid-t cp-table cp-striped cp-drugref" data-v2=""><thead><tr><th>Condition</th><th>Medication, dose and safety</th>{mgmt.some((c) => text((c as Row)["evidence"])) ? <th>Evidence</th> : null}</tr></thead>
          <tbody>{mgmt.map((c0, i) => { const c = c0 as Row; return <tr key={i}><td className="lbl" data-label="Condition">{text(c["condition"])}</td><td data-label="Medication, dose and safety"><div className="cp-regimen">{text(c["medicines"])}</div><Safety contra={text(c["contraindications"])} se={text(c["sideEffects"])} monitoring={text(c["monitoring"])} /></td>{mgmt.some((m) => text((m as Row)["evidence"])) ? <td data-label="Evidence">{text(c["evidence"])}</td> : null}</tr>; })}</tbody></table> : null}
        {drugs.length ? <><Sub icon="medicines">Medicine reference</Sub><table className="grid-t cp-table cp-striped cp-drugref" data-v2=""><thead><tr><th>Drug and class</th><th>Indication</th><th>Dose and safety</th></tr></thead>
          <tbody>{drugs.map((x, i) => <tr key={i}><td className="lbl" data-label="Drug"><span className="hl-drug" data-nohl="">{x.drug}</span>{x.class ? <span className="cp-prompt">{x.class}</span> : null}{x.pbs ? <span className="cp-prompt">PBS (as recorded – check the current listing): {x.pbs}</span> : null}</td><td data-label="Indication">{x.indication}</td><td data-label="Dose and safety"><div className="step13-dose">{x.dose || "—"}</div><Safety doseNote={x.doseNote} contra={x.contraindications} se={x.sideEffects} interactions={x.interactions} monitoring={x.monitoring} /></td></tr>)}</tbody></table></> : null}
        {any(p.interactionAlerts) ? <div className="cp-warning"><Sub icon="contraindication">High-risk interactions</Sub><Items v={p.interactionAlerts} /></div> : null}
        {any(p.specialPopulations) ? <><Sub icon="paediatric">Special populations</Sub><Items v={p.specialPopulations} cols={[["group", "Group"], ["advice", "Advice"], ["detail", "Detail"]]} /></> : null}
        {any(p.procedures) ? <><Sub icon="procedure">Procedures</Sub><Items v={p.procedures} cols={[["procedure", "Procedure"], ["indication", "Indication"]]} /></> : null}
        {any(p.homeCare, p.homeRemedies) ? <><Sub icon="homeCare">Home care and self-care</Sub><Items v={[...(p.homeCare ?? []), ...(p.homeRemedies ?? [])]} /></> : null}
        <p className="cp-prompt">Verify doses against current Therapeutic Guidelines, the Australian Medicines Handbook and product information before prescribing.</p>
      </Sec> : null}
      {any(t["actions"], p.followUp, p.patientEducation, p.chronicPrevention) || wk ? <Sec n="14" title="Agreed actions, advice and follow-up" color="orange">
        <Items v={t["actions"]} cols={[["action", "Action"], ["who", "Who"], ["when", "When"], ["detail", "Detail"]]} />
        {wk && wk !== "certificate" ? <><Sub icon="clarification">Work-related plan</Sub><Items v={workPlan(wk)} /></> : null}
        {any(p.patientEducation) ? <><Sub icon="clarification">What to tell the patient</Sub><Items v={p.patientEducation} /></> : null}
        {any(p.chronicPrevention) ? <><Sub icon="riskFactors">Prevention and risk reduction</Sub><Items v={p.chronicPrevention} /></> : null}
        {any(p.followUp) ? <><Sub icon="monitoring">Follow-up and review</Sub><Items v={p.followUp} /></> : null}
      </Sec> : null}
      {any(p.referral, p.safetyNet, p.takeHome, p.completionChecklist, card?.amber) ? <Sec n="15" title="Referral, safety-netting and key points" color="red">
        <Items v={p.referral} cols={[["specialist", "Refer to"], ["when", "When"]]} />
        <ActionDisclosure tone="unwell" title="AMBER — Safety-netting and review advice" items={card?.amber ?? []} />
        {any(p.safetyNet) ? <><Sub icon="redFlag">Safety-netting</Sub><Items v={p.safetyNet} /></> : null}
        {any(p.takeHome) ? <><Sub icon="clarification">Key points</Sub><Items v={p.takeHome} /></> : null}
        {any(p.completionChecklist) ? <><Sub icon="clarification">Completion checklist</Sub><Items v={p.completionChecklist} /></> : null}
      </Sec> : null}
      <TemplateDetails t={Object.keys(rest).some((k) => k !== "template") ? rest : undefined} />
      <ConsultDomains p={p} carePlanVerified={false} />
      {p.references?.length ? <p className="cp-prompt"><b>References:</b> {p.references.join(" · ")}</p> : null}
    </FitSheet>
    <aside className="cp-reference-note"><strong>Clinical education and reference only.</strong> Not a substitute for individual assessment. {sg ? "Check current state and territory reporting law and local referral pathways before acting." : "Check the current form, scheme rules and jurisdiction before certifying."}</aside>
  </div>;
}
