// Deterministic import of chat-drafted FACRRM-style CBD cases.
// Source: drafts/chat-extracts/cbd/raw/message-*.md (copied verbatim from chat).
// Output: exam-bank/exam-studio/cbd/index.json + exam-bank/exam-studio/cbd/CBD-###.json
// First occurrence of a case number wins (later chat repeats are ignored). No text is invented:
// every model answer is copied from the draft; task questions and prompts are fixed generic wording.
// Usage: node scripts/import-cbd.mjs [--write]   (dry-run by default; --write never overwrites)
import fs from "node:fs";
import path from "node:path";

const RAW = "drafts/chat-extracts/cbd/raw";
const OUT = "exam-bank/exam-studio/cbd";
const write = process.argv.includes("--write");
const files = fs.readdirSync(RAW).filter((f) => /^message-\d+-.*\.md$/.test(f)).sort((a, b) => parseInt(a.split("-")[1]) - parseInt(b.split("-")[1]));

const LABEL = (l) => {
  if (/^setting/i.test(l)) return "setting";
  if (/clinical scenario [B-Z]\b/i.test(l)) return "mgmt";
  if (/clinical scenario|^examination|^assessment/i.test(l)) return "scenario";
  if (/scoring hook/i.test(l)) return "hook";
  if (/consultation/i.test(l)) return "consult";
  if (/investigation|diagnostic/i.test(l)) return "inv";
  if (/unfolding/i.test(l)) return "unfold";
  if (/fail gate/i.test(l)) return "fail";
  return "mgmt";
};
const clean = (s) => s.replace(/<C>/g, "").replace(/\\\((.*?)\\\)/g, "$1").replace(/_\{?\\text\{(.*?)\}\}?/g, "$1").replace(/[ \t]+$/gm, "").trim();
const plain = (s) => s.replace(/\*\*|\*|`/g, "").replace(/<br\s*\/?>/g, " ").replace(/\s+/g, " ").trim();
const short = (s, n = 170) => (s.length > n ? s.slice(0, s.lastIndexOf(" ", n) > 60 ? s.lastIndexOf(" ", n) : n) + "…" : s);

function points(md, max = 8) {
  const out = [];
  for (const line of md.split("\n")) {
    const m = line.match(/^(\s{0,4})(?:[*-]|\d+\.)\s+(.*)$/);
    if (!m) continue;
    const t = plain(m[2]);
    if (t.length < 8 || /:$/.test(t) && t.length < 40) continue;
    out.push(short(t));
    if (out.length >= max) break;
  }
  if (!out.length) plain(md).split(/(?<=[.;])\s+/).filter((s) => s.length > 15).slice(0, max).forEach((s) => out.push(short(s)));
  return out;
}

const cases = new Map(); const dupes = [];
for (const f of files) {
  const txt = fs.readFileSync(path.join(RAW, f), "utf8");
  const body = txt.includes("\nContent:\n") ? txt.slice(txt.indexOf("\nContent:\n")) : txt;
  let area = "";
  const re = /^(# Curriculum Area[^\n]*|### Case (\d{3}):\s*(.+))$/gm;
  const marks = [...body.matchAll(re)];
  marks.forEach((m, i) => {
    if (m[1].startsWith("# Curriculum")) { area = m[1].replace(/^# Curriculum Area\s*\d+:\s*/, "").replace(/\s*\(.*$/, "").trim(); return; }
    const num = m[2]; const title = plain(m[3]);
    const end = marks[i + 1]?.index ?? body.length;
    let chunk = body.slice(m.index + m[0].length, end).split(/\n---\s*\n\s*(?:###? (?:Progress|Complete)|## )/)[0];
    chunk = chunk.replace(/\n---\s*$/, "");
    if (cases.has(num)) { dupes.push(`${num} (${f})`); return; }
    const sec = {}; let cur = null;
    for (const line of chunk.split("\n")) {
      const h = line.match(/^\* \*\*(.+?):\*\*\s*(.*)$/);
      if (h) { cur = LABEL(h[1]); sec[cur] = (sec[cur] ? sec[cur] + "\n" : "") + (cur === "mgmt" && !/rural management/i.test(h[1]) ? `**${h[1]}:** ` : "") + h[2]; continue; }
      if (cur) sec[cur] += "\n" + line.replace(/^ {2}/, "");
    }
    Object.keys(sec).forEach((k) => (sec[k] = clean(sec[k])));
    cases.set(num, { num, title, area, sec, src: f });
  });
}

const errors = []; const out = [];
for (const c of [...cases.values()].sort((a, b) => a.num.localeCompare(b.num))) {
  const s = c.sec;
  if (!s.setting && s.scenario) {
    // Short-form drafts: the first line is the case; any indented answer lines under it join the model answer.
    const [first, ...restL] = s.scenario.split("\n");
    const extra = restL.filter((l) => /^\s*[*-]\s/.test(l));
    s.setting = [first, ...restL.filter((l) => !/^\s*[*-]\s/.test(l))].join(" ");
    delete s.scenario;
    if (extra.length) s.mgmt = ["**Initial response:**", ...extra, s.mgmt ?? ""].join("\n").trim();
  }
  if (!s.setting) { errors.push(`${c.num}: no setting`); continue; }
  const sents = plain(s.setting).split(/(?<=\.)\s+(?=[A-Z0-9])/);
  const pi = sents.findIndex((x) => /\d+-year-old|\d+-month-old|\d+-week-old|infant|newborn/i.test(x));
  const context = (pi > 0 ? sents.slice(0, pi) : [sents[0]]).join(" ");
  const patient = pi >= 0 ? sents[pi] : "";
  const complaint = sents.slice(pi >= 0 ? pi + 1 : 1).join(" ");
  const hook = s.hook ? plain(s.hook).replace(/^"|"$/g, "") : "";
  const unfoldEv = s.unfold?.match(/\*Unfolding event:\*\s*([\s\S]*?)(?=\n\s*\*\s*\*Immediate action|$)/)?.[1];
  const unfoldAct = s.unfold?.match(/\*Immediate action:\*\s*([\s\S]*)$/)?.[1];
  const tasks = [];
  if (!hook) {
    // Short-form drafts (no scoring hook): each labelled block of the draft becomes a task, in draft order.
    const md = [s.consult, s.inv, s.mgmt, unfoldAct].filter(Boolean).join("\n");
    let units = md.split(/\n(?=\*\*[^*]+:\*\*)/).map((u) => u.trim()).filter(Boolean);
    if (units.length < 3) units = units.flatMap((u) => { const head = u.match(/^\*\*([^*]+):\*\*/)?.[1] ?? ""; return u.split(/\n(?=\s{0,2}(?:\d+\.|\*)\s)/).map((x, i) => (i === 0 && head && x.replace(/^\*\*[^*]+:\*\*\s*/, "").trim() === "" ? "" : x)).filter((x) => x.trim()); });
    const n = Math.min(4, units.length);
    const groups = Array.from({ length: n }, (_, i) => units.slice(Math.floor((i * units.length) / n), Math.floor(((i + 1) * units.length) / n)).join("\n"));
    groups.forEach((g, i) => {
      const lab = plain(g.match(/^\s*(?:\d+\.\s*)?\*{1,2}([^*]+?):?\*{1,2}/)?.[1] ?? "").replace(/:$/, "");
      tasks.push({ q: i === 0 ? `What are your immediate priorities${lab ? ` (${lab.toLowerCase()})` : ""}? Talk through exactly what you would do.` : `Next step${lab ? `: ${lab.toLowerCase()}` : ""}. What would you do, and why?`,
        prompt: i === 0 ? "What will kill this patient first, and what can you do about it locally?" : "What are the specific doses, thresholds or steps, and when do you call retrieval?",
        material: i === 0 && s.scenario ? [s.scenario] : [], model: g, points: points(g) });
    });
  } else {
  tasks.push({ q: "Give your 20-second opening summary: define the problem and immediate risk, the rural or remote context, and your priorities.",
    prompt: "What is the single most dangerous thing here, and what can you do about it locally right now?",
    material: s.scenario ? [s.scenario] : [], model: hook, points: points(hook.split(/,\s+|;\s+/).map((x) => `- ${x}`).join("\n"), 6) });
  const invMd = [s.consult, s.inv].filter(Boolean).join("\n\n");
  if (invMd) tasks.push({ q: "How would you assess this patient? Describe your focused history, examination and the investigations you would do at the point of care versus send away.",
    prompt: "Which tests can you do on site today, and which need transport or a cold chain?",
    material: [], model: invMd, points: points(invMd) });
  if (s.mgmt) tasks.push({ q: "Outline your management plan, including prescribing, the team you would involve, follow-up and safety-netting in this setting.",
    prompt: "Who else in the local or visiting team would you involve, and how will you follow this patient up?",
    material: [], model: s.mgmt, points: points(s.mgmt) });
  if (unfoldEv && unfoldAct) tasks.push({ q: `The case evolves: ${plain(unfoldEv)} What do you do now?`,
    prompt: "What is your retrieval threshold, and who do you call first?",
    material: [], model: unfoldAct.trim(), points: points(unfoldAct.split(/;\s+/).map((x) => `- ${x}`).join("\n")) });
  }
  if (tasks.length < 2) { errors.push(`${c.num}: only ${tasks.length} tasks`); continue; }
  for (const t of tasks) if (!t.model) errors.push(`${c.num}: empty model answer`);
  out.push({ id: `CBD-${c.num}`, num: Number(c.num), area: c.area || "General", title: c.title, context, patient, complaint,
    tasks, fail_gate: s.fail ? plain(s.fail) : "", summary: hook || plain(s.consult ?? "").slice(0, 600),
    review: "AI-drafted, unreviewed", minutes: 30 });
}

// Preserve separately authored simulation cases outside the legacy 001–170 range.
if (fs.existsSync(OUT)) {
  for (const name of fs.readdirSync(OUT).filter(n => /^CBD-\d{3}\.json$/.test(n)).sort()) {
    const num = Number(name.slice(4, 7));
    if (num <= 170 || out.some(row => row.num === num)) continue;
    const row = JSON.parse(fs.readFileSync(path.join(OUT, name), "utf8"));
    if (row.id + ".json" !== name || row.num !== num || !Array.isArray(row.tasks) || !row.tasks.length)
      throw new Error("Invalid supplemental CBD file " + name);
    out.push(row);
  }
}
const missing = Array.from({ length: 170 }, (_, i) => String(i + 1).padStart(3, "0")).filter((n) => !out.some((o) => o.num === Number(n)));
console.log(`cases: ${out.length}, duplicates ignored: ${dupes.length}, missing: ${missing.join(",") || "none"}`);
if (errors.length) { console.log("errors:\n" + errors.join("\n")); process.exit(1); }
if (!write) { console.log("dry run; pass --write"); process.exit(0); }
fs.mkdirSync(OUT, { recursive: true });
let created = 0;
for (const o of out) { const p = path.join(OUT, `${o.id}.json`); if (fs.existsSync(p)) continue; fs.writeFileSync(p, JSON.stringify(o), { flag: "wx" }); created++; }
const idx = out.map((o) => ({ id: o.id, num: o.num, area: o.area, title: o.title, tasks: o.tasks.length, qs: o.tasks.map(t => t.q) }));
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify({ count: idx.length, missing, items: idx }));
console.log(`created ${created} case files`);
