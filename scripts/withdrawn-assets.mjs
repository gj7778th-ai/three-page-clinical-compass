import { rmSync, existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** Static file(s) each withdrawable kind publishes, relative to the client output folder. */
export function withdrawnPaths(kind, key, refFiles = loadRefFiles()) {
  if (kind === 'guide' && /^care-plan:[\w-]+$/.test(key)) return [`care-plans/${key.slice(10)}.html`];
  if (!/^[\w-]+$/.test(key)) return [];
  switch (kind) {
    case 'presentation': return [`data/pres/${key}.json`, `data/cardio/${key}.json`];
    case 'pathway': return [`pathways/${key}.html`];
    case 'exam': case 'history': return [`exam-modules/${key}.html`];
    case 'guide': return key.startsWith('ecg-') ? [`ecg/${key.slice(4)}.json`] : [`chat-guides/${key}.html`];
    case 'reference': return refFiles[key] ? [`refs/${refFiles[key]}`] : [];
    default: return [];
  }
}

function loadRefFiles() {
  try { return JSON.parse(readFileSync('src/data/refs/ref-files.json', 'utf8')); } catch { return {}; }
}

function env(name) {
  if (process.env[name]) return process.env[name];
  try { return readFileSync('.env', 'utf8').match(new RegExp(`^${name}="?([^"\\n]+)`, 'm'))?.[1]; } catch { return undefined; }
}

/** Replaces each withdrawn GP aid's entry with a content-free stub (same slug and title, so G numbers stay). */
export function stripWithdrawnAids(code, slugs) {
  for (const slug of slugs) {
    if (!/^[\w-]+$/.test(slug)) continue;
    const re = new RegExp(`^  (mk\\()?\\{ slug: "${slug}",[\\s\\S]*?(?=^  (?:mk\\()?\\{ slug: |^\\];)`, 'm');
    code = code.replace(re, (entry) => {
      const title = entry.match(/title: ("(?:[^"\\]|\\.)*")/)?.[1] ?? '"Withdrawn"';
      const topic = entry.match(/topic: ("(?:[^"\\]|\\.)*")/)?.[1] ?? '""';
      return `  { slug: "${slug}", topic: ${topic}, title: ${title}, what: "This aid has been withdrawn.", how: [], pitfalls: [], refs: [], withdrawn: true } as unknown as Aid,\n`;
    });
  }
  return code;
}

async function fetchWithdrawn() {
  const url = env('VITE_SUPABASE_URL'), key = env('VITE_SUPABASE_PUBLISHABLE_KEY');
  if (!url || !key) return null;
  // Removed pages are listed by a database function that returns kind and key only; their saved text is not readable here.
  const res = await fetch(`${url}/rest/v1/rpc/withdrawn_overrides`, { method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: '{}' });
  if (!res.ok) throw new Error(`Cannot read withdrawn pages (${res.status}); refusing to publish them.`);
  return res.json();
}

/** Build-time: pages the owner withdrew are left out of the published static files, so their addresses return 404. */
export function withdrawnAssetsPlugin() {
  let rows = null;
  return {
    name: 'gp-atlas-withdrawn-assets',
    apply: 'build',
    async buildStart() { if (!rows) rows = (await fetchWithdrawn()) ?? []; },
    transform(code, id) {
      if (!rows?.length || !/src[\\/]lib[\\/](gpAids|ebmAids)\.ts$/.test(id)) return null;
      const slugs = rows.filter((r) => r.kind === 'gp-aid').map((r) => r.key);
      return slugs.length ? { code: stripWithdrawnAids(code, slugs), map: null } : null;
    },
    async writeBundle(options) {
      if (this.environment && this.environment.name !== 'client') return;
      if (!options.dir) return;
      if (!rows) rows = (await fetchWithdrawn()) ?? [];
      let removed = 0;
      for (const row of rows)
        for (const p of withdrawnPaths(row.kind, row.key)) {
          const file = resolve(options.dir, p);
          if (existsSync(file)) { rmSync(file); removed++; }
        }
      if (removed) console.log(`withdrawn pages left out of the build: ${removed}`);
    },
  };
}
