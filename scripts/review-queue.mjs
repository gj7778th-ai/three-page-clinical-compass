import { readFileSync, readdirSync, existsSync, writeFileSync, mkdirSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { inspectConditionImport, applyConditionImport } from './import-conditions.mjs';
import { inspectImport, applyImport } from './import-presentations.mjs';
import { syncSheetAssets } from './sheet-assets.mjs';
import { MISSING } from './convert-chat-drafts.mjs';

const DRAFTS = 'drafts/chat-extracts';
const list = (dir) => (existsSync(dir) ? readdirSync(dir).sort() : []);

/** Owner review status by queue id; only the owner changes it. */
export function readReview(root) {
  const file = resolve(root, DRAFTS, 'review.json');
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
}
export function setReview(root, id, status) {
  if (!['unreviewed', 'approved', 'rejected'].includes(status)) throw new Error('Unknown status.');
  const review = readReview(root);
  review[id] = { status, reviewedAt: new Date().toISOString() };
  writeFileSync(resolve(root, DRAFTS, 'review.json'), JSON.stringify(review, null, 1));
  return review[id];
}

function checkOne(root, kind, path) {
  const dir = mkdtempSync(join(tmpdir(), 'rq-'));
  try {
    copyFileSync(path, join(dir, 'item.json'));
    const r = kind === 'cond' ? inspectConditionImport(root, dir) : inspectImport(root, dir);
    if (r.skipped.length) return ['A sheet with this number already exists in the atlas.'];
    return r.errors.map((e) => e.error);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

/** Every recovered draft with its importer check; text drafts always need conversion before approval can load them. */
export function buildQueue(root) {
  const base = resolve(root, DRAFTS), review = readReview(root), items = [];
  const conds = JSON.parse(readFileSync(resolve(root, 'src/data/conditions.json'), 'utf8'));
  const cat = JSON.parse(readFileSync(resolve(root, 'src/data/catalogue.json'), 'utf8'));
  const numbers = JSON.parse(readFileSync(resolve(root, 'src/data/presentation-numbers.json'), 'utf8'));
  const reportFile = join(base, 'converted', 'report.json');
  const report = existsSync(reportFile) ? JSON.parse(readFileSync(reportFile, 'utf8')) : { converted: [], needsEdit: [] };
  const condTitle = new Map(conds.map((c) => [c.n, c.t])), presTitle = new Map(cat.map((c) => [c.n, c.t]));
  for (const [kind, folder] of [['cond', 'cond'], ['pres', 'pres']]) {
    for (const name of list(join(base, folder))) {
      const n = Number(name.slice(0, 4)), json = name.endsWith('.json');
      const id = `${kind}-${name}`;
      const convertedRel = `converted/${folder}/${name.slice(0, 4)}.json`;
      const converted = !json && existsSync(join(base, convertedRel));
      const file = converted ? convertedRel : `${folder}/${name}`, path = join(base, file);
      let problems;
      if (json || converted) {
        problems = checkOne(root, kind, path);
        if (converted) {
          const missing = (report.converted.find((c) => c.file === `${folder}/${name}`)?.missing) ?? [];
          if (readFileSync(path, 'utf8').includes(MISSING)) problems.unshift(`Converted, but sections still to be completed: ${missing.join(', ') || 'some fields'}.`);
        }
      } else {
        const flagged = report.needsEdit.find((c) => c.file === `${folder}/${name}`);
        problems = [flagged ? `Needs edit: ${flagged.reason}` : 'Text draft: must be converted into the sheet sections before it can load.'];
      }
      items.push({ id, type: kind === 'cond' ? 'condition' : 'presentation', n,
        label: kind === 'cond' ? `C${n}` : `P${numbers[String(n)] ?? '?'}`,
        title: (kind === 'cond' ? condTitle : presTitle).get(n) ?? '(not in catalogue)',
        file, ready: problems.length === 0, problems, status: review[id]?.status ?? 'unreviewed' });
    }
  }
  const examReport = join(base, 'converted', 'exam', 'report.json');
  const split = existsSync(examReport) ? JSON.parse(readFileSync(examReport, 'utf8')).items : [];
  const splitSources = new Set(split.map((i) => i.source));
  for (const it of split) {
    const id = `exam-${it.id}`;
    items.push({ id, type: 'exam', n: 0, label: it.type.toUpperCase(), title: it.title, file: it.file, ready: it.problems.length === 0,
      problems: it.problems.map((p) => `Needs edit: ${p}`), status: review[id]?.status ?? 'unreviewed' });
  }
  for (const sub of list(join(base, 'exam'))) for (const name of list(join(base, 'exam', sub))) {
    if (splitSources.has(`exam/${sub}/${name}`)) continue;
    const id = `exam-${sub}-${name}`;
    items.push({ id, type: 'exam', n: 0, label: sub.toUpperCase(), title: `Chat reply ${name.replace(/\D/g, '')}`,
      file: `exam/${sub}/${name}`, ready: false, problems: ['Must be split into single questions in exam bank format before it can load.'],
      status: review[id]?.status ?? 'unreviewed' });
  }
  const manual = 'illustrated-procedures';
  if (existsSync(join(base, manual, 'README.md'))) {
    const addManualItem = (name, title, problem) => {
      const file = `${manual}/${name}`;
      if (!existsSync(join(base, file))) return;
      const id = `procedure-${name}`;
      items.push({ id, type: 'procedure', n: 0, label: 'Procedures', title, file, ready: false,
        problems: [problem], status: review[id]?.status ?? 'unreviewed' });
    };
    addManualItem('volume-1-mapping.md', 'Illustrated manual topic mapping', 'Check the proposed GP Atlas catalogue matches.');
    addManualItem('Clinical_Procedures.md', 'Supplementary clinical procedures', 'Review the Australian clinical content and prepare procedure pages.');
    addManualItem('GP_Atlas_Part4_Review_Build.zip', 'GP Atlas Part 4 review package', 'Compare the proposed pages with existing GP Atlas content.');
    for (const name of list(join(base, manual, 'Available_drafts'))) {
      addManualItem(`Available_drafts/${name}`, name, 'Check the source chapter numbering and clinically review the draft.');
    }
    for (const name of list(join(base, manual, 'Unverified_illustrations'))) {
      addManualItem(`Unverified_illustrations/${name}`, name, 'Verify the clinical illustration and identify its GP Atlas procedure.');
    }
  }
  return items;
}

const UNIT = { id: 'recovered', topic: 'Recovered chat questions', source: 'Owner-approved questions recovered from chat drafts' };
/** Append approved exam items to the recovered unit only; other units are never touched and existing IDs are kept. */
function loadExams(root, exams, write) {
  const unitPath = resolve(root, 'public/exam/recovered.json'), indexPath = resolve(root, 'public/exam/index.json');
  const unit = existsSync(unitPath) ? JSON.parse(readFileSync(unitPath, 'utf8')) : { ...UNIT, kfp: [], mcq: [], cce: [], emq: [] };
  let added = 0;
  for (const i of exams) {
    const type = i.file.split('/')[2], item = JSON.parse(readFileSync(resolve(root, DRAFTS, i.file), 'utf8'));
    if (unit[type].some((x) => x.id === item.id)) continue;
    unit[type].push(item); added++;
  }
  if (write && added) {
    writeFileSync(unitPath, JSON.stringify(unit, null, 1));
    const index = JSON.parse(readFileSync(indexPath, 'utf8'));
    if (!index.units.some((u) => u.id === UNIT.id)) { index.units.push(UNIT); writeFileSync(indexPath, JSON.stringify(index, null, 1)); }
  }
  return added;
}

/** Load only approved, importer-valid items; nothing unapproved or existing is ever written. */
export function loadApproved(root, { write = false } = {}) {
  const queue = buildQueue(root).filter((i) => i.status === 'approved');
  const loadable = queue.filter((i) => i.ready), blocked = queue.filter((i) => !i.ready);
  let written = 0;
  for (const kind of ['condition', 'presentation']) {
    const batch = loadable.filter((i) => i.type === kind);
    if (!batch.length) continue;
    const dir = mkdtempSync(join(tmpdir(), 'load-'));
    try {
      for (const i of batch) copyFileSync(resolve(root, DRAFTS, i.file), join(dir, i.file.split('/').pop()));
      const report = kind === 'condition' ? inspectConditionImport(root, dir) : inspectImport(root, dir);
      if (report.errors.length) throw new Error(JSON.stringify(report.errors));
      if (write) written += kind === 'condition' ? applyConditionImport(root, report) : applyImport(root, report);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }
  if (write && written) syncSheetAssets(root);
  const exams = loadable.filter((i) => i.type === 'exam');
  if (exams.length) written += loadExams(root, exams, write);
  return { loadable: loadable.map((i) => i.label), blocked: blocked.map((i) => ({ label: i.label, problems: i.problems })), written };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const write = process.argv.includes('--write');
  const r = loadApproved(process.cwd(), { write });
  console.log(JSON.stringify({ mode: write ? 'write' : 'dry-run', ...r }, null, 2));
}
