// DEVELOPMENT ONLY (owner 11 Dec 2026): writes surgical examination sheets as Markdown sources for build-exam-modules.py.
// Usage: bun scripts/write-surgical-exam-modules.mjs  (skips files that already exist)
import { existsSync, writeFileSync } from 'node:fs';
import { generateResponse } from '@lovable.dev/ai-gateway';
const DIR = 'drafts/chat-extracts/exam-modules/surgical';
export const SURGICAL = {
  wound: ['Wound Examination', 'surgical and traumatic wounds: type, age, healing stage, infection, dehiscence, haematoma/seroma, sutures/staples, scar assessment'],
  ulcer: ['Ulcer Examination', 'site, size, shape, edge, base, floor, depth, discharge, surrounding skin, regional nodes; venous, arterial, neuropathic, pressure, vasculitic, malignant (Marjolin) ulcers; ABPI'],
  lump: ['Lump Examination', 'the full lump scheme: site, size, shape, surface, edge, colour, temperature, tenderness, consistency, fluctuation, transillumination, pulsatility, compressibility, reducibility, bruit, fixity to skin and deep structures, regional nodes; lipoma, sebaceous/epidermoid cyst, ganglion, abscess, sarcoma red flags'],
  'lymph-nodes': ['Lymph Node Examination', 'cervical, supraclavicular (Virchow), axillary, epitrochlear, inguinal, popliteal nodes; technique; localised vs generalised lymphadenopathy; hepatosplenomegaly; causes'],
  thyroid: ['Thyroid Examination', 'inspection with swallow and tongue protrusion, palpation from behind, percussion for retrosternal extension, auscultation for bruit, Pemberton sign, tracheal position, thyroid status (hands, pulse, eyes, reflexes, proximal myopathy), eye signs'],
  salivary: ['Salivary Gland Examination', 'parotid and submandibular inspection and palpation, bimanual intraoral palpation, Stensen and Wharton duct openings, stones, facial nerve examination, cervical nodes; sialadenitis, pleomorphic adenoma, malignancy signs'],
  'abdominal-mass': ['Abdominal Mass Examination', 'liver, spleen, kidney, bladder, aortic aneurysm, colonic, ovarian/uterine and other masses; distinguishing spleen from kidney, ballotting, percussion, getting above the mass, movement with respiration, pulsatile vs transmitted'],
  hernia: ['Inguinal and Femoral Hernia Examination', 'standing and lying, cough impulse, reducibility, deep ring occlusion test, direct vs indirect vs femoral, scrotal extension, umbilical/incisional/epigastric hernias, strangulation and obstruction red flags'],
  scrotum: ['Scrotal Examination', 'testis, epididymis, spermatic cord, getting above the swelling, transillumination, hydrocele, varicocele, epididymal cyst, testicular tumour, torsion (absent cremasteric reflex, high-riding testis), epididymo-orchitis, inguinoscrotal hernia'],
  veins: ['Venous Examination of the Legs', 'varicose veins (great and small saphenous distribution), CEAP classification, skin changes, cough impulse, Trendelenburg and tourniquet tests, Perthes test, handheld Doppler, chronic venous insufficiency, superficial thrombophlebitis, DVT signs and Wells score'],
  arterial: ['Peripheral Arterial Examination', 'inspection, temperature, capillary refill, all pulses including aorta, bruits, Buerger test and angle, ABPI and toe pressures, claudication vs rest pain, acute limb ischaemia six Ps, gangrene'],
  'foot-ulcers': ['Foot Examination: Ulcers and Deformities', 'diabetic foot screen (inspection, footwear, 10 g monofilament, vibration, reflexes, pulses), ulcer assessment and probe-to-bone, Charcot foot, hallux valgus, hallux rigidus, claw and hammer toes, pes cavus and planus, risk categorisation and podiatry/high-risk foot service referral'],
};
const RULES = `You write an examination sheet for Australian GPs and exam candidates (RACGP CCE, ACRRM, AMC). Own words; no book or author names; no references section. Markdown only. Use these level-2 headings exactly, in order:
## Introduction and preparation
## Inspection
## Palpation
## Special tests
## Completing the examination
## Findings and what they mean
## Red flags and referral
## Exam tips
Use short dot points, bold key signs, a markdown table in "Findings and what they mean" (Finding | Suggests). Generic medicine names only. 600-1100 words.`;
if (!process.argv.includes("--osce")) for (const [slug, [title, scope]] of Object.entries(SURGICAL)) {
  const f = `${DIR}/${slug}.md`; if (existsSync(f)) continue;
  const r = await generateResponse({ model: 'openai/gpt-6.1-terra', instructions: RULES, input: [{ role: 'user', content: `Sheet: ${title}. Cover: ${scope}. Start with "# ${title}".` }] });
  const t = r.output_text ?? r.output?.flatMap((o) => o.content ?? []).map((c) => c.text ?? '').join('') ?? '';
  writeFileSync(f, t.trim() + '\n', { flag: 'wx' }); console.log(slug, t.split(/\s+/).length);
}
// --osce (owner 11 Dec 2026): insert "## OSCE marking checklist" and "## Common examiner prompts" before "## Exam tips" where missing.
if (process.argv.includes('--osce')) {
  const { readFileSync } = await import('node:fs');
  const all = { ...Object.fromEntries(Object.entries(SURGICAL).map(([s, v]) => [`${DIR}/${s}.md`, v])), 'drafts/chat-extracts/exam-modules/supplements/breast.md': ['Breast Examination', 'full breast and axillary examination incl. chaperone, positions, quadrants, nipple, axillary and supraclavicular nodes, male breast'] };
  const OSCE = `Write two Markdown sections for an OSCE station on the named examination, for Australian exam candidates. Own words, no book/author names, generic medicine names only. Output exactly:
## OSCE marking checklist
A table with columns: # | Item | Done / Partly / Not done. 15-25 rows in exam order: introduction, identity, consent, chaperone where appropriate, hand hygiene, exposure and positioning, inspection, palpation, the named special tests for this examination, completing the examination, summary to examiner. Mark must-pass items with "**(must-pass)**" in the Item cell.
## Common examiner prompts
6-10 numbered items, each a bold examiner question then " — " and a 1-3 line model answer.`;
  const ok = (t) => /## OSCE marking checklist/.test(t) && /## Common examiner prompts/.test(t) && (t.match(/^\|\s*\d+\s*\|/gm) || []).length >= 15 && (t.match(/^\d+\.\s/gm) || []).length >= 6;
  for (const [f, [title, scope]] of Object.entries(all)) {
    const src = readFileSync(f, 'utf8'); if (src.includes('## OSCE marking checklist')) continue;
    let t = '';
    for (let i = 0; i < 3 && !ok(t); i++) {
      const r = await generateResponse({ model: 'openai/gpt-6.1-terra', instructions: OSCE, input: [{ role: 'user', content: `Examination: ${title}. Scope: ${scope}.` }] });
      t = (r.output_text ?? r.output?.flatMap((o) => o.content ?? []).map((c) => c.text ?? '').join('') ?? '').trim().replace(/^```\w*\n?|```$/g, '').trim();
    }
    if (!ok(t)) { console.log('FAIL', f); continue; }
    const out = src.includes('## Exam tips') ? src.replace('## Exam tips', t + '\n\n## Exam tips') : src.trimEnd() + '\n\n' + t + '\n';
    writeFileSync(f, out); console.log('ok', f);
  }
}
