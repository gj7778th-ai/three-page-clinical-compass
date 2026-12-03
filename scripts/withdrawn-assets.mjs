import { rmSync, existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** Static file(s) each withdrawable kind publishes, relative to the client output folder. */
export function withdrawnPaths(kind, key) {
  if (!/^[\w-]+$/.test(key)) return [];
  switch (kind) {
    case 'presentation': return [`data/pres/${key}.json`, `data/cardio/${key}.json`];
    case 'pathway': return [`pathways/${key}.html`];
    case 'exam': case 'history': return [`exam-modules/${key}.html`];
    case 'guide': return key.startsWith('ecg-') ? [`ecg/${key.slice(4)}.json`] : [`chat-guides/${key}.html`];
    default: return [];
  }
}

function env(name) {
  if (process.env[name]) return process.env[name];
  try { return readFileSync('.env', 'utf8').match(new RegExp(`^${name}="?([^"\\n]+)`, 'm'))?.[1]; } catch { return undefined; }
}

/** Build-time: pages the owner withdrew are left out of the published static files, so their addresses return 404. */
export function withdrawnAssetsPlugin() {
  return {
    name: 'gp-atlas-withdrawn-assets',
    apply: 'build',
    async writeBundle(options) {
      if (this.environment && this.environment.name !== 'client') return;
      const url = env('VITE_SUPABASE_URL'), key = env('VITE_SUPABASE_PUBLISHABLE_KEY');
      if (!url || !key || !options.dir) return;
      const res = await fetch(`${url}/rest/v1/content_overrides?select=kind,key&deleted=eq.true`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
      if (!res.ok) throw new Error(`Cannot read withdrawn pages (${res.status}); refusing to publish them.`);
      let removed = 0;
      for (const row of await res.json())
        for (const p of withdrawnPaths(row.kind, row.key)) {
          const file = resolve(options.dir, p);
          if (existsSync(file)) { rmSync(file); removed++; }
        }
      if (removed) console.log(`withdrawn pages left out of the build: ${removed}`);
    },
  };
}
