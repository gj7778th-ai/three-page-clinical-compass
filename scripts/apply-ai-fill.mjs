// Apply AI-drafted section fills (owner decision 28 Nov 2026) to converted drafts.
// Only fields still holding the "To be completed" marker are replaced; draft wording is never touched.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { MISSING } from './convert-chat-drafts.mjs';

export const REVIEW = 'AI-drafted, unreviewed';
const has = (v) => JSON.stringify(v ?? null).includes(MISSING);

/** fills: { "<pres|cond>/<NNNN>": { field: value } } → { applied, refused } */
export function applyFills(root, fills) {
  const applied = [], refused = [];
  for (const [key, patch] of Object.entries(fills)) {
    const path = resolve(root, 'drafts/chat-extracts/converted', `${key}.json`);
    if (!existsSync(path)) { refused.push({ key, reason: 'No converted sheet.' }); continue; }
    const sheet = JSON.parse(readFileSync(path, 'utf8')), done = new Set(sheet.aiDrafted ?? []);
    for (const [field, value] of Object.entries(patch)) {
      const [a, b] = field.split('.');
      const target = b ? sheet[a] : sheet, k = b ?? a;
      if (target && has(target[k])) { target[k] = value; done.add(field); }
      else refused.push({ key, field, reason: 'Field has draft content; left unchanged.' });
    }
    sheet.aiDrafted = [...done];
    sheet.review = REVIEW;
    writeFileSync(path, JSON.stringify(sheet, null, 1));
    applied.push({ key, fields: [...done], stillMissing: has(sheet) });
  }
  return { applied, refused };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const r = applyFills(process.cwd(), JSON.parse(readFileSync(process.argv[2], 'utf8')));
  console.log(JSON.stringify(r, null, 1));
}
