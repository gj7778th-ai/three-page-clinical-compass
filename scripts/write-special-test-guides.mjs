// DEVELOPMENT ONLY (owner 12 Dec 2026): full "Special tests – how to do them" guide for every physical examination sheet.
// Reads the built sheet text, writes drafts/chat-extracts/exam-modules/special-tests/<slug>.md (skips existing; --force rewrites).
// Usage: bun scripts/write-special-test-guides.mjs [--force] [slug...]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { generateResponse } from '@lovable.dev/ai-gateway';
const OUT = 'drafts/chat-extracts/exam-modules/special-tests';
const args = process.argv.slice(2); const force = args.includes('--force'); const only = args.filter((a) => !a.startsWith('--'));
const index = JSON.parse(readFileSync('public/exam-modules/index.json', 'utf8'));
const RULES = `You write clear physical-examination teaching for Australian GPs and exam candidates (AMC, RACGP, ACRRM). Own words; no book, website or author names; generic drug names only.
From the examination sheet given, take EVERY special test, sign, manoeuvre or bedside test it names (named tests such as Ober, Thomas, Lachman, Phalen, Dix–Hallpike, HINTS, Romberg, Murphy, Rovsing, Trendelenburg, cough impulse, transillumination, Buerger, Allen, Tinel, Froment, Kernig, etc.), and add any standard special test for this region that the sheet omits.
Group them under bold group headings (e.g. **Ligaments**). For each test write Markdown EXACTLY in this shape, with a blank line between tests:

#### <Test name> (<other names if any>)
- **Purpose:** what it tests (structure or condition).
- **Position:** patient position and where the examiner stands.
- **Steps:**
  1. full clear sentence
  2. full clear sentence
  3. full clear sentence (3 to 6 steps, each a complete instruction with angles, hand placement and what to ask the patient)
- **Positive finding:** exactly what you see, feel or the patient reports.
- **Means:** what a positive result suggests, and what a negative result means where useful.
- **Tip:** one practical tip or caution (comparison with the other side, pain, contraindication).

No introduction, no closing, no references.`;
const textOf = (r) => r.output_text ?? r.output?.flatMap((o) => o.content ?? []).map((c) => c.text ?? '').join('') ?? '';
const slugs = Object.keys(index).filter((s) => !['history', 'mse', 'development', 'speech', 'amc-stations'].includes(s) && (!only.length || only.includes(s)));
let i = 0;
async function work() {
  while (i < slugs.length) {
    const slug = slugs[i++]; const f = `${OUT}/${slug}.md`;
    if (existsSync(f) && !force) continue;
    const html = readFileSync(`public/exam-modules/${slug}.html`, 'utf8').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 16000);
    let t = '';
    for (let k = 0; k < 3 && (t.match(/\*\*Positive finding:\*\*/g) ?? []).length < 2; k++) {
      try { t = textOf(await generateResponse({ model: 'openai/gpt-6.1-terra', instructions: RULES, input: [{ role: 'user', content: `Sheet: ${index[slug]}\n\n${html}` }] })).trim(); } catch (e) { console.log('ERR', slug, String(e).slice(0, 120)); }
    }
    if ((t.match(/\*\*Positive finding:\*\*/g) ?? []).length < 2) { console.log('FAIL', slug); continue; }
    writeFileSync(f, t + '\n'); console.log('ok', slug, (t.match(/^#### /gm) ?? []).length);
  }
}
await Promise.all(Array.from({ length: 6 }, work));
