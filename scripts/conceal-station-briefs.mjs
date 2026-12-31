// DEVELOPMENT ONLY (owner-approved AI use). Applies the Candidate Instruction & Diagnostic Concealment standard:
// for CCE/OSCE/StAMPS briefs and CBD/PESCI candidate lines, the model rewrites ONLY text that names the diagnosis,
// lists differentials, names decisive tests or reveals marking. Output: drafts/ai-generated/exam/conceal-<fmt>.json,
// keyed by fmt + first 160 chars of the original text; merged by scripts/apply-concealment.py. Resumable.
import { existsSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { generateResponse } from '@lovable.dev/ai-gateway';
const MODEL = 'openai/gpt-6.1-terra';
const fmt = process.argv[2]; const PER = 12; const CF = process.argv[3] ?? 'complaint'; // cbd/pesci field: complaint | patient
const OUT = `drafts/ai-generated/exam/conceal-${fmt}${CF === 'complaint' ? '' : '-' + CF}.json`;
const done = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { conceal: {} };
const FIELD = { cce: 'brief', osce: 'scenario', stamps: 'scenario' };
const rows = [];
if (FIELD[fmt]) {
  for (const f of readdirSync('exam-bank/exam-studio').filter((x) => x.startsWith(fmt + '-')).sort())
    for (const it of JSON.parse(readFileSync(`exam-bank/exam-studio/${f}`, 'utf8')).items) {
      const t = String(it.original_brief ?? it[FIELD[fmt]] ?? ''); if (t) rows.push({ key: `${fmt}|${t.slice(0, 160)}`, title: it.title, text: t });
    }
} else {
  for (const f of readdirSync(`exam-bank/exam-studio/${fmt}`).sort()) {
    const c = JSON.parse(readFileSync(`exam-bank/exam-studio/${fmt}/${f}`, 'utf8'));
    const t = String(c['original_' + CF] ?? c[CF] ?? ''); if (t) rows.push({ key: `${fmt}|${t.slice(0, 160)}`, title: c.title, text: t });
  }
}
const todo = rows.filter((r) => !(r.key in done.conceal));
const RULE = `You apply an exam "Candidate Instruction and Diagnostic Concealment Standard" (RACGP CCE, OSCE, ACRRM StAMPS, CBD, PESCI).
The candidate-facing text may contain: role, setting, patient name/age/gender/occupation, a NEUTRAL reason for attending (symptoms, signs, concerns, existing known conditions, medicines, circumstances), observable tasks and time.
It must NOT contain: the diagnosis or condition name for the presenting problem, expected differentials, words like "consistent with"/"suggestive of", which critical red flags to find, which specific tests to order, treatment destination, or marking criteria.
Allowed: an already-established disclosed chronic illness being reviewed; supplied results to discuss; a named practical procedure; results that do not alone give the diagnosis away.
For each item: if the text already complies, return it EXACTLY unchanged. Otherwise rewrite minimally, keeping every other word, fact, number, name and the same length or shorter. Australian English. The hidden title is given only so you can see what must not be revealed.
Return JSON {"items":[{"n":int,"text":string}]}.`;
const textOf = (r) => r.output_text ?? r.output?.flatMap((o) => o.content ?? []).map((c) => c.text ?? '').join('') ?? '';
for (let i = 0; i < todo.length; i += PER) {
  const b = todo.slice(i, i + PER);
  try {
    const r = await generateResponse({ model: MODEL, instructions: RULE, input: [{ role: 'user', content: 'Return JSON {"items":[...]}. Items: ' + JSON.stringify(b.map((x, n) => ({ n, hidden_title: x.title, text: x.text }))) }], text: { format: { type: 'json_object' } } });
    for (const o of JSON.parse(textOf(r)).items ?? []) { const x = b[o.n]; const t = String(o.text ?? '').trim(); if (x && t && t.length <= x.text.length * 1.2 + 40) done.conceal[x.key] = t; }
    writeFileSync(OUT, JSON.stringify(done, null, 1)); console.log(fmt, Object.keys(done.conceal).length, '/', rows.length);
  } catch (e) { console.error('batch failed', e.message); }
}
