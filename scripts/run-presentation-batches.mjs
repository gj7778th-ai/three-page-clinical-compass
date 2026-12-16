// DEVELOPMENT ONLY. Runs generate-presentations batches until none remain or --max batches are done.
// Progress is kept in drafts/ai-generated/progress.json so an interrupted run resumes.
// Usage: bun scripts/run-presentation-batches.mjs [--batch 10] [--max 5]
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { runBatch } from './generate-presentations.mjs';
const a = process.argv, arg = (k, d) => (a.indexOf(k) > 0 ? Number(a[a.indexOf(k) + 1]) : d);
const P = 'drafts/ai-generated/progress.json';
const progress = existsSync(P) ? JSON.parse(readFileSync(P, 'utf8')) : { runs: [] };
for (let i = 0; i < arg('--max', 5); i++) {
  let r;
  try { r = await runBatch({ batch: arg('--batch', 10), load: true }); }
  catch (e) { console.error(`Stopped: ${e.name} ${e.message}`); break; }
  progress.runs.push({ at: new Date().toISOString(), ...r }); writeFileSync(P, JSON.stringify(progress, null, 1));
  console.log(JSON.stringify(r));
  if (!r.remaining || !r.written.length) break;
}
