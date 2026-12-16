// DEVELOPMENT ONLY. Writes Australian general practice patient information leaflets with the Lovable AI Gateway.
// Owner decision 9 Dec 2026: patient leaflets must be detailed (at least 400 common topics). The published app makes no AI calls;
// this script only writes draft JSON into drafts/, which scripts/build-patient-leaflets.mjs then copies into the offline app.
// Usage: bun scripts/generate-patient-leaflets.mjs [--batch 10] [--only "Exact topic name"] [--system "Respiratory"]
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { generateResponse, GatewayError, PaymentRequiredError, PermissionDeniedError } from '@lovable.dev/ai-gateway';

export const MODEL = 'openai/gpt-6.1-terra'; // owner asked for no Astra models
const OUT = 'drafts/ai-generated/leaflets', HELD = 'drafts/ai-generated/leaflet-held.json';
const TOPICS = 'scripts/patient-leaflet-topics.json';
const BRANDS = /\b(Panadol|Nurofen|Ventolin|Lipitor|Crestor|Zoloft|Lexapro|Endone|OxyContin|Valium|Xanax|Augmentin|Keflex|Voltaren|Celebrex|Lyrica|Ozempic|Mounjaro|Wegovy|Saxenda|Duromine|Contrave|Xenical|Eliquis|Xarelto|Pradaxa|Lasix|Nexium|Somac|Seroquel|Zyprexa|Risperdal|Tramal|Targin|Palexia|Amlor|Glucophage|Metformin Sandoz|Xtandi|Erelzi|Enbrel|Humira|Cortiment|Fleet|Klacid|Pylera|Mogamulizumab)\b/i;
export const SOURCES = [
  'https://www.healthdirect.gov.au/',
  'https://www.healthdirect.gov.au/conditions',
  'https://www.healthdirect.gov.au/medicines',
  'https://www.betterhealth.vic.gov.au/health/healthyliving',
  'https://www.racgp.org.au/clinical-resources/clinical-guidelines',
  'https://www.cancer.org.au/',
  'https://www.cancer.org.au/cancer-information',
  'https://www.diabetesaustralia.com.au/',
  'https://www.heartfoundation.org.au/',
  'https://lungfoundation.com.au/',
  'https://www.kidney.org.au/',
  'https://arthritis.org.au/',
  'https://www.sane.org.au/',
  'https://www.beyondblue.org.au/',
  'https://www.pregnancybirthbaby.org.au/',
];

const RULES = `You write ONE Australian general practice patient information leaflet as JSON, for a patient (reading age about 12) handed out by their GP.
Return JSON only, with exactly these keys and nothing else:
{"system":"","problem":"","name":"","intro":"","symptoms":"","diagnosis":"","home":"","course":"","treatment":"","review":"","urgent":"","emergency":"","prevention":"","source":""}
Rules:
- "system", "problem" and "name" must be copied exactly from the topic you are given.
- Australian English. Plain words, no jargon; if a clinical word is needed, explain it in the same sentence. Address the reader as "you".
- Detailed, not token: every section must carry real, specific, usable content. Use short bullet lines that each start with "- " for any section with more than one point.
- Never invent statistics, never give an exact personal dose, and never tell the reader to stop a medicine. Say "follow the dose on your label" and "ask your pharmacist".
- Medicines: name them by generic (chemical) name only, never a brand or trade name; mention the class and what it does, and say the prescriber chooses what suits the reader.
- Pregnancy, breastfeeding, children, older adults and Aboriginal and Torres Strait Islander readers: mention the relevant caveat where it applies.
- "intro": 2-3 sentences on what the condition is and the reassuring headline.
- "symptoms": the common symptoms plus the less obvious ones.
- "diagnosis": how the GP works it out, which tests may be used and why, and when no test is needed.
- "home": concrete self-care a person can start today (rest, fluids, heat or cold, activity, diet, sleep, wound care as relevant).
- "course": realistic timeline - what improves when, and when to expect recovery.
- "treatment": what the GP may offer - medicine classes in generic names, non-medicine options, referrals, and what to do if the first option does not work.
- "review": the planned GP follow-up (timeframe and what will be checked).
- "urgent": signs that need same-day medical care (not an emergency).
- "emergency": signs that mean call 000 or go to the emergency department now.
- "prevention": how to stop it coming back or prevent complications.
- "source": copy EXACTLY ONE of these URLs, unchanged:
${SOURCES.map((s) => '- ' + s).join('\n')}
- No URLs anywhere else, no patient names or identifiers, no markdown headings, no emojis, no asterisks.`;

const textOf = (r) => (r.output ?? []).flatMap((o) => o.content ?? []).filter((c) => c.type === 'output_text').map((c) => c.text).join('');
const words = (s) => String(s ?? '').trim().split(/\s+/).filter(Boolean).length;
const lines = (s) => String(s ?? '').split('\n').map((l) => l.trim()).filter(Boolean);

/** Checks beyond the JSON shape; returns problems (empty = pass). */
export function checkLeaflet(doc, topic) {
  const p = [];
  for (const k of ['system','problem','name','intro','symptoms','diagnosis','home','course','treatment','review','urgent','emergency','prevention','source']) {
    if (typeof doc[k] !== 'string' || !doc[k].trim()) p.push(`missing ${k}`);
  }
  if (p.length) return p;
  if (doc.name !== topic.name) p.push('name must match the topic');
  if (doc.system !== topic.system) p.push('system must match the topic');
  if (doc.problem !== topic.problem) p.push('problem must match the topic');
  const w = Object.fromEntries(['intro','symptoms','diagnosis','home','course','treatment','review','urgent','emergency','prevention'].map((k) => [k, words(doc[k])]));
  const floor = { intro: 20, symptoms: 40, diagnosis: 35, home: 55, course: 25, treatment: 55, review: 20, urgent: 25, emergency: 20, prevention: 25 };
  for (const [k, n] of Object.entries(floor)) if (w[k] < n) p.push(`${k} too short (${w[k]} < ${n} words)`);
  if (w.intro > 120) p.push('intro too long');
  const total = Object.values(w).reduce((a, b) => a + b, 0);
  if (total < 380) p.push(`leaflet too short overall (${total} words)`);
  for (const k of ['symptoms','home','treatment']) if (lines(doc[k]).length < 3) p.push(`${k} needs at least 3 bullet lines`);
  for (const k of ['symptoms','home','treatment','urgent','emergency']) {
    const bad = lines(doc[k]).filter((l) => l.startsWith('- ')).length;
    if (bad < 2) p.push(`${k} bullets must each start with "- "`);
  }
  const brand = JSON.stringify(doc).match(BRANDS); if (brand) p.push(`brand name ${brand[1]}`);
  if (!SOURCES.includes(doc.source.trim())) p.push('source must be copied exactly from the allowed list');
  if (/https?:\/\//.test(JSON.stringify(doc).replace(/"source":"[^"]*"/, ''))) p.push('extra URL in the leaflet');
  if (/[#*_`]|^\d+\.\s/m.test(JSON.stringify(doc))) p.push('markdown or numbering markup found');
  if (/000|ambulance/.test(doc.urgent) && !/000|ambulance/.test(doc.emergency)) p.push('emergency section must name 000');
  return p;
}

async function writeOne(topic, example) {
  const r = await generateResponse({
    model: MODEL,
    instructions: RULES,
    input: [{ role: 'user', content: `Return JSON only. EXAMPLE (style and depth to match):\n${example}\n\nWrite the leaflet for this topic:\nsystem: ${topic.system}\nproblem: ${topic.problem}\nname: ${topic.name}` }],
    text: { format: { type: 'json_object' } },
  });
  return JSON.parse(textOf(r));
}

export async function runBatch({ root = process.cwd(), batch = 10, only = '', system = '' } = {}) {
  mkdirSync(resolve(root, OUT), { recursive: true });
  const held = existsSync(resolve(root, HELD)) ? JSON.parse(readFileSync(resolve(root, HELD), 'utf8')) : {};
  const topics = JSON.parse(readFileSync(resolve(root, TOPICS), 'utf8'));
  const example = JSON.stringify(JSON.parse(readFileSync(resolve(root, 'public/tools/patient-info/leaflets.json'), 'utf8'))[0], null, 1);
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const todo = topics.filter((t) => {
    if (only && t.name !== only) return false;
    if (system && t.system !== system) return false;
    if (held[slug(t.name)]) return false;
    return !existsSync(resolve(root, OUT, `${slug(t.name)}.json`));
  }).slice(0, batch);
  const done = [];
  for (const topic of todo) {
    let doc, problems = [];
    for (let attempt = 0; attempt < 2; attempt++) {
      try { doc = await writeOne(topic, example); }
      catch (e) {
        if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) throw e; // stop the whole run
        problems = [e instanceof GatewayError ? `gateway ${e.code}` : `bad JSON: ${e.message}`];
        if (e instanceof GatewayError) break;
        continue;
      }
      problems = checkLeaflet(doc, topic);
      if (!problems.length) break;
    }
    const key = slug(topic.name);
    if (problems.length) { held[key] = problems; writeFileSync(resolve(root, HELD), JSON.stringify(held, null, 1)); continue; }
    writeFileSync(resolve(root, OUT, `${key}.json`), JSON.stringify({ ...doc, system: topic.system, problem: topic.problem, name: topic.name }, null, 1), { flag: 'wx' });
    writeFileSync(resolve(root, HELD), JSON.stringify(held, null, 1));
    done.push(topic.name);
  }
  return { written: done.length, held: todo.filter((t) => held[slug(t.name)]).map((t) => t.name), remaining: topics.filter((t) => !existsSync(resolve(root, OUT, `${slug(t.name)}.json`)) && !held[slug(t.name)]).length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const a = process.argv, bi = a.indexOf('--batch');
  console.log(JSON.stringify(await runBatch({ batch: bi > 0 ? Number(a[bi + 1]) : 10, only: a.includes('--only') ? a[a.indexOf('--only') + 1] : '', system: a.includes('--system') ? a[a.indexOf('--system') + 1] : '' })));
}
