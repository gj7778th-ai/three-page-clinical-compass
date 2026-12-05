// DEVELOPMENT ONLY. Writes brand-new clinical guides (exclusive create) into public/chat-guides; shown "AI-drafted, unreviewed".
// Usage: bun scripts/write-new-guides.mjs
import { existsSync, writeFileSync } from 'node:fs';
import { generateResponse } from '@lovable.dev/ai-gateway';
import { checkPage } from './generate-guides.mjs';
const MODEL = 'openai/gpt-6.1-terra';
const SECTIONS = ['Overview', 'Step-by-step algorithm', 'Medicines', 'Red flags', 'Safety-netting', 'References'];
const RULES = `Australian general practice desktop reference. Output one HTML fragment only (no html/body/style/script, no markdown fences).
Use <h2>, <h3>, <ul>/<li> dot points, <table> with <thead>, <strong> key words, <p class="warn"> for red flags. Generic medicine names only. Own words. Real citable sources (Sport Integrity Australia, WADA Code and Prohibited List, RACGP, state road-safety and police legislation, Therapeutic Guidelines, AMH).
Sections as <h2> with exactly these titles in order: ${SECTIONS.map((s) => `"${s}"`).join(', ')}, plus any extra <h2> sections needed. At least 1800 words. Medicolegal topics: no ABCDE; use consent, chain-of-custody, capacity and statutory frameworks; state differences in a table.`;
const GUIDES = [
  ['anti-doping-drug-testing', 'Anti-doping, sports drug testing and therapeutic use exemptions for GPs (Australia): WADA Prohibited List categories, Sport Integrity Australia, prescribing for athletes, checking medicines and supplements, doping control step by step (notification, chaperone, urine and blood sample, partial samples, declarations), whereabouts, therapeutic use exemption applications (retroactive vs in advance, evidence needed), adverse analytical findings, B sample, inadvertent doping, common prohibited medicines in GP (pseudoephedrine, glucocorticoids, beta-2 agonists thresholds, diuretics, beta blockers in some sports, testosterone, insulin, cannabinoids).'],
  ['police-blood-alcohol-testing', 'Doctor, I was stopped by police for drink driving and want my own blood alcohol test: forensic and medicolegal guide for Australian GPs. Prescribed concentration of alcohol limits (0.05, zero for learners/provisional/heavy vehicle), breath vs blood analysis, police-requested blood samples vs patient-requested independent samples, consent, identity, chain of custody, sample collection (non-alcohol swab, grey-top fluoride oxalate tubes, sealing, labelling, storage), back-calculation limits and Widmark, interpretation, documentation and reports, refusing to act as expert, state and territory differences table, fitness to drive (Austroads Assessing Fitness to Drive), alcohol use assessment (AUDIT-C, brief intervention) and treatment medicines (acamprosate, naltrexone, disulfiram, thiamine, withdrawal benzodiazepine regimens).'],
];
for (const [slug, brief] of GUIDES) {
  const out = `public/chat-guides/${slug}.html`;
  if (existsSync(out)) { console.log('exists', slug); continue; }
  let last = [];
  for (let i = 0; i < 3; i++) {
    const r = await generateResponse({ model: MODEL, instructions: RULES, input: [{ role: 'user', content: `Write the guide: ${brief}${last.length ? `\nFix: ${last.join('; ')}` : ''}` }] });
    const html = (r.output ?? []).flatMap((o) => o.content ?? []).filter((c) => c.type === 'output_text').map((c) => c.text).join('').replace(/^```html?\s*|```\s*$/g, '').trim();
    last = checkPage(html, SECTIONS);
    if (!last.length) { writeFileSync(out, html, { flag: 'wx' }); console.log('wrote', slug, html.length); break; }
    console.log('retry', slug, last);
  }
}
