// DEVELOPMENT ONLY. Merges AI-written patient leaflet drafts with the existing set into the offline app.
// The published app makes no AI calls: this only copies already-reviewed draft JSON into public/tools.
// Usage: bun scripts/build-patient-leaflets.mjs [--check]
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { resolve, join } from 'node:path';

const ROOT = process.cwd();
const APP_DIR = 'public/tools/patient-info';
const DRAFT_DIR = 'drafts/ai-generated/leaflets';
const BACKUP_DIR = 'drafts/chat-extracts/guides-backup';
export const FIELDS = ['system','problem','name','intro','symptoms','diagnosis','home','course','treatment','review','urgent','emergency','prevention','source'];

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Normalise one draft to the app's field order, dropping anything unusable. */
export function normalise(doc) {
  if (!doc || typeof doc !== 'object') return null;
  const out = {};
  for (const f of FIELDS) out[f] = String(doc[f] ?? '').trim();
  if (!out.system || !out.problem || !out.name || !out.intro || !out.source) return null;
  return out;
}

export function merge(existing, drafts, replace = []) {
  const byKey = new Map();
  for (const e of existing) { const n = normalise(e); if (n) byKey.set(`${n.system}|${n.name}`.toLowerCase(), n); }
  // Names listed for rewriting: a finished draft replaces the thin original once, then leaves the list.
  const wanted = new Set(replace.map((n) => String(n).toLowerCase()));
  const added = []; const replaced = [];
  for (const d of drafts) {
    const n = normalise(d.doc);
    if (!n) continue;
    const k = `${n.system}|${n.name}`.toLowerCase();
    if (byKey.has(k) && !wanted.has(n.name.toLowerCase())) continue; // existing wording wins; drafts never overwrite
    if (byKey.has(k)) replaced.push(n.name);
    byKey.set(k, n); added.push(k);
  }
  const order = [];
  for (const e of existing) { const n = normalise(e); if (n && !order.includes(n.system)) order.push(n.system); }
  for (const n of byKey.values()) if (!order.includes(n.system)) order.push(n.system);
  const list = [...byKey.values()].sort((a, b) =>
    (order.indexOf(a.system) - order.indexOf(b.system)) ||
    a.problem.localeCompare(b.problem) || a.name.localeCompare(b.name));
  return { list, added: added.length, replaced };
}

/** Rebuild the inline DATA array and the index count inside the offline app page. */
export function rewritePage(html, list) {
  const line = `const DATA=${JSON.stringify(list)};`;
  const start = html.indexOf('const DATA=[');
  if (start < 0) throw new Error('DATA array not found in app page');
  const end = html.indexOf('];', start);
  const before = html.slice(0, start), after = html.slice(end + 2);
  let out = before + line + after;
  // Multi-line bullet content needs pre-line rendering in the printed sheet.
  if (!out.includes('.sheet p{white-space:pre-line')) {
    out = out.replace('.sheet p{font-size:11pt', '.sheet p{white-space:pre-line;font-size:11pt');
    out = out.replace('.sheet p{font-size:10.5pt', '.sheet p{white-space:pre-line;font-size:10.5pt');
  }
  out = out.replace(/<span id="indexCount">\d+<\/span>/, `<span id="indexCount">${list.length}</span>`);
  return out;
}

export function build({ root = ROOT, check = false } = {}) {
  const jsonPath = resolve(root, APP_DIR, 'leaflets.json');
  const pagePath = resolve(root, APP_DIR, 'index.html');
  const existing = JSON.parse(readFileSync(jsonPath, 'utf8'));
  const dir = resolve(root, DRAFT_DIR);
  const drafts = existsSync(dir)
    ? readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => ({ file: f, doc: JSON.parse(readFileSync(join(dir, f), 'utf8')) }))
    : [];
  const replacePath = resolve(root, 'scripts', 'patient-leaflet-replace.json');
  const replace = existsSync(replacePath) ? JSON.parse(readFileSync(replacePath, 'utf8')) : [];
  const { list, added, replaced } = merge(existing, drafts, replace);
  if (!check && replaced.length) {
    const left = replace.filter((n) => !replaced.includes(n));
    writeFileSync(replacePath, JSON.stringify(left, null, 1) + '\n');
  }
  const html = readFileSync(pagePath, 'utf8');
  const next = rewritePage(html, list);
  if (check) return { count: list.length, added, changed: next !== html };
  if (next !== html && !existsSync(resolve(root, BACKUP_DIR, 'patient-info-index-before-leaflets.html'))) {
    mkdirSync(resolve(root, BACKUP_DIR), { recursive: true });
    copyFileSync(pagePath, resolve(root, BACKUP_DIR, 'patient-info-index-before-leaflets.html'));
  }
  writeFileSync(jsonPath, JSON.stringify(list, null, 1));
  writeFileSync(pagePath, next);
  return { count: list.length, added, changed: next !== html };
}

if (process.argv[1] && import.meta.url === new URL(`file://${resolve(process.argv[1])}`).href) {
  console.log(JSON.stringify(build({ check: process.argv.includes('--check') })));
}
