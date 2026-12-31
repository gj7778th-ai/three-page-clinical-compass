// DEVELOPMENT ONLY (owner-approved AI). Appends 1–2 broader-context examiner questions to chosen PESCI cases so each has
// 5–6 tasks; existing tasks unchanged. New tasks carry added:true; originals backed up. Usage: bun scripts/broaden-pesci.mjs 1 2 ...
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { generateResponse } from '@lovable.dev/ai-gateway';
const MODEL = 'openai/gpt-6.1-terra';
const RULE = `You extend an Australian RACGP PESCI practice case with broader-context examiner questions. Choose themes fitting the case from: rural/after-hours limits and transfer; cultural safety incl. Aboriginal and Torres Strait Islander patients; medicolegal duties, mandatory reporting, documentation; team-based care and GP chronic condition management plans (MBS 965 preparation / 967 review; 721/723 are retired); prevention and population health; managing uncertainty and open disclosure.
Questions must not name the diagnosis. Generic medicine names only. Australian sources (RACGP, Therapeutic Guidelines, AMH, state law).
Return JSON {"tasks":[{"q","prompt" (short neutral follow-up),"model" (spoken answer 120-220 words),"points":[5-8 short marking points]}]}.`;
const textOf = (r) => r.output_text ?? r.output?.flatMap((o) => o.content ?? []).map((c) => c.text ?? '').join('') ?? '';
const wc = (t) => String(t).split(/\s+/).filter(Boolean).length;
mkdirSync('drafts/ai-generated/pesci-backup', { recursive: true });
const ixp = 'exam-bank/exam-studio/pesci/index.json'; const ix = JSON.parse(readFileSync(ixp, 'utf8'));
await Promise.all(process.argv.slice(2).map(async (n) => {
  const id = `PESCI-${String(n).padStart(3, '0')}`, p = `exam-bank/exam-studio/pesci/${id}.json`;
  const c = JSON.parse(readFileSync(p, 'utf8'));
  if (c.tasks.some((t) => t.added)) return console.log(id, 'already');
  const need = Math.min(2, Math.max(1, 6 - c.tasks.length));
  for (let a = 0; a < 2; a++) try {
    const r = await generateResponse({ model: MODEL, instructions: RULE, text: { format: { type: 'json_object' } },
      input: [{ role: 'user', content: `Return JSON with exactly ${need} new tasks. Case: ${c.title}. ${c.patient} Existing questions: ${c.tasks.map((t) => t.q).join(' | ')}` }] });
    const add = (JSON.parse(textOf(r)).tasks ?? []).slice(0, need);
    if (add.length !== need || !add.every((t) => t.q && t.prompt && wc(t.model) >= 100 && wc(t.model) <= 260 && t.points?.length >= 5 && t.points.length <= 8)) throw new Error('gate');
    if (!existsSync(`drafts/ai-generated/pesci-backup/${id}.json`)) writeFileSync(`drafts/ai-generated/pesci-backup/${id}.json`, JSON.stringify(c));
    c.tasks.push(...add.map((t) => ({ q: t.q, prompt: t.prompt, material: [], model: t.model, points: t.points, added: true })));
    if (c.tasks.length >= 6) c.minutes = 15;
    writeFileSync(p, JSON.stringify(c)); const it = ix.items.find((i) => i.id === id); if (it) it.tasks = c.tasks.length;
    return console.log(id, c.tasks.length);
  } catch (e) { if (a) console.log(id, 'failed', e.message); }
}));
writeFileSync(ixp, JSON.stringify(ix));
