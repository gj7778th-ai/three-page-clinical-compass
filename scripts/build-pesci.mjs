// DEVELOPMENT ONLY. PESCI practice cases: owner's 100 scenarios (drafts/exam-studio-src/pesci/source.txt) keep their
// scenario text and candidate instructions word for word; the AI Gateway writes only examiner prompts, model answers,
// marking points, fail gate and summary (review "AI-drafted, unreviewed"). Output exam-bank/exam-studio/pesci, exclusive create.
// Usage: bun scripts/build-pesci.mjs [--parse-only]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { generateResponse } from '@lovable.dev/ai-gateway';
import { MODEL } from './generate-presentations.mjs';

/** Pure parser: returns [{num, section, heading, stem, tasks[]}] with the source words unchanged. */
export function parsePesci(text) {
  const body = text.split('END OF QUESTION BANK')[0];
  const out = []; let section = '';
  const lines = body.split('\n');
  let cur = null;
  const flush = () => { if (cur) out.push(cur); cur = null; };
  for (const raw of lines) {
    const l = raw.trim();
    const sec = l.match(/^SECTION \d+ – (.+)$/); if (sec) { flush(); section = sec[1]; continue; }
    const sc = l.match(/^Scenario (\d+) – (.+)$/); if (sc) { flush(); cur = { num: Number(sc[1]), section, heading: sc[2], stem: [], tasks: [], inTasks: false }; continue; }
    if (!cur || !l || /^Reading time:/.test(l)) continue;
    const ci = l.match(/^Candidate instructions:\s*(.*)$/);
    if (ci) { cur.inTasks = true; if (ci[1]) cur.tasks.push(...ci[1].split(/(?<=\.)\s+(?=[A-Z])/)); continue; }
    (cur.inTasks ? cur.tasks : cur.stem).push(l);
  }
  flush();
  return out.map(({ inTasks, ...c }) => ({ ...c, stem: c.stem.join('\n') }));
}

const RULES = `You write examiner material for an Australian RACGP PESCI (Pre-Employment Structured Clinical Interview) practice case for an international medical graduate.
Return JSON: {"context": one line on the practice setting, "patient": one line, "complaint": one line,
"tasks": [for EACH candidate task in order (if only one or two broad instructions are given, split them into 4 examiner questions in order and add "q": the question): {"prompt": a short neutral examiner follow-up question that does not reveal the answer, "material": [] or short markdown exam material (results/ECG description) only if the task needs data, "model": model spoken answer 120-220 words, "points": 5-8 short marking points}],
"fail_gate": one critical unsafe error, "summary": 2-3 sentence case summary}.
Australian guidance (RACGP, Therapeutic Guidelines, AMH, Heart Foundation, state law), generic medicine names only, safe scope, escalation, safety-netting. JSON only.`;
const textOf = (r) => (r.output ?? []).flatMap((o) => o.content ?? []).filter((c) => c.type === 'output_text').map((c) => c.text).join('');
const id = (n) => `PESCI-${String(n).padStart(3, '0')}`;

async function writeCase(c) {
  const r = await generateResponse({ model: MODEL, instructions: RULES, text: { format: { type: 'json_object' } },
    input: [{ role: 'user', content: `Return JSON. Scenario: ${c.stem}\nCandidate tasks:\n${c.tasks.map((t, i) => `${i + 1}. ${t}`).join('\n')}` }] });
  const g = JSON.parse(textOf(r));
  const own = c.tasks.length >= 3;
  if (!Array.isArray(g.tasks) || (own ? g.tasks.length !== c.tasks.length : g.tasks.length < 3 || g.tasks.some((t) => !t.q))) throw new Error('task count mismatch');
  return { id: id(c.num), num: c.num, area: c.section, title: c.heading, context: g.context, patient: c.stem, complaint: own ? '' : `Candidate instructions: ${c.tasks.join(' ')}`,
    tasks: g.tasks.map((t, i) => ({ q: own ? c.tasks[i] : t.q, prompt: g.tasks[i].prompt, material: g.tasks[i].material ?? [], model: g.tasks[i].model, points: g.tasks[i].points })),
    fail_gate: g.fail_gate, summary: g.summary, review: 'AI-drafted, unreviewed', minutes: 13 };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const cases = parsePesci(readFileSync('drafts/exam-studio-src/pesci/source.txt', 'utf8'));
  console.log('parsed', cases.length, 'empty-task', cases.filter((c) => !c.tasks.length).map((c) => c.num));
  if (process.argv.includes('--parse-only')) process.exit(0);
  const dir = 'exam-bank/exam-studio/pesci'; mkdirSync(dir, { recursive: true });
  const todo = cases.filter((c) => !existsSync(`${dir}/${id(c.num)}.json`)); const failed = [];
  for (let i = 0; i < todo.length; i += 10) await Promise.all(todo.slice(i, i + 10).map(async (c) => {
    for (let a = 0; a < 2; a++) { try { writeFileSync(`${dir}/${id(c.num)}.json`, JSON.stringify(await writeCase(c)), { flag: 'wx' }); return; } catch (e) { if (a) failed.push([c.num, e.message]); } }
  }));
  const items = cases.filter((c) => existsSync(`${dir}/${id(c.num)}.json`)).map((c) => ({ id: id(c.num), num: c.num, area: c.section, title: c.heading, tasks: JSON.parse(readFileSync(`${dir}/${id(c.num)}.json`, 'utf8')).tasks.length }));
  writeFileSync(`${dir}/index.json`, JSON.stringify({ count: items.length, missing: cases.filter((c) => !items.find((i) => i.num === c.num)).map((c) => id(c.num)), items }));
  console.log(JSON.stringify({ written: items.length, failed }));
}
