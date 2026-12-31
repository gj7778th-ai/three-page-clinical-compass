// Lists AMC upload topics (src/data/refs/amc-topics.json) with fewer than 2 MCQs mentioning their key words.
// Free and deterministic; prints padded sheet numbers for generate-exam-items.mjs --topics.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const STOP = new Set('and the of in with for including examination assessment adult adults child children childhood acute chronic management counselling disease disorder syndrome test tests'.split(' '));
const topics = JSON.parse(readFileSync('src/data/refs/amc-topics.json', 'utf8')).topics;
const text = [];
for (const f of readdirSync('exam-bank/exam-studio')) if (/^mcq-\d+\.json$/.test(f)) {
  const d = JSON.parse(readFileSync(`exam-bank/exam-studio/${f}`, 'utf8'));
  for (const x of Array.isArray(d) ? d : d.items) text.push(`${x.title} ${x.domain} ${x.scenario} ${x.answer_text ?? ''}`.toLowerCase());
}
export const keyWords = (t) => t.toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter((w) => w.length > 3 && !STOP.has(w));
const gaps = [];
for (const t of topics) {
  const k = keyWords(t.topic); if (!k.length || t.n == null) continue;
  const hits = text.filter((s) => k.every((w) => s.includes(w.slice(0, 6)))).length;
  const file = `src/data/pres/${String(t.n).padStart(4, '0')}.json`;
  if (hits < 2 && existsSync(file)) gaps.push({ topic: t.topic, n: String(t.n).padStart(4, '0'), hits });
}
console.log(JSON.stringify({ topics: topics.length, gaps: gaps.length, list: gaps }, null, 1));
