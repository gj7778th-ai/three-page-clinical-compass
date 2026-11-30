// Lists catalogue presentations that have no sheet in src/data/pres or src/data/cardio.
// Recovered chat drafts (drafts/chat-extracts/converted/pres) are listed first so their words are reused.
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function buildWorklist(root = process.cwd()) {
  const catalogue = JSON.parse(readFileSync(resolve(root, 'src/data/catalogue.json'), 'utf8'));
  const numbers = JSON.parse(readFileSync(resolve(root, 'src/data/presentation-numbers.json'), 'utf8'));
  const have = new Set();
  for (const folder of ['pres', 'cardio']) {
    const dir = resolve(root, 'src/data', folder);
    if (existsSync(dir)) for (const f of readdirSync(dir)) { const m = f.match(/^(\d+)\.json$/); if (m) have.add(Number(m[1])); }
  }
  const recoveredDir = resolve(root, 'drafts/chat-extracts/converted/pres');
  const recovered = new Set(existsSync(recoveredDir) ? readdirSync(recoveredDir).map((f) => Number(f.match(/^(\d+)\.json$/)?.[1])).filter(Boolean) : []);
  const items = catalogue
    .filter((c) => Number.isSafeInteger(numbers[String(c.n)]) && !have.has(c.n))
    .map((c) => ({ n: c.n, p: numbers[String(c.n)], title: c.t, chapter: c.s ?? '', recovered: recovered.has(c.n) }));
  // drafts/ai-generated/priority.json: catalogue numbers to write first (owner: "guide only" chapters, 30 Nov 2026).
  const pf = resolve(root, 'drafts/ai-generated/priority.json');
  const pri = new Set(existsSync(pf) ? JSON.parse(readFileSync(pf, 'utf8')) : []);
  items.sort((a, b) => Number(pri.has(b.n)) - Number(pri.has(a.n)) || Number(b.recovered) - Number(a.recovered) || a.chapter.localeCompare(b.chapter) || a.n - b.n);
  return items;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const items = buildWorklist();
  mkdirSync('drafts/ai-generated', { recursive: true });
  writeFileSync('drafts/ai-generated/worklist.json', JSON.stringify(items, null, 1));
  console.log(JSON.stringify({ missing: items.length, recovered: items.filter((i) => i.recovered).length }));
}
