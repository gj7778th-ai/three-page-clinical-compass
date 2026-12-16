// Deterministic CCE / OSCE / StAMPS station marking (no AI): the candidate's typed answer is
// matched against checklist items by key-term overlap, critical errors are flagged when their
// required action is missing, and missed vital steps produce staged examiner prompts.

/** Parse JSON or a Python-style literal (single quotes, None/True/False) used in uploaded banks. */
export function parseLiteral(src: string): unknown {
  try { return JSON.parse(src); } catch { /* python literal */ }
  let i = 0;
  const ws = () => { while (i < src.length && /[\s,:]/.test(src[i]!) === false && /\s/.test(src[i]!)) i++; };
  const skip = () => { while (i < src.length && /\s/.test(src[i]!)) i++; };
  const val = (): unknown => {
    skip(); const c = src[i];
    if (c === "[") { i++; const out: unknown[] = []; skip(); while (src[i] !== "]" && i < src.length) { out.push(val()); skip(); if (src[i] === ",") i++; skip(); } i++; return out; }
    if (c === "{") { i++; const o: Record<string, unknown> = {}; skip(); while (src[i] !== "}" && i < src.length) { const k = String(val()); skip(); if (src[i] === ":") i++; o[k] = val(); skip(); if (src[i] === ",") i++; skip(); } i++; return o; }
    if (c === "'" || c === '"') { const q = c; i++; let s = ""; while (i < src.length && src[i] !== q) { if (src[i] === "\\") { i++; s += src[i] ?? ""; } else s += src[i]; i++; } i++; return s; }
    const m = /^[^,\]}]+/.exec(src.slice(i)); const tok = (m?.[0] ?? "").trim(); i += m?.[0].length ?? 1;
    if (tok === "None") return null; if (tok === "True") return true; if (tok === "False") return false;
    const n = Number(tok); return Number.isFinite(n) && tok !== "" ? n : tok;
  };
  ws();
  try { return val(); } catch { return src; }
}

export type CheckItem = { domain: string; text: string; marks: number; vital: boolean };

const STOP = new Set("the a an and or of to in on for with without is are be by as at from that this it its into if any all not no than then their there these those which who whom what when where why how candidate patient identifies explains discusses arranges considers appropriate including include e.g. eg such use using uses".split(" "));
export function terms(s: string): string[] {
  return [...new Set(s.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter((w) => w.length > 3 && !STOP.has(w)))];
}

function stem(w: string) { return w.replace(/(ations?|ing|ed|es|s)$/, ""); }

/** Fraction of an item's key terms present in the answer (stem-matched). */
export function coverage(item: string, answer: string): number {
  const t = terms(item); if (!t.length) return 0;
  const a = new Set(terms(answer).map(stem));
  return t.filter((w) => a.has(stem(w))).length / t.length;
}

export const MET = 0.34;

function list(v: unknown): unknown[] {
  if (v == null) return [];
  if (Array.isArray(v)) return v;
  if (typeof v === "string") { const p = v.trim().startsWith("[") ? parseLiteral(v) : null; return Array.isArray(p) ? p : v.split(/;\s+|\n+/).filter(Boolean); }
  return [v];
}

/** Expand the { scoring, domains: [{ domain, observable_behaviours }] } guide shape used by newer stations. */
function guideRows(v: unknown): unknown[] {
  return list(v).flatMap((row) => {
    if (!row || typeof row !== "object") return [row];
    const r = row as Record<string, unknown>;
    const domains = r["domains"];
    if (!Array.isArray(domains)) return [row];
    return domains.map((d) => {
      if (!d || typeof d !== "object") return d;
      const domain = d as Record<string, unknown>;
      return { ...domain, expected_evidence: domain["expected_evidence"] ?? domain["observable_behaviours"] ?? domain["criterion"] ?? domain["item"] };
    });
  });
}

/** Build the marking checklist from whatever fields a station carries. */
export function buildChecklist(it: Record<string, unknown>): CheckItem[] {
  const out: CheckItem[] = [];
  for (const row of guideRows(it["examiner_checklist"] ?? it["marking_rubric"])) {
    if (row && typeof row === "object") {
      const r = row as Record<string, unknown>;
      out.push({ domain: String(r["domain"] ?? "Checklist"), text: String(r["expected_evidence"] ?? r["item"] ?? r["criterion"] ?? ""), marks: Number(r["marks"]) || 1, vital: r["vital"] === true });
    } else if (String(row).trim()) out.push({ domain: "Checklist", text: String(row), marks: 1, vital: false });
  }
  if (!out.length) {
    for (const t of list(it["tasks"] ?? it["candidate_tasks"])) out.push({ domain: "Task", text: String(t), marks: 2, vital: false });
    for (const t of list(it["examiner_essentials"] ?? it["answer_key_points"])) out.push({ domain: "Essential", text: String(t), marks: 2, vital: false });
  }
  for (const e of list(it["critical_errors"] ?? it["critical_error"])) {
    const t = String(e).replace(/^(delays or omits|fails? to|failure to|omits|missing)[:\s]*/i, "");
    if (t.trim()) out.push({ domain: "Critical safety step", text: t, marks: 3, vital: true });
  }
  return out.filter((c) => terms(c.text).length > 0);
}

export type StationResult = { score: number; total: number; pct: number; met: CheckItem[]; missed: CheckItem[]; criticalMissed: CheckItem[]; byDomain: Record<string, { got: number; of: number }> };

export function markStation(items: CheckItem[], answer: string): StationResult {
  const met: CheckItem[] = [], missed: CheckItem[] = [], byDomain: StationResult["byDomain"] = {};
  let score = 0, total = 0;
  for (const c of items) {
    const ok = coverage(c.text, answer) >= MET;
    total += c.marks; if (ok) score += c.marks;
    (ok ? met : missed).push(c);
    const d = (byDomain[c.domain] ??= { got: 0, of: 0 }); d.of += c.marks; if (ok) d.got += c.marks;
  }
  return { score, total, pct: total ? Math.round((score / total) * 100) : 0, met, missed, criticalMissed: missed.filter((c) => c.vital), byDomain };
}

/** Examiner prompt for the first missed vital step (or first missed item); null when nothing vital is missed. */
export function stagedPrompt(r: StationResult): string | null {
  const c = r.criticalMissed[0] ?? r.missed[0];
  if (!c) return null;
  const hint = terms(c.text).slice(0, 3).join(", ");
  return `Examiner: "Before we move on — what else would you do now? Think about ${hint}."`;
}

export type StationRubric = {
  checklist: { criterion: string; marks: number; detail: string; group: string }[];
  criticalErrors: string;
  modelAnswer: string;
  caseSummary: string;
  hasGuide: boolean;
};

const str = (v: unknown) => (v == null ? "" : Array.isArray(v) ? v.map(String).join("\n") : String(v)).trim();

/**
 * Results rubric for generated stations, built only from text the station already carries:
 * one group per candidate task (the task itself plus the examiner points that best match it),
 * then each critical error as its own fail-gate line, a model answer and a case summary.
 */
export function buildStationRubric(it: Record<string, unknown>): StationRubric {
  const tasks = list(it["tasks"] ?? it["candidate_tasks"] ?? it["candidate_task"]).map(String).map((t) => t.trim()).filter(Boolean);
  const points: { text: string; marks: number; domain: string }[] = [];
  for (const row of guideRows(it["examiner_checklist"] ?? it["marking_rubric"])) {
    if (row && typeof row === "object") { const r = row as Record<string, unknown>; points.push({ text: String(r["expected_evidence"] ?? r["item"] ?? r["criterion"] ?? ""), marks: Number(r["marks"]) || 2, domain: String(r["domain"] ?? "") }); }
    else if (String(row).trim()) points.push({ text: String(row), marks: 2, domain: "" });
  }
  const rubricText = str(it["examiner_rubric"]).replace(/^Key clinical concern:[^.]*\.\s*/i, "");
  for (const t of rubricText ? rubricText.split(/;\s*|\n+/) : []) if (t.trim()) points.push({ text: t.trim(), marks: 2, domain: "" });
  for (const t of list(it["examiner_essentials"] ?? it["answer_key_points"])) if (String(t).trim()) points.push({ text: String(t), marks: 2, domain: "" });
  const seen = new Set<string>();
  const uniq = points.filter((p) => { const k = p.text.toLowerCase(); if (!terms(p.text).length || seen.has(k)) return false; seen.add(k); return true; });

  const groups = tasks.length ? tasks : ["Station requirements"];
  const byTask: StationRubric["checklist"][] = groups.map((t, i) => tasks.length ? [{ criterion: `Addresses the task: ${t}`, marks: 2, detail: "", group: `Task ${i + 1}` }] : []);
  uniq.forEach((p, idx) => {
    let best = -1, bestCov = 0;
    groups.forEach((t, i) => { const cv = coverage(p.text, t) + coverage(t, p.text); if (cv > bestCov) { bestCov = cv; best = i; } });
    const i = best >= 0 && bestCov >= 0.2 ? best : Math.min(groups.length - 1, Math.floor((idx * groups.length) / Math.max(1, uniq.length)));
    byTask[i]!.push({ criterion: p.text, marks: p.marks, detail: p.domain, group: tasks.length ? `Task ${i + 1}` : "Station requirements" });
  });
  const crit = list(it["critical_errors"] ?? it["critical_error"]).map(String).map((e) => e.trim()).filter(Boolean);
  const checklist = [...byTask.flat(), ...crit.map((e) => ({ criterion: e.replace(/^(delays or omits|inappropriately substitutes)[:\s]*/i, (m) => m), marks: 3, detail: "Critical safety step — missing it fails the station", group: "Critical safety steps" }))];

  const modelAnswer = [str(it["model_answer"]), str(it["model_answer_brief"]), str(it["reasoned_answer"]), str(it["answer_explanation"])].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join("\n\n")
    || (list(it["examiner_essentials"] ?? it["answer_key_points"]).map((t) => `• ${String(t)}`).join("\n"));
  const concern = /^Key clinical concern:\s*([^.]*)\./i.exec(str(it["examiner_rubric"]))?.[1];
  const summary = [
    concern ? `Key clinical concern: ${concern}.` : "",
    tasks.length ? `The candidate was required to: ${tasks.map((t) => t.replace(/\.$/, "")).join("; ")}.` : "",
    crit.length ? `Safety gate: ${crit.map((c) => c.replace(/\.$/, "")).join("; ")}.` : "",
  ].filter(Boolean).join("\n");
  return {
    checklist,
    criticalErrors: crit.map((c) => `• ${c}`).join("\n"),
    modelAnswer,
    caseSummary: summary,
    hasGuide: uniq.length + crit.length > 0 || Boolean(modelAnswer),
  };
}
