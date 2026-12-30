// Audit every indexed EMG sheet: required sections, thin text, category membership and duplicate IDs.
// Read-only with respect to clinical sheets; writes a transparent structural audit report.
import fs from 'node:fs';
const SECTIONS = ['initialNotification','similarPresentations','urgency','first30Seconds','first5Minutes','teamDelegation','primarySurvey','discriminatingQuestions','focusedHistory','examination','investigations','differentials','management','medications','procedures','specialPopulations','reassessment','disposition','isbar','documentation','safetyNetting','criticalErrors','checklist','references'];
const SHORT_SECTIONS = ['initialNotification','urgency','first30Seconds','first5Minutes','primarySurvey','discriminatingQuestions','investigations','differentials','management','medications','disposition','safetyNetting','criticalErrors','references'];

const idx = JSON.parse(fs.readFileSync('public/emergency/index.json', 'utf8'));
const cats = [...fs.readFileSync('src/lib/emergencies.ts', 'utf8').matchAll(/name: "([^"]+)"/g)].map((m) => m[1]);
const isShort = (id) => Number(id.slice(4)) > 50;
const MIN = { references: 60, urgency: 15, similarPresentations: 10 };
const issues = [];
const placementReview = [], referenceLinkReview = [];
const questionMarks = (v) => (JSON.stringify(v ?? '').match(/\?/g) ?? []).length;
const seen = new Set();
let present = 0;
let written = 0;

for (const e of idx) {
  if (seen.has(e.id)) issues.push({ id: e.id, problem: 'listed twice' });
  seen.add(e.id);
  if (e.written === false) continue;
  written++;
  if (!cats.includes(e.category)) issues.push({ id: e.id, problem: `category not in chapter: ${e.category}` });
  const f = `public/emergency/${e.id}.json`;
  if (!fs.existsSync(f)) { issues.push({ id: e.id, problem: 'file missing' }); continue; }
  let s;
  try { s = JSON.parse(fs.readFileSync(f, 'utf8')); }
  catch { issues.push({ id: e.id, problem: 'invalid JSON' }); continue; }
  present++;
  if (s.id !== e.id || s.title !== e.title || s.category !== e.category) issues.push({id:e.id,problem:'sheet identity/title/category differs from index'});
  if (questionMarks(s.investigations) >= 2 && questionMarks(s.discriminatingQuestions) === 0) placementReview.push(e.id);
  if (!/https?:\/\//i.test(JSON.stringify(s.references ?? []))) referenceLinkReview.push(e.id);
  for (const k of isShort(e.id) ? SHORT_SECTIONS : SECTIONS) {
    const l = s[k] == null ? 0 : JSON.stringify(s[k]).length;
    if (l < (MIN[k] ?? 40)) issues.push({ id: e.id, problem: `thin ${k} (${l} chars)` });
  }
}
const report = {
  auditType: 'structural-only; not a clinical safety assessment',
  indexedSheets: idx.length,
  markedWritten: written,
  filesPresentAndReadable: present,
  issuesFound: issues.length,
  issues,
  placementReviewCount: placementReview.length,
  placementReview,
  referenceLinkReviewCount: referenceLinkReview.length,
  referenceLinkReview,
  reviewNote: 'Placement review uses a question-mark heuristic only; missing direct URLs are bibliography follow-up prompts, not proof of error or a clinical safety assessment.',
  reviewStatus: 'AI-drafted, unreviewed; no clinician approval is implied',
  generatedAt: new Date().toISOString(),
};
fs.writeFileSync('drafts/emergency-audit.json', JSON.stringify(report, null, 1));
console.log(`${idx.length} indexed, ${written} marked written, ${present} files present, ${issues.length} structural issues`);
for (const i of issues) console.log(i.id, i.problem);

if (issues.length) process.exitCode = 1;
