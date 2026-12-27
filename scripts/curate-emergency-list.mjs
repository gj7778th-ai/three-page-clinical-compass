// Deterministic list curation for emergency sheets (no model call, no clinical text touched).
// Applies scripts/emergency-curation.json: moves sheets to an existing chapter heading by changing only the
// "category" line of the topic list and of each sheet file, then rewrites the index with See-also links.
// Usage: bun scripts/curate-emergency-list.mjs [--write]   (default is a dry run)
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { writeIndex } from './generate-emergency-sheets.mjs';

const write = process.argv.includes('--write');
const cur = JSON.parse(readFileSync(resolve('scripts/emergency-curation.json'), 'utf8'));
const topicsPath = resolve('scripts/emergency-topics.json');
const topics = JSON.parse(readFileSync(topicsPath, 'utf8'));
const known = new Set(topics.filter(([id]) => !(id in cur.category)).map(([, , c]) => c));
const problems = [], changed = [];
for (const [id, cat] of Object.entries(cur.category)) {
  const t = topics.find(([x]) => x === id);
  if (!t) { problems.push(`${id}: not in the topic list`); continue; }
  if (!known.has(cat)) { problems.push(`${id}: "${cat}" is not an existing chapter heading`); continue; }
  const file = resolve('public/emergency', `${id}.json`);
  const text = readFileSync(file, 'utf8');
  const old = JSON.parse(text).category;
  if (old === cat && t[2] === cat) continue;
  const line = ` "category": ${JSON.stringify(old)},`;
  if (text.split(line).length !== 2) { problems.push(`${id}: category line not found exactly once`); continue; }
  const next = text.replace(line, ` "category": ${JSON.stringify(cat)},`);
  const a = JSON.parse(text), b = JSON.parse(next);
  delete a.category; delete b.category;
  if (JSON.stringify(a) !== JSON.stringify(b)) { problems.push(`${id}: more than the category would change`); continue; }
  changed.push({ id, from: old, to: cat, file, next, t });
}
for (const group of cur.seeAlso) for (const id of group) if (!topics.some(([x]) => x === id)) problems.push(`${id}: See-also sheet not in the topic list`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
if (write) {
  for (const c of changed) { writeFileSync(c.file, c.next); c.t[2] = c.to; }
  writeFileSync(topicsPath, JSON.stringify(topics, null, 1));
  writeIndex();
}
console.log(JSON.stringify({ mode: write ? 'written' : 'dry run', moved: changed.length, moves: changed.map(({ id, from, to }) => `${id}: ${from} → ${to}`) }, null, 1));
