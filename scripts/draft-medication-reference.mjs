// DEVELOPMENT ONLY (owner plan 28 Dec 2026). Drafts the name-only Medication Reference records.
//   --draft --out DIR [--limit N] [--concurrency 6] [--pending]   (default: records in Australian categories; --pending adds the unclassified international index)
//   --apply DIR [--write]    gate each draft and fill ONLY records whose status is still "index only"; then run sync-prescribing-catalogue.py --write
// Drafted records get status "development draft — not source-checked" with AI provenance in reviewNotes; PBS status is never drafted ("not checked"). Source-linked records are never touched.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const MODEL = 'openai/gpt-6.1-terra';
const CAT = 'public/tools/prescribing/catalogue.json';
export const AUDIT = 'docs/audits/medication-reference-drafted-20261228.json';
export const STATUS = 'development draft — not source-checked';  // shown on the page; AI provenance is kept in reviewNotes
export const PBS = 'Not checked against the current PBS Schedule. This is not a statement about listing; check the live PBS Schedule for the exact product, formulation, indication and restriction before prescribing.';
const NOTE = `AI-drafted at development time (${MODEL}, 28 Dec 2026); structural checks only. Not verified against product information; clinician/pharmacist review required. Confirm every dose against current Australian or explicitly labelled authoritative UK prescribing guidance and the exact product information before use. AMH inclusion is not required; UK guidance does not establish Australian PBS status.`;
const TEXT = ['medicineClass', 'indications', 'adult', 'paediatric', 'age', 'contraindications', 'effects', 'seriousEffects', 'monitoring', 'pregnancy', 'renal', 'hepatic', 'hypersensitivity'];
const PENDING = 'International index — classification pending';

const RULES = `You write concise medicine monographs for an Australian general practice prescribing reference. For EACH generic medicine named, write one record.
Rules:
- Australia first: Australian Medicines Handbook, Therapeutic Guidelines, Australian product information, Australian categorisation of medicines in pregnancy. Medicines need not appear in the Australian Medicines Handbook. Authoritative British dosing guidance (NICE, NHS, BNF/BNFc where accessible, UK product information) is permitted; label UK regimens and distinguish material Australian differences. Australian spelling and Australian approved names. Do not cite sources, years or authors. No trade names.
- "name": copy the given name exactly.
- "medicineClass": pharmacological class.
- "indications": main approved or accepted indications, semicolon separated.
- "adult": usual adult dose by indication: dose, route, frequency, duration and maximum where applicable. State only doses supported by current Australian or authoritative British references, explicitly labelling British regimens as UK guidance. Do not infer Australian availability or PBS status from UK guidance. If the medicine is hospital-only, specialist-initiated, not marketed in Australia, or you are unsure of a figure, say so in words (for example "specialist-initiated; dose not stated here") rather than guessing.
- "paediatric": usual child dose (per kg, with maximum) where established; otherwise say it is not established or is specialist-directed. Never extrapolate an adult dose.
- "age": age limits and older-adult cautions.
- "contraindications": contraindications and key precautions.
- "interactions": up to 6 clinically important interactions, each {"drug","severity","detail"}; severity one of "Avoid", "Caution", "Monitor".
- "effects": common adverse effects. "seriousEffects": serious or life-threatening adverse effects.
- "monitoring": baseline and ongoing monitoring.
- "pregnancy": Australian pregnancy category if you are confident of it, plus breastfeeding advice; otherwise say the category is not stated here.
- "renal": dose adjustment in kidney impairment. "hepatic": dose adjustment in liver impairment.
- "hypersensitivity": cross-sensitivity and allergy warnings.
- If you do not recognise the medicine, or it is not a therapeutic medicine (diagnostic agent, excipient), set "known" false and leave the other text fields "".
Return JSON only.`;
const SCHEMA = { type: 'object', additionalProperties: false, required: ['records'], properties: { records: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['name', 'known', ...TEXT, 'interactions'], properties: { name: { type: 'string' }, known: { type: 'boolean' }, ...Object.fromEntries(TEXT.map((k) => [k, { type: 'string' }])), interactions: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['drug', 'severity', 'detail'], properties: { drug: { type: 'string' }, severity: { type: 'string' }, detail: { type: 'string' } } } } } } } } };

/** Structural gate; returns a problem or ''. Not a clinical check. */
export function checkRecord(r, name) {
  if (typeof r?.name !== 'string' || r.name.trim().toLowerCase() !== name.trim().toLowerCase()) return 'name does not match';
  if (r.known !== true) return 'medicine not recognised by the writer';
  for (const k of TEXT) if (typeof r[k] !== 'string') return `${k} is not text`;
  for (const k of ['medicineClass', 'indications', 'adult', 'contraindications', 'effects', 'seriousEffects']) if (r[k].trim().length < 8) return `${k} missing`;
  const all = TEXT.map((k) => r[k]).join(' ') + JSON.stringify(r.interactions ?? []);
  if (/as an ai|i cannot|language model/i.test(all)) return 'not reference text';
  if (/\bet al\b|doi\.org|https?:/i.test(all)) return 'citation-like text';
  if (/\bPBS\b|Pharmaceutical Benefits/i.test(all)) return 'PBS statement drafted';
  if (!Array.isArray(r.interactions) || r.interactions.some((i) => !i?.drug?.trim() || !i?.detail?.trim())) return 'malformed interaction';
  const d = r.adult;
  if (/\d/.test(d) && !/\d\s?(?:mg|micrograms?|g\b|mL|units?|%|mmol|puffs?|drops?|tablets?|capsules?|sprays?|international units)/i.test(d) && !/specialist|hospital|not stated|protocol/i.test(d)) return 'adult dose has a number without a unit';
  return '';
}

const load = () => JSON.parse(readFileSync(CAT, 'utf8'));
async function draft({ out, limit, concurrency, pending }) {
  const { generateResponse, PaymentRequiredError, PermissionDeniedError } = await import('@lovable.dev/ai-gateway');
  mkdirSync(out, { recursive: true });
  const done = new Set(readdirSync(out).filter((f) => f.endsWith('.json')).flatMap((f) => JSON.parse(readFileSync(resolve(out, f), 'utf8')).asked));
  const names = load().filter((r) => r.status === 'index only' && (pending || r.category !== PENDING) && !done.has(r.name)).map((r) => r.name).slice(0, limit);
  const jobs = []; for (let i = 0; i < names.length; i += 4) jobs.push(names.slice(i, i + 4));
  let ok = 0, failed = 0, stop = null; const queue = [...jobs];
  await Promise.all(Array.from({ length: concurrency }, async () => {
    for (let j; !stop && (j = queue.shift());) {
      try {
        const r = await generateResponse({ model: MODEL, instructions: RULES, input: [{ role: 'user', content: `Return JSON. Write one record for each of these ${j.length} medicines:\n${j.map((n) => `- ${n}`).join('\n')}` }], text: { format: { type: 'json_schema', name: 'medicines', schema: SCHEMA, strict: true } } });
        const text = (r.output ?? []).flatMap((o) => o.content ?? []).filter((c) => c.type === 'output_text').map((c) => c.text).join('');
        writeFileSync(resolve(out, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.json`), JSON.stringify({ asked: j, records: JSON.parse(text).records }));
        if (++ok % 25 === 0) console.log(`${ok}/${jobs.length}`);
      } catch (e) { if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { stop = e; break; } failed++; console.log(j[0], 'failed', String(e.message).slice(0, 160)); }
    }
  }));
  console.log(JSON.stringify({ step: 'draft', batches: jobs.length, ok, failed, remaining: queue.length, stopped: stop ? String(stop.message).slice(0, 200) : null }));
}

export function fill(rec, r) {
  return { ...rec, status: STATUS, medicineClass: r.medicineClass.trim(), indications: r.indications.trim(), adult: r.adult.trim(), paediatric: r.paediatric.trim() || rec.paediatric, age: r.age.trim() || rec.age, contraindications: r.contraindications.trim(), interactions: r.interactions.map((i) => ({ drug: i.drug.trim(), severity: i.severity.trim() || 'Caution', detail: i.detail.trim() })), effects: `Common: ${r.effects.trim().replace(/^common:\s*/i, '')} Serious: ${r.seriousEffects.trim().replace(/^serious:\s*/i, '')}`, monitoring: r.monitoring.trim() || rec.monitoring, pregnancy: r.pregnancy.trim() || rec.pregnancy, renal: r.renal.trim() || rec.renal, hepatic: r.hepatic.trim() || rec.hepatic, hypersensitivity: r.hypersensitivity.trim(), pbs: PBS, reviewNotes: NOTE };
}
function apply(dir, write) {
  const cat = load(), by = new Map(cat.map((r, i) => [r.name, i])), reasons = {}, filled = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) for (const r of JSON.parse(readFileSync(resolve(dir, f), 'utf8')).records ?? []) {
    const i = by.get(r?.name); if (i === undefined || cat[i].status !== 'index only') continue;
    const bad = checkRecord(r, cat[i].name); if (bad) { reasons[bad] = (reasons[bad] ?? 0) + 1; continue; }
    cat[i] = fill(cat[i], r); filled.push(cat[i].name);
  }
  if (write && filled.length) {
    writeFileSync(CAT, JSON.stringify(cat, null, 1) + '\n');
    const audit = existsSync(AUDIT) ? JSON.parse(readFileSync(AUDIT, 'utf8')) : { note: 'Medication Reference records drafted at development time; structural gates only, not verified against product information. PBS status never drafted.', filled: [], rejected: {} };
    audit.filled.push(...filled); for (const [k, v] of Object.entries(reasons)) audit.rejected[k] = (audit.rejected[k] ?? 0) + v;
    writeFileSync(AUDIT, JSON.stringify(audit, null, 1) + '\n');
  }
  console.log(JSON.stringify({ step: 'apply', mode: write ? 'write' : 'dry-run', filled: filled.length, rejected: reasons, stillIndexOnly: cat.filter((r) => r.status === 'index only').length }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const a = process.argv, arg = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);
  if (a.includes('--draft')) await draft({ out: arg('--out', '/tmp/medref'), limit: Number(arg('--limit', Infinity)), concurrency: Number(arg('--concurrency', 6)), pending: a.includes('--pending') });
  else if (a.includes('--apply')) apply(arg('--apply', '/tmp/medref'), a.includes('--write'));
  else console.log('Usage: --draft --out DIR [--limit N] [--pending] | --apply DIR [--write]');
}
