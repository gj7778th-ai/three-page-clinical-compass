// Repairs the 28 Dec 2026 outside edits to Part 1 sheets (commits 7c422985..ec4702da).
// Each sheet is rebuilt from its original bytes (BASE) plus recorded text operations:
//   insertions (new keys / new array items) and fills of cells that were empty.
// Existing non-empty cells are never changed; the outside replacement wording goes to the audit file.
// Dry run by default; --write applies. Deterministic, no AI.
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { clinicalIdentity } from "../src/lib/clinicalMatching";

export const BASE = "3f7f8d94";
export const AUDIT = "docs/audits/outside-edits-repair-20261228.json";
export const OVERWRITES = "docs/audits/outside-edits-overwrites-20261228.json";
export const COMPARATOR = "Teaching comparison, not an Australian medicines source — check against Therapeutic Guidelines or the Australian Medicines Handbook.";
const BRANDS = /\b(Panadol|Panadeine|Nurofen|Ventolin|Seretide|Symbicort|Lipitor|Crestor|Zoloft|Lexapro|Endone|OxyContin|Valium|Xanax|Augmentin|Keflex|Voltaren|Celebrex|Lyrica|Ozempic|Mounjaro|Wegovy|Saxenda|Duromine|Eliquis|Xarelto|Pradaxa|Lasix|Nexium|Somac|Seroquel|Zyprexa|Risperdal|Tramal|Targin|Palexia|Narcan|EpiPen|Stemetil|Maxolon|Zofran|Clexane|Plavix|Coumadin|Marevan|Tegretol|Epilim|Keppra|Lamictal|Diabex|Jardiance|Forxiga|Lantus|NovoRapid|Flagyl|Bactrim|Zithromax|Valtrex|Zovirax|Diflucan|Prednefrin|Chlorsig|Entresto|Urex|Florinef|Inderal|Deralin|Burinex|Aldactone|Inspra|Imdur|Anginine|Nitrolingual|Brilinta|Efient|Cartia|Tenormin|Betaloc|Minax|Bicor|Dilatrend|Nebilet|Cordarone|Sotacor|Tambocor|Isoptin|Cardizem|Norvasc|Adalat|Coversyl|Tritace|Renitec|Atacand|Micardis|Avapro|Diovan|Zocor|Ezetrol|Repatha|Praluent|Spiriva|Bricanyl|Pulmicort|Flixotide|Breo|Trelegy|Singulair)\b/;
const EMPTY = new Set(["", "—", "-", "–", "N/A", "n/a"]);
const isEmpty = (v: unknown) => v === null || (typeof v === "string" && EMPTY.has(v.trim())) || (Array.isArray(v) && !v.length) || (!!v && typeof v === "object" && !Array.isArray(v) && !Object.keys(v).length);

type Node = { start: number; end: number; value: unknown; kind: "object" | "array" | "scalar"; members?: Map<string, Node>; items?: Node[]; inner: number; lastEnd: number };
/** Position-aware JSON parse: every value keeps its byte range in the original text. */
export function parseWithPositions(text: string): Node {
  let i = 0;
  const ws = () => { while (/\s/.test(text[i] ?? "")) i++; };
  const str = () => { const s = i; i++; while (text[i] !== '"') i += text[i] === "\\" ? 2 : 1; i++; return JSON.parse(text.slice(s, i)) as string; };
  const val = (): Node => {
    ws(); const start = i, c = text[i];
    if (c === "{") {
      i++; const members = new Map<string, Node>(); const inner = i; let lastEnd = i; ws();
      if (text[i] === "}") { i++; return { start, end: i, value: {}, kind: "object", members, inner, lastEnd }; }
      for (;;) { ws(); const k = str(); ws(); i++; const v = val(); members.set(k, v); lastEnd = i; ws(); if (text[i] === ",") { i++; continue; } i++; break; }
      return { start, end: i, value: Object.fromEntries([...members].map(([k, v]) => [k, v.value])), kind: "object", members, inner, lastEnd };
    }
    if (c === "[") {
      i++; const items: Node[] = []; const inner = i; let lastEnd = i; ws();
      if (text[i] === "]") { i++; return { start, end: i, value: [], kind: "array", items, inner, lastEnd }; }
      for (;;) { const v = val(); items.push(v); lastEnd = i; ws(); if (text[i] === ",") { i++; continue; } i++; break; }
      return { start, end: i, value: items.map(x => x.value), kind: "array", items, inner, lastEnd };
    }
    if (c === '"') { const value = str(); return { start, end: i, value, kind: "scalar", inner: 0, lastEnd: 0 }; }
    const m = /^(?:-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)/.exec(text.slice(i, i + 40))!; i += m[0].length;
    return { start, end: i, value: JSON.parse(m[0]), kind: "scalar", inner: 0, lastEnd: 0 };
  };
  const root = val(); ws(); if (i !== text.length) throw new Error("trailing text");
  return root;
}

type Op = { at: number; original: string; text: string; path: string; type: "insert" | "fill" };
type Withheld = { path: string; reason: string; value: unknown };
type Overwrite = { path: string; original: unknown; outside: unknown; numbersDiffer: boolean };
const numbers = (v: unknown) => (String(v).match(/\d+(?:\.\d+)?/g) ?? []).join(" ");
const dedupeSentences = (s: string) => { const seen = new Set<string>(); return s.split(/(?<=\.)\s+/).filter(x => { const k = x.trim(); if (seen.has(k)) return false; seen.add(k); return true; }).join(" "); };
function relabel(v: unknown, key: string): unknown {
  if (typeof v === "string") {
    if (!/^(source|managementSource)$/.test(key)) return v;
    const clean = dedupeSentences(v);
    return /Crash Course|South African/.test(clean) && !clean.includes(COMPARATOR) ? `${clean.replace(/\s*Regional teaching comparator, not Australian drug authority\.?/g, "").trim()} ${COMPARATOR}` : clean;
  }
  if (Array.isArray(v)) return v.map(x => relabel(x, key));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, relabel(x, k)]));
  return v;
}
/** Structural gate for outside-added content. Returns a reason to withhold, or "". */
function gate(path: string, v: unknown, ctx: { masqueradeOnly: Set<string> }): string {
  const all = typeof v === "string" ? v : JSON.stringify(v);
  // Product-information titles inside source citations are not medicine-name labels.
  const clinical = /\/(source|managementSource|references)(\/|$)/.test(path) ? "" : typeof v === "string" ? v : JSON.stringify(v, (k, x) => (k === "source" || k === "managementSource" ? undefined : x));
  const brand = clinical.match(BRANDS); if (brand) return `brand name ${brand[1]}`;
  if (/as an ai\b|i cannot\b|language model/i.test(all)) return "not sheet text";
  if (/^\/conditionMgmt\/\d+$/.test(path) && v && typeof v === "object") {
    const c = clinicalIdentity((v as { condition?: string }).condition);
    if (!c) return "treatment entry without a condition name";
    if (ctx.masqueradeOnly.has(c)) return "treatment for a masquerade row";
  }
  if (/genetic counsel/i.test(all) && !/genetic|hereditary|familial|inherit|congenital|syndrome|cardiomyopathy|long qt|brugada|marfan|deficiency|thrombophilia|factor v/i.test(all.replace(/genetic counsel\w*/gi, ""))) return "genetic counselling on a condition not marked inherited";
  return "";
}

export function repair(baseText: string, outside: unknown) {
  const root = parseWithPositions(baseText);
  const ops: Op[] = [], withheld: Withheld[] = [], overwrites: Overwrite[] = [];
  const baseValue = root.value as { template?: { ddxRows?: { condition: string; tier?: string }[] }; notToBeMissed?: { condition: string }[] };
  const rows = baseValue.template?.ddxRows ?? [];
  const other = new Set([...rows.filter(r => r.tier !== "masquerade").map(r => clinicalIdentity(r.condition)), ...(baseValue.notToBeMissed ?? []).map(r => clinicalIdentity(r.condition))]);
  const ctx = { masqueradeOnly: new Set(rows.filter(r => r.tier === "masquerade").map(r => clinicalIdentity(r.condition)).filter(c => c && !other.has(c))) };
  const add = (path: string, key: string, v: unknown): unknown | undefined => {
    if (Array.isArray(v) && v.every(x => x && typeof x === "object")) {
      // A whole new list: gate each entry on its own.
      const kept = v.flatMap((x, n) => { const one = add(`${path}/${n}`, key, x); return one === undefined ? [] : [one]; });
      return kept.length ? kept : undefined;
    }
    const reason = gate(path, v, ctx);
    if (reason) { withheld.push({ path, reason, value: v }); return undefined; }
    return relabel(v, key);
  };
  const walk = (node: Node, b: unknown, path: string, key: string) => {
    if (node.kind === "object" && b && typeof b === "object" && !Array.isArray(b)) {
      let first = node.members!.size === 0; const parts: string[] = [];
      for (const [k, v] of Object.entries(b)) {
        const child = node.members!.get(k);
        if (child) { walk(child, v, `${path}/${k}`, k); continue; }
        const kept = add(`${path}/${k}`, k, v); if (kept === undefined) continue;
        parts.push(`${first ? "" : ","}\n${JSON.stringify(k)}: ${JSON.stringify(kept, null, 1)}`); first = false;
      }
      if (parts.length) ops.push({ at: node.lastEnd, original: "", text: parts.join(""), path, type: "insert" });
      return;
    }
    if (node.kind === "array" && Array.isArray(b)) {
      let first = node.items!.length === 0; const parts: string[] = [];
      b.forEach((v, n) => {
        const child = node.items![n];
        if (child) { walk(child, v, `${path}/${n}`, key); return; }
        const kept = add(`${path}/${n}`, key, v); if (kept === undefined) return;
        parts.push(`${first ? "" : ","}\n${JSON.stringify(kept, null, 1)}`); first = false;
      });
      if (parts.length) ops.push({ at: node.lastEnd, original: "", text: parts.join(""), path, type: "insert" });
      return;
    }
    if (JSON.stringify(node.value) === JSON.stringify(b)) return;
    if (isEmpty(node.value) && !isEmpty(b)) {
      const kept = add(path, key, b); if (kept === undefined) return;
      ops.push({ at: node.start, original: baseText.slice(node.start, node.end), text: JSON.stringify(kept, null, 1), path, type: "fill" });
      return;
    }
    overwrites.push({ path, original: node.value, outside: b, numbersDiffer: numbers(node.value) !== numbers(b) });
  };
  walk(root, outside, "", "");
  ops.sort((a, b) => a.at - b.at);
  let out = "", cursor = 0; const recorded: { at: number; length: number; original: string; type: string; path: string }[] = [];
  for (const op of ops) {
    out += baseText.slice(cursor, op.at); recorded.push({ at: out.length, length: op.text.length, original: op.original, type: op.type, path: op.path });
    out += op.text; cursor = op.at + op.original.length;
  }
  out += baseText.slice(cursor);
  JSON.parse(out);
  return { text: out, ops: recorded, withheld, overwrites };
}
/** Undo the recorded operations; the result must be the original bytes. */
export function undo(text: string, ops: { at: number; length: number; original: string }[]) {
  let t = text; for (const op of ops.slice().reverse()) t = t.slice(0, op.at) + op.original + t.slice(op.at + op.length); return t;
}

if (import.meta.main) {
  const write = process.argv.includes("--write");
  const files = execSync(`git diff --name-only ${BASE} ec4702da -- src/data/pres src/data/cardio`).toString().trim().split("\n");
  const sha = (s: string) => createHash("sha256").update(s).digest("hex");
  const audit: Record<string, unknown>[] = [], over: Record<string, unknown>[] = []; const totals = { sheets: 0, inserted: 0, filled: 0, restored: 0, withheld: 0, numbersDiffer: 0 };
  // Sheet 845 was edited from outside earlier the same day (743cf622..2677b27b), before BASE.
  const jobs = [...files.map(path => ({ path, base: BASE, outside: "ec4702da" })), { path: "src/data/pres/0845.json", base: "743cf622^", outside: "2677b27b" }];
  for (const { path, base, outside } of jobs) {
    const baseText = execSync(`git show ${base}:${path}`, { maxBuffer: 1 << 28 }).toString();
    const outsideText = execSync(`git show ${outside}:${path}`, { maxBuffer: 1 << 28 }).toString();
    const r = repair(baseText, JSON.parse(outsideText));
    if (undo(r.text, r.ops) !== baseText) throw new Error(`${path}: operations do not reverse to the original bytes`);
    totals.sheets++; totals.inserted += r.ops.filter(o => o.type === "insert").length; totals.filled += r.ops.filter(o => o.type === "fill").length; totals.restored += r.overwrites.length; totals.withheld += r.withheld.length; totals.numbersDiffer += r.overwrites.filter(o => o.numbersDiffer).length;
    audit.push({ path, baseCommit: base, originalSha256: sha(baseText), outsideSha256: sha(outsideText), repairedSha256: sha(r.text), ops: r.ops, withheld: r.withheld });
    if (r.overwrites.length) over.push({ path, overwrites: r.overwrites.sort((a, b) => Number(b.numbersDiffer) - Number(a.numbersDiffer)) });
    if (write) writeFileSync(path, r.text);
  }
  console.log(write ? "APPLIED" : "DRY RUN", totals);
  if (write) {
    writeFileSync(AUDIT, JSON.stringify({ date: "2026-12-28", note: "Outside edits (GitHub commits 7c422985..ec4702da) re-applied as recorded insertions and fills of empty cells over the original bytes; existing filled cells restored.", totals, sheets: audit }, null, 1));
    writeFileSync(OVERWRITES, JSON.stringify({ date: "2026-12-28", note: "Cells that already held text and were replaced by the outside edits. The original wording is back on the sheets; the outside wording is kept here for the owner's decision. numbersDiffer=true entries are listed first.", totals: { cells: totals.restored, numbersDiffer: totals.numbersDiffer }, sheets: over }, null, 1));
  }
}
