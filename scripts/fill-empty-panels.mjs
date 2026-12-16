// DEVELOPMENT ONLY. Fills panels that are empty ([], {}, "" or null) on existing presentation sheets.
// Never touches a panel that already has content; filled keys are recorded in aiDrafted[] and the sheet
// is marked "AI-drafted, unreviewed" (owner plan 2 Dec 2026). Usage: bun scripts/fill-empty-panels.mjs [--limit N] [--dry]
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { generateResponse, PaymentRequiredError, PermissionDeniedError } from '@lovable.dev/ai-gateway';
import { MODEL } from './generate-presentations.mjs';
import { syncSheetAssets } from './sheet-assets.mjs';

export const FILL_KEYS = ['drugSexHistory', 'interactionAlerts', 'notToBeMissed', 'specialPopulations', 'takeHome', 'chronicPrevention', 'procedures', 'drugs', 'riskTool', 'homeRemedies'];
const BRANDS = /\b(Panadol|Nurofen|Ventolin|Lipitor|Crestor|Zoloft|Lexapro|Endone|OxyContin|Valium|Xanax|Augmentin|Keflex|Voltaren|Celebrex|Lyrica|Eliquis|Xarelto|Lasix|Nexium|Seroquel|Tramal)\b/;
export const isEmpty = (v) => v === null || v === '' || (Array.isArray(v) && !v.length) || (v && typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length);
export const emptyKeys = (s) => FILL_KEYS.filter((k) => k in s && isEmpty(s[k]));

/** Merges only into empty keys; returns keys filled. */
export function mergeFill(sheet, patch) {
  const filled = [];
  for (const k of emptyKeys(sheet)) {
    const v = patch[k];
    if (isEmpty(v) || Array.isArray(v) !== Array.isArray(FILL_SHAPES[k])) continue;
    if (BRANDS.test(JSON.stringify(v))) continue;
    sheet[k] = v; filled.push(k);
  }
  if (filled.length) { sheet.aiDrafted = [...new Set([...(sheet.aiDrafted ?? []), ...filled])]; sheet.review = 'AI-drafted, unreviewed'; }
  return filled;
}

const ex = JSON.parse(readFileSync(resolve('src/data/pres/0001.json'), 'utf8'));
const FILL_SHAPES = Object.fromEntries(FILL_KEYS.map((k) => [k, ex[k]]));
const textOf = (r) => (r.output ?? []).flatMap((o) => o.content ?? []).filter((c) => c.type === 'output_text').map((c) => c.text).join('');

async function fillOne(sheet, keys) {
  const shapes = Object.fromEntries(keys.map((k) => [k, FILL_SHAPES[k]]));
  const r = await generateResponse({
    model: MODEL,
    instructions: `You complete missing panels of an Australian GP presentation sheet. Return JSON with exactly the requested keys, each in the same shape as the example. Be detailed and accurate. Medicines: list ALL classes and agents, generic names only (no trade names except vaccines), adult/child/pregnancy doses. notToBeMissed: every critical cause. For administrative, ethical or mental health topics, use statutory, capacity, MSE and risk frameworks; procedures may list relevant processes. If a panel is genuinely not clinically applicable (e.g. no medicines are indicated), return an empty value for it rather than inventing content. Output JSON only.`,
    input: [{ role: 'user', content: `Return JSON. Presentation: "${sheet.presentation ?? sheet.title}".\nExisting sheet (for context):\n${JSON.stringify(sheet).slice(0, 14000)}\n\nWrite these keys, matching these example shapes:\n${JSON.stringify(shapes)}` }],
    text: { format: { type: 'json_object' } },
  });
  return JSON.parse(textOf(r));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const a = process.argv, limit = a.includes('--limit') ? Number(a[a.indexOf('--limit') + 1]) : Infinity, dry = a.includes('--dry'), only = a.includes('--only') ? a[a.indexOf('--only') + 1].split(',') : null;
  const dir = resolve('src/data/pres');
  const todo = readdirSync(dir).filter((f) => /^\d+\.json$/.test(f)).map((f) => ({ f, s: JSON.parse(readFileSync(resolve(dir, f), 'utf8')) })).filter((x) => emptyKeys(x.s).length).filter((x) => !only || only.includes(String(Number(x.f.slice(0, -5))))).slice(0, limit);
  console.log(`sheets with empty panels: ${todo.length}`);
  if (dry) { for (const x of todo) console.log(x.f, emptyKeys(x.s).join(',')); process.exit(0); }
  let ok = 0; const fail = [];
  const work = async (x) => {
    try {
      const keys = emptyKeys(x.s), patch = await fillOne(x.s, keys), filled = mergeFill(x.s, patch);
      if (filled.length) { writeFileSync(resolve(dir, x.f), JSON.stringify(x.s, null, 1)); ok++; }
      console.log(x.f, 'filled', filled.join(','), 'left', emptyKeys(x.s).join(','));
    } catch (e) { if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) throw e; fail.push(x.f); console.log(x.f, 'failed', e.message); }
  };
  for (let i = 0; i < todo.length; i += 4) await Promise.all(todo.slice(i, i + 4).map(work));
  syncSheetAssets(process.cwd());
  console.log(JSON.stringify({ filled: ok, failed: fail }));
}
