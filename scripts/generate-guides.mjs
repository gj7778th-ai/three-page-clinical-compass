// DEVELOPMENT ONLY. Writes full clinical guides and the 200 decision pathways as static HTML with the AI Gateway.
// Published app makes no AI calls; every page is shown "AI-drafted, unreviewed".
// Usage: bun scripts/generate-guides.mjs --pathways [--batch 10] [--max 200]   |   --guides [--only slug]
import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { generateResponse } from '@lovable.dev/ai-gateway';

const MODEL = 'openai/gpt-6.1-terra'; // owner asked for no Astra models
const BRANDS = /\b(Panadol|Nurofen|Ventolin|Lipitor|Crestor|Zoloft|Lexapro|Endone|OxyContin|Valium|Xanax|Augmentin|Keflex|Voltaren|Celebrex|Lyrica|Ozempic|Mounjaro|Wegovy|Saxenda|Duromine|Contrave|Xenical|Eliquis|Xarelto|Pradaxa|Lasix|Nexium|Somac|Seroquel|Zyprexa|Risperdal|Tramal|Targin|Palexia|Champix|Ritalin|Vyvanse|Concerta|Mirena|Implanon|Suboxone)\b/;
const COMMON = `Australian general practice desktop reference. Output one HTML fragment only (no <html>, <body>, <style>, <script>, no markdown fences).
Use <h2>, <h3>, <ul>/<li> dot points, <table> with <thead>, <strong> for key words, and <p class="warn"> for red flags.
Generic medicine names only (no trade names except vaccines), with adult, child and pregnancy doses where relevant, monitoring, interactions and PBS notes.
Cite mainly RACGP (Red Book, AJGP), Therapeutic Guidelines, AMH, Australian Immunisation Handbook, state guidelines; also NICE, SIGN, CFPC/CMAJ, WHO, GINA, GOLD, KDIGO, ESC as relevant. Real, citable titles only. Own words, no copying.
Include all synonyms and eponyms. Explicit time-bound safety-netting ("return within 24 hours if..."). Non-clinical and mental-health topics: use MSE, risk, capacity and statutory frameworks, not ABCDE.`;
const PATH_RULES = `${COMMON}
Write a step-by-step clinical decision pathway with these sections, each an <h2> with exactly these titles:
"Entry criteria", "Step 1A – Patient looks well (history first)", "Step 1B – Patient looks unwell (ABCDE first)", "Decision chart", "Branch questions", "Examination", "Investigations", "Actions and urgency", "Medicines", "Safety-netting", "References".
The Decision chart is an <ol class="flow"> of numbered decision steps, each "If ... → ..." with thresholds and scores. Investigations include normal ranges and cut-offs.`;
const GUIDE_RULES = `${COMMON}
Rewrite and expand the existing guide into a full guide. Keep every fact in it that is correct, fix errors, fill gaps. Sections (<h2>, these titles): "Overview", "Step-by-step algorithm", "Medicines" (tables listing ALL classes and agents), "Red flags", "Safety-netting", "References". Add further topic sections as needed between them.`;

const textOf = (r) => (r.output ?? []).flatMap((o) => o.content ?? []).filter((c) => c.type === 'output_text').map((c) => c.text).join('').replace(/^```html?\s*|```\s*$/g, '').trim();

export function checkPage(html, sections) {
  const p = [];
  for (const s of sections) if (!html.toLowerCase().includes(`<h2>${s.toLowerCase()}`) && !new RegExp(`<h2[^>]*>\\s*${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/–/g, '[–-]')}`, 'i').test(html)) p.push(`missing section ${s}`);
  const b = html.match(BRANDS); if (b) p.push(`brand name ${b[1]}`);
  if (/<script|<style|<iframe|on\w+=/i.test(html)) p.push('unsafe markup');
  if (html.length < 6000) p.push('too short');
  return p;
}
const PATH_SECTIONS = ['Entry criteria', 'Decision chart', 'Investigations', 'Actions and urgency', 'Safety-netting', 'References'];
const GUIDE_SECTIONS = ['Overview', 'Step-by-step algorithm', 'Medicines', 'Red flags', 'Safety-netting', 'References'];

async function write(instructions, content, sections, tries = 2) {
  let last = [];
  for (let i = 0; i < tries; i++) {
    const r = await generateResponse({ model: MODEL, instructions, input: [{ role: 'user', content: content + (last.length ? `\nFix these problems: ${last.join('; ')}` : '') }] });
    const html = textOf(r); last = checkPage(html, sections);
    if (!last.length) return { html };
  }
  return { problems: last };
}

async function pathways(batch, max) {
  const src = readFileSync('src/lib/pathways.ts', 'utf8');
  const list = JSON.parse(src.slice(src.indexOf('= [') + 2, src.lastIndexOf(']') + 1));
  const todo = list.filter((p) => !existsSync(`public/pathways/${p.slug}.html`)).slice(0, max);
  mkdirSync('public/pathways', { recursive: true });
  for (let i = 0; i < todo.length; i += batch) {
    await Promise.all(todo.slice(i, i + batch).map(async (p) => {
      try {
        const r = await write(PATH_RULES, `Pathway: "${p.title}" (system: ${p.system}). Catalogue brief: ${p.brief}`, PATH_SECTIONS);
        if (r.html) { writeFileSync(`public/pathways/${p.slug}.html`, r.html, { flag: 'wx' }); console.log('ok', p.n, p.slug); }
        else console.log('held', p.slug, r.problems.join('; '));
      } catch (e) { console.log('fail', p.slug, e.message); }
    }));
  }
}

async function guides(only) {
  const src = readFileSync('src/lib/chatGuides.ts', 'utf8');
  const slugs = [...src.matchAll(/slug: "([^"]+)"/g)].map((m) => m[1]).filter((s) => !['fps-stations', 'pathway-catalogue', 'clinical-pathways', 'fellowship-practice'].includes(s));
  const done = existsSync('drafts/ai-generated/guides-done.json') ? JSON.parse(readFileSync('drafts/ai-generated/guides-done.json', 'utf8')) : [];
  mkdirSync('drafts/chat-extracts/guides-backup', { recursive: true });
  await Promise.all(slugs.filter((s) => (only ? s === only : !done.includes(s))).map(async (s) => {
    const path = `public/chat-guides/${s}.html`, old = readFileSync(path, 'utf8');
    const title = src.match(new RegExp(`slug: "${s}", title: "([^"]+)"`))[1];
    try {
      const r = await write(GUIDE_RULES, `Guide: "${title}". Existing guide:\n${old.slice(0, 40000)}`, GUIDE_SECTIONS);
      if (!r.html) return console.log('held', s, r.problems.join('; '));
      if (r.html.length < old.length * 0.9) return console.log('held', s, 'shorter than original');
      const bak = `drafts/chat-extracts/guides-backup/${s}.html`; if (!existsSync(bak)) copyFileSync(path, bak);
      writeFileSync(path, r.html); done.push(s); writeFileSync('drafts/ai-generated/guides-done.json', JSON.stringify(done, null, 1)); console.log('ok', s);
    } catch (e) { console.log('fail', s, e.message); }
  }));
}

const a = process.argv, arg = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);
if (a.includes('--pathways')) await pathways(+arg('--batch', 10), +arg('--max', 200));
if (a.includes('--guides')) await guides(arg('--only', ''));
