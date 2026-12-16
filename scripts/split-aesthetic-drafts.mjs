// Splits recovered aesthetic chat replies (drafts/chat-extracts/raw/2026-12-05-aesthetic) into one Part 4 sheet per
// procedure in batch b12 (Procedure 142+). The model only re-arranges the chat's own words into the standard headings;
// gaps are marked, brand names swapped for generic names. Dev-time only, exclusive create, flagged unreviewed.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { generateResponse } from '@lovable.dev/ai-gateway';
import { MODEL } from './generate-presentations.mjs';
const SRC = 'drafts/chat-extracts/raw/2026-12-05-aesthetic', B = 'drafts/procedure-atlas-src/batches/b12';
const HEADS = ['Indications & contraindications', 'Equipment', 'Step-by-step technique', 'Pitfalls & tips', 'Aftercare & complications'];
const RULES = `Split this chat reply into separate aesthetic procedures. For each return {"title", "summary" (one line), "sections": {${HEADS.map((h) => `"${h}"`).join(', ')}}} with markdown dot points / numbered steps.
Use ONLY facts and wording present in the reply; never add clinical claims. If a heading has nothing in the reply write "_Not covered in the source draft — to be written._".
Replace brand names with generic names (e.g. Botox→onabotulinumtoxinA, Profhilo→high/low molecular weight hyaluronic acid, Belkyra→deoxycholic acid). Drop chat prompts ("would you like", build mode). No references or author names.
Regulatory, consent, danger-zone or treatment-sequencing material goes into ONE procedure titled "Aesthetic practice essentials: <topic>". Return {"procedures":[...]}.`;
const textOf = (r) => (r.output ?? []).flatMap((o) => o.content ?? []).filter((c) => c.type === 'output_text').map((c) => c.text).join('');
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const BRAND = /\b(botox|dysport|xeomin|profhilo|belkyra|rejuran|plinest|juvederm|restylane|belotero|sculptra|radiesse|ellman|intralipid|aethoxysklerol|fibro-vein|naropin|diamox|monocryl|vicryl|prolene|driclor)\b/i;
const outFile = 'drafts/ai-generated/aesthetic-split.json';
const all = existsSync(outFile) ? JSON.parse(readFileSync(outFile, 'utf8')) : {};
await Promise.all(readdirSync(SRC).filter((f) => f.startsWith('message-')).filter((f) => !all[f]).map(async (f) => {
  const body = readFileSync(`${SRC}/${f}`, 'utf8').replace(/^[\s\S]*?\nContent:\n/, '');
  for (let t = 0; t < 2 && !all[f]; t++) try {
    const r = await generateResponse({ model: MODEL, instructions: RULES, text: { format: { type: 'json_object' } }, input: [{ role: 'user', content: 'Return JSON.\n' + body.slice(0, 60000) }] });
    all[f] = JSON.parse(textOf(r)).procedures;
  } catch (e) { console.error(f, String(e).slice(0, 80)); }
}));
writeFileSync(outFile, JSON.stringify(all, null, 1));
// Deterministic write-out: unique titles, numbered from 142 in source order.
// Later restatements of a topic already written above (checked by hand, 5 Dec 2026).
const SKIP = new Set(['trichloroacetic-acid-cross', 'tca-cross', 'upper-blepharoplasty', 'dermal-filler-vascular-occlusion-emergency-protocol', 'lower-extremity-sclerotherapy']);
const seen = new Set(); const adds = []; let n = 142;
for (const f of Object.keys(all).sort()) for (const p of all[f] ?? []) {
  const k = slugify(p.title); if (!p.title || seen.has(k) || /\bflap\b/i.test(p.title) || SKIP.has(k)) continue;
  const empty = HEADS.filter((h) => !String(p.sections?.[h] ?? '').trim() || /Not covered in the source/.test(String(p.sections?.[h]))).length;
  if (empty >= 3) continue; // catalogue lists only name a treatment; a page needs real content
  const words = new Set(k.split('-').filter((w) => w.length > 2));
  if ([...seen].some((o) => { const O = new Set(o.split('-').filter((w) => w.length > 2)); const i = [...words].filter((w) => O.has(w)).length; return i / (words.size + O.size - i || 1) >= 0.6; })) continue;
  seen.add(k);
  const num = n++, slug = `procedure-${num}-${k}`, code = `Procedure ${num}`;
  const secs = [{ heading: 'Status', md: '> AI-drafted, unreviewed teaching draft recovered from the owner\'s aesthetic medicine chats (5 Dec 2026). Verify drugs, doses and protocols locally.' },
    ...HEADS.map((h) => ({ heading: h, md: String(p.sections?.[h] ?? '').replace(new RegExp(BRAND.source, 'gi'), (m) => `[brand removed: ${m}]`) }))];
  const file = `${B}/sheets/${slug}.json`;
  if (!existsSync(file)) writeFileSync(file, JSON.stringify({ sections: secs, checklist: [] }, null, 1), { flag: 'wx' });
  adds.push({ slug, code, num, title: p.title, section: 'aesthetic', summary: p.summary ?? '', source: 'Aesthetic medicine chat drafts', difficulty: null });
}
writeFileSync(`${B}/catalog_additions_batch12.json`, JSON.stringify(adds, null, 1));
console.log(adds.length, 'sheets;', Object.keys(all).length, 'replies');
