// DEVELOPMENT ONLY. Fills missing condition-specific management on Part 1 Type A sheets, append-only.
// Owner 27 Dec 2026: every differential and not-to-be-missed condition needs its own management; masquerades and Part 5 excluded.
// Three steps, each a dry run unless --write:
//   --cross            copy an existing full treatment entry for the SAME condition name from another sheet of the same patient group (no model call)
//   --draft --out DIR  write drafts with the Lovable AI Gateway to DIR/<n>.json (outside the project while running); [--limit N] [--concurrency 6]
//   --apply DIR        gate each draft entry and append it to the sheet's conditionMgmt; records every append in the stage-2 audit
// Drafted entries carry managementSource "AI-drafted, unreviewed …"; structural gates are not clinical verification. The published app makes no AI calls.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { clinicalIdentity } from '../src/lib/clinicalMatching.ts';
import { masterEligible, MASTER_TEMPLATE_SHEETS } from '../src/lib/masterTemplate.ts';
import { appendManagementText, managementGaps } from './complete-management-from-source.ts';

export const MODEL = 'openai/gpt-6.1-terra';
export const AUDIT = 'docs/audits/part1-management-stage2.json';
export const DRAFT_SOURCE = `AI-drafted, unreviewed (${MODEL}, development time, 27 Dec 2026); verify doses against Therapeutic Guidelines and the Australian Medicines Handbook`;
const BRANDS = /\b(Panadol|Panadeine|Nurofen|Ventolin|Seretide|Symbicort|Lipitor|Crestor|Zoloft|Lexapro|Endone|OxyContin|Valium|Xanax|Augmentin|Keflex|Voltaren|Celebrex|Lyrica|Ozempic|Mounjaro|Wegovy|Saxenda|Duromine|Eliquis|Xarelto|Pradaxa|Lasix|Nexium|Somac|Seroquel|Zyprexa|Risperdal|Tramal|Targin|Palexia|Narcan|EpiPen|Stemetil|Maxolon|Zofran|Clexane|Plavix|Coumadin|Marevan|Tegretol|Epilim|Keppra|Lamictal|Diabex|Jardiance|Forxiga|Lantus|NovoRapid|Flagyl|Bactrim|Zithromax|Valtrex|Zovirax|Diflucan|Prednefrin|Chlorsig)\b/;
const GROUPS = [['child', /\b(child|children|baby|babies|infant|newborn|neonat|toddler|kid|son|daughter|teen|adolescen|school)\b/i], ['pregnancy', /\b(pregnan|antenatal|postnatal|postpartum|breastfeed|lactat)\b/i]];
export const patientGroup = (title) => GROUPS.filter(([, re]) => re.test(title)).map(([g]) => g).join('+') || 'adult';
const sha = (s) => createHash('sha256').update(s).digest('hex');

function sheets() {
  const types = JSON.parse(readFileSync('src/data/refs/presentation-types.json', 'utf8'));
  const paths = new Map(), out = [];
  // Same rule as the first-stage audit: a number present in both folders resolves to the later (pres) file.
  for (const dir of ['cardio', 'pres']) for (const f of readdirSync(`src/data/${dir}`).sort()) if (/^\d+\.json$/.test(f)) paths.set(Number(f.slice(0, -5)), `src/data/${dir}/${f}`);
  for (const [n, path] of paths) {
    if (types[String(n)] !== 'A' || MASTER_TEMPLATE_SHEETS.has(n)) continue;
    const text = readFileSync(path, 'utf8'); const p = { ...JSON.parse(text), number: n };
    if (!masterEligible(p)) continue;
    out.push({ n, path, text, p });
  }
  return out;
}
/** Structural gate for one entry; returns a problem or ''. Not a clinical check. */
export function checkEntry(e, wanted, taken) {
  for (const k of ['condition', 'initialManagement', 'medication', 'medicines', 'sideEffects', 'contraindications', 'monitoring']) if (typeof e[k] !== 'string') return `${k} is not text`;
  const key = clinicalIdentity(e.condition);
  if (!wanted.has(key)) return 'condition is not one of the sheet’s listed conditions without management';
  if (taken.has(key)) return 'condition repeated';
  if (e.initialManagement.trim().length < 40) return 'initial management too short';
  const all = Object.values(e).join(' ');
  const brand = all.match(BRANDS); if (brand) return `brand name ${brand[1]}`;
  if (/as an ai|i cannot|language model/i.test(all)) return 'not sheet text';
  if (all.length > 5000) return 'entry too long';
  const hasDrug = e.medication.trim() !== '';
  if (hasDrug && !e.medicines.trim()) return 'medicine named without dose text';
  if (hasDrug && !/\d/.test(e.medicines) && !/specialist|hospital|Therapeutic Guidelines|not stated/i.test(e.medicines)) return 'dose has no number and no stated reason';
  if (!hasDrug && /\d\s?(mg|micrograms?|g|mL|units?)\b/.test(e.medicines)) return 'dose given without a named medicine';
  if (hasDrug && (!e.sideEffects.trim() || !e.contraindications.trim())) return 'medicine without side effects or cautions';
  return '';
}

function loadAudit() { return existsSync(AUDIT) ? JSON.parse(readFileSync(AUDIT, 'utf8')) : { note: 'Second-stage appends to conditionMgmt, in order. Each is removable byte-for-byte: strip insertionLength at insertionAt and the file hashes to preSha256. kind "cross" = existing entry for the same condition name copied from another sheet of the same patient group; kind "drafted" = AI-drafted at development time, unreviewed. Structural gates are not clinical verification.', appends: [] }; }
function record(audit, s, additions, kind, write) {
  const edit = appendManagementText(s.text, additions);
  if (!edit) return 0;
  if (write) {
    writeFileSync(s.path, edit.output);
    audit.appends.push({ path: s.path, number: s.n, kind, added: additions.length, originalCount: edit.originalCount, insertionAt: edit.insertionAt, insertionLength: edit.insertionLength, preSha256: edit.originalSha256, resultSha256: sha(edit.output) });
  }
  return additions.length;
}

export function cross(write = false) {
  const all = sheets(), have = new Map();
  for (const s of all) for (const [i, t] of (s.p.conditionMgmt ?? []).entries()) {
    if (t.managementSource || !t.medicines?.trim()) continue;
    const k = clinicalIdentity(t.condition); if (!k) continue;
    (have.get(k) ?? have.set(k, []).get(k)).push({ from: s.n, group: patientGroup(s.p.presentation ?? ''), i, t });
  }
  const audit = loadAudit(); let added = 0, changed = 0;
  for (const s of all) {
    const group = patientGroup(s.p.presentation ?? ''), additions = [];
    for (const name of managementGaps(s.p).uncovered) {
      const src = (have.get(clinicalIdentity(name)) ?? []).filter((x) => x.group === group && x.from !== s.n);
      // Only when every available source says the same thing: differing regimens are left for individual writing.
      if (!src.length || new Set(src.map((x) => x.t.medicines.trim())).size !== 1) continue;
      const { t, from, i } = src[0];
      additions.push({ condition: name, initialManagement: t.initialManagement ?? '', medicines: t.medicines, sideEffects: t.sideEffects ?? '', contraindications: t.contraindications ?? '', monitoring: t.monitoring ?? '', ...(t.evidence ? { evidence: t.evidence } : {}), managementSource: `Copied unchanged from sheet ${from} conditionMgmt[${i}] (same condition name, same patient group)` });
    }
    const n = record(audit, s, additions, 'cross', write); if (n) { added += n; changed++; }
  }
  if (write) writeFileSync(AUDIT, JSON.stringify(audit, null, 1) + '\n');
  console.log(JSON.stringify({ step: 'cross', mode: write ? 'write' : 'dry-run', added, changedSheets: changed }));
}

const RULES = `You complete one column of an Australian general practice desk reference. For EACH condition named, write its condition-specific management as it applies to a patient presenting with the stated complaint.
Rules:
- Australia first: Therapeutic Guidelines, Australian Medicines Handbook, RACGP, state emergency guidelines. Australian spelling.
- "condition": copy the given name exactly, character for character. One entry per given name, same order. Never merge, rename or add conditions.
- "initialManagement": what the GP does first for THIS condition: immediate actions, key non-drug measures, and disposition (ambulance/emergency department, same-day specialist, routine referral, or GP follow-up with interval). 25-70 words. Specific to the condition, never generic boilerplate.
- "medication": ALL medicine classes and agents used for this condition (first-line, alternatives and add-ons, never first-line only), generic names only, separated by semicolons. No trade names (vaccines excepted). Empty string if medicines are not part of management.
- "medicines": for the medicines named: adult dose, route, frequency, duration and maximum where applicable; add child (per kg) or pregnancy dosing when the complaint concerns a child or pregnancy. Only state a dose you are confident matches current Australian references. If unsure of the exact figure, or the medicine is hospital- or specialist-initiated, say so in words (for example "specialist-initiated; dose not stated here" or "dose per Therapeutic Guidelines; not stated here") instead of guessing. Empty string when "medication" is empty.
- "sideEffects": common AND serious adverse effects of the named medicines. Empty only when no medicine is named.
- "contraindications": contraindications, important interactions, renal/hepatic/pregnancy cautions. Empty only when no medicine is named.
- "monitoring": what to monitor and when to review. May be brief.
- Never attach an unrelated treatment. Acquired, non-genetic conditions never get genetic counselling. Malignancy entries: urgent referral pathway and symptom control, not chemotherapy doses. Life-threatening conditions: call 000 / transfer first, then only the pre-hospital medicines a GP gives.
Return JSON only.`;
const SCHEMA = { type: 'object', additionalProperties: false, required: ['entries'], properties: { entries: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['condition', 'initialManagement', 'medication', 'medicines', 'sideEffects', 'contraindications', 'monitoring'], properties: Object.fromEntries(['condition', 'initialManagement', 'medication', 'medicines', 'sideEffects', 'contraindications', 'monitoring'].map((k) => [k, { type: 'string' }])) } } } };
const textOf = (r) => (r.output ?? []).flatMap((o) => o.content ?? []).filter((c) => c.type === 'output_text').map((c) => c.text).join('');

export async function draft({ out, limit = Infinity, concurrency = 6, reverse = false, shard = '0/1' }) {
  const { generateResponse, PaymentRequiredError, PermissionDeniedError } = await import('@lovable.dev/ai-gateway');
  mkdirSync(out, { recursive: true });
  let todo = sheets().map((s) => ({ ...s, gaps: managementGaps(s.p) })).filter((s) => s.gaps.uncovered.length && !existsSync(resolve(out, `${s.n}.json`)));
  // Parallel runs: --reverse works from the last sheet, --shard k/n takes every n-th sheet; a sheet another run has finished is skipped.
  const [k, n] = shard.split('/').map(Number);
  if (reverse) todo.reverse();
  todo.splice(0, todo.length, ...todo.filter((s) => s.n % n === k).slice(0, limit));
  let done = 0, failed = 0, stop = null;
  const one = async (s) => {
    const list = s.gaps.uncovered.map((name) => `- ${name} [${s.gaps.tiers.get(clinicalIdentity(name)) ?? 'listed'}]`).join('\n');
    const r = await generateResponse({
      model: MODEL, instructions: RULES,
      input: [{ role: 'user', content: `Return JSON. Presenting complaint: "${s.p.presentation}" (patient group: ${patientGroup(s.p.presentation ?? '')}).\nWrite one entry for each of these ${s.gaps.uncovered.length} conditions (the bracket is its tier on the sheet, not part of the name):\n${list}` }],
      text: { format: { type: 'json_schema', name: 'management', schema: SCHEMA, strict: true } },
    });
    const doc = JSON.parse(textOf(r));
    writeFileSync(resolve(out, `${s.n}.json`), JSON.stringify({ number: s.n, path: s.path, sheetSha256: sha(s.text), asked: s.gaps.uncovered, entries: doc.entries }, null, 1));
  };
  const queue = [...todo];
  await Promise.all(Array.from({ length: concurrency }, async () => {
    for (let s; !stop && (s = queue.shift());) {
      if (existsSync(resolve(out, `${s.n}.json`))) continue;
      // One fresh attempt only when the reply was not valid JSON (nothing saved); gateway errors are never replayed here.
      for (let attempt = 0; attempt < 2; attempt++) {
        try { await one(s); done++; if (done % 25 === 0) console.log(`${done}/${todo.length}`); break; }
        catch (e) { if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { stop = e; break; } if (!(e instanceof SyntaxError) || attempt) { failed++; console.log(s.n, 'failed', String(e.message).slice(0, 160)); break; } }
      }
    }
  }));
  console.log(JSON.stringify({ step: 'draft', done, failed, remaining: queue.length, stopped: stop ? String(stop.message).slice(0, 200) : null }));
}

export function apply(dir, write = false) {
  const audit = loadAudit(), byN = new Map(sheets().map((s) => [s.n, s]));
  let added = 0, changed = 0, rejected = 0, stale = 0, covered = 0; const reasons = {};
  for (const f of readdirSync(dir).filter((x) => /^\d+\.json$/.test(x)).sort((a, b) => parseInt(a) - parseInt(b))) {
    const d = JSON.parse(readFileSync(resolve(dir, f), 'utf8')), s = byN.get(d.number);
    if (!s || (d.path && d.path !== s.path)) { stale++; continue; }
    const gaps = managementGaps(s.p), wanted = new Map(gaps.uncovered.map((name) => [clinicalIdentity(name), name])), taken = new Set(), additions = [];
    for (const e of d.entries ?? []) {
      const bad = checkEntry(e, wanted, taken);
      if (bad && gaps.names.has(clinicalIdentity(e.condition ?? '')) && !wanted.has(clinicalIdentity(e.condition ?? ''))) { covered++; continue; }  // applied on an earlier run
      if (bad) { rejected++; reasons[bad] = (reasons[bad] ?? 0) + 1; continue; }
      const key = clinicalIdentity(e.condition); taken.add(key);
      additions.push({ condition: wanted.get(key), initialManagement: e.initialManagement.trim(), medication: e.medication.trim(), medicines: e.medicines.trim(), sideEffects: e.sideEffects.trim(), contraindications: e.contraindications.trim(), monitoring: e.monitoring.trim(), managementSource: DRAFT_SOURCE });
    }
    const n = record(audit, s, additions, 'drafted', write); if (n) { added += n; changed++; }
  }
  if (write) writeFileSync(AUDIT, JSON.stringify(audit, null, 1) + '\n');
  console.log(JSON.stringify({ step: 'apply', mode: write ? 'write' : 'dry-run', added, changedSheets: changed, rejected, reasons, alreadyCovered: covered, staleDrafts: stale }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const a = process.argv, arg = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d), write = a.includes('--write');
  if (a.includes('--cross')) cross(write);
  else if (a.includes('--draft')) await draft({ out: arg('--out', '/tmp/mgmt'), limit: Number(arg('--limit', Infinity)), concurrency: Number(arg('--concurrency', 6)), reverse: a.includes('--reverse'), shard: arg('--shard', '0/1') });
  else if (a.includes('--apply')) apply(arg('--apply', '/tmp/mgmt'), write);
  else console.log('Usage: --cross | --draft --out DIR [--limit N] | --apply DIR   (add --write to save)');
}
