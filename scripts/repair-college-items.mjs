// College bank repairs (owner 16 Dec 2026): development-time AI rewrites staged MCQs/EMQ cases that fail the import gates
// (short scenario, uneven or give-away choices, clue-matching drafts). Sources in exam-bank-staging stay byte-identical;
// each repaired MCQ must also be answered correctly by a blind second pass; output is an overlay drafts/ai-generated/exam/college-fix-*.json keyed by item id, applied and re-gated by
// scripts/import-staged-exam-banks.py. Answer position never changes. Usage: bun scripts/repair-college-items.mjs [--calls N] [--workers N] [--emq]
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { generateResponse, PaymentRequiredError, PermissionDeniedError } from '@lovable.dev/ai-gateway';

const MODEL = 'openai/gpt-6.1-terra';
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? Number(process.argv[i + 1]) : d; };
const CALLS = arg('--calls', 0), WORKERS = arg('--workers', 6), EMQ = process.argv.includes('--emq');
const OUT = resolve('drafts/ai-generated/exam'); mkdirSync(OUT, { recursive: true });
const SRC = 'exam-bank-staging/banks';
const OVERSEAS = new Set(['plab', 'mrcgp', 'mccqe', 'ccfp', 'nzrex']);
const PLACE = { fracgp: 'Australian general practice', acrrm: 'Australian rural and remote general practice', amc: 'Australian practice (entry level)', plab: 'United Kingdom practice (Foundation Year 2 level)', mrcgp: 'United Kingdom general practice', mccqe: 'Canadian practice (entry level)', ccfp: 'Canadian family medicine', nzrex: 'New Zealand practice' };
const AU_ONLY = /\b(PBS|MBS|Medicare|Centrelink|AHPRA|RACGP|ACRRM|Therapeutic Guidelines|eTG|AMH|Australian|Australia|Aboriginal|Torres Strait|Royal Flying Doctor|RFDS|triple zero|Austroads|NDIS|My Health Record|WorkCover|Queensland|New South Wales|Tasmania|Northern Territory)\b/;
const absurdSrc = readFileSync('scripts/import-staged-exam-banks.py', 'utf8').match(/^ABSURD = re\.compile\(r"(.*)", re\.I\)$/m)[1];
const ABSURD = new RegExp(absurdSrc, 'i');
const NEEDS_PICTURE = /\b(shown|pictured|image|photograph|picture|figure|tracing|this (ECG|EEG|x-ray|radiograph|scan|film|strip|audiogram|rash|lesion))\b/i;
const wc = (t) => String(t ?? '').trim().split(/\s+/).filter(Boolean).length;
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const textOf = (r) => r.output_text ?? r.output?.flatMap((o) => o.content ?? []).map((c) => c.text ?? '').join('') ?? '';
const giveaway = (t, ans) => { const a = String(ans ?? '').toLowerCase().split(/\W+/).filter((w) => w.length > 4); return a.length > 0 && new RegExp(`(shows?|showed|confirms?|confirmed|consistent with|diagnostic of|suggestive of|in keeping with)[^.]{0,40}(${a.join('|')})`, 'i').test(t); };
const numbers = (t) => new Set(String(t).match(/\d+(?:\.\d+)?/g) ?? []);
const optFault = (o, a) => {
  if (!Array.isArray(o) || o.length !== 5 || new Set(o.map(norm)).size !== 5) return 'options';
  const L = o.map((x) => String(x).length); const rest = L.filter((_, n) => n !== a).sort((x, y) => x - y);
  if (Math.max(...L) > 90 || Math.max(...L) > 2.5 * Math.max(8, Math.min(...L))) return 'uneven';
  if (L[a] > 1.6 * rest[rest.length - 1] && L[a] - rest[rest.length - 1] > 15) return 'correct longest';
  if (o.filter((x, n) => n !== a && ABSURD.test(String(x))).length >= 2) return 'give-away';
  return null;
};

const done = new Map(); // id -> accepted overlay
for (const f of readdirSync(OUT).filter((n) => /^college-fix-.*\.json$/.test(n)).sort()) { const d = JSON.parse(readFileSync(resolve(OUT, f), 'utf8')); for (const r of d.fix ?? []) done.set(r.id, r); for (const r of d.emq ?? []) done.set(r.id + '#' + r.i, r); }
const triesFile = resolve('drafts/ai-generated/college-fix-tries.json'); const tries = existsSync(triesFile) ? JSON.parse(readFileSync(triesFile, 'utf8')) : {};

const todo = [];
for (const bank of readdirSync(SRC)) for (const f of readdirSync(`${SRC}/${bank}`).filter((n) => n.endsWith('.json')).sort()) {
  const d = JSON.parse(readFileSync(`${SRC}/${bank}/${f}`, 'utf8'));
  if (EMQ) { for (const s of d.emqs ?? []) (s.items ?? []).forEach((c, i) => { const id = `${s.id}#${i}`; if (wc(c.stem) < 45 && !done.has(id) && (tries[id] ?? 0) < 3 && !(c.image && NEEDS_PICTURE.test(c.stem))) todo.push({ bank, id, sid: s.id, i, stem: String(c.stem), theme: s.theme, answer: s.options?.[c.answerIndex] }); }); continue; }
  for (const q of d.mcqs ?? []) {
    const o = q.options, a = q.answerIndex;
    if (!(Array.isArray(o) && o.length === 5 && Number.isInteger(a) && a >= 0 && a < 5) || done.has(q.id) || (tries[q.id] ?? 0) >= 3) continue;
    const stem = String(q.stem ?? ''), lead = String(q.lead ?? '');
    if (q.imageId && NEEDS_PICTURE.test(stem + ' ' + lead)) continue;
    const clue = q.sourceKind === 'atlas_clinical_cue_derived';
    const au = OVERSEAS.has(bank) && AU_ONLY.test([stem, lead, ...o, q.explanation].join(' '));
    const full = clue || au || !!optFault(o.map(String), a);
    if (full || wc(stem) < 45) todo.push({ bank, id: q.id, q, clue, full, stem, lead, options: o.map(String), a, explanation: String(q.explanation ?? '') });
  }
}
console.log(JSON.stringify({ todo: todo.length, full: todo.filter((x) => x.full).length, clue: todo.filter((x) => x.clue).length }));
if (!CALLS) process.exit(0);

const COMMON = (place) => `You are repairing original practice exam items for ${place}. Write for that country: its usual units, services and terminology${/Australian/.test(place) ? '' : '; do NOT mention Australia, Australian bodies, schemes or guidelines'}. Generic medicine names only, no brand names. Give the patient a first name, an age and a sex unless the item is about a sign, result or concept with no patient. Never name, quote or hint the correct answer or the diagnosis in the scenario. One paragraph, no lists, no line breaks.`;
const mcqPrompt = (place, batch) => `${COMMON(place)}

For each item return "stem": a clinical scenario of 50-85 words (3-6 printed lines) that keeps every fact and number already given and adds realistic, relevant detail (setting, timing, background, medicines, examination findings with vital signs) so that the correct option is the single best answer and each other option is clearly less suitable. Return "lead": one clear question sentence.
Items marked FULL also need "options": exactly 5, in the same order, the correct one staying at CORRECT POSITION with the same clinical meaning. Every option must be the same kind of thing (all diagnoses, or all investigations, or all management steps), the same grammatical form, 2-9 words and at most 70 characters, of similar length (longest no more than twice the shortest), and the correct option must not be the longest. Wrong options must be plausible choices a reasonable candidate could pick: real alternatives appropriate in a nearby situation but not the best here. Never use absolute or dismissive wording (never, always, only, solely, ignore, regardless, routine, permanent, no action, reassure and discharge, delay, wait, refuse, all patients). Options must not overlap or be true together. The scenario must contain at least one stated feature that makes each tempting wrong option less suitable than the correct one; if two options would fit equally, add the discriminating fact (exposure, timing, examination finding or result) rather than leaving it ambiguous.
Items marked CLUE are clue-matching notes, not cases: build a complete case from the presenting complaint and recorded finding, with discriminating history and examination that make the other options less likely, and also return "explanation": 2 sentences saying why the answer fits and why the closest alternative does not.
Return JSON {"items":[{"n":<index>,"stem":"...","lead":"...","options":["..."],"explanation":"..."}]} (options only for FULL, explanation only for CLUE).

${batch.map((x, n) => `${n}. ${x.clue ? 'CLUE FULL' : x.full ? 'FULL' : 'STEM ONLY'}\nSCENARIO: ${x.stem}\nQUESTION: ${x.lead}\nOPTIONS: ${JSON.stringify(x.options)}\nCORRECT POSITION: ${x.a} (${x.options[x.a]})\nEXPLANATION: ${x.explanation.slice(0, 500)}`).join('\n\n')}`;
const emqPrompt = (place, batch) => `${COMMON(place)}

Each text is one case from an extended matching set. Rewrite it as a scenario of 50-85 words (3-6 printed lines) keeping every fact and number given and adding realistic, relevant detail. The stated answer must stay the single best match and must not be named. Return JSON {"items":[{"n":<index>,"stem":"..."}]}.

${batch.map((x, n) => `${n}. [set: ${x.theme}] [answer: ${x.answer}] ${x.stem}`).join('\n')}`;

function accept(x, o) {
  const stem = String(o.stem ?? '').trim();
  if (wc(stem) < 45 || wc(stem) > 95 || /\n/.test(stem)) return null;
  if (OVERSEAS.has(x.bank) && AU_ONLY.test(stem)) return null;
  if (EMQ) { if (giveaway(stem, x.answer) || stem.toLowerCase().includes(String(x.answer).toLowerCase())) return null; if (![...numbers(x.stem)].every((v) => numbers(stem).has(v))) return null; return { id: x.sid, i: x.i, stem }; }
  if (!x.clue && ![...numbers(x.stem)].every((v) => numbers(stem).has(v))) return null;
  const lead = String(o.lead ?? '').trim() || x.lead;
  const row = { id: x.id, stem, lead };
  let opts = x.options;
  if (x.full) { opts = (o.options ?? []).map((t) => String(t).trim()); if (optFault(opts, x.a)) return null; if (OVERSEAS.has(x.bank) && AU_ONLY.test(opts.join(' '))) return null; row.options = opts; }
  const ans = opts[x.a];
  if (giveaway(stem, ans) || stem.toLowerCase().includes(ans.toLowerCase())) return null;
  if (x.clue) { const e = String(o.explanation ?? '').trim(); if (wc(e) < 12 || (OVERSEAS.has(x.bank) && AU_ONLY.test(e))) return null; row.explanation = e; }
  return row;
}

const groups = new Map(); for (const x of todo) { const k = x.bank; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(x); }
const batches = []; const SIZE = EMQ ? 12 : 8;
for (const [bank, list] of groups) for (let i = 0; i < list.length; i += SIZE) batches.push({ bank, items: list.slice(i, i + SIZE) });
let stopped = false, calls = 0, ok = 0, seen = 0;
async function worker(w) {
  while (!stopped && batches.length && calls < CALLS) {
    const b = batches.shift(); calls++;
    try {
      const r = await generateResponse({ model: MODEL, input: [{ role: 'user', content: (EMQ ? emqPrompt : mcqPrompt)(PLACE[b.bank] ?? 'general practice', b.items) }], text: { format: { type: 'json_object' } } });
      let rows = []; for (const o of JSON.parse(textOf(r)).items ?? []) { const x = b.items[o.n]; const row = x && accept(x, o); if (row) rows.push(row); }
      // Blind check (MCQ): an independent pass answers each repaired item without the key; only items where it picks the keyed answer are kept.
      if (!EMQ && rows.length) {
        const byId = new Map(b.items.map((x) => [x.id, x]));
        const v = await generateResponse({ model: MODEL, input: [{ role: 'user', content: `Answer each single-best-answer question for ${PLACE[b.bank] ?? 'general practice'}. If two or more options are equally defensible, answer -1. Return JSON {"answers":[{"n":<index>,"pick":<option position 0-4 or -1>}]}.\n\n${rows.map((row, n) => `${n}. ${row.stem} ${row.lead}\nOPTIONS: ${JSON.stringify(row.options ?? byId.get(row.id).options)}`).join('\n\n')}` }], text: { format: { type: 'json_object' } } });
        const pick = new Map((JSON.parse(textOf(v)).answers ?? []).map((o) => [o.n, o.pick]));
        rows = rows.filter((row, n) => pick.get(n) === byId.get(row.id).a);
      }
      if (rows.length) writeFileSync(resolve(OUT, `college-fix-${Date.now()}-${w}.json`), JSON.stringify(EMQ ? { emq: rows } : { fix: rows }), { flag: 'wx' });
      const good = new Set(rows.map((r2) => (EMQ ? r2.id + '#' + r2.i : r2.id)));
      const retry = []; for (const x of b.items) { if (good.has(x.id)) continue; tries[x.id] = (tries[x.id] ?? 0) + 1; if (tries[x.id] < 3) retry.push(x); }
      if (retry.length) batches.push({ bank: b.bank, items: retry });
      writeFileSync(triesFile, JSON.stringify(tries));
      ok += rows.length; seen += b.items.length; console.log(JSON.stringify({ call: calls, ok: rows.length, of: b.items.length, total_ok: ok, batches_left: batches.length }));
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { stopped = true; console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ error: String(e?.code ?? e?.message).slice(0, 200) }));
    }
  }
}
await Promise.all(Array.from({ length: WORKERS }, (_, w) => worker(w)));
console.log(JSON.stringify({ done: true, calls, ok, seen, batches_left: batches.length }));
