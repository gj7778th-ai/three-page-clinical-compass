// DEVELOPMENT ONLY. Append-only enrichment of existing presentation sheets with the Lovable AI Gateway.
// Existing text is never removed or rewritten: the model returns additions per array key, merged with de-duplication.
// Original sheets are backed up to drafts/ai-generated/enrich-backup; enriched keys are listed in aiDrafted[].
// Usage: bun scripts/enrich-presentations.mjs <catalogueId> "<brief>" [more id/brief pairs]
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { generateResponse } from '@lovable.dev/ai-gateway';
import { MODEL, checkSheet } from './generate-presentations.mjs';
import { syncSheetAssets } from './sheet-assets.mjs';

const KEYS = ['objectives', 'discriminators', 'riskFactors', 'examination', 'investigations', 'pathway', 'conditionMgmt',
  'chronicPrevention', 'drugs', 'interactionAlerts', 'specialPopulations', 'patientEducation', 'followUp', 'referral',
  'takeHome', 'safetyNet', 'references', 'masquerades', 'notToBeMissed'];
const DDX = ['common', 'lessCommon', 'rare'];
const key = (v) => JSON.stringify(v).toLowerCase().replace(/[^a-z0-9]+/g, '');

/** Pure merge: appends new items only; returns [sheet, keysChanged]. Existing items keep their exact content and order. */
export function mergeAdditions(sheet, add) {
  const out = structuredClone(sheet), changed = [];
  const append = (target, items, name) => {
    if (!Array.isArray(items) || !items.length) return target;
    const arr = Array.isArray(target) ? target : [];
    if (arr.length && items.some((i) => typeof i !== typeof arr[0])) return arr; // shape must match existing rows
    const seen = new Set(arr.map(key)); let n = 0;
    for (const i of items) if (i && !seen.has(key(i))) { arr.push(i); seen.add(key(i)); n++; }
    if (n) changed.push(name);
    return arr;
  };
  for (const k of KEYS) if (add[k] !== undefined) out[k] = append(out[k], add[k], k);
  if (add.differentials) { out.differentials ??= {}; for (const k of DDX) out.differentials[k] = append(out.differentials[k], add.differentials[k], `differentials.${k}`); }
  if (add.historyItems && out.history?.items) out.history.items = append(out.history.items, add.historyItems, 'history');
  return [out, changed];
}

const RULES = `You enrich an existing Australian general practice presentation sheet (JSON). Do NOT repeat or rewrite existing content.
Return JSON with ONLY new items to append, using these optional keys, each an array whose items exactly match the shape of the existing items under the same key:
${KEYS.join(', ')}, historyItems (same shape as history.items), differentials {common, lessCommon, rare}.
Rules: Australian sources first (RACGP, AJGP, Therapeutic Guidelines, AMH, Australian Immunisation Handbook, state law), generic medicine names only, never brand names (vaccines excepted), all medicine classes with adult/child/pregnancy doses, all causes incl. masquerades and not-to-be-missed with synonyms and eponyms, time-bound safety-netting, MBS GPCCMP 965/967 (never 721/723). Output JSON only.`;
const textOf = (r) => (r.output ?? []).flatMap((o) => o.content ?? []).filter((c) => c.type === 'output_text').map((c) => c.text).join('');

export async function enrichOne(root, id, brief) {
  const file = resolve(root, 'src/data/pres', `${String(id).padStart(4, '0')}.json`);
  const sheet = JSON.parse(readFileSync(file, 'utf8'));
  const r = await generateResponse({ model: MODEL, instructions: RULES, text: { format: { type: 'json_object' } },
    input: [{ role: 'user', content: `Return JSON. EXISTING SHEET:\n${JSON.stringify(sheet)}\n\nAdd what is missing for: ${brief}` }] });
  const [out, changed] = mergeAdditions(sheet, JSON.parse(textOf(r)));
  if (!changed.length) return { id, changed };
  out.review = 'AI-drafted, unreviewed';
  out.aiDrafted = sheet.aiDrafted?.includes('*') ? sheet.aiDrafted : [...new Set([...(sheet.aiDrafted ?? []), ...changed])];
  const problems = checkSheet({ ...out, history: { ...out.history, mnemonic: out.history?.mnemonic ?? 'SOCRATES' }, references: out.references }, { n: out.number })
    .filter((p) => !/SOCRATES|missing (gpDomains|masquerades|notToBeMissed|discriminators)/.test(p) || p.startsWith('brand'));
  if (problems.length) return { id, held: problems };
  const bk = resolve(root, 'drafts/ai-generated/enrich-backup'); mkdirSync(bk, { recursive: true });
  const bkFile = resolve(bk, `${String(id).padStart(4, '0')}.json`); if (!existsSync(bkFile)) copyFileSync(file, bkFile);
  writeFileSync(file, JSON.stringify(out, null, 1) + '\n');
  return { id, changed };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const a = process.argv.slice(2), root = process.cwd(), res = [];
  const jobs = []; for (let i = 0; i + 1 < a.length; i += 2) jobs.push([Number(a[i]), a[i + 1]]);
  res.push(...await Promise.all(jobs.map(([id, b]) => enrichOne(root, id, b).catch((e) => ({ id, error: e.message })))));
  syncSheetAssets(root);
  console.log(JSON.stringify(res));
}
