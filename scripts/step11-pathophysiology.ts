// DEVELOPMENT ONLY. Step 11 Pathophysiology column (owner 1 Jan 2027). Sheet JSON is never touched.
//   --worklist                              count rendered Step 11 rows with and without a mechanism line
//   --draft --out DIR [--limit N] [--concurrency 8]   write one mechanism line per condition name with the Lovable AI Gateway (DIR outside the project while running)
//   --collect DIR                           gate drafted lines and merge the accepted ones into drafts/ai-generated/step11-pathophysiology/lines.json
//   --build                                 write public/data/step11-pathophysiology/<catalogue number>.json and the audit
// Precedence per row: hand-written line for that sheet (scripts/step11-pathophysiology-handwritten.json) > the one condition monograph of
// exactly that name (src/data/cond, first whole sentences, its own words) > drafted line for exactly that name. Whole-name identity only.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { redesignFor } from "../src/lib/masterTemplate";
import { buildRows } from "../src/components/Step11Matrix";
import { splitDdx } from "../src/lib/ddxTiers";
import { finishDiagnosticRows, completeDiagnosticRows, mergeManagement } from "../src/lib/mergedManagement";
import { clinicalIdentity as id } from "../src/lib/clinicalMatching";
import type { Presentation } from "../src/lib/presentations";
// @ts-expect-error plain module
import { MODEL } from "./generate-management.mjs";

export const LIBRARY = "drafts/ai-generated/step11-pathophysiology/lines.json";
export const OUT = "public/data/step11-pathophysiology";
export const AUDIT = "docs/audits/step11-pathophysiology-20270101.json";
const HAND = "scripts/step11-pathophysiology-handwritten.json";
const BATCH = 40, MAX_TRIES = 2;
const unbracketed = (name: string) => id(name.replace(/\s*[([][^)\]]*[)\]]\s*/g, " "));

/** Every master-layout clinical sheet with the Step 11 rows it renders (treatment-scenario rows excluded: they are not diagnoses). */
export function sheetRows(): { n: number; title: string; rows: string[] }[] {
  const paths = new Map<number, string>(), out: { n: number; title: string; rows: string[] }[] = [];
  for (const dir of ["cardio", "pres"]) for (const f of readdirSync(`src/data/${dir}`).sort()) if (/^\d+\.json$/.test(f)) paths.set(Number(f.slice(0, -5)), `src/data/${dir}/${f}`);
  for (const [n, path] of [...paths].sort((a, b) => a[0] - b[0])) {
    const p = { ...JSON.parse(readFileSync(path, "utf8")), number: n } as Presentation;
    const r = redesignFor(p); if (!r) continue;
    const diagnostic = finishDiagnosticRows(completeDiagnosticRows(p.template?.ddxRows ?? [], buildRows({ ...p, conditionMgmt: r.derived ? p.conditionMgmt : [] } as Parameters<typeof buildRows>[0], splitDdx)), p);
    const rows = mergeManagement(diagnostic, r.treatment).rows.map(x => x.condition).filter(c => id(c));
    if (rows.length) out.push({ n, title: p.presentation ?? "", rows });
  }
  return out;
}

/** First one or two whole sentences; an over-long single sentence is held rather than cut. */
export function shorten(text: string, limit = 300): string | null {
  const parts = text.replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s+(?=[A-Z0-9(])/);
  let out = "";
  for (const s of parts.slice(0, 2)) { if (out && out.length + 1 + s.length > limit) break; out = `${out} ${s}`.trim(); }
  return out && out.length <= limit + 80 ? out : null;
}
/** Condition monographs with a pathophysiology section, by whole title identity (and the title without bracketed qualifiers); a name shared by two monographs is not used. */
function monographs(): Map<string, { text: string; title: string; c: number }> {
  const owners = new Map<string, { text: string; title: string; c: number }[]>();
  for (const f of readdirSync("src/data/cond").sort()) {
    if (!/^\d+\.json$/.test(f)) continue;
    const d = JSON.parse(readFileSync(`src/data/cond/${f}`, "utf8")); const raw = d.long?.pathophysiology;
    if (typeof raw !== "string" || raw.trim().length < 30) continue;
    const text = shorten(raw); if (!text) continue;
    for (const k of new Set([id(d.title), unbracketed(d.title ?? "")])) if (k) owners.set(k, [...(owners.get(k) ?? []), { text, title: d.title, c: d.n }]);
  }
  return new Map([...owners].filter(([, v]) => v.length === 1).map(([k, v]) => [k, v[0]!]));
}
type Line = { name: string; text: string };
const library = (): Record<string, Line> => (existsSync(LIBRARY) ? JSON.parse(readFileSync(LIBRARY, "utf8")) : {});
const hand = (): Record<string, Record<string, string>> => Object.fromEntries(Object.entries(JSON.parse(readFileSync(HAND, "utf8")).sheets as Record<string, Record<string, string>>).map(([n, rows]) => [n, Object.fromEntries(Object.entries(rows).map(([c, t]) => [id(c), t]))]));

const ALLOWED_CAPS = new Set(["DNA", "RNA", "ATP"]);
/** Structural gate for one drafted mechanism line (not clinical verification). */
export function gateLine(text: unknown): string | null {
  if (typeof text !== "string") return "not text";
  const t = text.trim();
  if (t.length < 40 || t.length > 380) return "length";
  if (!/[.)]$/.test(t)) return "not a sentence";
  if (/\d\s?(?:mg|mcg|micrograms?|milligrams?|mL|units?|IU)\b/i.test(t)) return "dose";
  if (/\b(?:as above|as below|see (?:above|below|row|step)|ditto)\b/i.test(t)) return "cross-reference";
  if (/as an ai|language model|i cannot/i.test(t)) return "not sheet text";
  if (/\bet al\b|doi\.org|\(\s*(?:19|20)\d{2}\s*\)/i.test(t)) return "citation-like";
  if (/\b(?:treat(?:ed|ment)? with|prescribe|first-line|refer (?:to|urgently)|manage(?:d|ment) (?:with|includes))\b/i.test(t)) return "treatment advice";
  const caps = t.match(/\b[A-Z]{2,6}\b/g)?.filter(a => !ALLOWED_CAPS.has(a));
  if (caps?.length) return `abbreviation ${caps[0]}`;
  return null;
}

/** Distinct row names that no source covers yet, most used first. */
function worklist() {
  const sheets = sheetRows(), mono = monographs(), lib = library(), own = hand();
  const uses = new Map<string, { name: string; uses: number }>(); let rows = 0, covered = 0;
  for (const s of sheets) { const seen = new Set<string>(); for (const c of s.rows) {
    const k = id(c); if (seen.has(k)) continue; seen.add(k); rows++;
    if (own[String(s.n)]?.[k] || mono.has(k) || mono.has(unbracketed(c)) || lib[k]) { covered++; continue; }
    const u = uses.get(k); if (u) u.uses++; else uses.set(k, { name: c, uses: 1 });
  } }
  return { sheets: sheets.length, rows, covered, todo: [...uses].sort((a, b) => b[1].uses - a[1].uses).map(([key, v]) => ({ key, ...v })) };
}

const RULES = `You write one short pathophysiology line for each named entry of a differential diagnosis table in an Australian general practice reference for doctors.
For each entry give the disease mechanism in one or two plain sentences, at most 45 words: what goes wrong in the body and how that produces the illness.
Rules:
- Mechanism only. No treatment, no investigations, no doses, no referral advice, no epidemiology, no citations.
- Write every term in full; do not use abbreviations or acronyms at all (write "deoxyribonucleic acid" style full words only where a term is essential; otherwise rephrase).
- No brand names. Australian spelling. Do not start with the condition's name followed by "is"; start with the mechanism.
- Standard, textbook-level mechanisms only. If the mechanism is uncertain, say so briefly ("Mechanism incompletely understood; ...").
- If an entry is not a disease, injury, exposure or cause with a describable mechanism (for example an administrative item, a normal finding or an unclear fragment), return "" for it.
- If an entry names an exposure or a group (for example "medicines", "alcohol"), describe how it typically causes illness.
Return JSON only: one object per entry with its number "i" and "text".`;
const SCHEMA = { type: "object", additionalProperties: false, required: ["lines"], properties: { lines: { type: "array", items: { type: "object", additionalProperties: false, required: ["i", "text"], properties: { i: { type: "integer" }, text: { type: "string" } } } } } };

type BatchFile = { asked: { key: string; name: string }[]; lines: { i: number; text: string }[] };
const batches = (dir: string): BatchFile[] => (existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith(".json")).map(f => JSON.parse(readFileSync(resolve(dir, f), "utf8")) as BatchFile) : []);
/** Accepted lines and how often each name was tried across the batch files of a run folder. */
function gathered(dir: string) {
  const accepted: Record<string, Line> = {}, tries = new Map<string, number>(), rejected: { name: string; reason: string }[] = [];
  for (const b of batches(dir)) b.asked.forEach((a, i) => {
    tries.set(a.key, (tries.get(a.key) ?? 0) + 1);
    const text = b.lines.find(l => l.i === i + 1)?.text ?? "";
    if (!text.trim()) { rejected.push({ name: a.name, reason: "no mechanism line given" }); return; }
    const why = gateLine(text);
    if (why) rejected.push({ name: a.name, reason: why }); else accepted[a.key] ??= { name: a.name, text: text.trim() };
  });
  return { accepted, tries, rejected };
}

async function draft(out: string, limit: number, concurrency: number) {
  const { generateResponse, PaymentRequiredError, PermissionDeniedError } = await import("@lovable.dev/ai-gateway");
  mkdirSync(out, { recursive: true });
  const g = gathered(out);
  const todo = worklist().todo.filter(t => !g.accepted[t.key] && (g.tries.get(t.key) ?? 0) < MAX_TRIES).slice(0, limit);
  const jobs: { key: string; name: string }[][] = []; for (let i = 0; i < todo.length; i += BATCH) jobs.push(todo.slice(i, i + BATCH));
  const stamp = Date.now(); let done = 0, failed = 0, stop: unknown = null; const queue = jobs.map((asked, i) => ({ asked, file: resolve(out, `b-${stamp}-${i}.json`) }));
  const one = async (j: (typeof queue)[number]) => {
    const r = await generateResponse({ model: MODEL, instructions: RULES, input: [{ role: "user", content: `Return JSON. Write one line for each of these ${j.asked.length} entries:\n${j.asked.map((a, i) => `${i + 1}. ${a.name}`).join("\n")}` }], text: { format: { type: "json_schema", name: "pathophysiology", schema: SCHEMA, strict: true } } } as never) as { output?: { content?: { type: string; text: string }[] }[] };
    const text = (r.output ?? []).flatMap(o => o.content ?? []).filter(c => c.type === "output_text").map(c => c.text).join("");
    writeFileSync(j.file, JSON.stringify({ asked: j.asked, lines: JSON.parse(text).lines }));
  };
  await Promise.all(Array.from({ length: concurrency }, async () => {
    for (let j; !stop && (j = queue.shift());) for (let attempt = 0; attempt < 2; attempt++) {
      try { await one(j); if (++done % 25 === 0) console.log(`${done}/${jobs.length}`); break; }
      catch (e) { if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { stop = e; break; } if (!(e instanceof SyntaxError) || attempt) { failed++; console.log("failed", String((e as Error).message).slice(0, 160)); break; } }
    }
  }));
  console.log(JSON.stringify({ step: "draft", names: todo.length, batches: jobs.length, done, failed, remaining: queue.length, stopped: stop ? String((stop as Error).message).slice(0, 200) : null }));
}

function collect(dir: string) {
  const g = gathered(dir), lib = library(); let added = 0;
  for (const [k, v] of Object.entries(g.accepted)) if (!lib[k]) { lib[k] = v; added++; }
  mkdirSync(resolve(LIBRARY, ".."), { recursive: true });
  writeFileSync(LIBRARY, JSON.stringify(Object.fromEntries(Object.entries(lib).sort(([a], [b]) => a.localeCompare(b))), null, 0).replace(/\},"/g, '},\n"'));
  const reasons: Record<string, number> = {}; for (const r of g.rejected) reasons[r.reason.replace(/ .*/, "")] = (reasons[r.reason.replace(/ .*/, "")] ?? 0) + 1;
  console.log(JSON.stringify({ step: "collect", added, library: Object.keys(lib).length, rejectedOrBlank: g.rejected.length, reasons }));
}

function build() {
  const sheets = sheetRows(), mono = monographs(), lib = library(), own = hand();
  rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
  const by = { handWritten: 0, conditionPage: 0, drafted: 0 }; let rows = 0, filled = 0, withAny = 0; const matches = new Map<string, { condition: string; C: number }>();
  for (const s of sheets) {
    const map: Record<string, string> = {};
    for (const c of s.rows) {
      const k = id(c); if (k in map) continue; rows++;
      const m = mono.get(k) ?? mono.get(unbracketed(c));
      const text = own[String(s.n)]?.[k] ?? m?.text ?? lib[k]?.text;
      if (!text) continue;
      if (own[String(s.n)]?.[k]) by.handWritten++; else if (m) { by.conditionPage++; matches.set(mono.has(k) ? k : unbracketed(c), { condition: m.title, C: m.c }); } else by.drafted++;
      map[k] = text; filled++;
    }
    if (Object.keys(map).length) { withAny++; writeFileSync(`${OUT}/${s.n}.json`, JSON.stringify(map)); }
  }
  const audit = { built: new Date().toISOString().slice(0, 10), rule: "whole-name identity only; hand-written line for the sheet, else the one condition page of that name (first whole sentences), else the drafted line for exactly that name; structural checks only, not clinical verification",
    sheets: sheets.length, sheetsWithAtLeastOne: withAny, rows, rowsFilled: filled, rowsEmpty: rows - filled, bySource: by, draftedLibrary: Object.keys(lib).length, draftedSource: `AI-drafted, unreviewed (${MODEL}, development time, 1 Jan 2027)`,
    matches: [...matches].sort(([a], [b]) => a.localeCompare(b)).map(([name, m]) => ({ name, ...m })) };
  writeFileSync(AUDIT, JSON.stringify(audit, null, 1));
  console.log(JSON.stringify({ ...audit, matches: audit.matches.length }));
}

if (import.meta.main) {
  const a = process.argv, arg = (k: string, d: string) => (a.includes(k) ? a[a.indexOf(k) + 1]! : d);
  if (a.includes("--draft")) await draft(arg("--out", "/tmp/s11p"), Number(arg("--limit", "Infinity")), Number(arg("--concurrency", "8")));
  else if (a.includes("--collect")) collect(arg("--collect", "/tmp/s11p"));
  else if (a.includes("--build")) build();
  else { const w = worklist(); console.log(JSON.stringify({ sheets: w.sheets, rows: w.rows, covered: w.covered, namesToWrite: w.todo.length, top: w.todo.slice(0, 8).map(t => `${t.name} (${t.uses})`) })); }
}
