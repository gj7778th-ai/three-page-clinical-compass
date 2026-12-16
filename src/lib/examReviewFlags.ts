import type { Format, Item } from "./examStudio";
import { examTags } from "./examBanks";
// Owner 15 Dec 2026: automated checks that put an Exam Studio item on the owner/editor review list, for all six formats.
// Computed live, so an edited item drops off once fixed. Two kinds:
//   "structural" – the item is demonstrably broken (key out of range, duplicate choices, key contradicts its own answer text, no marking guide…);
//   "review"     – a person has to judge it (references, doses, jurisdiction, boilerplate, similarity).
// These checks never mean an item is medically verified: every item stays "pending expert review" until a named person signs it off.
export type Severity = "structural" | "review";
export type Flag = { code: string; label: string; severity: Severity };
export const REVIEW_FORMATS = ["mcq", "emq", "kfp", "cce", "osce", "stamps"] as const;
export type ReviewFormat = (typeof REVIEW_FORMATS)[number];

const words = (v: unknown) => String(v ?? "").trim().split(/\s+/).filter(Boolean).length;
const strs = (v: unknown) => (Array.isArray(v) ? v.map((o) => String(o)) : []);
const norm = (v: unknown) => String(v ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const flat = (v: unknown): string => (typeof v === "string" ? v : Array.isArray(v) ? v.map(flat).join(" ") : v && typeof v === "object" ? Object.values(v).map(flat).join(" ") : v == null ? "" : String(v));
const tokens = (v: unknown) => new Set(norm(v).split(" ").filter((w) => w.length > 3));
const similar = (a: unknown, b: unknown) => { const x = tokens(a), y = tokens(b); const both = [...x].filter((w) => y.has(w)).length; return both / Math.max(1, new Set([...x, ...y]).size); };
const keyNumber = (v: unknown): number => typeof v === "number" ? v : typeof v === "string" && /^\d+$/.test(v.trim()) ? Number(v) : NaN;
const nums = (v: unknown): number[] => {
  let parsed: unknown = v;
  if (typeof v === "string" && v.trim().startsWith("[")) { try { parsed = JSON.parse(v); } catch { return []; } }
  // Keep invalid entries as NaN so range checks cannot silently discard broken keys.
  return Array.isArray(parsed) ? parsed.map(keyNumber) : [];
};
const NUMBER_WORD: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8 };

/** The option a written answer text points to, or -1 when no single option clearly matches. */
export function optionForAnswerText(answer: unknown, options: string[]): number {
  const exact = options.findIndex((o) => norm(o) === norm(answer)); if (exact >= 0) return exact;
  const scores = options.map((o) => similar(answer, o)); const best = Math.max(...scores, 0);
  const second = [...scores].sort((a, b) => b - a)[1] ?? 0;
  return best >= 0.3 && best - second >= 0.15 ? scores.indexOf(best) : -1;
}
/** Total choices a KFP task asks for across its decision points; null when it does not say.
 * Multi-decision legacy items say "one for each stage" or "2 per stage", so reading only the first number
 * falsely reports a key mismatch. Explicit totals win; otherwise per-decision counts are added. */
export function statedSelectCount(task: unknown): number | null {
  const text = String(task ?? "");
  const value = (s: string) => NUMBER_WORD[s.toLowerCase()] ?? Number(s);
  const total = /\b(\d+|one|two|three|four|five|six|seven|eight)\s+(?:[a-z-]+\s+){0,3}?in total\b/i.exec(text);
  if (total) return value(total[1]!);
  const leadingTotal = /^\s*(?:Decision point \d+:\s*)?Select up to (\d+|one|two|three|four|five|six|seven|eight)\b[^.\n]*:/i.exec(text);
  if (leadingTotal) return value(leadingTotal[1]!);
  if (/\ball three decisions\b/i.test(text) && /\bone option for each\b/i.test(text)) return 3;
  if (!/\b(?:select|choose|pick|give)\b/i.test(text)) return null;
  const picks = [...text.matchAll(/\b(?:select|choose|pick|give|and)\s+(?:up to\s+|the\s+|exactly\s+)?(\d+|one|two|three|four|five|six|seven|eight)\b/gi)];
  if (!picks.length) return null;
  const stages = new Set([...text.matchAll(/\bstage\s+([ABC])\b/gi)].map((m) => m[1]!.toUpperCase()));
  if (picks.length === 1 && stages.size > 1 && /for each stage/i.test(text)) return value(picks[0]![1]!) * stages.size;
  // Explicit lettered stages can each require a separate set of selections.
  const lettered = [...text.matchAll(/\b(?:for\s+)?stage\s+([ABC])\s*[:,]?\s*(?:select|choose|pick|give)\s+(?:up to\s+|exactly\s+)?(\d+|one|two|three|four|five|six|seven|eight)\b/gi)];
  if (lettered.length > 1 && new Set(lettered.map(m => m[1]!.toUpperCase())).size === lettered.length && lettered.length === picks.length) return lettered.reduce((n, m) => n + value(m[2]!), 0);
  const several = picks.length > 1 && (/\b(?:(?:question|stage|decision)\s*\d|Q\d)\b/i.test(text) || /\binitial\b[\s\S]*\bafter\b/i.test(text) || /for each (?:question|stage|decision)/i.test(text));
  return several ? picks.reduce((n, m) => n + value(m[1]!), 0) : value(picks[0]![1]!);
}
/** True when a candidate-visible stem already contains the wording of the keyed answer. */
export function answerLeaks(stem: unknown, answer: unknown): boolean { const a = norm(answer); return a.length > 12 && a.split(" ").length >= 2 && norm(stem).includes(a); }

const S = (code: string, label: string): Flag => ({ code, label, severity: "structural" });
const R = (code: string, label: string): Flag => ({ code, label, severity: "review" });

const PLACEHOLDER_REF = /verif|verification required|review required|topic mapping|relevant (current )?australian|currency before use/i;
const BLUEPRINT_REF = /curricul|blueprint|syllabus|exam(ination)? (guide|specification|handbook)|candidate (guide|handbook)/i;
const PAYWALLED = /therapeutic guidelines|\betg\b|australian medicines handbook|\bamh\b|uptodate|bmj best practice|dynamed|\bbnf\b/i;
const NON_AU_PUBLISHER = /\bnice\b|\bsign\b|\bcks\b|bnf|american|\bcdc\b|canad|\bcfpc\b|\bcmaj\b|\bnhs\b|rcgp\b|bpac|new zealand/i;
const AU_PUBLISHER = /australia|racgp|acrrm|therapeutic guidelines|\betg\b|\bamh\b|royal children|\brch\b|ranzcog|heart foundation|\bnhmrc\b|health\.gov\.au|\.gov\.au|\.org\.au|asthma handbook|immunisation handbook|red book|kidney health|diabetes australia|cancer council|\bashm\b|austroads/i;
const DOSE = /\b\d+(\.\d+)?\s?(mg|mcg|microg|µg|g|mL|units?|IU|mmol)(\/(kg|day|dose|h|hr|hour|min))?\b/i;
const INDEX_WORDING = /\bind(ices|ex|exing)\b[^.?\n]{0,35}\b(?:zero|0|1|one)-?based\b|\bzero-based (?:option )?(?:indices|indexing)\b|\banswer_index\b|\b(?:zero|1|one)-based\b|\bfrom indices \d/i;
const BOILERPLATE = /not supplied in the source station|source-derived key clinical priorities|adapt the approach to a consultation|as applicable\.?$/i;
const GENERIC_DOMAIN = /^(Communication & Consultation Skills|Clinical Information Gathering & Reasoning|Clinical Management & Safety-Netting|Professionalism, Whole-Person & Ethical Practice)$/;

/** Reference checks shared by every format: a real clinical guideline with a title and a date or link, from the right country. */
export function sourceFlags(it: Item): Flag[] {
  const out: Flag[] = [];
  const refs = [it["citation"], it["references"], it["reference_points"], it["additional_citations"], it["supporting_citations"], it["regulatory_citation"]].filter((v) => v != null && flat(v).trim());
  const text = refs.map(flat).join(" ");
  if (!text.trim()) return [R("ref-missing", "No clinical reference")];
  if (PLACEHOLDER_REF.test(text)) out.push(R("ref-placeholder", "Reference is a placeholder, not a named guideline"));
  else if (BLUEPRINT_REF.test(text) && !/guideline|handbook|nice|therapeutic/i.test(text.replace(BLUEPRINT_REF, ""))) out.push(R("ref-blueprint", "Reference is an exam blueprint, not a clinical guideline"));
  if (!/https?:\/\//.test(text) && !/\b(19|20)\d\d\b/.test(text)) out.push(R("ref-undated", "Reference has no date or link"));
  if (PAYWALLED.test(text)) out.push(R("ref-paywalled", "Paywalled reference: cannot be checked automatically"));
  const tags = examTags(it); const australianExam = !tags.length || tags.some((t) => t === "fracgp" || t === "facrrm" || t === "amc");
  if (australianExam && NON_AU_PUBLISHER.test(text) && !AU_PUBLISHER.test(text)) out.push(R("ref-jurisdiction", "Only an overseas guideline cited for an Australian exam item"));
  return out;
}

function stationFlags(f: Format, it: Item): Flag[] {
  const out: Flag[] = [];
  const row = (it["originalStation"] as Record<string, unknown> | undefined) ?? undefined;
  const src = row ?? it;
  const tasks = strs(row ? (row["rewriteTasks"] ?? row["candidateTasks"] ?? row["tasks"]) : (Array.isArray(it["tasks"]) ? it["tasks"] : it["candidate_tasks"]));
  const stages = Array.isArray(src["stages"]) ? (src["stages"] as Record<string, unknown>[]) : [];
  const stageTasks = stages.map((s) => String(s["question"] ?? "")).filter(Boolean);
  const taskText = flat([tasks, stageTasks, src["candidateTask"], src["candidate_task"], src["candidate_instructions"]]);
  const brief = flat([src["scenario"], src["brief"]]);
  const checklist = Array.isArray(src["checklist"]) ? (src["checklist"] as { criterion?: string }[]) : [];
  const guide = [src["examiner_checklist"], src["examiner_rubric"], src["examiner_essentials"], src["examinerEssentials"], src["answer_key_points"], src["marking_rubric"], src["model_answer"], src["modelAnswer"], src["model_answer_brief"], it["generatedSource"]].some((v) => flat(v).trim()) || checklist.some((c) => !GENERIC_DOMAIN.test(String(c.criterion ?? "")));
  const parts = Array.isArray(src["parts"]) ? (src["parts"] as { options?: unknown[]; correctIndex?: number }[]) : [];
  if (!brief.trim()) out.push(S("no-case", "No case information"));
  if (!taskText.trim()) out.push(S("no-tasks", "No candidate tasks"));
  if (!guide && !parts.length) out.push(S("no-guide", "No case-specific marking guide"));
  else if (checklist.length && checklist.every((c) => GENERIC_DOMAIN.test(String(c.criterion ?? ""))) && !parts.length) out.push(R("generic-marking", "Marked on four generic domains only"));
  if (!flat([src["critical_errors"], src["criticalErrors"], src["critical_error"]]).trim()) out.push(R("no-safety-errors", "No case-specific safety errors"));
  if (parts.some((p) => !(Number.isInteger(p.correctIndex) && p.correctIndex! >= 0 && p.correctIndex! < (p.options?.length ?? 0)))) out.push(S("part-key", "A source part's key is out of range"));
  if (f === "stamps") {
    const questions = tasks.filter((t) => !/^\s*timing\s*:/i.test(t));
    if (parts.length && !(Array.isArray(row?.["rewriteTasks"]) && (row!["rewriteTasks"] as unknown[]).length === 3)) out.push(S("stamps-no-viva", "Multiple-choice parts with no three authored viva questions"));
    else if (questions.length !== 3) out.push(S("stamps-count", `StAMPS has ${questions.length} questions, not 3`));
    if (tasks.some((t) => /^\s*timing\s*:/i.test(t))) out.push(S("task-not-question", "A timing note is stored as a task"));
    if (!/rural|remote|community|retriev|nearest|\bkm\b/i.test(flat([brief, src["ruralContext"], src["rural_context"], src["rural_remote_considerations"]]))) out.push(R("no-community", "No rural community or resources described"));
    if (!/retriev|transfer|escalat|evacuat/i.test(flat([tasks, src["examiner_essentials"], src["examinerEssentials"]]))) out.push(R("no-escalation", "No escalation or retrieval step"));
  }
  if (it["source_stamps_id"] || /adapt/i.test(String(it["adaptation_status"] ?? ""))) out.push(R("adapted-format", "Adapted from another exam format, not written for this one"));
  if (BOILERPLATE.test(flat([it["patient_prompts"], it["answer_explanation"], it["critical_errors"]]))) out.push(R("boilerplate", "Boilerplate wording in prompts or marking"));
  const title = norm(it.title);
  if (title.split(" ").length >= 2 && title.length > 10 && norm(taskText).includes(title)) out.push(R("task-leak", "Candidate tasks name the diagnosis in the title"));
  if (DOSE.test(flat([src["model_answer"], src["modelAnswer"], src["examiner_essentials"], src["examinerEssentials"]]))) out.push(R("dose-check", "Contains a dose: manual safety check"));
  return out;
}

/** All automated findings for one item. */
export function auditItem(f: Format, it: Item): Flag[] {
  const out: Flag[] = [];
  if (f === "mcq") {
    const opts = strs(it["options"]); const lens = opts.map((o) => o.length);
    const w = words(it["scenario"]); const ci = keyNumber(it["correct_index"]);
    const inRange = Number.isInteger(ci) && ci >= 0 && ci < opts.length;
    if (!inRange) out.push(S("key-range", "Answer key out of range"));
    if (new Set(opts.map(norm)).size !== opts.length) out.push(S("dup-options", "Duplicate choices"));
    const racgpRange = examTags(it).includes("fracgp") && opts.length >= 5 && opts.length <= 10;
    if (opts.length !== 5 && !racgpRange) out.push(S("not-five", "Not 5 choices"));
    if (it["needs_option_fix"]) out.push(S("option-fix", "Choices need fixing"));
    if (inRange && it["answer_text"]) { const j = optionForAnswerText(it["answer_text"], opts); if (j >= 0 && j !== ci) out.push(S("key-answer-text", "Key contradicts the written answer")); }
    const notes = strs(it["option_by_option_v4"] ?? it["optionExplanations"]);
    if (notes.length && notes.length !== opts.length) out.push(S("notes-count", "Per-choice notes do not match the choices"));
    const marked = notes.map((n, i) => (/^\s*correct\b/i.test(n) ? i : -1)).filter((i) => i >= 0);
    if (inRange && marked.length === 1 && marked[0] !== ci) out.push(S("key-notes", "Key contradicts the per-choice notes"));
    if (!String(it["explanation"] ?? "").trim()) out.push(S("no-explanation", "No explanation"));
    if (!notes.length) out.push(R("no-notes", "No choice-by-choice rationale"));
    if (inRange && (answerLeaks(it["scenario"], opts[ci]) || (norm(it.title).length > 8 && norm(it.title) === norm(opts[ci])))) out.push(R("answer-leak", "Answer given away in the case or title"));
    if (w < 45) out.push(R("short", "Scenario too short"));
    if (w > 95) out.push(R("long", "Scenario too long"));
    if (lens.some((n) => n > 90)) out.push(R("option-long", "Choice over 90 characters"));
    if (lens.length && Math.max(...lens) > 2.5 * Math.max(8, Math.min(...lens))) out.push(R("option-uneven", "Choice lengths uneven"));
    if (inRange && lens.length > 1 && lens[ci]! > 1.4 * Math.max(...lens.filter((_, i) => i !== ci))) out.push(R("correct-longest", "Correct answer clearly the longest"));
    if (DOSE.test(opts.join(" "))) out.push(R("dose-check", "Contains a dose: manual safety check"));
  } else if (f === "emq") {
    const v = Array.isArray(it["vignettes"]) ? (it["vignettes"] as Record<string, unknown>[]) : []; const opts = strs(it["options"]);
    if (v.some((c) => { const a = keyNumber(c["answer_index"]); return !(Number.isInteger(a) && a >= 0 && a < opts.length); })) out.push(S("key-range", "A case's key is out of range"));
    if (new Set(opts.map(norm)).size !== opts.length) out.push(S("dup-options", "Duplicate options"));
    if (v.some((c) => { const a = keyNumber(c["answer_index"]); const j = c["answer_text"] ? optionForAnswerText(c["answer_text"], opts) : -1; return j >= 0 && j !== a; })) out.push(S("key-answer-text", "Key contradicts the written answer"));
    if (v.length < 8 || v.length > 11) out.push(R("case-count", v.length < 8 ? "Fewer than 8 cases" : "More than 11 cases"));
    if (opts.length < 12 || opts.length > 15) out.push(R("option-count", opts.length < 12 ? "Fewer than 12 options" : "More than 15 options"));
    if (!String(it["lead_in"] ?? it["instruction"] ?? "").trim()) out.push(R("no-lead-in", "No common lead-in"));
    if (it["mixed_options"]) out.push(R("mixed-options", "Options are not all one kind"));
    if (INDEX_WORDING.test(flat([it["theme"], it["lead_in"], it["instruction"]]))) out.push(S("index-wording", "Internal index wording shown to candidates"));
    if (v.some((c) => words(c["stem"]) < 45)) out.push(R("short", "Case too short"));
    if (v.some((c) => words(c["stem"]) > 95)) out.push(R("long", "Case too long"));
    if (v.some((c) => answerLeaks(c["stem"], opts[Number(c["answer_index"])]))) out.push(R("answer-leak", "Answer given away in a case"));
    const stems = v.map((c) => norm(c["stem"])); if (new Set(stems).size !== stems.length) out.push(S("dup-cases", "Identical cases in the set"));
  } else if (f === "kfp") {
    const opts = strs(it["options"]); const key = nums(it["correct_indices"]); const w = words(it["scenario"]);
    if (opts.some((o) => !o.trim())) out.push(S("empty-option", "An answer choice is empty"));
    if (!key.length) out.push(S("no-key", "No answer key"));
    if (key.some((k) => !Number.isInteger(k) || k < 0 || k >= opts.length)) out.push(S("key-range", "Answer key out of range"));
    if (new Set(key).size !== key.length) out.push(S("dup-key", "Answer key repeats a choice"));
    if (new Set(opts.map(norm)).size !== opts.length) out.push(S("dup-options", "Duplicate choices"));
    if (opts.length && key.length >= opts.length) out.push(S("all-correct", "Every choice is keyed correct"));
    const n = statedSelectCount(it["task"]);
    if (n === null) out.push(R("no-count", "Task does not say how many to select"));
    else if (key.length && n !== key.length) out.push(S("count-mismatch", `Task says select ${n}, key has ${key.length}`));
    if (key.length && (key.length < 2 || key.length > 6)) out.push(R("key-size", "Not 2–6 correct choices"));
    const texts = strs(it["answer_texts"]);
    if (texts.length && key.every((k) => k >= 0 && k < opts.length)) {
      const want = texts.map((t) => optionForAnswerText(t.replace(/^[^:]{3,30}:\s+/, ""), opts));
      if (want.every((j) => j >= 0) && [...new Set(want)].sort().join() !== [...key].sort().join()) out.push(S("key-answer-text", "Key contradicts the written answers"));
    }
    if (INDEX_WORDING.test(flat([it["task"], it["explanation"]]))) out.push(S("index-wording", "Internal index wording shown to candidates"));
    if ((String(it["task"] ?? "").match(/\?/g) ?? []).length > 1 || /\b(state|classify|name)\b[^.?]*[.?]\s*\b(state|list|name|what|why|are|is)\b/i.test(String(it["task"] ?? ""))) out.push(R("multi-task", "More than one task in the question"));
    if (w < 45) out.push(R("short", "Case too short"));
    if (opts.length < 8) out.push(R("option-count", "Fewer than 8 options"));
    const notes = strs(it["option_by_option_v4"] ?? it["optionExplanations"]);
    if (!notes.length) out.push(R("no-notes", "No choice-by-choice rationale"));
    else if (notes.length !== opts.length) out.push(S("notes-count", "Per-choice notes do not match the choices"));
    if (!String(it["explanation"] ?? "").trim() && !texts.length && !notes.length) out.push(S("no-explanation", "No answer rationale"));
    if (DOSE.test(opts.join(" "))) out.push(R("dose-check", "Contains a dose: manual safety check"));
  } else out.push(...stationFlags(f, it));
  out.push(...sourceFlags(it));
  return out;
}

/** Flag labels for one item (kept for callers that only need the names). */
export const reviewFlags = (f: Format, it: Item): string[] => auditItem(f, it).map((x) => x.label);

export type ReviewStatus = "structural" | "review" | "checks-passed";
/** Worst finding for an item. "checks-passed" means only that the automated checks found nothing: it is NOT medical verification. */
export function reviewStatus(flags: Flag[]): ReviewStatus { return flags.some((x) => x.severity === "structural") ? "structural" : flags.length ? "review" : "checks-passed"; }
export const STATUS_LABEL: Record<ReviewStatus, string> = { structural: "Broken: fix needed", review: "Needs a person to check", "checks-passed": "Automated checks passed; expert review pending" };
/** Expert sign-off is recorded only by an explicit human_review field naming who reviewed it; nothing automated sets it. */
export function humanReview(it: Item): "Expert reviewed" | "Pending expert review" {
  const r = it["human_review"] as { by?: string; at?: string } | undefined;
  return r && typeof r === "object" && r.by && r.at ? "Expert reviewed" : "Pending expert review";
}
/** Sids of items whose whole case, task and choices repeat an earlier item in the list. */
export function identicalCases(items: Item[], key: (it: Item) => string): Set<string> {
  const seen = new Map<string, string>(); const dup = new Set<string>();
  for (const it of items) { const k = key(it); if (!k) continue; if (seen.has(k)) dup.add(it.sid); else seen.set(k, it.sid); }
  return dup;
}

export function itemText(it: Item): string {
  const v = Array.isArray(it["vignettes"]) ? (it["vignettes"] as Record<string, unknown>[]).map((c) => c["stem"]).join(" ") : "";
  return [it.sid, it["id"], it["title"], it["theme"], it["topic"], it["scenario"], it["brief"], v, strs(it["options"]).join(" ")].filter(Boolean).join(" ").toLowerCase();
}
