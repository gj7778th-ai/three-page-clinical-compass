import { readdirSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';

/** Build-time only: preserve the authoring files, publish their bytes as static assets. */
export function syncSheetAssets(root = process.cwd()) {
  const manifest = { presentations: {}, conditions: {} };
  let count = 0;
  let bytes = 0;
  for (const [directory, kind] of [['cardio', 'presentations'], ['pres', 'presentations'], ['cond', 'conditions']]) {
    const source = resolve(root, 'src/data', directory);
    const output = resolve(root, 'public/data', directory);
    // Conditions (Part 5) are unfinished: never published as static files; they live in the private hidden-sheets bundle (scripts/upload-hidden-sheets.py).
    const hidden = directory === 'cond';
    if (!hidden) mkdirSync(output, { recursive: true });
    for (const file of readdirSync(source).sort()) {
      if (!/^\d+\.json$/.test(file)) continue;
      const text = readFileSync(resolve(source, file), 'utf8');
      JSON.parse(text); // Invalid files fail packaging rather than silently disappearing.
      const hash = createHash('sha256').update(text).digest('hex').slice(0, 16);
      manifest[kind][Number(file.slice(0, -5))] = hidden ? `hidden:${hash}` : `/data/${directory}/${file}?v=${hash}`;
      if (hidden) { count++; continue; }
      const destination = resolve(output, file);
      let current;
      try { current = readFileSync(destination, 'utf8'); } catch { /* New asset. */ }
      if (current !== text) writeFileSync(destination, text);
      count++;
      bytes += Buffer.byteLength(text);
    }
  }
  // Leave ample room below the platform's 50,000-file / 3 GiB publishing limits.
  if (count > 10000 || bytes > 1024 ** 3) throw new Error('Clinical static assets exceed the packaging budget.');
  const path = resolve(root, 'src/data/sheet-manifest.json');
  const text = JSON.stringify(manifest);
  let current;
  try { current = readFileSync(path, 'utf8'); } catch { /* First sync. */ }
  if (current !== text) writeFileSync(path, text);
  return { count, bytes };
}

export function sheetAssetsPlugin() {
  let root;
  return {
    name: 'gp-atlas-static-sheets',
    configResolved(config) { root = config.root; syncSheetAssets(root); },
    configureServer(server) {
      server.watcher.on('all', (_event, file) => {
        if (/[\\/]src[\\/]data[\\/](cardio|pres|cond)[\\/]\d+\.json$/.test(file)) syncSheetAssets(root);
      });
    },
  };
}