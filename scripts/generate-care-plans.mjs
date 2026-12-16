// DEVELOPMENT ONLY. Writes care plan sheets (public/care-plans/<slug>.html) with the Lovable AI Gateway.
// Sheets are marked "AI-drafted, unreviewed" in the app; the published app makes no AI calls.
// Usage: bun scripts/generate-care-plans.mjs   (skips sheets that already exist)
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { generateResponse, PaymentRequiredError, PermissionDeniedError } from '@lovable.dev/ai-gateway';
import { MODEL } from './generate-presentations.mjs';

const OUT = 'public/care-plans';
const src = readFileSync('src/lib/carePlans.ts', 'utf8');
const plans = [...src.matchAll(/slug: "([^"]+)", group: G\d, title: "([^"]+)", brief: "([^"]+)"/g)].map((m) => ({ slug: m[1], title: m[2], brief: m[3] }));
const BRANDS = /\b(Panadol|Nurofen|Ventolin|Seretide|Symbicort|Lipitor|Crestor|Zoloft|Lexapro|Endone|OxyContin|Valium|Lasix|Nexium|Ozempic|Mounjaro|Wegovy|Jardiance|Forxiga|Januvia|Diabex|Entresto|Lyrica|Tramal|Palexia)\b/;
const RULES = `You write one Australian general practice care plan / health assessment sheet as an HTML fragment (no <html>, <head>, <body>, scripts or styles; use h2, h3, p, ul, ol, table).
Use exactly these h2 sections in order: 1. Who is eligible; 2. MBS items and claiming frequency; 3. Before you start; 4. Step-by-step consult; 5. Worked example (a filled-in plan for a fictional patient, as tables of problems, goals, actions, who, when); 6. Review and recall; 7. Team and referrals; 8. Paperwork and consent; 9. Common mistakes; 10. References.
Rules: current MBS (from 1 July 2025 GPMP 721 and TCA 723 are retired, replaced by GPCCMP prepare 965 and review 967, video 92029/92030); mention retired items only with the word "retired". Generic medicine names only, no brands except vaccines. Include relevant targets, thresholds and screening intervals. Culturally safe, plain, teach-back and time-bound safety-netting where relevant. Cite real Australian sources first (RACGP Red Book, RACGP guidelines, MBS Online, Department of Health and Aged Care, Therapeutic Guidelines, AMH, Australian Immunisation Handbook, condition bodies such as Diabetes Australia, Lung Foundation, Heart Foundation, Kidney Health Australia), then others. Output only the HTML.`;
export function checkCarePlan(html) {
  const p = [];
  if ((html.match(/<h2/g) ?? []).length < 10) p.push('needs all 10 sections');
  const b = html.match(BRANDS); if (b) p.push(`brand name ${b[1]}`);
  if (/<script|<style/i.test(html)) p.push('no scripts or styles');
  for (const n of ['721', '723']) for (const m of html.matchAll(new RegExp(`\\b${n}\\b`, 'g'))) if (!/retired/i.test(html.slice(Math.max(0, m.index - 250), m.index + 40))) p.push(`${n} not marked retired`);
  return p;
}
const text = (r) => (r.output ?? []).flatMap((o) => o.content ?? []).filter((c) => c.type === 'output_text').map((c) => c.text).join('').replace(/^```html?\s*|```\s*$/g, '').trim();
if (import.meta.main) {
  mkdirSync(OUT, { recursive: true });
  for (const p of plans) {
    const f = `${OUT}/${p.slug}.html`; if (existsSync(f)) continue;
    let problems = [];
    for (let a = 0; a < 2; a++) {
      try {
        const r = await generateResponse({ model: MODEL, instructions: RULES, input: [{ role: 'user', content: `Sheet: "${p.title}". Scope: ${p.brief}${problems.length ? `\nFix: ${problems.join('; ')}` : ''}` }] });
        const html = text(r); problems = checkCarePlan(html);
        if (!problems.length) { writeFileSync(f, html, { flag: 'wx' }); console.log('saved', p.slug); break; }
      } catch (e) { if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) throw e; problems = [String(e.message)]; }
    }
    if (problems.length) console.log('held', p.slug, problems.join('; '));
  }
}
