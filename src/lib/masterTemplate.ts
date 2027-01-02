/** Master presentation template (owner, 18 Dec 2026; rolled out to every clinical sheet 21 Dec 2026). Chest pain and asthma carry hand-built `redesign` blocks; every other clinical sheet is laid out from its own fields by deriveRedesign. */
import { classifyPresentation } from "./presentationClassification";
import { KEEP_ORIGINAL } from "./keepOriginal";
import { isRequestPresentation, isRoutineMentalHealth } from "./nonClinical";
import { adaptiveQuestion } from "./complaintQuestions";
import { isWorkThreeStage } from "./workInjury";
import { patientWords } from "./sheetHeader";
import { termIn } from "./termMatch";
import { sameQuestion } from "./questionOverlap";
import { isAssessmentVisit } from "./assessmentVisits";
import EXCLUDED from "@/data/refs/master-template-exclusions.json";

/** Sheets with a hand-built `redesign` block. */
export const MASTER_TEMPLATE_SHEETS: ReadonlySet<number> = new Set([26, 62]);
const HELD_BACK: ReadonlySet<number> = new Set(EXCLUDED as number[]);

type RAG = { red?: string[]; amber?: string[]; green?: string[] };
export type MasterSource = {
  number: number; presentation?: string; title?: string; redesign?: Redesign;
  presentationCategory?: "A" | "B" | "C"; mentalHealthAssessment?: unknown; professionalSections?: unknown[];
  objectives?: string[]; triage?: { abcde?: unknown[] };
  history?: { mnemonic?: string; items?: { letter?: string; label?: string; question?: string; detail?: string }[] };
  template?: { historyQuestions?: { area?: string; q: string }[]; safetyNet?: unknown; [key: string]: unknown };
  conditionMgmt?: { condition: string; rowKey?: string; medicines: string; sideEffects: string; contraindications: string; initialManagement?: string; medication?: string; monitoring?: string; managementSource?: string }[];
};

/** Clinical (Type A) sheets only; non-clinical, request, mental-health-first and keep-original sheets keep their own layout. */
export function masterEligible(p: MasterSource): boolean {
  const title = p.presentation || p.title || "";
  if (isAssessmentVisit(p.number) || isWorkThreeStage(p.number) || HELD_BACK.has(p.number) || KEEP_ORIGINAL.has(p.number) || p.mentalHealthAssessment || p.professionalSections?.length) return false;
  if (classifyPresentation(p) !== "A" || isRequestPresentation(p.number, title) || isRoutineMentalHealth(p.number, title)) return false;
  return !!(p.triage?.abcde?.length && p.objectives?.length);
}

/** Layout from the sheet's own content: nothing is written, borrowed or matched by keyword. */
export function deriveRedesign(p: MasterSource): Redesign {
  const title = p.presentation || p.title || "";
  const hq = p.template?.historyQuestions ?? [];
  const asked = new Set(hq.map((h) => (h.q ?? "").trim().toLowerCase()));
  const structured = (p.history?.items ?? []).map((i) => ({ ...i, text: (i.question ?? i.detail ?? "").trim() })).filter((i) => (i.text || i.label?.trim()) && (!!i.label?.trim() || !asked.has(i.text.toLowerCase())))
    .map((i) => ({ q: [i.letter, i.label].filter((x) => x?.trim()).join(" · ") ? `${[i.letter, i.label].filter((x) => x?.trim()).join(" · ")}${i.text ? ` — ${i.text}` : ""}` : i.text }));
  // Owner (2 Jan 2027): mnemonic questions first, then only the questions the mnemonic did not already ask; a repeated question's reason moves under the mnemonic question.
  const painMnemonic = /SOCRATES|PQRST|OPQRST/i.test(p.history?.mnemonic ?? "");
  const mnemonicName = painMnemonic && !/pain|ache|sore|hurt/i.test(title) ? "" : p.history?.mnemonic;
  const history: Redesign["history"] = [];
  const mnemonic = (structured as HistoryAsk[]).map((x) => ({ ...x }));
  const other: HistoryAsk[] = [];
  hq.forEach((h, idx) => {
    const twin = mnemonic.find((m) => sameQuestion(m.q ?? "", h.q ?? ""));
    const why = (h as { why?: string }).why?.trim();
    if (twin) { if (why) twin.yes = [...(twin.yes ?? []), why]; twin.same = [...(twin.same ?? []), [h.area, h.q].filter((x) => x?.trim()).join(" — ")]; }
    else other.push({ idx });
  });
  if (mnemonic.length) history.push({ group: mnemonicName ? `${mnemonicName} questions` : hq.length ? "Structured questions" : "Focused questions", items: mnemonic });
  if (other.length) history.push({ group: mnemonic.length ? "Other questions" : "Focused questions", items: other });
  const sn = p.template?.safetyNet as RAG | undefined;
  const card = sn && [sn.red, sn.amber, sn.green].every((x) => Array.isArray(x)) && (sn.red!.length || sn.amber!.length || sn.green!.length) ? { red: sn.red!, amber: sn.amber!, green: sn.green! } : undefined;
  return {
    version: "derived-v1", derived: true,
    patientReply: patientWords(title) || title, secondQuestion: adaptiveQuestion(title),
    framework: mnemonicName || "focused questions",
    history,
    ...(card ? { actionCard: card } : {}),
    treatment: (p.conditionMgmt ?? []).map((c, source) => ({ c, source })).filter(({ c }) => c.condition?.trim()).map(({ c, source }) => ({ condition: c.condition, source, ...(c.rowKey ? { rowKey: c.rowKey } : {}), ...(c.initialManagement ? { note: c.initialManagement } : {}), ...(c.monitoring ? { monitoring: c.monitoring } : {}), rows: [{ line: "", drug: c.medication ?? "", dose: c.medicines, se: c.sideEffects, caution: c.contraindications }] })),
  };
}

/** The layout a sheet renders with, or undefined when it keeps its previous layout. Call with the effective (owner-edited) sheet. */
export function redesignFor(p: MasterSource): Redesign | undefined {
  if (MASTER_TEMPLATE_SHEETS.has(p.number) && p.redesign) return p.redesign;
  return masterEligible(p) ? deriveRedesign(p) : undefined;
}
export const usesMasterTemplate = (p: MasterSource) => !!redesignFor(p);

export type HistoryAsk = { q?: string; area?: string; idx?: number; clarify?: [string, string][]; yes?: string[]; same?: string[] };
export type TreatmentRow = { line: string; drug: string; dose: string; se: string; caution: string };
export type Redesign = {
  version: string; review?: string;
  /** Laid out from the sheet's own fields, not hand-built. */
  derived?: boolean;
  actionCard?: { red: string[]; amber: string[]; green: string[] };
  reviewSources?: { title: string; url: string }[]; patientReply: string; secondQuestion: string; framework: string;
  history: { group: string; items: HistoryAsk[] }[];
  examLinks?: number[][]; examLimits?: string[]; ecgNormal?: string;
  ddxLinks?: { number: number; label: string; with: string }[];
  treatment: { condition: string; rowKey?: string; source?: number; covers?: string[]; note?: string; monitoring?: string; evidence?: string; rows: TreatmentRow[] }[];
  keyMeds?: { indication: string; classes: [string, string][] }[];
  medNotes?: [string, string][]; medFootnote?: string;
  pbs?: { drug: string; listing: string; note: string; url: string }[]; pbsChecked?: string; pbsUnverified?: string;
  drugRef?: { drug: string; cls: string; indication: string; se: string; serious: string; interactions: string; monitoring: string }[];
};

/** Generic name without bracketed brand or abbreviation. */
export const genericName = (s: string) => s.replace(/\s*\([^)]*\)/g, "").trim();
/** Every Step 12 medicine must appear in the Step 14 reference (word match on the generic name). */
export function missingFromReference(treatment: Redesign["treatment"], reference: string[]): string[] {
  const ref = reference.join(" | ").toLowerCase();
  const names = new Set(treatment.flatMap((t) => t.rows.flatMap((r) => r.drug.split(/\s+or\s+/))).map((d) => d.replace(/\s*\d.*$/, "").trim().toLowerCase()));
  return [...names].filter((n) => n && !termIn(ref, n));
}
