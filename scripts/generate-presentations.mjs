// DEVELOPMENT ONLY. Writes missing presentation sheets with the Lovable AI Gateway, then checks and loads them.
// Owner decision 28-29 Nov 2026: AI-written sheets load marked review "AI-drafted, unreviewed"; the published app makes no AI calls.
// Usage: bun scripts/generate-presentations.mjs [--batch 10] [--load]
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, copyFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { generateResponse, GatewayError, PaymentRequiredError, PermissionDeniedError } from '@lovable.dev/ai-gateway';
import { buildWorklist } from './presentation-worklist.mjs';
import { inspectImport, applyImport } from './import-presentations.mjs';
import { syncSheetAssets } from './sheet-assets.mjs';
import { classifyPresentation, presentationModules } from '../src/lib/presentationClassification.ts';

export const MODEL = 'openai/gpt-6.1-terra'; // owner asked for no Astra models
const OUT = 'drafts/ai-generated/pres', HELD = 'drafts/ai-generated/held.json', REVIEW = 'drafts/ai-generated/review-points.json';
const BRANDS = /\b(Panadol|Nurofen|Ventolin|Lipitor|Crestor|Zoloft|Lexapro|Endone|OxyContin|Valium|Xanax|Augmentin|Keflex|Voltaren|Celebrex|Lyrica|Ozempic|Mounjaro|Wegovy|Saxenda|Duromine|Contrave|Xenical|Eliquis|Xarelto|Pradaxa|Lasix|Nexium|Somac|Seroquel|Zyprexa|Risperdal|Tramal|Targin|Palexia)\b/;

const RULES = `You write one Australian general practice presentation sheet as JSON for a desktop GP reference.
Use the JSON shape of the EXAMPLE (same keys and row fields), but leave irrelevant arrays empty; never fill them merely to satisfy the example.
Mandatory rules:
- Classify before writing: presentationCategory A (clinical), B (semi-clinical), C (non-clinical). Specify activatedModules and a presentation-specific completionChecklist. For B/C use substantive professionalSections [{title,items}] with purpose, targeted assessment, consent, practical decisions and documentation; examples, jurisdictional law and escalation where appropriate. Never simply relabel irrelevant clinical content.
- Clinical symptom history: SOCRATES only where appropriate, followed by discriminators and relevant systems review. B/C: clarify purpose and use targeted functional, ethical, legal or counselling questions, not automatic SOCRATES or full systems review.
- Stable patient: history first. Unstable: triage.abcde first. For administrative, ethical, paperwork or mental-health topics do NOT use ABCDE or disease templates: use statutory, capacity, MSE, risk and psychosocial frameworks in the triage and history rows instead.
- Clinical differentials where relevant: list ALL causes (common, lessCommon, rare) plus masquerades and notToBeMissed. Include all synonyms and eponyms. Do not invent disease lists for B/C.
- If medicine treatment is indicated, list ALL relevant classes and agents, generic names only (no trade names except vaccines), adult dose, child dose, pregnancy, IV where relevant, side effects, interactions, monitoring and PBS status. Otherwise drugs and conditionMgmt must be empty.
- Include relevant normal ranges, thresholds and classifications in investigations.
- gpDomains: health checks, GPCCMP (965/967) care plans, immunisation, screening, GP aids. Age-appropriate preventive, social and immunisation history; sensitive questions asked privately with permission and confidentiality limits; teach-back.
- safetyNet: explicit, time-bound ("return within 24 hours if...").
- references: Australian sources first (RACGP Red Book, AJGP, Therapeutic Guidelines, AMH, Australian Immunisation Handbook, state guidelines), then BMJ Best Practice, Geeky Medics, FPnotebook. Real, citable titles only.
- "reviewPoints": array of short items a clinician should double-check (doses, PBS, MBS items).
Output JSON only.\n` + readFileSync(resolve(process.cwd(), 'docs/presentation-authoring-rules.md'), 'utf8');

const textOf = (r) => (r.output ?? []).flatMap((o) => o.content ?? []).filter((c) => c.type === 'output_text').map((c) => c.text).join('');

/** Checks beyond the importer schema; returns problems (empty = pass). */
export function checkSheet(doc, item) {
  const p = [];
  if (doc.number !== item.n) p.push('number mismatch');
  const category = classifyPresentation({ ...doc, number: item.n });
  const modules = presentationModules({ ...doc, number: item.n });
  if (category === 'A') {
    if ((!doc.presentation || /pain|ache|discomfort/i.test(doc.presentation)) && !/SOCRATES/i.test(doc.history?.mnemonic ?? '')) p.push('history must start with SOCRATES');
    for (const k of ['discriminators', 'masquerades', 'notToBeMissed', 'gpDomains']) if (!doc[k] || (Array.isArray(doc[k]) && !doc[k].length)) p.push(`missing ${k}`);
  } else {
    if (!doc.professionalSections?.length) p.push('needs presentation-specific professional sections');
    if (!doc.completionChecklist?.length) p.push('needs presentation-specific completion checklist');
    for (const [field, module] of [['drugs', 'medicines'], ['conditionMgmt', 'medicines'], ['examination', 'examination'], ['investigations', 'investigations']]) if (doc[field]?.length && !modules.includes(module)) p.push(`${field} requires an explicitly activated ${module} module`);
    if (doc.triage?.abcde?.length && !modules.includes('triage')) p.push('ABCDE requires explicitly justified triage');
  }
  const brand = JSON.stringify(doc.drugs ?? '').match(BRANDS); if (brand) p.push(`brand name ${brand[1]}`);
  if (!(doc.references?.length >= 3)) p.push('needs at least 3 references');
  return p;
}

async function writeOne(item, example, root, extra = '') {
  const draftPath = resolve(root, 'drafts/chat-extracts/converted/pres', `${item.n}.json`);
  const draft = item.recovered && existsSync(draftPath) ? readFileSync(draftPath, 'utf8').slice(0, 20000) : '';
  const r = await generateResponse({
    model: MODEL,
    instructions: RULES,
    input: [{ role: 'user', content: `Return JSON. EXAMPLE:\n${example}\n\nWrite the sheet for catalogue number ${item.n} (display P${item.p}), presentation exactly "${item.title}", chapter "${item.chapter}". Set id "${item.n}", number ${item.n}, presentation "${item.title}".${draft ? `\nKeep the wording of this recovered draft where present and fill every gap:\n${draft}` : ''}${extra}` }],
    text: { format: { type: 'json_object' } },
  });
  const doc = JSON.parse(textOf(r));
  Object.assign(doc, { id: String(item.n), number: item.n, presentation: item.title, review: 'AI-drafted, unreviewed', aiDrafted: ['*'] });
  return doc;
}

// Run the import validator on this one sheet so its schema errors feed the retry instead of surfacing only at load time.
function importProblems(root, doc, item) {
  const dir = resolve(root, 'drafts/ai-generated/check-' + item.n); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${item.n}.json`), JSON.stringify(doc));
  try { return inspectImport(root, dir).errors.map((e) => String(e.error).slice(0, 600)); } finally { rmSync(dir, { recursive: true, force: true }); }
}

export async function runBatch({ root = process.cwd(), batch = 10, load = false, only = 0 } = {}) {
  mkdirSync(resolve(root, OUT), { recursive: true });
  const held = existsSync(HELD) ? JSON.parse(readFileSync(HELD, 'utf8')) : {};
  const review = existsSync(REVIEW) ? JSON.parse(readFileSync(REVIEW, 'utf8')) : {};
  const example = readFileSync(resolve(root, 'src/data/pres/0001.json'), 'utf8');
  const todo = buildWorklist(root).filter((i) => (!only || i.n === only) && !held[i.n] && !existsSync(resolve(root, OUT, `${i.n}.json`))).slice(0, batch);
  const done = [];
  for (const item of todo) {
    let doc, problems = [];
    for (let attempt = 0; attempt < 3; attempt++) {
      try { doc = await writeOne(item, example, root, attempt ? `\nFix these problems: ${problems.join('; ')}` : ''); }
      catch (e) {
        if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) throw e; // stop the whole run
        problems = [e instanceof GatewayError ? `gateway ${e.code}` : `bad JSON: ${e.message}`]; if (e instanceof GatewayError) break; continue;
      }
      problems = checkSheet(doc, item);
      if (!problems.length) problems = importProblems(root, doc, item);
      if (!problems.length) break;
    }
    if (problems.length) { held[item.n] = problems; continue; }
    review[item.n] = doc.reviewPoints ?? [];
    writeFileSync(resolve(root, OUT, `${item.n}.json`), JSON.stringify(doc, null, 1), { flag: 'wx' });
    done.push(item.n);
  }
  writeFileSync(HELD, JSON.stringify(held, null, 1)); writeFileSync(REVIEW, JSON.stringify(review, null, 1));
  let loaded = 0;
  if (load && done.length) {
    // Stage just this batch so one bad sheet cannot block earlier ones; importer re-validates and creates exclusively.
    const stage = resolve(root, 'drafts/ai-generated/stage'); rmSync(stage, { recursive: true, force: true }); mkdirSync(stage);
    for (const n of done) copyFileSync(resolve(root, OUT, `${n}.json`), join(stage, `${n}.json`));
    const rep = inspectImport(root, stage);
    for (const e of rep.errors) { held[Number(e.file.replace('.json', ''))] = [e.error]; rmSync(join(stage, e.file)); }
    if (rep.errors.length) writeFileSync(HELD, JSON.stringify(held, null, 1));
    const ok = inspectImport(root, stage);
    if (ok.accepted.length && !ok.errors.length) { loaded = applyImport(root, ok); syncSheetAssets(root); }
    rmSync(stage, { recursive: true, force: true });
  }
  return { written: done, loaded, held: todo.filter((i) => held[i.n]).map((i) => i.n), remaining: buildWorklist(root).length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const a = process.argv; const bi = a.indexOf('--batch');
  console.log(JSON.stringify(await runBatch({ batch: bi > 0 ? Number(a[bi + 1]) : 10, load: a.includes('--load'), only: a.includes('--only') ? Number(a[a.indexOf('--only') + 1]) : 0 })));
}
