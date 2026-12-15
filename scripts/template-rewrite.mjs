// DEVELOPMENT ONLY. Adds owner Template A/B/C fields (13 Dec 2026, docs/consultation-template-rules.md) to existing sheets.
// Writes only the new key `template`; existing words are never changed. Backups in drafts/ai-generated/enrich-backup.
// Usage: bun scripts/template-rewrite.mjs <id> [id...]
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generateResponse } from '@lovable.dev/ai-gateway';
import { MODEL } from './generate-presentations.mjs';
import { syncSheetAssets } from './sheet-assets.mjs';
import { AGE_SEX_RULE, mergeAgeSex, hasAgeSex, validAgeSex } from './age-sex-variants.mjs';

const BRANDS = /\b(panadol|nurofen|voltaren|ventolin|augmentin|keflex|lipitor|nexium|somac|endone|valium|xarelto|eliquis|clexane|cardizem|ural|hiprex)\b/i;
const A = `Step 11 decision matrix (owner standard): five tiers A common/likely, B uncommon but important, C rare/very rare, D not to be missed, E masquerades/atypical; include clinically relevant categories without a forced count; keep the conditions already on the sheet and add missing ones. Each row only about its own condition: discriminating cardinal features and clues (not generic), tests WITH the expected positive finding (or "Clinical diagnosis – no routine investigations required"), condition-specific brief management with generic drug names and doses, and disposition and follow-up (GP review interval / refer to specialty with urgency / ED). Template A (clinical). Return JSON {"template":"A","questionLinks":[{"q","answers":[{"answer","pointsTo","why","nextQuestion","action"}]}],"investigationRationale":[{"test","why","positive","changes"}],"ddxRows":[{"tier":"common|uncommon|rare|mustNotMiss|masquerade","condition","features","discriminator","tests","expected","management","disposition"}],"medicines":[{"drug","dose","route","frequency","duration","adverse","contraindications","monitoring","source"}],"safetyNet":{"red":[],"amber":[],"green":[]},"pearls":[]}. Each ddx row only about its own condition. Include all relevant diagnoses; avoid arbitrary minimums or padding when clinically unjustified. Every row must have all five columns with specific content. ${AGE_SEX_RULE}`;
const B = `Template B (non-clinical/advisory). Return JSON {"template":"B","context":[{"step","ask"}],"issues":[{"issue","need","solution"}],"duties":[{"duty","detail","source"}],"sampleWording":[],"documents":[],"actions":[{"action","who","when"}],"switchToClinical":[]}. Also include "questionLinks":[{"q","answers":[{"answer","pointsTo","why","nextQuestion","action"}]}] for purpose, consent, authority, relevant decisions and escalation. Include "decisionRows":[{"tier":"common|uncommon|rare|mustNotMiss|masquerade","condition","features","tests","expected","management","disposition"}] where the condition is the professional issue, tests means verification, expected means finding, and management means action. No routine clinical examination, pathology, disease differential or medicine.`;
const C = `Template C (mixed). Return both: {"template":"C", ...all Template A keys..., ...Template B keys issues, duties, documents, actions}.`;
const RULES = (t) => `You add owner-template fields to an existing Australian GP presentation sheet. ${t === 'A' ? A : t === 'B' ? B : C}
Rules: Australian sources first (RACGP, AJGP, Therapeutic Guidelines, AMH, Services Australia, state law); generic names only; never invent doses, criteria or references — if unsure leave the field out; topic-specific only; concise. Always also include "historyQuestions":[{"area","q","why"}] — 10-16 detailed questions specific to this presentation (onset/course, character, triggers, associated features, red flags, impact, relevant exposures), each with a short why; for Template B ask about the request, context and needs, not symptoms. Output JSON only.`;
const textOf = (r) => (r.output ?? []).flatMap((o) => o.content ?? []).filter((c) => c.type === 'output_text').map((c) => c.text).join('');

export function checkTemplate(t, title) {
  const p = [];
  if (!Array.isArray(t.historyQuestions) || !t.historyQuestions.length || t.historyQuestions.some(h => !h.area?.trim() || !h.q?.trim() || !h.why?.trim())) p.push('missing tailored history questions');
  if (BRANDS.test(JSON.stringify(t))) p.push('brand name');
  if (t.template === 'B' && (t.ddxRows?.length || t.medicines?.length || t.investigationRationale?.length)) p.push('clinical sections on template B');
  if (['A','B','C'].includes(t.template)) {
    if (!Array.isArray(t.questionLinks) || !t.questionLinks.length || t.questionLinks.some(q => !q.q?.trim() || !Array.isArray(q.answers) || !q.answers.length || q.answers.some(a => !a.answer?.trim() || !a.pointsTo?.trim() || !a.why?.trim() || !(a.nextQuestion?.trim() || a.action?.trim())))) p.push('missing adaptive answer-linked question / next action');
    const matrix = t.template === 'B' ? t.decisionRows : t.ddxRows;
    if (!Array.isArray(matrix) || !matrix.length || matrix.some(r => ['condition','features','tests','expected','management','disposition'].some(k => typeof r[k] !== 'string' || !r[k].trim()) || !['common','uncommon','rare','mustNotMiss','masquerade'].includes(r.tier))) p.push('Step 11 requires complete individual rows');
  }
  // Never force fictitious diagnoses to fill a tier. The author must consider all five categories and include those relevant.
  if (t.template === 'C' && !t.issues?.length) p.push('no issues table');
  if (t.template === 'A' && !(t.safetyNet?.red?.length)) p.push('no red safety net');
  return p;
}

// One completeness rule for skipping and for the pre-write gate (codebase gotcha 1).
// TPL_PARTS=1: write the template in small separate calls (no truncation), then merge and check once.
const PARTS = {
  A: [['historyQuestions','questionLinks'], ['safetyNet'], ['ddxRows']],
  B: [['historyQuestions','questionLinks'], ['context','issues','decisionRows'], ['duties','sampleWording','documents','actions','switchToClinical']],
  C: [['historyQuestions','questionLinks'], ['safetyNet','issues'], ['ddxRows'], ['duties','documents','actions']],
};
const brief = (s) => JSON.stringify({ presentation: s.presentation, subtitle: s.subtitle, differentials: s.differentials, notToBeMissed: s.notToBeMissed, masquerades: s.masquerades, redFlags: s.redFlags, pathway: s.pathway, referral: s.referral, objectives: s.objectives });
async function writeParts(sheet, tpl) {
  const t = { template: tpl };
  for (const keys of PARTS[tpl]) {
    let ok = false;
    for (let a = 0; a < 2 && !ok; a++) {
      try { const r = await generateResponse({ model: process.env.TPL_MODEL || MODEL, instructions: RULES(tpl) + ` THIS CALL: return ONLY the keys ${keys.join(', ')}.`, text: { format: { type: 'json_object' } }, max_output_tokens: 32000, reasoning: { effort: 'low' },
        input: [{ role: 'user', content: `Return JSON. SHEET SUMMARY:\n${brief(sheet)}` }] });
        if (r.status === 'incomplete') console.error('incomplete', JSON.stringify(r.incomplete_details)); const o = JSON.parse(textOf(r)); for (const k of keys) if (o[k] !== undefined) t[k] = o[k]; ok = true; } catch (e) { if (/payment|402/i.test(e.message)) throw e; console.error('part err', keys[0], String(e.message).slice(0,200)); }
    }
    if (!ok) throw new Error('part failed: ' + keys.join(','));
  }
  return t;
}
export function isComplete(t, title) { return !!(t && t.template && Array.isArray(t.historyQuestions) && t.historyQuestions.length && !checkTemplate(t, title).length); }

export async function rewriteOne(root, id, tpl) {
  const file = resolve(root, 'src/data/pres', `${String(id).padStart(4, '0')}.json`);
  const sheet = JSON.parse(readFileSync(file, 'utf8'));
  if (process.env.TPL_VARIANTS) {
    if (tpl !== 'A' || hasAgeSex(sheet)) return { id, skipped: 'variants n/a' };
    const rv = await generateResponse({ model: MODEL, instructions: `Australian GP reference editor. ${AGE_SEX_RULE} Return JSON {"ageSexVariants":[...]}.`, text: { format: { type: 'json_object' } },
      input: [{ role: 'user', content: `Return JSON. SHEET: ${JSON.stringify({ presentation: sheet.presentation, differentials: sheet.differentials, notToBeMissed: sheet.notToBeMissed, variantDdx: sheet.variantDdx })}` }] });
    const rows = validAgeSex(JSON.parse(textOf(rv)).ageSexVariants); if (BRANDS.test(JSON.stringify(rows))) return { id, held: ['brand name'] };
    mkdirSync(process.env.TPL_OUT, { recursive: true }); writeFileSync(resolve(process.env.TPL_OUT, `${String(id).padStart(4, '0')}.json`), JSON.stringify({ ageSexVariants: rows })); return { id, ok: 'variants', n: rows.length };
  }
  if (isComplete(sheet.template, sheet.presentation) && !process.env.FORCE) return { id, skipped: 'has template' };
  let t;
  if (process.env.TPL_PARTS) t = await writeParts(sheet, tpl);
  else { const r = await generateResponse({ model: MODEL, instructions: RULES(tpl), text: { format: { type: 'json_object' } }, max_output_tokens: 32000,
    input: [{ role: 'user', content: `Return JSON. EXISTING SHEET:\n${JSON.stringify(sheet)}` }] });
  t = JSON.parse(textOf(r)); t.template = tpl; }
  const held = checkTemplate(t, sheet.presentation); if (held.length) return { id, held };
  const bk = process.env.TPL_OUT || process.env.TPL_NOBACKUP ? null : resolve(root, 'drafts/ai-generated/enrich-backup');
  if (bk) { mkdirSync(bk, { recursive: true });
  const bkFile = resolve(bk, `${String(id).padStart(4, '0')}.json`); if (!existsSync(bkFile)) copyFileSync(file, bkFile); }
  sheet.template = { ...sheet.template, ...t }; sheet.aiDrafted = sheet.aiDrafted?.includes('*') ? sheet.aiDrafted : [...new Set([...(sheet.aiDrafted ?? []), 'template'])];
  if (process.env.TPL_OUT) { mkdirSync(process.env.TPL_OUT, { recursive: true }); writeFileSync(resolve(process.env.TPL_OUT, `${String(id).padStart(4, '0')}.json`), JSON.stringify(sheet.template)); return { id, ok: tpl }; }
  if (tpl === 'A') sheet.variantDdx = mergeAgeSex(sheet.variantDdx, t.ageSexVariants, false);
  writeFileSync(file, JSON.stringify(sheet, null, 1) + '\n');
  return { id, ok: tpl };
}

if (import.meta.main) {
  const root = process.cwd(); let jobs = process.argv.slice(2);
  if (jobs[0] === '--all') jobs = (await import('node:fs')).readdirSync(resolve(root, 'src/data/pres')).filter((f) => /^\d+\.json$/.test(f)).map((f) => String(Number(f.slice(0, -5)))).filter((id) => !(process.env.TPL_OUT && existsSync(resolve(process.env.TPL_OUT, `${id.padStart(4, '0')}.json`))))
    .filter((id) => ![997,1062,1216,1217,1225,1227,1388,1688,2657,2762,2764,2960].includes(Number(id))) // owner: keep original (src/lib/keepOriginal.ts)
    .filter((id) => { try { const sh = JSON.parse(readFileSync(resolve(root, 'src/data/pres', `${id.padStart(4, '0')}.json`), 'utf8')); if (process.env.TPL_NEW_ONLY && sh.template?.historyQuestions?.length) return false; if (process.env.TPL_VARIANTS) return sh.template?.template === 'A' && !hasAgeSex(sh); return !isComplete(sh.template, sh.presentation); } catch { return false; } });
  if (jobs.length > 1) { try { const pr = JSON.parse(readFileSync(resolve(root, 'drafts/ai-generated/priority.json'), 'utf8')).map(String); jobs.sort((x, y) => ((pr.indexOf(x) + 1 || 1e9) - (pr.indexOf(y) + 1 || 1e9))); } catch {} }
  if (process.env.TPL_LIMIT) jobs = jobs.slice(0, Number(process.env.TPL_LIMIT));
  const { consultTemplate } = await import('../src/lib/nonClinical.ts');
  const res = [];
  for (let i = 0; i < jobs.length; i += 6) res.push(...await Promise.all(jobs.slice(i, i + 6).map(async (j) => {
    const id = Number(j); const s = JSON.parse(readFileSync(resolve(root, 'src/data/pres', `${String(id).padStart(4, '0')}.json`), 'utf8'));
    try { const r = await rewriteOne(root, id, consultTemplate(id, s.presentation)); console.error(JSON.stringify(r)); return r; } catch (e) { if (/payment|402/i.test(e.message)) { console.error('payment_required'); if (!process.env.TPL_OUT) syncSheetAssets(root); process.exit(3); } return { id, error: String(e.message).slice(0, 120) }; }
  })));
  if (!process.env.TPL_OUT) syncSheetAssets(root);
  console.log(JSON.stringify(res));
}
