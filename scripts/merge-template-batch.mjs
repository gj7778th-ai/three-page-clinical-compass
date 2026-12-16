// Merge a finished template-rewrite batch (TPL_OUT dir) into src/data/pres, add-only: sets only the `template` key and aiDrafted.
// Usage: bun scripts/merge-template-batch.mjs <dir>
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { checkTemplate } from './template-rewrite.mjs';
import { mergeAgeSex } from './age-sex-variants.mjs';
const root = process.cwd(); const dir = process.argv[2]; let n = 0; const held = [];
for (const f of readdirSync(dir).filter((x) => /^\d{4}\.json$/.test(x))) {
  const file = resolve(root, 'src/data/pres', f); const sheet = JSON.parse(readFileSync(file, 'utf8'));
  const t = JSON.parse(readFileSync(resolve(dir, f), 'utf8'));
  if (t.ageSexVariants && !t.historyQuestions) { const v = mergeAgeSex(sheet.variantDdx, t.ageSexVariants, sheet.template?.template !== 'A'); if (v !== sheet.variantDdx) { sheet.variantDdx = v; writeFileSync(file, JSON.stringify(sheet, null, 1) + '\n'); n++; } continue; }
  if (!t.historyQuestions?.length || checkTemplate(t, sheet.presentation).filter((x) => !(process.env.TPL_LEGACY && /Step 11|expected results/.test(x))).length) { held.push(f); continue; }
  if (t.template === 'A') sheet.variantDdx = mergeAgeSex(sheet.variantDdx, t.ageSexVariants, false);
  sheet.template = t; sheet.aiDrafted = sheet.aiDrafted?.includes('*') ? sheet.aiDrafted : [...new Set([...(sheet.aiDrafted ?? []), 'template'])];
  writeFileSync(file, JSON.stringify(sheet, null, 1) + '\n'); n++;
}
console.log(JSON.stringify({ merged: n, held }));
