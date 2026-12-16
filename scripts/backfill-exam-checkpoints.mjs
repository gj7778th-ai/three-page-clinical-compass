// Marks bank topics already written in drafts/ai-generated/exam as done, so resumed runs never pay for them again.
import { readdirSync, readFileSync } from 'node:fs';
import { loadCp, saveCp, record, topicOf } from './exam-checkpoints.mjs';
const cp = loadCp(); let n = 0;
for (const f of readdirSync('drafts/ai-generated/exam').filter((f) => f.endsWith('.json'))) {
  let j; try { j = JSON.parse(readFileSync(`drafts/ai-generated/exam/${f}`, 'utf8')); } catch { continue; }
  if (!j || typeof j !== 'object' || Array.isArray(j)) continue;
  for (const [fmt, items] of Object.entries(j)) if (Array.isArray(items)) for (const i of items) {
    const t = topicOf(i?.topic); if (t && Array.isArray(i.exams)) for (const b of i.exams) { record(cp, b, fmt, t, true); n++; }
  }
}
saveCp(cp); console.log(JSON.stringify({ marked: n, entries: Object.keys(cp).length }));
