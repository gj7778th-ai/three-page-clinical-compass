// DEVELOPMENT ONLY. Writes emergency sheets in the GP Atlas Emergency Template (17 sections) to public/emergency/<id>.json,
// marked "AI-drafted, unreviewed". Never overwrites an existing sheet. Usage: bun scripts/generate-emergency-sheets.mjs [--limit N]
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { generateResponse, PaymentRequiredError, PermissionDeniedError } from '@lovable.dev/ai-gateway';
import { MODEL } from './generate-presentations.mjs';

const DIR = resolve('public/emergency');
const TOPICS = JSON.parse(readFileSync(resolve('scripts/emergency-topics.json'), 'utf8'));
const BRANDS = /\b(Panadol|Nurofen|Ventolin|Seretide|Symbicort|Lipitor|Valium|Xanax|Augmentin|Keflex|Voltaren|Lasix|Nexium|Endone|Tramal|Narcan)\b/;
export const SECTIONS = ['initialNotification','similarPresentations','urgency','first30Seconds','first5Minutes','teamDelegation','primarySurvey','discriminatingQuestions','focusedHistory','examination','investigations','differentials','management','medications','procedures','specialPopulations','reassessment','disposition','isbar','documentation','safetyNetting','criticalErrors','checklist','references'];
const SHAPE = `{
 "initialNotification": "realistic call or message that starts the scenario",
 "similarPresentations": ["..."],
 "urgency": "Immediate life-threatening | Time-critical | Urgent — one line why",
 "first30Seconds": ["..."], "first5Minutes": ["..."], "teamDelegation": ["role: task"],
 "primarySurvey": [{"step":"D/R/S/A/B/C/D/E…","assess":"...","positives":"...","act":"..."}],
 "discriminatingQuestions": [{"question":"...","consider":"..."}],
 "focusedHistory": ["SOCRATES / AMPLE / systems review items"],
 "examination": ["..."], "investigations": [{"test":"...","interpretation":"..."}],
 "differentials": [{"diagnosis":"...","features":"...","notToMiss":true}],
 "management": [{"step":"...","detail":"..."}],
 "medications": [{"drug":"generic name","indication":"...","adult":"dose, route, repeat, max","child":"mg/kg dose, max","notes":"contraindications, adverse effects, monitoring"}],
 "procedures": ["equipment / procedure with competence note"],
 "specialPopulations": [{"group":"...","advice":"..."}],
 "reassessment": ["deterioration triggers"], "disposition": ["..."],
 "isbar": {"I":"...","S":"...","B":"...","A":"...","R":"..."},
 "documentation": ["..."], "safetyNetting": ["..."], "criticalErrors": ["..."], "checklist": ["..."],
 "references": ["Publisher. Title. Year."]
}`;

// Short crisp format (owner, 2 Dec 2026) for topics after EMG-050: fewer sections, terse bullets.
export const SHORT_SECTIONS = ['initialNotification','urgency','first30Seconds','first5Minutes','primarySurvey','discriminatingQuestions','investigations','differentials','management','medications','disposition','safetyNetting','criticalErrors','references'];
const SHORT_SHAPE = `{
 "initialNotification": "one-line call or message", "urgency": "Immediate life-threatening | Time-critical | Urgent — why",
 "first30Seconds": ["≤4 items"], "first5Minutes": ["≤5 items"],
 "primarySurvey": [{"step":"A/B/C/D/E…","assess":"...","act":"..."}],
 "discriminatingQuestions": [{"question":"...","consider":"..."}],
 "investigations": [{"test":"...","interpretation":"..."}],
 "differentials": [{"diagnosis":"...","features":"...","notToMiss":true}],
 "management": [{"step":"...","detail":"..."}],
 "medications": [{"drug":"generic name","adult":"dose, route, repeat, max","child":"mg/kg, max"}],
 "disposition": ["..."], "safetyNetting": ["..."], "criticalErrors": ["..."], "references": ["Publisher. Title. Year."]
}`;
export const isShort = (id) => Number(id.slice(4)) > 50;

export function checkEmergency(s) {
  const missing = (isShort(s.id) ? SHORT_SECTIONS : SECTIONS).filter((k) => s[k] == null || (Array.isArray(s[k]) && !s[k].length) || s[k] === '');
  if (missing.length) return `missing ${missing.join(',')}`;
  if (!Array.isArray(s.primarySurvey) || s.primarySurvey.length < 5) return 'primary survey too short';
  if (!Array.isArray(s.medications)) return 'medications not a list';
  if (BRANDS.test(JSON.stringify(s))) return 'brand name';
  return null;
}

async function writeOne([id, title, category]) {
  const r = await generateResponse({
    model: MODEL,
    instructions: `You write emergency sheets for Australian general practice (GP Atlas Emergency Template). Unstable patient: DRSABCD and ABCDE first, then discriminating questions, SOCRATES/AMPLE and systems review. Follow ANZCOR, ARC, ASCIA, Therapeutic Guidelines, AMH, RCH, RACGP (own words). Medicines: generic names only (no brands except vaccines), every relevant agent, adult and child doses with concentration, route, repeat and maximum. List all differentials including rare and not-to-be-missed. Practical, concise bullet text.${isShort(id) ? ' SHORT CRISP FORMAT: each list at most 4-6 items, each item one line (under 20 words), no prose paragraphs.' : ''} Output JSON only, exactly the shape given.`,
    input: [{ role: 'user', content: `Return JSON for emergency presentation "${title}" (category ${category}). Shape:\n${isShort(id) ? SHORT_SHAPE : SHAPE}` }],
    text: { format: { type: 'json_object' } },
  });
  const text = (r.output ?? []).flatMap((o) => o.content ?? []).filter((c) => c.type === 'output_text').map((c) => c.text).join('');
  const s = { id, title, category, ...JSON.parse(text), review: 'AI-drafted, unreviewed', reviewDate: null, region: 'Australia' };
  const bad = checkEmergency(s);
  if (bad) throw new Error(bad);
  writeFileSync(resolve(DIR, `${id}.json`), JSON.stringify(s, null, 1), { flag: 'wx' });
}

export function writeIndex() {
  const have = new Set(readdirSync(DIR).filter((f) => /^EMG-\d+\.json$/.test(f)).map((f) => f.slice(0, -5)));
  // Topic list is re-read so list curation (scripts/curate-emergency-list.mjs) is reflected; seeAlso links sheets on the same emergency.
  const topics = JSON.parse(readFileSync(resolve('scripts/emergency-topics.json'), 'utf8'));
  const cur = existsSync(resolve('scripts/emergency-curation.json')) ? JSON.parse(readFileSync(resolve('scripts/emergency-curation.json'), 'utf8')) : { seeAlso: [] };
  const also = (id) => [...new Set(cur.seeAlso.filter((g) => g.includes(id)).flat().filter((x) => x !== id))];
  writeFileSync(resolve(DIR, 'index.json'), JSON.stringify(topics.map(([id, title, category]) => ({ id, title, category, written: have.has(id), ...(also(id).length ? { seeAlso: also(id) } : {}) })), null, 1));
}

/** Load development-authored JSON through the same gate and exclusive writer as the AI path; no model call. */
export function writeAuthored(file = 'scripts/emergency-orthopaedic-sheets.json') {
  const drafts = JSON.parse(readFileSync(resolve(file), 'utf8'));
  if (!Array.isArray(drafts) || !drafts.length) throw new Error('Authored batch must be a non-empty array');
  const prepared = [], problems = [];
  for (const d of drafts) {
    const topic = TOPICS.find(([id]) => id === d.id);
    if (!topic) { problems.push(`${d.id}: not listed in emergency-topics.json`); continue; }
    if (existsSync(resolve(DIR, `${d.id}.json`))) { problems.push(`${d.id}: sheet already exists`); continue; }
    const s = { ...d, title: topic[1], category: topic[2], review: 'AI-drafted, unreviewed', reviewDate: null, region: 'Australia', sourceCheck: d.sourceCheck ?? 'Source-linked draft; not clinician approved.' };
    const bad = checkEmergency(s);
    if (bad) problems.push(`${d.id}: ${bad}`);
    prepared.push(s);
  }
  if (problems.length) throw new Error(problems.join('\n'));
  for (const s of prepared) writeFileSync(resolve(DIR, `${s.id}.json`), JSON.stringify(s, null, 1), { flag: 'wx' });
  writeIndex();
  console.log(`Authored batch: ${prepared.map((s) => s.id).join(', ')} written and validated; no AI call.`);
}

if (process.argv[1]?.endsWith('generate-emergency-sheets.mjs')) {
  mkdirSync(DIR, { recursive: true });
  const a = process.argv;
  if (a.includes('--authored')) {
    writeAuthored(a[a.indexOf('--authored') + 1]?.endsWith('.json') ? a[a.indexOf('--authored') + 1] : undefined);
  } else {
    const limit = a.includes('--limit') ? Number(a[a.indexOf('--limit') + 1]) : Infinity;
    const todo = TOPICS.filter(([id]) => !existsSync(resolve(DIR, `${id}.json`))).slice(0, limit);
    const fail = [];
    for (let i = 0; i < todo.length; i += 5) {
      await Promise.all(todo.slice(i, i + 5).map(async (t) => {
        for (let k = 0; k < 2; k++) {
          try { await writeOne(t); console.log(t[0], 'ok'); return; }
          catch (e) { if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) throw e; console.log(t[0], 'retry', e.message); }
        }
        fail.push(t[0]);
      }));
      writeIndex();
    }
    writeIndex();
    console.log(JSON.stringify({ failed: fail }));
  }
}
