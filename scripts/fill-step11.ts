// DEVELOPMENT ONLY (owner plan 28 Dec 2026). Fills EMPTY Step 11 cells on Part 1 master-layout sheets, row by row as rendered.
//   --draft --out DIR [--limit N] [--concurrency 8] [--shard k/n]   write drafts with the Lovable AI Gateway (DIR outside the project while running)
//   --draft-missing --out DIR / --apply-missing DIR [--write]      differentials missing from a sheet (owner 29 Dec 2026) -> sheet "ddxAdded" (+ conditionMgmt), appended after existing rows
//   --apply DIR [--write]                                          gate every entry, then fill only empty cells:
//        diagnostic cells -> sheet "ddxSupplement" (read by applySupplement, empty cells only)
//        management/medicine cells -> appended "conditionMgmt" entry named exactly as the rendered row
// Nothing existing is rewritten; every append is recorded in docs/audits/step11-fill-20261228.json. Structural gates are not clinical verification.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import { redesignFor, MASTER_TEMPLATE_SHEETS } from "../src/lib/masterTemplate";
import { buildRows } from "../src/components/Step11Matrix";
import { splitDdx } from "../src/lib/ddxTiers";
import { finishDiagnosticRows, completeDiagnosticRows, mergeManagement, type AddedDifferential, type DdxSupplement } from "../src/lib/mergedManagement";
import { suppliedClinicalText as has, crossReferenceText } from "../src/lib/managementCoverage";
import { clinicalIdentity } from "../src/lib/clinicalMatching";
import type { Presentation } from "../src/lib/presentations";
// @ts-expect-error plain module
import { patientGroup, MODEL } from "./generate-management.mjs";

export const AUDIT = "docs/audits/step11-fill-20261229.json";
export const SOURCE = `AI-drafted, unreviewed (${MODEL}, development time, 29 Dec 2026); structural checks only — verify against current Australian guidance or explicitly labelled authoritative UK guidance and product information`;
export const NO_DOSE = "Dose not verified here: consult current Australian or authoritative UK prescribing guidance and the exact product information";
const BRANDS = /\b(Panadol|Panadeine|Nurofen|Ventolin|Seretide|Symbicort|Lipitor|Crestor|Zoloft|Lexapro|Endone|OxyContin|Valium|Xanax|Augmentin|Keflex|Voltaren|Celebrex|Lyrica|Ozempic|Mounjaro|Wegovy|Saxenda|Duromine|Eliquis|Xarelto|Pradaxa|Lasix|Nexium|Somac|Seroquel|Zyprexa|Risperdal|Tramal|Targin|Palexia|Narcan|EpiPen|Stemetil|Maxolon|Zofran|Clexane|Plavix|Coumadin|Marevan|Tegretol|Epilim|Keppra|Lamictal|Diabex|Jardiance|Forxiga|Lantus|NovoRapid|Flagyl|Bactrim|Zithromax|Valtrex|Zovirax|Diflucan|Prednefrin|Chlorsig)\b/;
const GENETIC = /genetic|hereditary|heredit|familial|inherit|congenital|syndrome|dystrophy|chromosom|mutation|thalassaemia|sickle|haemophilia|cystic fibrosis|huntington|marfan|ehlers|polycystic kidney|haemochromatosis|neurofibromatosis|brca|lynch|wilson|porphyria|metabolic disorder|storage disease|ataxia|cardiomyopathy|long qt|brugada|muscular|trisomy|turner|klinefelter|fragile|deficiency/i;
const CHILD = /child|infant|baby|neonat|newborn|paediatric|juvenile|adolescen|toddler|kawasaki|croup|bronchiolitis|intussusception|pyloric|perthes|slipped|congenital|febrile convulsion|school/i;
const DIAG = ["features", "discriminator", "tests", "expected"] as const;
type Field = (typeof DIAG)[number] | "management" | "medicine";
export type Need = { condition: string; rowKey: string; tier: string; need: Field[] };
export type Entry = { condition: string; features: string; discriminator: string; tests: string; expected: string; initialManagement: string; medication: string; noMedicineReason: string; dose: string; sideEffects: string; contraindications: string; monitoring: string };

function sheets() {
  const paths = new Map<number, string>(), out: { n: number; path: string; text: string; p: Presentation }[] = [];
  for (const dir of ["cardio", "pres"]) for (const f of readdirSync(`src/data/${dir}`).sort()) if (/^\d+\.json$/.test(f)) paths.set(Number(f.slice(0, -5)), `src/data/${dir}/${f}`);
  for (const [n, path] of [...paths].sort((a, b) => a[0] - b[0])) {
    if (MASTER_TEMPLATE_SHEETS.has(n)) continue;  // authored redesigns keep their own reviewed treatment tables
    const text = readFileSync(path, "utf8"), p = { ...JSON.parse(text), number: n } as Presentation;
    const r = redesignFor(p); if (!r?.derived) continue;
    out.push({ n, path, text, p });
  }
  return out;
}
/** What each rendered row still lacks. Legacy combined regimens and partial rows already show treatment and are left alone. */
export function needs(p: Presentation): Need[] {
  const r = redesignFor(p); if (!r) return [];
  const diagnostic = finishDiagnosticRows(completeDiagnosticRows(p.template?.ddxRows ?? [], buildRows({ ...p, conditionMgmt: r.derived ? p.conditionMgmt : [] } as Parameters<typeof buildRows>[0], splitDdx)), p);
  const out: Need[] = [];
  for (const row of mergeManagement(diagnostic, r.treatment).rows) {
    const key = row.rowKey;
    if (!key) continue;
    const need: Field[] = DIAG.filter(f => !has(row[f]));
    // Masquerades (owner 29 Dec 2026): diagnostic detail only; treatment stays with the underlying condition's own row or sheet.
    if (row.tier === "masquerade") { if (need.length) out.push({ condition: row.condition, rowKey: key, tier: row.tier, need }); continue; }
    if (!has(row.management) && !row.treatments?.some(t => has(t.note))) need.push("management");
    const options = row.treatments?.flatMap(t => t.rows) ?? [];
    if (!options.some(o => has(o.drug) || has(o.dose) || has(o.se) || has(o.caution))) need.push("medicine");
    if (need.length) out.push({ condition: row.condition, rowKey: key, tier: row.tier, need });
  }
  return out;
}

/** Structural gate. Returns the usable entry (dose possibly replaced by NO_DOSE) or a rejection reason. */
export function gate(e: Entry, need: Need, group: string): { entry: Entry } | { reject: string } {
  for (const k of ["condition", "features", "discriminator", "tests", "expected", "initialManagement", "medication", "noMedicineReason", "dose", "sideEffects", "contraindications", "monitoring"] as const) if (typeof e[k] !== "string") return { reject: `${k} is not text` };
  if (clinicalIdentity(e.condition) !== clinicalIdentity(need.condition)) return { reject: "condition name does not match the row" };
  for (const field of ["features", "discriminator", "tests", "expected", "initialManagement", "medication", "noMedicineReason", "dose", "sideEffects", "contraindications", "monitoring"] as const) if (crossReferenceText(e[field])) return { reject: `${field} contains a cross-reference` };
  const all = Object.values(e).join(" ");
  const brand = all.match(BRANDS); if (brand) return { reject: `brand name ${brand[1]}` };
  if (/as an ai|i cannot|language model/i.test(all)) return { reject: "not sheet text" };
  if (/\bet al\b|doi\.org|\(\s*(?:19|20)\d{2}\s*\)/i.test(all)) return { reject: "citation-like text" };
  if (all.length > 6000) return { reject: "entry too long" };
  if (/genetic counsel/i.test(all) && !GENETIC.test(`${e.condition} ${e.features}`)) return { reject: "genetic counselling on a condition not marked inherited" };
  if (group === "adult" && /paediatric(?:ian)?\s+(?:referral|review|team|assessment)|refer to (?:a )?paediatric/i.test(all) && !CHILD.test(e.condition)) return { reject: "paediatric referral on an adult sheet" };
  for (const f of DIAG) if (need.need.includes(f) && e[f].trim().length < 8) return { reject: `${f} missing or too short` };
  if (need.need.includes("management") && e.initialManagement.trim().length < 40) return { reject: "initial management too short" };
  const out = { ...e };
  if (need.need.includes("medicine")) {
    const drug = e.medication.trim();
    if (!drug) {
      if (e.noMedicineReason.trim().length < 12) return { reject: "no medicine and no reason given" };
      if (/\d\s?(mg|micrograms?|g|mL|units?)\b/.test(e.dose)) return { reject: "dose given without a named medicine" };
    } else {
      if (!e.sideEffects.trim() || !e.contraindications.trim()) return { reject: "medicine without side effects or cautions" };
      const d = e.dose.trim();
      const numeric = /\d/.test(d);
      const unit = /\d\s?(?:mg|micrograms?|g|mL|units?|%|mmol|puffs?|drops?|tablets?|capsules?|sprays?|L\b|international units)/i.test(d);
      const how = /\b(?:oral|by mouth|intraven|intramusc|subcut|topical|inhal|sublingual|rectal|nebulis|intranasal|eye|ear|vaginal|buccal|daily|twice|three times|four times|every|hourly|nightly|once|single dose|as needed|when required|weekly|monthly|stat\b|bolus|immediately|L\/min|per day|at night|in the morning|with meals|applied?)/i.test(d);
      const stated = /specialist|hospital|Therapeutic Guidelines|Australian Medicines Handbook|product (?:information|directions)|not stated|protocol|Australian guidance|NICE|BNF(?:c)?|NHS|UK (?:guidance|product information)/i.test(d);
      if (!d || !(stated || (numeric && unit && how))) out.dose = NO_DOSE;
    }
  }
  return { entry: out };
}

const RULES = `You complete empty cells of the differential-diagnosis table in an Australian general practice desk reference. For EACH row given, write the listed missing cells for THAT condition as it appears in a patient with the stated presenting complaint.
Rules:
- Australia first: Therapeutic Guidelines, Australian Medicines Handbook, RACGP, state emergency guidelines, Royal Children's Hospital guidelines for children. Medicines need not appear in the Australian Medicines Handbook. Authoritative British dosing guidance (NICE, NHS, BNF/BNFc where accessible, UK product information) is also permitted; label UK regimens and do not silently combine country-specific differences. Australian spelling. Write abbreviations in full on first use. Do not cite sources, years or authors in the text.
- "condition": copy the given row name exactly, character for character. One entry per row, same order. Never merge, rename or add rows.
- Write ONLY the cells listed as missing for the row; return "" for every other cell.
- "features": the cardinal symptoms and signs of this condition in this presentation, 12-35 words, semicolon separated.
- "discriminator": the single most useful clue that separates this condition from the other causes of this complaint, 8-25 words.
- "tests": the targeted investigations a GP arranges for this condition (bedside, pathology, imaging), semicolon separated; say "Clinical diagnosis; no routine tests" when that is true.
- "expected": the positive findings those investigations show in this condition, 6-25 words.
- "initialManagement" (cell "management"): what the GP does first: immediate actions, key non-drug measures and disposition (ambulance/emergency department, same-day specialist, routine referral, or GP follow-up with interval). 25-70 words, specific to the condition.
- Cell "medicine" covers five fields:
  "medication": ALL medicine classes and agents used for this condition (first-line, alternatives, add-ons), generic names only, semicolon separated. No trade names (vaccines and device products excepted). "" when medicines are not part of GP management.
  "noMedicineReason": only when "medication" is "": a short reason, e.g. "urgent surgical referral; analgesia only as needed" or "self-limiting; supportive care".
  "dose": adult dose, route, frequency, duration and maximum for the named medicines; child (per kg) or pregnancy dosing when the complaint concerns a child or pregnancy. State only doses supported by current Australian or authoritative British references; explicitly label British regimens as UK guidance. Never infer Australian PBS status or availability from UK guidance. If unsure, or the medicine is hospital- or specialist-initiated, say so in words ("specialist-initiated; dose not stated here") rather than guessing.
  "sideEffects": common AND serious adverse effects of the named medicines.
  "contraindications": contraindications, important interactions, renal/hepatic/pregnancy cautions.
  "monitoring": what to monitor and when to review; may be brief.
- Rows in group "masquerade" are conditions that can hide behind this complaint: write how each one presents AS this complaint, the clue that unmasks it, the tests that confirm it and their expected results. Never write treatment for a masquerade row.
- Never attach an unrelated treatment or a feature of a different condition. Acquired, non-genetic conditions never get genetic counselling. Adult conditions never get paediatric referral. Malignancy: urgent referral pathway and symptom control, not chemotherapy doses. Life-threatening conditions: call 000 / transfer first, then only the pre-hospital medicines a GP gives.
Return JSON only.`;
const KEYS = ["condition", "features", "discriminator", "tests", "expected", "initialManagement", "medication", "noMedicineReason", "dose", "sideEffects", "contraindications", "monitoring"];
const SCHEMA = { type: "object", additionalProperties: false, required: ["entries"], properties: { entries: { type: "array", items: { type: "object", additionalProperties: false, required: KEYS, properties: Object.fromEntries(KEYS.map(k => [k, { type: "string" }])) } } } };
const CHUNK = 10;

async function draft(out: string, limit: number, concurrency: number, shard: string, reverse = false) {
  const { generateResponse, PaymentRequiredError, PermissionDeniedError } = await import("@lovable.dev/ai-gateway");
  mkdirSync(out, { recursive: true });
  const [k, n] = shard.split("/").map(Number) as [number, number];
  const jobs: { file: string; n: number; title: string; rows: Need[] }[] = [];
  for (const s of sheets().filter(s => s.n % n === k)) {
    const list = needs(s.p);
    // Not-to-be-missed first, then common, uncommon, rare.
    const order = ["mustNotMiss", "common", "uncommon", "rare", "veryRare", "masquerade"];
    list.sort((a, b) => order.indexOf(a.tier) - order.indexOf(b.tier));
    for (let i = 0; i < list.length; i += CHUNK) jobs.push({ file: resolve(out, `${s.n}-${i / CHUNK}.json`), n: s.n, title: s.p.presentation ?? "", rows: list.slice(i, i + CHUNK) });
  }
  if (reverse) jobs.reverse();  // a second run can work from the last sheet
  const todo = jobs.filter(j => !existsSync(j.file)).slice(0, limit);
  let done = 0, failed = 0, stop: unknown = null;
  const one = async (j: (typeof todo)[number]) => {
    const list = j.rows.map(r => `- ${r.condition} [group: ${r.tier}; missing cells: ${r.need.join(", ")}]`).join("\n");
    const r = await generateResponse({ model: MODEL, instructions: RULES, input: [{ role: "user", content: `Return JSON. Presenting complaint: "${j.title}" (patient group: ${patientGroup(j.title)}).\nWrite one entry for each of these ${j.rows.length} rows (the bracket is not part of the name):\n${list}` }], text: { format: { type: "json_schema", name: "step11", schema: SCHEMA, strict: true } } } as never) as { output?: { content?: { type: string; text: string }[] }[] };
    const text = (r.output ?? []).flatMap(o => o.content ?? []).filter(c => c.type === "output_text").map(c => c.text).join("");
    writeFileSync(j.file, JSON.stringify({ number: j.n, asked: j.rows, entries: JSON.parse(text).entries }));
  };
  const queue = [...todo];
  await Promise.all(Array.from({ length: concurrency }, async () => {
    for (let j; !stop && (j = queue.shift());) { if (existsSync(j.file)) continue; for (let attempt = 0; attempt < 2; attempt++) {
      try { await one(j); if (++done % 50 === 0) console.log(`${done}/${todo.length}`); break; }
      catch (e) { if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { stop = e; break; } if (!(e instanceof SyntaxError) || attempt) { failed++; console.log(j.n, "failed", String((e as Error).message).slice(0, 160)); break; } }
    } }
  }));
  console.log(JSON.stringify({ step: "draft", jobs: jobs.length, done, failed, remaining: queue.length, stopped: stop ? String((stop as Error).message).slice(0, 200) : null }));
}

const TIER_LIST = ["common", "uncommon", "rare", "mustNotMiss", "masquerade"] as const;
export type Missing = Entry & { tier: string };
const MISSING_RULES = `${RULES}

THIS TASK IS DIFFERENT: you are given the differential diagnoses already listed for a presenting complaint. Return ONLY recognised causes of this complaint that are MISSING from the list, so that the table covers all possible causes: common, uncommon, rare, serious not-to-be-missed, and masquerades (systemic or hidden conditions presenting as this complaint: e.g. depression, diabetes mellitus, drugs and medicines, anaemia, thyroid disease, spinal dysfunction, urinary tract infection, malignancy, HIV, connective tissue disease, where genuinely relevant).
- "tier": one of common, uncommon, rare, mustNotMiss, masquerade.
- Never repeat, rename, split or re-word a listed diagnosis or its synonym or eponym. Never list a symptom, a risk factor or a normal variant as a diagnosis. Every entry must be a condition a standard general practice or internal medicine reference recognises as a cause of this complaint.
- Give the usual name followed by other names or eponyms in brackets where they exist.
- Write EVERY cell for each new row (features, discriminator, tests, expected, initialManagement and the medicine fields). For tier "masquerade" leave initialManagement and all medicine fields "".
- At most 12 entries. Return an empty list when nothing clinically relevant is missing. For non-illness consultations (forms, results, requests) return an empty list.`;
const MISSING_SCHEMA = { type: "object", additionalProperties: false, required: ["entries"], properties: { entries: { type: "array", items: { type: "object", additionalProperties: false, required: ["tier", ...KEYS], properties: { tier: { type: "string", enum: [...TIER_LIST] }, ...Object.fromEntries(KEYS.map(k => [k, { type: "string" }])) } } } } };
const ALL_CELLS: Field[] = ["features", "discriminator", "tests", "expected", "management", "medicine"];
const DIAG_CELLS: Field[] = ["features", "discriminator", "tests", "expected"];
/** Rows a sheet shows now, by group, for the missing-differential prompt and the duplicate check. */
export function listed(p: Presentation): { tier: string; condition: string }[] {
  const r = redesignFor(p); if (!r) return [];
  return finishDiagnosticRows(completeDiagnosticRows(p.template?.ddxRows ?? [], buildRows({ ...p, conditionMgmt: [] } as Parameters<typeof buildRows>[0], splitDdx)), p).map(x => ({ tier: x.tier, condition: x.condition }));
}
const bare = (name: string) => clinicalIdentity(name.replace(/\s*[([][^)\]]*[)\]]\s*/g, " "));
/** Gate one proposed missing differential against the sheet's rows; returns the append records or a rejection reason. */
export function gateMissing(e: Missing, rows: readonly { tier: string; condition: string }[], group: string): { added: AddedDifferential; mgmt?: Record<string, string> } | { reject: string } {
  if (!(TIER_LIST as readonly string[]).includes(e?.tier)) return { reject: "unknown group" };
  const name = (e.condition ?? "").trim();
  if (name.length < 3 || name.length > 140) return { reject: "name missing or too long" };
  const id = clinicalIdentity(name), short = bare(name);
  if (!id || !short) return { reject: "name missing or too long" };
  for (const r of rows) { const rid = clinicalIdentity(r.condition), rshort = bare(r.condition); if (rid === id || rshort === short || (short.length >= 5 && ` ${rshort} `.includes(` ${short} `)) || (rshort.length >= 5 && ` ${short} `.includes(` ${rshort} `))) return { reject: "already listed" }; }
  const masq = e.tier === "masquerade";
  const g = gate(masq ? { ...e, initialManagement: "", medication: "", noMedicineReason: "", dose: "", sideEffects: "", contraindications: "", monitoring: "" } : e, { condition: name, rowKey: "", tier: e.tier, need: masq ? DIAG_CELLS : ALL_CELLS }, group);
  if ("reject" in g) return g;
  const a = additionsFor(g.entry, { condition: name, rowKey: "", tier: e.tier, need: masq ? DIAG_CELLS : ALL_CELLS });
  return { added: { tier: e.tier, condition: name, features: g.entry.features.trim(), discriminator: g.entry.discriminator.trim(), tests: g.entry.tests.trim(), expected: g.entry.expected.trim(), source: SOURCE }, ...(a.mgmt ? { mgmt: a.mgmt } : {}) };
}

async function draftMissing(out: string, limit: number, concurrency: number, shard: string) {
  const { generateResponse, PaymentRequiredError, PermissionDeniedError } = await import("@lovable.dev/ai-gateway");
  mkdirSync(out, { recursive: true });
  const [k, n] = shard.split("/").map(Number) as [number, number];
  const todo = sheets().filter(s => s.n % n === k && !existsSync(resolve(out, `${s.n}-missing.json`))).slice(0, limit);
  let done = 0, failed = 0, stop: unknown = null; const queue = [...todo];
  const one = async (s: (typeof todo)[number]) => {
    const rows = listed(s.p);
    const list = TIER_LIST.map(t => `${t}: ${rows.filter(r => r.tier === t || (t === "rare" && r.tier === "veryRare")).map(r => r.condition).join(" | ") || "(none listed)"}`).join("\n");
    const r = await generateResponse({ model: MODEL, instructions: MISSING_RULES, input: [{ role: "user", content: `Return JSON. Presenting complaint: "${s.p.presentation}" (patient group: ${patientGroup(s.p.presentation ?? "")}).\nDifferential diagnoses already listed, by group:\n${list}\nReturn only the missing ones.` }], text: { format: { type: "json_schema", name: "step11missing", schema: MISSING_SCHEMA, strict: true } } } as never) as { output?: { content?: { type: string; text: string }[] }[] };
    const text = (r.output ?? []).flatMap(o => o.content ?? []).filter(c => c.type === "output_text").map(c => c.text).join("");
    writeFileSync(resolve(out, `${s.n}-missing.json`), JSON.stringify({ number: s.n, listed: rows.length, entries: JSON.parse(text).entries }));
  };
  await Promise.all(Array.from({ length: concurrency }, async () => {
    for (let s; !stop && (s = queue.shift());) for (let attempt = 0; attempt < 2; attempt++) {
      try { await one(s); if (++done % 50 === 0) console.log(`${done}/${todo.length}`); break; }
      catch (e) { if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { stop = e; break; } if (!(e instanceof SyntaxError) || attempt) { failed++; console.log(s.n, "failed", String((e as Error).message).slice(0, 160)); break; } }
    }
  }));
  console.log(JSON.stringify({ step: "draft-missing", done, failed, remaining: queue.length, stopped: stop ? String((stop as Error).message).slice(0, 200) : null }));
}

function applyMissing(dir: string, write: boolean) {
  const audit = existsSync(AUDIT) ? JSON.parse(readFileSync(AUDIT, "utf8")) : { note: "Append-only fills of empty Step 11 cells on Part 1 master-layout sheets. Entries are AI-drafted at development time and passed structural gates only; they are not clinician-verified. Existing wording is never changed.", totals: { cells: 0, rows: 0, doseWithheld: 0 }, sheets: {} as Record<string, unknown>, rejected: {} as Record<string, number> };
  audit.addedDifferentials ??= { rows: 0, sheets: {} as Record<string, string[]>, rejected: {} as Record<string, number> };
  const byN = new Map(sheets().map(s => [s.n, s]));
  let rowsAdded = 0, changed = 0, rejected = 0; const reasons: Record<string, number> = {}, byTier: Record<string, number> = {};
  for (const f of readdirSync(dir).filter(x => /^\d+-missing\.json$/.test(x)).sort((a, b) => parseInt(a) - parseInt(b))) {
    const s = byN.get(parseInt(f)); if (!s) continue;
    const group = patientGroup(s.p.presentation ?? "") as string;
    const rows = listed(s.p), added: AddedDifferential[] = [], mgmt: Record<string, string>[] = [];
    for (const e of (JSON.parse(readFileSync(resolve(dir, f), "utf8")).entries ?? []) as Missing[]) {
      const g = gateMissing(e, rows, group);
      if ("reject" in g) { rejected++; reasons[g.reject] = (reasons[g.reject] ?? 0) + 1; continue; }
      rows.push({ tier: g.added.tier, condition: g.added.condition }); added.push(g.added); if (g.mgmt) mgmt.push(g.mgmt);
      byTier[g.added.tier] = (byTier[g.added.tier] ?? 0) + 1;
    }
    if (!added.length) continue;
    changed++; rowsAdded += added.length;
    if (write) {
      const output = recordedAppends(s.text, [["conditionMgmt", mgmt], ["ddxAdded", added]]);
      writeFileSync(s.path, output.text);
      (audit.writes ??= []).push({ path: s.path, preSha256: sha(s.text), ops: output.ops });
      (audit.addedDifferentials.sheets[s.n] ??= []).push(...added.map(a => `${a.tier}: ${a.condition}`));
    }
  }
  if (write) { audit.addedDifferentials.rows += rowsAdded; for (const [k, v] of Object.entries(reasons)) audit.addedDifferentials.rejected[k] = (audit.addedDifferentials.rejected[k] ?? 0) + v; writeFileSync(AUDIT, JSON.stringify(audit) + "\n"); }
  console.log(JSON.stringify({ step: "apply-missing", mode: write ? "write" : "dry-run", changedSheets: changed, rowsAdded, byTier, rejected, reasons }));
}

/** Append items to a top-level array without reformatting the document; creates the array before the final brace when absent. */
export function appendToArray(text: string, key: string, items: unknown[]): string {
  if (!items.length) return text;
  const body = items.map(x => JSON.stringify(x, null, 1)).join(",\n");
  const found = new RegExp(`\\n "${key}"\\s*:\\s*\\[`).exec(text);
  let out: string;
  if (!found) { const end = text.lastIndexOf("}"); out = `${text.slice(0, end).replace(/\s*$/, "")},\n "${key}": [\n${body}\n]\n}${text.slice(end + 1)}`; }
  else {
    const start = found.index + found[0].length - 1; let depth = 0, quoted = false, escaped = false, end = -1;
    for (let i = start; i < text.length; i++) { const c = text[i]; if (quoted) { if (escaped) escaped = false; else if (c === "\\") escaped = true; else if (c === '"') quoted = false; continue; } if (c === '"') quoted = true; else if (c === "[") depth++; else if (c === "]" && --depth === 0) { end = i; break; } }
    if (end < 0) throw new Error(`Missing closing ${key} array`);
    const empty = !text.slice(start + 1, end).trim();
    out = `${text.slice(0, end).replace(/\s*$/, "")}${empty ? "" : ","}\n${body}\n${text.slice(end)}`;
  }
  JSON.parse(out);
  return out;
}

export type WriteOp = { at: number; length: number; original: string };
/** The single insertion that turns `before` into `after`; anything it displaced must be whitespace, so the earlier bytes can be restored exactly. */
export function insertionOp(before: string, after: string): WriteOp {
  let a = 0; while (a < before.length && before[a] === after[a]) a++;
  let z = 0; while (z < before.length - a && before[before.length - 1 - z] === after[after.length - 1 - z]) z++;
  const original = before.slice(a, before.length - z);
  if (original.trim()) throw new Error("append displaced existing text");
  return { at: a, length: after.length - a - z, original };
}
/** Appends in order, returning the new text and the reversible operations (undo newest first). */
export function recordedAppends(text: string, appends: [string, unknown[]][]): { text: string; ops: WriteOp[] } {
  const ops: WriteOp[] = []; let current = text;
  for (const [key, items] of appends) { if (!items.length) continue; const next = appendToArray(current, key, items); ops.push(insertionOp(current, next)); current = next; }
  return { text: current, ops };
}
const sha = (t: string) => createHash("sha256").update(t).digest("hex");

/** Turn one gated entry into the two append records; only the cells the row lacks. */
export function additionsFor(e: Entry, need: Need): { supplement?: DdxSupplement; mgmt?: Record<string, string> } {
  const out: { supplement?: DdxSupplement; mgmt?: Record<string, string> } = {};
  const diag = DIAG.filter(f => need.need.includes(f));
  if (diag.length) out.supplement = { condition: need.condition, ...(need.rowKey ? { rowKey: need.rowKey } : {}), ...Object.fromEntries(diag.map(f => [f, e[f].trim()])), source: SOURCE };
  const m = need.need.includes("management"), med = need.need.includes("medicine");
  if (m || med) {
    const drug = e.medication.trim();
    out.mgmt = { condition: need.condition, ...(need.rowKey ? { rowKey: need.rowKey } : {}), initialManagement: m ? e.initialManagement.trim() : "", medication: med ? (drug || `No medicine indicated — ${e.noMedicineReason.trim().replace(/\.$/, "")}`) : "", medicines: med ? (drug ? e.dose.trim() : "Not applicable") : "", sideEffects: med ? (drug ? e.sideEffects.trim() : "Not applicable") : "", contraindications: med ? (drug ? e.contraindications.trim() : "Not applicable") : "", monitoring: med || m ? e.monitoring.trim() : "", managementSource: SOURCE };
  }
  return out;
}

function apply(dir: string, write: boolean) {
  const audit = existsSync(AUDIT) ? JSON.parse(readFileSync(AUDIT, "utf8")) : { note: "Append-only fills of empty Step 11 cells on Part 1 master-layout sheets. Entries are AI-drafted at development time and passed structural gates only; they are not clinician-verified. Existing wording is never changed.", totals: { cells: 0, rows: 0, doseWithheld: 0 }, sheets: {} as Record<string, unknown>, rejected: {} as Record<string, number> };
  const byN = new Map(sheets().map(s => [s.n, s]));
  const files = new Map<number, string[]>();
  for (const f of readdirSync(dir).filter(x => /^\d+-\d+\.json$/.test(x))) { const n = parseInt(f); (files.get(n) ?? files.set(n, []).get(n)!).push(f); }
  let cells = 0, rows = 0, changed = 0, rejected = 0, withheld = 0; const reasons: Record<string, number> = {};
  for (const [n, list] of [...files].sort((a, b) => a[0] - b[0])) {
    const s = byN.get(n); if (!s) continue;
    const group = patientGroup(s.p.presentation ?? "") as string;
    const wanted = new Map(needs(s.p).map(x => [x.rowKey, x]));
    const supplements: DdxSupplement[] = [], mgmt: Record<string, string>[] = [], log: { condition: string; rowKey: string; cells: string[] }[] = [];
    for (const f of list.sort((a, b) => Number(a.split("-")[1]!.slice(0, -5)) - Number(b.split("-")[1]!.slice(0, -5)))) {
      const doc = JSON.parse(readFileSync(resolve(dir, f), "utf8")) as { entries?: Entry[]; asked?: Need[] };
      for (const [index, e] of (doc.entries ?? []).entries()) {
      const asked = doc.asked?.[index];
      // New drafts carry the exact occurrence in `asked`; legacy drafts without it use the first still-empty matching row.
      const need = asked?.rowKey ? wanted.get(asked.rowKey) : [...wanted.values()].find(x => clinicalIdentity(x.condition) === clinicalIdentity(e?.condition ?? ""));
      if (!need) continue;  // already filled or not a row
      const g = gate(e, need, group);
      if ("reject" in g) { rejected++; reasons[g.reject] = (reasons[g.reject] ?? 0) + 1; continue; }
      wanted.delete(need.rowKey);
      if (g.entry.dose === NO_DOSE && e.dose !== NO_DOSE) withheld++;
      const a = additionsFor(g.entry, need);
      if (a.supplement) supplements.push(a.supplement);
      if (a.mgmt) mgmt.push(a.mgmt);
      log.push({ condition: need.condition, rowKey: need.rowKey, cells: need.need }); cells += need.need.length; rows++;
      }
    }
    if (!log.length) continue;
    changed++;
    if (write) {
      const output = recordedAppends(s.text, [["conditionMgmt", mgmt], ["ddxSupplement", supplements]]);
      writeFileSync(s.path, output.text);
      (audit.writes ??= []).push({ path: s.path, preSha256: sha(s.text), ops: output.ops });
      (audit.sheets[n] ??= []).push(...log);
    }
  }
  if (write) { audit.totals.cells += cells; audit.totals.rows += rows; audit.totals.doseWithheld += withheld; for (const [k, v] of Object.entries(reasons)) audit.rejected[k] = (audit.rejected[k] ?? 0) + v; writeFileSync(AUDIT, JSON.stringify(audit) + "\n"); }
  console.log(JSON.stringify({ step: "apply", mode: write ? "write" : "dry-run", changedSheets: changed, rows, cells, doseWithheld: withheld, rejected, reasons }));
}

if (import.meta.main) {
  const a = process.argv, arg = (k: string, d: string) => (a.includes(k) ? a[a.indexOf(k) + 1]! : d);
  if (a.includes("--draft")) await draft(arg("--out", "/tmp/s11"), Number(arg("--limit", "Infinity")), Number(arg("--concurrency", "8")), arg("--shard", "0/1"), a.includes("--reverse"));
  else if (a.includes("--draft-missing")) await draftMissing(arg("--out", "/tmp/s11"), Number(arg("--limit", "Infinity")), Number(arg("--concurrency", "8")), arg("--shard", "0/1"));
  else if (a.includes("--apply-missing")) applyMissing(arg("--apply-missing", "/tmp/s11"), a.includes("--write"));
  else if (a.includes("--apply")) apply(arg("--apply", "/tmp/s11"), a.includes("--write"));
  else { const all = sheets().map(s => needs(s.p)); const c: Record<string, number> = {}; for (const l of all) for (const r of l) for (const f of r.need) c[f] = (c[f] ?? 0) + 1; console.log(JSON.stringify({ sheets: all.length, rowsNeeding: all.reduce((x, l) => x + l.length, 0), cells: c })); }
}
