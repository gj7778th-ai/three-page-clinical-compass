import { investigationIcon } from "@/lib/clinicalIcons";
import type { Presentation } from "@/lib/presentations";
import { batch005OfficeAssessment } from "@/lib/historyBatch005";
import { batch004OfficeAssessment } from "@/lib/historyBatch004";
import { batch003OfficeAssessment } from "@/lib/historyBatch003";
import { batch002OfficeAssessment } from "@/lib/historyBatch002";
import { chapterOfNumber } from "@/lib/chapterOf";
import { ecgContext, isUnrecognisedTest, misplacedCardiacTool, splitInvestigations, type InvestigationRow } from "@/lib/investigationSplit";

function sameTest<T>(test: string, list: T[] | undefined, key: (x: T) => string): T | undefined {
  const t = test.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  if (!t) return undefined;
  return (Array.isArray(list) ? list : []).find((x) => { if (!x || typeof key(x) !== "string") return false; const k = key(x).toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(); return !!k && (k.includes(t) || t.includes(k)); });
}

export function InvestigationIndex({ p }: { p: Presentation }) {
  const { office, further } = splitInvestigations(Array.isArray(p.investigations) ? p.investigations : []);
  return <><p>Immediate and office investigations: Step 8. Further investigations and risk assessment: Step 9.</p>
    {office.length ? <p><b>Step 8:</b> {office.map(x => x.test).join(" · ")}</p> : null}
    {further.length ? <p><b>Step 9:</b> {further.map(x => x.test).join(" · ")}</p> : null}</>;
}

export function InvestigationTable({ p, stage }: { p: Presentation; stage: "office" | "further" }) {
  const rows = splitInvestigations(Array.isArray(p.investigations) ? p.investigations : [])[stage];
  const assessment = batch002OfficeAssessment(p.number) ?? batch003OfficeAssessment(p.number) ?? batch004OfficeAssessment(p.number) ?? batch005OfficeAssessment(p.number);
  if (!rows.length && stage === "office" && assessment) return <><h4 className="cp-sub">Immediate / office assessment</h4><p>{assessment}</p><p className="text-[0.85em]">No additional stand-alone office investigation is listed in the original sheet; arrange further tests as indicated in Step 9.</p></>;
  if (!rows.length) return <p className="cp-clinical-caution">No {stage === "office" ? "immediate or office" : "further"} test is specified in the current sheet. Individual clinical review required if indicated.</p>;
  return <table className="grid-t cp-table" data-v2=""><thead><tr><th>Investigation</th><th>Indication / timing</th><th>Positive finding → significance</th></tr></thead><tbody>{rows.map((r: InvestigationRow, i) => { const I = investigationIcon(r.test); const b = sameTest(r.test, p.positiveFindings?.bloods, x => x.test); const im = sameTest(r.test, p.positiveFindings?.imaging, x => x.modality); const pos = r.positive || (b ? `${b.result} → ${b.suggests}` : im ? `${im.finding} → ${im.suggests}` : undefined); return <tr key={i}><td className="lbl" data-label="Investigation"><I aria-hidden="true" className="cp-sys" />{r.test}{isUnrecognisedTest(r.test) ? <p className="cp-clinical-caution">Setting requires review</p> : null}</td><td data-label="Indication / timing">{r.detail}</td><td data-label="Positive finding → significance">{pos || "No specific positive result documented; clinical review required."}</td></tr>; })}</tbody></table>;
}

export function InvestigationRisk({ p }: { p: Presentation }) {
  const t = p.riskTool;
  const hasTool = !!(t && Array.isArray(t.rows) && t.rows.length);
  const misplaced = hasTool && misplacedCardiacTool(t.name, p.presentation);
  return <><h4 className="cp-sub">Risk stratification</h4>
    {hasTool && !misplaced ? <><p><b>{t.name}</b></p><table className="grid-t"><thead><tr>{(Array.isArray(t.columns) ? t.columns : []).map((c,i) => <th key={i}>{c}</th>)}</tr></thead><tbody>{t.rows.map((row,i) => <tr key={i}>{(Array.isArray(row) ? row : Object.values(row ?? {})).map((c,j) => <td key={j}>{String(c ?? "")}</td>)}</tr>)}</tbody></table>
    {(Array.isArray(t.actions) ? t.actions : []).map((a,i) => <p key={i}><b>{a.band}:</b> {a.action}</p>)}
    {p.number !== 26 ? <p className="cp-clinical-caution">Existing risk tool: verify indication, population, setting and current evidence before use; individual clinical review pending.</p> : null}</> : <p className="cp-clinical-caution">{misplaced ? "Existing risk tool may be mismatched; withheld from clinical display pending verification." : "No validated presentation-specific risk tool is documented."} Use the presentation's triage, red flags, differential diagnoses and escalation pathway. Do not consider normal office tests alone sufficient to exclude serious disease.</p>}
    <p className="cp-clinical-caution">Emergency features or suspected time-critical disease require immediate escalation; do not delay for further investigation.</p>
  </>;
}

export function EcgContextNote({ p }: { p: Presentation }) {
 const guidance = ecgContext(p.presentation, chapterOfNumber(p.number));
 if (!guidance) return null;
 return <section className="mt-1"><h4 className="cp-sub">ECG / rhythm assessment</h4><p>{guidance}</p></section>;
}
