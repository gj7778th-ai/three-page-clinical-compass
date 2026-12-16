// DEVELOPMENT ONLY. Turns exam items written in chat (drafts/chat-extracts/raw/2026-12-04-exam-drafts) into Exam Studio
// JSON (drafts/ai-generated/exam/chatrec-<msg>.json) with the AI Gateway: keeps the chat wording, only reshapes it.
// Items stay "AI-drafted, unreviewed"; import-exam-studio.py applies its usual gates and de-duplication. Exclusive create.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { generateResponse } from '@lovable.dev/ai-gateway';
import { MODEL } from './generate-presentations.mjs';

const SRC = 'drafts/chat-extracts/raw/2026-12-04-exam-drafts', OUT = 'drafts/ai-generated/exam';
const ex = (fmt) => { const f = readdirSync(OUT).find((n) => new RegExp(`^${fmt}-1\\d+\\.json$`).test(n)); return f ? JSON.stringify(JSON.parse(readFileSync(`${OUT}/${f}`, 'utf8'))[fmt][0]) : ''; };
const EXAMPLES = ['mcq', 'emq', 'kfp', 'cce', 'osce', 'stamps'].map((f) => `${f.toUpperCase()} EXAMPLE: ${ex(f)}`).join('\n\n');
const RULES = `Convert exam items written in a chat reply into JSON {"mcq":[],"emq":[],"kfp":[],"cce":[],"osce":[],"stamps":[]}.
Each item must use exactly the fields of the matching EXAMPLE. Copy the chat's wording for stems, options, answers and explanations; do not invent new items.
Titles must be neutral and never reveal the diagnosis. Remove source/book names from item text. Never use MBS items 721/723 (use 965/967). Add "review":"AI-drafted, unreviewed" to each item. JSON only.`;
const textOf = (r) => (r.output ?? []).flatMap((o) => o.content ?? []).filter((c) => c.type === 'output_text').map((c) => c.text).join('');

const files = readdirSync(SRC).filter((f) => f.endsWith('.md'));
const res = [];
for (let i = 0; i < files.length; i += 8) await Promise.all(files.slice(i, i + 8).map(async (f) => {
  const n = f.match(/message-(\d+)/)[1], out = `${OUT}/chatrec-${n}.json`;
  if (existsSync(out)) return;
  const md = readFileSync(`${SRC}/${f}`, 'utf8'); const body = md.slice(Math.max(0, md.indexOf('Content:')));
  const one = async (part) => { const r = await generateResponse({ model: MODEL, instructions: RULES, text: { format: { type: 'json_object' } },
      input: [{ role: 'user', content: `Return JSON.\n${EXAMPLES}\n\nCHAT REPLY:\n${part}` }] }); return JSON.parse(textOf(r)); };
  // Long replies overflow one answer: split on item headings into chunks of ~3 items and merge.
  const parts = body.split(/\n(?=#{3,5} (?:Item|Question|Part|Section|Batch|OSCE|CCE|StAMPS|Theme|Group|KFP|EMQ)|#### \d+\.)/);
  const chunks = []; for (let j = 0; j < parts.length; j += 3) chunks.push(parts.slice(j, j + 3).join('\n'));
  try {
    const d = {};
    for (const c of (process.argv.includes('--split') ? chunks : [body.slice(0, 120000)])) for (const [k, v] of Object.entries(await one(c).catch(() => one(c)).catch(() => ({})))) if (Array.isArray(v)) (d[k] ??= []).push(...v);
    writeFileSync(out, JSON.stringify(d), { flag: 'wx' });
    res.push([n, Object.fromEntries(Object.entries(d).map(([k, v]) => [k, Array.isArray(v) ? v.length : 0]))]);
  } catch (e) { res.push([n, 'failed: ' + e.message]); }
}));
console.log(JSON.stringify(res));
