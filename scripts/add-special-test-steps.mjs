// DEVELOPMENT ONLY (owner 12 Dec 2026): adds "How to do each special test" steps under "## Special tests" in the AMC focused and surgical exam sheets.
// Append-only: existing wording kept; idempotent marker. Usage: bun scripts/add-special-test-steps.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { generateResponse } from '@lovable.dev/ai-gateway';
const MARK = '### How to do each special test';
const DIRS = ['drafts/chat-extracts/exam-modules/amc', 'drafts/chat-extracts/exam-modules/surgical'];
const RULES = `You are writing for exam candidates and Australian GPs. Own words; no book, website or author names. From the sheet given, list EVERY special test, sign or manoeuvre it names (e.g. Dix–Hallpike, Phalen, Froment, Trendelenburg, cough impulse). For each, write Markdown exactly:
**<Test name>**
- Position: <patient and examiner position>
- How: <numbered-style steps in one or two short sentences, what the examiner does>
- Positive: <what a positive result looks like and what it suggests>
Nothing else: no heading, no intro, no closing.`;
const textOf = (r) => r.output_text ?? r.output?.flatMap((o) => o.content ?? []).map((c) => c.text ?? '').join('') ?? '';
const files = DIRS.flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.md') && f !== 'amc-stations.md').map((f) => `${d}/${f}`));
await Promise.all(files.map(async (f) => {
  const s = readFileSync(f, 'utf8');
  if (s.includes(MARK)) return;
  let t = '';
  try { for (let i = 0; i < 3 && (t.match(/- How:/g) ?? []).length < 2; i++) t = textOf(await generateResponse({ model: 'openai/gpt-6.1-terra', instructions: RULES, input: [{ role: 'user', content: s.slice(0, 14000) }] })).trim(); } catch { console.log("REFUSED", f); return; }
  if ((t.match(/- How:/g) ?? []).length < 2) { console.log('FAIL', f); return; }
  const block = `\n${MARK}\n\n${t}\n`;
  const m = s.match(/\n## Special tests[^\n]*\n/);
  let out;
  if (m) { const start = m.index + m[0].length; const nx = s.indexOf('\n## ', start); out = nx < 0 ? s + block : s.slice(0, nx) + '\n' + block + s.slice(nx); }
  else { const nx = s.search(/\n## (Completing|Findings|OSCE marking)/); out = nx < 0 ? s + '\n## Special tests\n' + block : s.slice(0, nx) + '\n\n## Special tests\n' + block + s.slice(nx); }
  writeFileSync(f, out); console.log('ok', f, (t.match(/- How:/g) ?? []).length);
}));
