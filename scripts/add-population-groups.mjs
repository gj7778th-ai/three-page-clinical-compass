// DEVELOPMENT ONLY (owner 12 Dec 2026): append missing age and population groups to specialPopulations, append-only.
// Usage: bun scripts/add-population-groups.mjs [--shard i/n] [--limit N]. Writes to /tmp/popgroups/<id>.json; --apply merges into src/data/pres.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { generateResponse } from '@lovable.dev/ai-gateway';
const OUT = '/tmp/popgroups', DIR = 'src/data/pres';
export const GROUPS = {
  'Neonates and infants': /neonat|infant|baby/i, 'Children': /child|paediatric/i, 'Adolescents': /adolesc|teen|young people/i,
  'Pregnancy and breastfeeding': /pregnan|breastfe|lactat/i, 'Older adults': /older|elderly|frail|aged/i,
  'Aboriginal and Torres Strait Islander peoples': /aboriginal|torres/i, 'Migrants, refugees and people needing interpreters': /migrant|refugee|interpreter|cald/i,
  'Rural and remote patients': /rural|remote/i, 'People with disability': /disabilit/i, 'LGBTIQ+ people': /lgbt|gender divers|trans(gender)?\b/i,
};
export const missing = (sheet) => { const s = JSON.stringify(sheet.specialPopulations ?? []); return Object.keys(GROUPS).filter((g) => !GROUPS[g].test(s)); };
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const textOf = (r) => r.output_text ?? (r.output ?? []).flatMap((o) => o.content ?? []).map((c) => c.text ?? '').join('');
if (process.argv.includes('--apply')) {
  let n = 0;
  for (const f of existsSync(OUT) ? readdirSync(OUT) : []) {
    const p = `${DIR}/${f}`; if (!existsSync(p)) continue;
    const sheet = JSON.parse(readFileSync(p, 'utf8')), add = JSON.parse(readFileSync(`${OUT}/${f}`, 'utf8'));
    const want = new Set(missing(sheet)); const rows = (add.rows ?? []).filter((r) => r && want.has(r.group) && typeof r.advice === 'string' && r.advice.length > 20);
    if (!rows.length) continue;
    sheet.specialPopulations = [...(sheet.specialPopulations ?? []), ...rows];
    sheet.aiDrafted = [...new Set([...(sheet.aiDrafted ?? []), 'specialPopulations'])];
    writeFileSync(p, JSON.stringify(sheet, null, 1) + (readFileSync(p, 'utf8').endsWith('\n') ? '\n' : '')); n++;
  }
  console.log(JSON.stringify({ applied: n })); process.exit(0);
}
mkdirSync(OUT, { recursive: true });
const [si, sn] = arg('--shard', '0/1').split('/').map(Number), LIMIT = Number(arg('--limit', 1e9));
const files = readdirSync(DIR).filter((f) => f.endsWith('.json')).sort().filter((_, i) => i % sn === si);
const todo = [];
for (const f of files) { if (existsSync(`${OUT}/${f}`)) continue; const s = JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8')); const m = missing(s); if (m.length) todo.push([f, s, m]); }
const RULES = `For an Australian GP presentation sheet, write one specialPopulations row for each requested group, only where clinically or practically relevant. Each row: {"group": <exact group name given>, "advice": <1-2 sentences, specific to this presentation: differences in causes, assessment, consent, dosing, red flags, access or cultural safety>}. Omit a group if it is genuinely not relevant. Generic medicine names only. Return JSON {"rows": [...]}.`;
let done = 0;
async function one([f, s, m]) {
  try {
    const r = await generateResponse({ model: 'openai/gpt-6.1-terra', instructions: RULES, input: [{ role: 'user', content: `Return JSON. Presentation: "${s.title ?? s.presentation}" (chapter ${s.chapter ?? ''}, category ${s.presentationCategory ?? 'A'}). Existing specialPopulations: ${JSON.stringify(s.specialPopulations ?? []).slice(0, 1500)}. Groups to add: ${m.join('; ')}.` }], text: { format: { type: 'json_object' } } });
    const j = JSON.parse(textOf(r)); writeFileSync(`${OUT}/${f}`, JSON.stringify(j)); done++;
  } catch (e) { console.log('fail', f, e?.code ?? e?.message); }
}
const q = todo.slice(0, LIMIT);
for (let i = 0; i < q.length; i += 8) await Promise.all(q.slice(i, i + 8).map(one));
console.log(JSON.stringify({ shard: si, todo: q.length, done }));
