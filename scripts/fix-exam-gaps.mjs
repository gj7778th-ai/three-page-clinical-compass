// DEVELOPMENT ONLY (owner plan 9 Dec 2026). Fills two gaps with AI, marked "AI-drafted, unreviewed":
// 1) KFPs with only 2 choices get 8 matched distractors + explanation (keys unchanged);
// 2) EMQ sets with <8 cases get extra cases that use the set's existing options.
// Writes drafts/ai-generated/exam/kfp-extend-3.json and emq-addcases-3.json; importer merges them.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { generateResponse } from '@lovable.dev/ai-gateway';
const MODEL = 'openai/gpt-6.1-terra';
const textOf = (r) => r.output_text ?? r.output?.flatMap((o) => o.content ?? []).map((c) => c.text ?? '').join('') ?? '';
const load = (f) => readdirSync('exam-bank/exam-studio').filter((n) => n.startsWith(f + '-')).sort().flatMap((n) => JSON.parse(readFileSync('exam-bank/exam-studio/' + n, 'utf8')).items ?? []);
const RULES = 'You write Australian general practice fellowship exam material (RACGP KFP/AKT style). Generic medicine names only. Distractors must be plausible, homogeneous with the keyed answers in kind and length, and never absurd. Return strict JSON.';
const ask = async (content) => JSON.parse(textOf(await generateResponse({ model: MODEL, instructions: RULES, input: [{ role: 'user', content }], text: { format: { type: 'json_object' } } })));
const pool = async (jobs, n, fn) => { const out = []; let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < jobs.length) { const j = jobs[i++]; try { out.push(...(await fn(j))); } catch (e) { console.error('fail', e.message); } } })); return out; };
const chunk = (a, s) => Array.from({ length: Math.ceil(a.length / s) }, (_, i) => a.slice(i * s, i * s + s));
const kfp = load('kfp').filter((k) => k.options.length <= 3);
const kOut = await pool(chunk(kfp, 1), 6, async (b) => {
  const j = await ask(`For each KFP below keep the correct options exactly and write 8 incorrect but plausible options of the same kind and similar length, a 60-120 word explanation, and one short sentence per option (correct first, then new ones, in order). Return {"items":[{"add":[8 strings],"explanation","option_by_option_v4":[10 strings]}]} in the same order. Respond in JSON.\n${JSON.stringify(b.map((k) => ({ scenario: k.scenario, task: k.task, correct: k.options })))}`);
  return b.map((k, n) => { const g = j.items?.[n]; return g?.add?.length >= 6 ? { key: k.title + '|' + k.scenario.slice(0, 120), add: g.add.slice(0, 8), explanation: g.explanation, option_by_option_v4: g.option_by_option_v4 } : null; }).filter(Boolean);
});
writeFileSync('drafts/ai-generated/exam/kfp-extend-3.json', JSON.stringify({ kfp_extend: kOut }, null, 1)); console.log('kfp', kOut.length, '/', kfp.length);
const emq = load('emq').filter((s) => s.vignettes.length < 8);
const eOut = await pool(chunk(emq, 3), 6, async (b) => {
  const j = await ask(`For each EMQ set below write extra patient cases so the set reaches 9 cases. Each new case: 35-50 word stem in Australian general practice, no diagnostic giveaway, answer_index into the given options (spread across unused options), answer_text, 20-40 word brief_explanation. Return {"items":[{"cases":[...]}]} in the same order. Respond in JSON.\n${JSON.stringify(b.map((s) => ({ theme: s.theme, lead_in: s.lead_in, options: s.options, existing: s.vignettes.map((v) => v.stem), need: 9 - s.vignettes.length })))}`);
  return b.map((s, n) => { const c = (j.items?.[n]?.cases ?? []).filter((v) => Number.isInteger(v.answer_index) && v.answer_index < s.options.length && v.stem); return c.length ? { key: s.tk, cases: c.slice(0, 9 - s.vignettes.length) } : null; }).filter(Boolean);
});
writeFileSync('drafts/ai-generated/exam/emq-addcases-3.json', JSON.stringify({ emq_addcases: eOut }, null, 1)); console.log('emq', eOut.length, '/', emq.length);
