import { rmSync, existsSync, readdirSync, statSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';

/** Exam Studio folders whose question files are for subscribers, the owner and editors. */
const ROOTS = ['exam-studio', 'studio-original'];
/** The only files in those folders that stay public: counts, and station exhibit pictures with their register. */
const PUBLIC = /^(exam-studio\/index\.json|exam-studio\/college\/index\.json|studio-original\/index\.json|exam-studio\/exhibits\/.+)$/;

/** True for a path (relative to public/) that must never be served as a static file. */
export function isPrivateExamAsset(rel) {
  const p = String(rel).replace(/\\/g, '/').replace(/^\/+/, '');
  if (!ROOTS.some((r) => p === r || p.startsWith(`${r}/`))) return false;
  return !PUBLIC.test(p);
}

/** Every file under the exam folders of `base`, as paths relative to it. */
function examFiles(base) {
  const out = [];
  const walk = (rel) => {
    const abs = resolve(base, rel);
    if (!existsSync(abs)) return;
    for (const name of readdirSync(abs).sort()) {
      const child = join(rel, name).replace(/\\/g, '/');
      if (statSync(resolve(base, child)).isDirectory()) walk(child); else out.push(child);
    }
  };
  for (const r of ROOTS) walk(r);
  return out;
}

/** Copies the public parts (counts and exhibits) from exam-bank/ into public/, unchanged, and removes anything else
 *  found in public's exam folders. Returns the public paths. */
export function syncExamPublic(root = process.cwd()) {
  const bank = resolve(root, 'exam-bank'), pub = resolve(root, 'public');
  const open = examFiles(bank).filter((f) => !isPrivateExamAsset(f));
  for (const f of open) {
    const body = readFileSync(resolve(bank, f));
    const to = resolve(pub, f);
    let now; try { now = readFileSync(to); } catch { /* new file */ }
    if (!now || !now.equals(body)) { mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, body); }
  }
  for (const f of examFiles(pub)) if (!open.includes(f)) rmSync(resolve(pub, f));
  return open;
}

/** Every private exam file under a folder laid out like exam-bank/, as paths relative to it. */
export function privateExamFiles(base) {
  const out = [];
  const walk = (rel) => {
    const abs = resolve(base, rel);
    if (!existsSync(abs)) return;
    for (const name of readdirSync(abs).sort()) {
      const child = join(rel, name).replace(/\\/g, '/');
      if (statSync(resolve(base, child)).isDirectory()) walk(child);
      else if (isPrivateExamAsset(child)) out.push(child);
    }
  };
  for (const r of ROOTS) walk(r);
  return out;
}

/** Removes the private exam files from a built client folder; returns how many were removed. */
export function stripPrivateExamFiles(dir) {
  const files = privateExamFiles(dir);
  for (const f of files) rmSync(resolve(dir, f));
  return files.length;
}

/** Question files stay in exam-bank/exam-studio for the authoring scripts, but are never served: the dev server answers 404
 *  and the published build leaves them out. Subscribers receive them from the private exam-bank store (src/lib/examVault.*). */
export function examBankAssetsPlugin() {
  return {
    name: 'gp-atlas-exam-bank-assets',
    buildStart() { syncExamPublic(); },
    writeBundle(options) {
      if (this.environment && this.environment.name !== 'client') return;
      if (!options.dir) return;
      const removed = stripPrivateExamFiles(options.dir);
      if (removed) console.log(`subscriber exam files left out of the build: ${removed}`);
    },
    closeBundle() {
      // Belt and braces: public/ is copied after writeBundle in some build orders.
      for (const dir of ['dist/client', '.output/public']) if (existsSync(dir)) stripPrivateExamFiles(dir);
    },
  };
}
