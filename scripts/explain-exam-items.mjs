// DEVELOPMENT ONLY. Writes concise "why right / why wrong" notes for repaired Exam Studio items (owner 11 Dec 2026).
// Input: /tmp/explain-todo.json from scripts/list-explain-todo.py. Output: drafts/ai-generated/exam/explain-<fmt>-*.json,
// merged last by import-exam-studio.py. Never changes stems, options, order or keys. The app makes no AI calls.
import { readFileSync, writeFileSync } from 'node:fs';
import { generateResponse, PaymentRequiredError, PermissionDeniedError } from '@lovable.dev/ai-gateway';
const MODEL = 'openai/gpt-6.1-terra';
const todo = JSON.parse(readFileSync('/tmp/explain-todo.json', 'utf8'));
const only = process.argv[2];
const textOf = (r) => r.output_text ?? r.output?.flatMap((o) => o.content ?? []).map((c) => c.text ?? '').join('') ?? '';
const words = (s) => String(s ?? '').trim().split(/\s+/).filter(Boolean).length;
const RULES = 'Australian GP fellowship exam explanations. Concise, plain, generic medicine names only (no brand names except vaccines), Australian guidance first, never name a book, source or exam. Never change the keyed answer.';
const pick = (it, fmt) => fmt === 'kfp' ? new Set(it.correct_indices ?? []) : new Set([it.correct_index]);
for (const fmt of ['mcq', 'kfp', 'emq']) {
  if (only && only !== fmt) continue;
  const list = todo[fmt] ?? [];
  for (let s = 0; s < list.length; s += 8) {
    const batch = list.slice(s, s + 8);
    const prompt = fmt === 'emq'
      ? `For each EMQ set, give one line per case (max 25 words) naming the most tempting wrong option and the case detail that rules it out. Return JSON {"items":[{"n","nearest_miss":[one string per case, same order]}]}.\n${batch.map((e, n) => `${n}. options: ${e.options.join(' | ')}\n${e.vignettes.map((v, i) => `  case ${i}: [answer: ${e.options[v.answer_index]}] ${v.stem}`).join('\n')}`).join('\n')}`
      : `For each item, write one note per option in the same order. Keyed options: start "Correct:" then the key clue and guideline point (max 45 words). Other options: start "Incorrect:" then the case detail that rules it out or when it would be right instead (max 25 words). Return JSON {"items":[{"n","notes":[one string per option]}]}.\n${batch.map((x, n) => `${n}. ${x.scenario} ${x.task ?? ''}\n${x.options.map((o, i) => `  ${i}${pick(x, fmt).has(i) ? ' [KEYED]' : ''}: ${o}`).join('\n')}`).join('\n')}`;
    let j;
    try { j = JSON.parse(textOf(await generateResponse({ model: MODEL, instructions: RULES, input: [{ role: 'user', content: prompt }], text: { format: { type: 'json_object' } } }))); }
    catch (e) { if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); process.exit(1); } console.log(JSON.stringify({ fmt, s, error: String(e?.message) })); continue; }
    const rows = [];
    for (const r of j.items ?? []) {
      const it = batch[r.n]; if (!it) continue;
      if (fmt === 'emq') {
        const nm = r.nearest_miss;
        if (Array.isArray(nm) && nm.length === it.vignettes.length && nm.every((x) => words(x) >= 4 && words(x) <= 30)) rows.push({ key: it.tk, nearest_miss: nm });
      } else {
        const ns = r.notes, keyed = pick(it, fmt);
        if (Array.isArray(ns) && ns.length === it.options.length && ns.every((x, i) => (keyed.has(i) ? /^Correct:/ : /^Incorrect:/).test(x) && words(x) <= (keyed.has(i) ? 50 : 30))) rows.push({ key: it.repair_key, option_by_option_v4: ns });
      }
    }
    if (rows.length) writeFileSync(`drafts/ai-generated/exam/explain-${fmt}-${Date.now()}.json`, JSON.stringify({ explain: rows }), { flag: 'wx' });
    console.log(JSON.stringify({ fmt, done: s + batch.length, of: list.length, ok: rows.length }));
  }
}
