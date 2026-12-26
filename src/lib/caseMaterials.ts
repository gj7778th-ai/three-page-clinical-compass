import { pointCovered } from "./cbd";

/** Candidate-visible case facts sorted under plain headings; every line is the case's own wording. */
export type MaterialGroup = { heading: string; lines: string[] };

const SECRET = /role[- ]?player|(?<![a-z])actor(?![a-z])|simulated patient|examiner|do not (volunteer|reveal)|if asked|marking|model answer/i;
const W = (re: string, flags = "i") => new RegExp(`(?<![A-Za-z])(?:${re})(?![A-Za-z])`, flags);
// Order matters: the first heading whose pattern matches takes the sentence.
const HEADINGS: [string, RegExp, boolean?][] = [
  ["Observations", W("BP|blood pressure|HR|heart rate|pulse|RR|respiratory rate|SpO2|oxygen saturation|sats?|temp|temperature|BMI|GCS|weight|height|peak flow"), true],
  ["Imaging and ECG", W("ECG|electrocardiogram|x-?ray|CXR|CT|CTPA|MRI|ultrasound|echocardiogram|DEXA|mammogram|imaging|radiograph")],
  ["Test results", W("FBC|UEC|U&E|eGFR|creatinine|HbA1c|LFTs?|TSH|CRP|ESR|troponin|lipids?|cholesterol|urinalysis|urine|ACR|INR|ferritin|haemoglobin|Hb|BGL|glucose|ketones|PSA|D-dimer|pathology|biopsy|histology|swab|culture|spirometry|mmol/L|µmol/L|g/L"), true],
  ["Current medicines and allergies", W("medications?|medicines?|takes|taking|prescribed|allerg\\w*|inhaler|tablets?|insulin|\\d+ ?(?:mg|mcg|microgram|units)")],
  ["Documents or forms", W("letter|referral|discharge summary|certificate|form|report from|care plan|advance care directive|medical record")],
  ["Patient record", W("\\d+[- ]year[- ]old|aged?|lives?|works?|occupation|retired|history|family|smok\\w*|alcohol|pregnan\\w*|gravida|partner|wife|husband|children|setting|clinic|practice|hospital|community|presents?|presenting|attends?")],
];
const EVIDENCE = new Set(["Observations", "Imaging and ECG", "Test results", "Documents or forms"]);
export const NO_EVIDENCE_NOTE = "No test results, imaging or documents are supplied with this case.";

export function sentences(text: string): string[] {
  return text.split(/\n+|(?<=[.!?])\s+(?=[A-Z“"'])/).map((s) => s.trim()).filter(Boolean);
}

/** Groups the case text; questions and role-player or examiner lines are left out. Never adds a fact. */
export function groupMaterials(text: string): MaterialGroup[] {
  const groups = new Map<string, string[]>();
  const all = sentences(text).filter((s) => !s.endsWith("?") && !SECRET.test(s));
  for (const s of all) {
    const hit = HEADINGS.find(([, re, needsNumber]) => re.test(s) && (!needsNumber || /\d/.test(s)));
    if (!hit) continue;
    const list = groups.get(hit[0]) ?? [];
    if (!list.includes(s)) list.push(s);
    groups.set(hit[0], list);
  }
  if (!groups.has("Patient record") && all[0] && ![...groups.values()].some((l) => l.includes(all[0]!))) groups.set("Patient record", [all[0]]);
  const order = ["Patient record", "Observations", "Current medicines and allergies", "Test results", "Imaging and ECG", "Documents or forms"];
  return order.filter((h) => groups.has(h)).map((heading) => ({ heading, lines: groups.get(heading)! }));
}

/** One Case Materials table row: Type · Item · Detail. Splits "Label: text" only; wording is unchanged. */
export type MaterialRow = { type: string; item: string; detail: string };
export function materialRows(groups: { heading: string; lines: string[] }[]): MaterialRow[] {
  return groups.flatMap((g) => g.lines.flatMap((raw) => raw.split(/\n+/)).map((l) => l.trim()).filter(Boolean).map((line, i) => {
    const m = line.match(/^([A-Za-z][^:.]{1,38}):\s+(.+)$/s);
    return m ? { type: g.heading, item: m[1]!.trim(), detail: m[2]!.trim() } : { type: g.heading, item: `${g.heading} ${i + 1}`, detail: line };
  }));
}

export const hasEvidence = (groups: MaterialGroup[]) => groups.some((g) => EVIDENCE.has(g.heading) || g.heading.startsWith("Task "));

/** CBD and PESCI: case facts first; a task's own material joins only once that task has been reached. */
export function caseFileMaterials(c: { context?: string; patient?: string; complaint?: string; tasks: { material?: string[] }[] }, reached: number): MaterialGroup[] {
  const base = groupMaterials([c.context, c.patient, c.complaint].filter(Boolean).join("\n"));
  const staged = c.tasks.slice(0, reached + 1).flatMap((t, i) => t.material?.length ? [{ heading: `Task ${i + 1} material`, lines: t.material }] : []);
  return [...base, ...staged];
}

type Area = { name: string; re: RegExp; narrow: [RegExp, string][]; fallback: string };
const AREAS: Area[] = [
  { name: "history", re: W("history|ask\\w*|enquir\\w*|elicit\\w*|explor\\w*|onset|duration|symptoms?|risk factors?|ideas|concerns|expectations"), fallback: "the timeline and the features that separate the likely causes",
    narrow: [[W("red flags?|alarm"), "red flag symptoms"], [W("medications?|medicines?|allerg\\w*|drugs?"), "medicines and allergies"], [W("risk factors?|family|smok\\w*|alcohol"), "risk factors and family history"], [W("ideas|concerns|expectations|fears?|worr\\w*"), "the patient's ideas, concerns and expectations"], [W("social|work|function\\w*|home|carer|driving"), "social and functional impact"]] },
  { name: "examination", re: W("examin\\w*|inspect\\w*|palpat\\w*|auscultat\\w*|vital signs?|observations|mental state|MSE"), fallback: "the focused examination that would change your plan",
    narrow: [[W("vital signs?|observations|BP|pulse|SpO2|temperature"), "vital signs"], [W("mental state|MSE|cognit\\w*|capacity"), "mental state and cognition"], [W("neuro\\w*|power|reflex\\w*|sensation"), "the neurological examination"]] },
  { name: "tests", re: W("investigat\\w*|tests?|bloods?|pathology|imaging|x-?ray|ultrasound|CT|MRI|ECG|urinalysis|swab|biopsy|point[- ]of[- ]care|POC|spirometry"), fallback: "which tests are needed now and which can wait",
    narrow: [[W("point[- ]of[- ]care|POC|bedside|ECG|urinalysis|BGL|ketones"), "bedside and point-of-care tests"], [W("imaging|x-?ray|ultrasound|CT|MRI"), "imaging"], [W("bloods?|pathology|FBC|eGFR|HbA1c"), "blood tests"]] },
  { name: "diagnosis and reasoning", re: W("diagnos\\w*|differentials?|recogni[sz]\\w*|likely|exclude|rule out|cause"), fallback: "your leading diagnosis and what you must not miss",
    narrow: [[W("differentials?|exclude|rule out"), "the differential diagnosis, including what must be excluded"]] },
  { name: "treatment", re: W("treat\\w*|manag\\w*|prescri\\w*|commence|start\\w*|ceas\\w*|stop\\w*|dose|mg|analges\\w*|antibiotic\\w*|oxygen|therapy|medications?"), fallback: "what you would start, stop or change today",
    narrow: [[W("ceas\\w*|stop\\w*|withhold|contraindicat\\w*|interact\\w*"), "medicines to stop, withhold or avoid"], [W("dose|mg|prescri\\w*|commence|start\\w*"), "what you would prescribe, with route and dose"], [W("lifestyle|diet|exercise|education|non[- ]drug|physio\\w*"), "non-drug measures"]] },
  { name: "follow-up and safety-netting", re: W("follow[- ]up|review|safety[- ]net\\w*|return|recall|monitor\\w*|refer\\w*|escalat\\w*|transfer|retrieval|admit\\w*|handover"), fallback: "when you would review and what should bring the patient back sooner",
    narrow: [[W("refer\\w*|escalat\\w*|transfer|retrieval|admit\\w*|handover"), "referral, escalation or transfer"], [W("safety[- ]net\\w*|return"), "safety-netting advice"], [W("review|recall|monitor\\w*|follow[- ]up"), "timing of review and monitoring"]] },
  { name: "communication and professional duties", re: W("explain\\w*|communicat\\w*|shared|consent|cultur\\w*|interpreter|empath\\w*|document\\w*|notif\\w*|report\\w*|legal|mandatory|privacy|capacity"), fallback: "how you would explain this and reach an agreed plan",
    narrow: [[W("consent|capacity|legal|mandatory|notif\\w*|report\\w*|privacy|document\\w*"), "consent, documentation and any reporting duty"], [W("cultur\\w*|interpreter"), "culturally safe care"]] },
];
const SAFETY = W("urgent\\w*|emergenc\\w*|red flags?|escalat\\w*|transfer|retrieval|000|contraindicat\\w*|ceas\\w*|stop\\w*|sepsis|suicid\\w*|safety|life[- ]threatening|mandatory|notif\\w*|anaphyla\\w*");

export type PromptStyle = "examiner" | "patient" | "study";
const areaOf = (point: string) => AREAS.find((a) => a.re.test(point)) ?? AREAS[3]!;

/** Checklist points the typed answer has not yet covered (all of them while the answer is empty). */
export function missedPoints(points: readonly string[], answer: string): string[] {
  return points.filter((pt) => pt.trim() && !pointCovered(pt, answer));
}
/** Names of the checklist areas still missing; used for the Prompt flag. Area names only, never the point itself. */
export function missedAreas(points: readonly string[], answer: string): string[] {
  return [...new Set(missedPoints(points, answer).map((pt) => areaOf(pt).name))];
}

/**
 * Three cascading prompts for one task, built from that task's own marking points without stating them.
 * A prompt already written in the case stays as Prompt 1.
 */
export function casePrompts({ authored = [], points, answer = "", style = "examiner" }: { authored?: readonly string[]; points: readonly string[]; answer?: string; style?: PromptStyle }): string[] {
  const written = authored.map((s) => s.trim()).filter(Boolean);
  if (written.length >= 3) return [...written];
  const missed = missedPoints(points, answer);
  const pool = missed.length ? missed : points.filter((pt) => pt.trim());
  const first = pool[0] ?? "";
  const area = areaOf(first);
  const areas = [...new Set(pool.map((pt) => areaOf(pt).name))].slice(0, 2).join(" and ") || "your overall approach";
  const narrow = area.narrow.find(([re]) => re.test(first))?.[1] ?? area.fallback;
  const critical = pool.some((pt) => SAFETY.test(pt));
  const open = style === "patient" ? `Patient cue: “Is there anything else you need from me about ${areas}?”`
    : style === "study" ? `Study hint: look again at ${areas} before you settle on your answer.`
    : `Is there anything further you would cover under ${areas}?`;
  const pointer = style === "patient" ? `Patient cue: “You haven't said much about ${narrow}. Does that matter for me?”`
    : style === "study" ? `Study hint: consider ${narrow}.`
    : `Tell me more about ${narrow}.`;
  const last = critical
    ? (style === "patient" ? "Patient cue: “Is this serious? Is there anything I should be worried about today?”"
      : style === "study" ? "Study hint: check whether anything in this case needs urgent action or escalation, and whether any option would be unsafe."
      : "Is there anything in this case that would make you act urgently or escalate? Say what you would do and when.")
    : (style === "patient" ? "Patient cue: “So what happens next, and when should I come back?”"
      : style === "study" ? "Study hint: check that each selection answers the task asked, not a later step."
      : "Summarise your plan and how you would check the patient understands it.");
  return [...written, ...[open, pointer, last].slice(written.length)].slice(0, 3);
}

/** SAMP is a written paper: three study hints from the task wording and the case facts; the key and score are untouched. */
export function sampHints(task: string, scenario: string, answerCount = 1): string[] {
  const area = AREAS.find((a) => a.re.test(task)) ?? AREAS[3]!;
  const obs = groupMaterials(scenario).some((g) => g.heading === "Observations");
  return [
    `Study hint: this task is about ${area.name}. Re-read the case for the facts that decide it.`,
    answerCount > 1 ? `Study hint: you may choose up to ${answerCount}. Rank the options and discard any that would delay care or not change what you do.` : "Study hint: one answer only. Discard options that belong to a later step or would delay care.",
    obs ? "Study hint: check the observations in Case Materials. Do they change how urgent this is?" : "Study hint: check that your selection answers the task asked, not a later step.",
  ];
}

/** SOO checklist text holds rubric scaffolding; only the observable behaviours are marking points. */
export function sooPoints(checklist: string | undefined): string[] {
  return (checklist ?? "").split("\n").map((l) => l.trim())
    .filter((l) => l && !/^(rating scale|domains?:|maximum marks|\d+:)/i.test(l))
    .map((l) => l.replace(/^observable behaviours:\s*/i, ""));
}
