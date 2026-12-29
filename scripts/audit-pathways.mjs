// Structural audit of the 200 clinical decision pathway pages.
// This does not assess clinical correctness or replace local guideline review.
import fs from 'node:fs';

const index = JSON.parse(fs.readFileSync('public/pathways/index.json', 'utf8'));
const slugs = index.written;
if (!Array.isArray(slugs)) throw new Error('Expected public/pathways/index.json to contain a written[] slug list');

const issues = [];
const seen = new Set();
let present = 0;
let substantive = 0;
for (const slug of slugs) {
  if (seen.has(slug)) issues.push({ slug, problem: 'duplicate slug in index' });
  seen.add(slug);
  const path = `public/pathways/${slug}.html`;
  if (!fs.existsSync(path)) {
    issues.push({ slug, problem: 'indexed pathway file missing' });
    continue;
  }
  present++;
  const html = fs.readFileSync(path, 'utf8');
  const headings = [...html.matchAll(/<h[1-4]\b/gi)].length;
  const words = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').split(/\s+/).filter(Boolean).length;
  if (headings < 2) issues.push({ slug, problem: `fewer than 2 section headings (${headings})` });
  if (words < 250) issues.push({ slug, problem: `thin pathway content (${words} words)` });
  if (headings >= 2 && words >= 250) substantive++;
}
const report = {
  auditType: 'structural-only; not a clinical safety assessment',
  indexedPathways: slugs.length,
  uniquePathways: seen.size,
  filesPresent: present,
  pagesMeetingBasicContentThreshold: substantive,
  issuesFound: issues.length,
  issues,
  reviewStatus: 'AI-drafted content may require local clinical review; no clinician approval is implied',
  generatedAt: new Date().toISOString(),
};
fs.mkdirSync('drafts', { recursive: true });
fs.writeFileSync('drafts/pathway-audit.json', JSON.stringify(report, null, 1));
console.log(`${slugs.length} indexed, ${present} files present, ${substantive} meeting basic content threshold, ${issues.length} structural issues`);
for (const i of issues) console.log(i.slug, i.problem);
