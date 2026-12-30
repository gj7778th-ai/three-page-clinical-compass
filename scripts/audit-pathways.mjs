// Structural and reference-access audit of every indexed clinical pathway.
// Clinical validity is not assessed by these checks; a source URL is not a sign-off.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
export const HEADINGS = [
  'Entry criteria', 'Step 1A – Patient looks well (history first)',
  'Step 1B – Patient looks unwell (ABCDE first)', 'Decision chart', 'Branch questions',
  'Examination', 'Investigations', 'Actions and urgency', 'Medicines', 'Safety-netting', 'References',
];
const strip = (html) => html.replace(/<[^>]*>/g, ' ').replace(/&(?:nbsp|#160);/g, ' ').replace(/\s+/g,' ').trim();
export function inspectPathway(html) {
  const sections = [...html.matchAll(/<h2\b[^>]*>(.*?)<\/h2>/gis)];
  const titles = sections.map(m => strip(m[1]));
  const body = sections.map((m, i) => html.slice(m.index + m[0].length, sections[i+1]?.index ?? html.length));
  const issues = [];
  if (JSON.stringify(titles) !== JSON.stringify(HEADINGS)) issues.push('required section headings missing, repeated or out of order');
  for (let i=0; i<titles.length; i++) if (strip(body[i]).length < 3) issues.push('empty section: ' + titles[i]);
  const chart = body[titles.indexOf('Decision chart')] ?? '';
  if (!/<ol\b[^>]*class=["'][^"']*\bflow\b/i.test(chart)) issues.push('missing numbered decision flow');
  if (/<(?:script|iframe|object|embed|style)\b|\s+on[a-z]+\s*=/i.test(html)) issues.push('potentially unsafe markup');
  const words = strip(html).split(/\s+/).filter(Boolean).length;
  if (words < 250) issues.push('thin pathway content (' + words + ' words)');
  const references = body[titles.indexOf('References')] ?? '';
  const directSourceURL = /https?:\/\//i.test(references);
  return { issues, words, directSourceURL };
}
export function runAudit(root='.') {
  const path = p => root + '/' + p;
  const idx = JSON.parse(fs.readFileSync(path('public/pathways/index.json'), 'utf8'));
  if (!Array.isArray(idx.written)) throw new Error('Expected written[]');
  const raw = fs.readFileSync(path('src/lib/pathways.ts'), 'utf8');
  const catalogue = JSON.parse(raw.slice(raw.indexOf('= [')+2,raw.lastIndexOf(']')+1));
  const issues = [], seen = new Set(), catalogueSlugs = new Set(), catalogueNumbers = new Set();
  for (const p of catalogue) {
    if (catalogueSlugs.has(p.slug)) issues.push({slug:p.slug,problem:'duplicate catalogue slug'});
    if (catalogueNumbers.has(p.n)) issues.push({slug:p.slug,problem:'duplicate catalogue number'});
    catalogueSlugs.add(p.slug); catalogueNumbers.add(p.n);
  }
  let present=0, substantive=0, complete=0;
  const citationLinkReview=[];
  for (const slug of idx.written) {
    if (seen.has(slug)) issues.push({slug,problem:'duplicate written-index slug'});
    seen.add(slug);
    if (!catalogueSlugs.has(slug)) issues.push({slug,problem:'not listed in catalogue'});
    if (typeof slug !== 'string' || !/^[a-z0-9-]+$/.test(slug)) { issues.push({slug,problem:'invalid slug'}); continue; }
    const file=path('public/pathways/'+slug+'.html');
    if (!fs.existsSync(file)) { issues.push({slug,problem:'indexed pathway file missing'}); continue; }
    const html=fs.readFileSync(file,'utf8');
    const result=inspectPathway(html); present++;
    if (result.words>=250 && (html.match(/<h[1-4]\b/gi)??[]).length>=2) substantive++;
    if (!result.issues.length) complete++;
    for (const problem of result.issues) issues.push({slug,problem});
    if (!result.directSourceURL) citationLinkReview.push(slug);
  }
  for (const slug of catalogueSlugs) if (!seen.has(slug)) issues.push({slug,problem:'catalogue entry not in written index'});
  for (const file of fs.readdirSync(path('public/pathways')).filter(s=>s.endsWith('.html'))) {
    const slug=file.slice(0,-5); if (!seen.has(slug)) issues.push({slug,problem:'unindexed HTML page'});
  }
  return {auditType:'structural and reference-access screening; not a clinical safety assessment',
    cataloguePathways:catalogue.length,indexedPathways:idx.written.length,uniquePathways:seen.size,filesPresent:present,
    pagesMeetingBasicContentThreshold:substantive,pagesPassingFullStructureCheck:complete,issuesFound:issues.length,issues,
    citationLinkReviewCount:citationLinkReview.length,citationLinkReview,
    citationLinkNote:'A missing direct URL is a review prompt, not a declaration that the listed bibliography is incorrect. URLs are not tested for availability or clinical accuracy.',
    reviewStatus:'AI-drafted content may require local clinical review; no clinician approval is implied',
    generatedAt:new Date().toISOString()};
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const report=runAudit(); fs.mkdirSync('drafts',{recursive:true});
  fs.writeFileSync('drafts/pathway-audit.json',JSON.stringify(report,null,1)+'\n');
  console.log(report.filesPresent+' files; '+report.pagesPassingFullStructureCheck+' pass full structural screen; '+report.issuesFound+' structural issues; '+report.citationLinkReviewCount+' citation-link review prompts');
  if (report.issuesFound) { console.error(report.issues); process.exitCode=1; }
}
