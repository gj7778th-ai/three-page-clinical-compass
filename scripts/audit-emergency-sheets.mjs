// Audit EMG sheets: required sections per format, thin sections, category listing. Read-only; writes a report.
import fs from 'node:fs';
import { SECTIONS, SHORT_SECTIONS } from './generate-emergency-sheets.mjs';
const idx = JSON.parse(fs.readFileSync('public/emergency/index.json', 'utf8'));
const cats = [...fs.readFileSync('src/lib/emergencies.ts', 'utf8').matchAll(/name: "([^"]+)"/g)].map((m) => m[1]);
const isShort = (id) => Number(id.slice(4)) > 50;
const MIN = { references: 60, urgency: 15, similarPresentations: 10 };
const issues = [];
for (const e of idx) {
  if (!cats.includes(e.category)) issues.push({ id: e.id, problem: `category not in chapter: ${e.category}` });
  const f = `public/emergency/${e.id}.json`;
  if (!fs.existsSync(f)) { issues.push({ id: e.id, problem: 'file missing' }); continue; }
  const s = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const k of isShort(e.id) ? SHORT_SECTIONS : SECTIONS) {
    const l = s[k] == null ? 0 : JSON.stringify(s[k]).length;
    if (l < (MIN[k] ?? 40)) issues.push({ id: e.id, problem: `thin ${k} (${l} chars)` });
  }
}
const dup = idx.map((e) => e.id).filter((id, i, a) => a.indexOf(id) !== i);
for (const id of dup) issues.push({ id, problem: 'listed twice' });
fs.writeFileSync('drafts/emergency-audit.json', JSON.stringify({ sheets: idx.length, issues }, null, 1));
console.log(`${idx.length} sheets, ${issues.length} issues`); for (const i of issues) console.log(i.id, i.problem);
