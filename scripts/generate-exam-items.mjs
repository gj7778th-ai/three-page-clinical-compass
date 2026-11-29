// DEVELOPMENT ONLY. Writes missing Exam Studio items with AI (owner approved, 29 Nov 2026), marked
// "AI-drafted, unreviewed", into drafts/ai-generated/exam/; then rebuild with scripts/import-exam-studio.py.
// The published app makes no AI calls. Usage: bun scripts/generate-exam-items.mjs --format mcq --calls 10 --per 20
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { generateResponse, PaymentRequiredError, PermissionDeniedError } from '@lovable.dev/ai-gateway';

export const MODEL = 'openai/gpt-6.1-terra';
const TARGET = { mcq: 5000, emq: 450, kfp: 1500, stamps: 1000, cce: 600, osce: 600 }; // emq = sets of 8–10 cases (~4,000 cases)
const SHAPE = {
  mcq: '{"title","scenario" (rich vignette with age, sex, history, exam, results; ends with a question),"options":[5 strings],"correct_index":0-4,"explanation","answer_explanation_brief","option_by_option_v4":[5 strings, why each is right/wrong]}',
  emq: '{"theme","options":[12-15 strings],"vignettes":[8-10 x {"stem","answer_index","answer_text","brief_explanation"}]}',
  kfp: '{"title","scenario","task" ("Select up to N…"),"options":[10-15 strings],"correct_indices":[2-6 ints],"answer_texts":[…],"explanation","option_by_option_v4":[one per option]}',
  stamps: '{"title","scenario" (rural/remote ACRRM StAMPS),"tasks":[4 strings],"examiner_essentials","critical_errors","scoring_guidance"}',
  cce: '{"title","scenario","candidate_instructions","simulated_patient_opening","actor_prompts":[3-5],"model_answer","examiner_checklist" (RACGP domains with marks),"critical_errors":[…],"time_minutes":"15"}',
  osce: '{"title","alignment","scenario","candidate_task","simulated_patient_opening","actor_prompts":[3-5],"examiner_rubric","model_answer_brief","critical_errors","timing":"8–10 minutes"}',
};
const TOPICS = ['cardiology','respiratory','gastroenterology','endocrinology & diabetes','renal & urology','neurology','psychiatry & mental health','paediatrics','neonatology','obstetrics','gynaecology','sexual & reproductive health','men\'s health','older persons & palliative care','musculoskeletal & sports','dermatology','ophthalmology','ENT','infectious diseases & travel','haematology','oncology','emergency & trauma','Aboriginal & Torres Strait Islander health','rural & remote medicine','prescribing & pharmacology','preventive care & screening','ethics, law & professionalism','addiction medicine','occupational medicine','evidence-based medicine & statistics','allergy & immunology','genetics'];
const LEVEL_MIX = ['Moderate','Moderate','Difficult','Difficult','Very difficult'];
const LEVEL_DESC = { Moderate: 'typical fellowship candidate standard', Difficult: 'subtle discriminators, competing priorities, two-step reasoning', 'Very difficult': 'rare-but-important or atypical presentations, multimorbidity, guideline nuance; only strong candidates answer correctly' };
const RULES = `You write original postgraduate family-medicine exam items (RACGP AKT/KFP/CCE, ACRRM StAMPS, OSCE). Australian guidelines (Therapeutic Guidelines, AMH, RACGP Red Book, Immunisation Handbook, PBS/MBS). Generic medicine names only (vaccine brand names allowed). New patient names, original wording; never copy textbook text. EMQ sets must have 8-10 vignettes. KFP: 10-15 options, select up to 5-6 where appropriate. Clinically accurate, one defensible key.`;
const ok = {
  mcq: (i) => Array.isArray(i.options) && i.options.length >= 4 && Number.isInteger(i.correct_index) && i.correct_index < i.options.length && i.scenario,
  emq: (i) => Array.isArray(i.options) && i.options.length >= 8 && Array.isArray(i.vignettes) && i.vignettes.length >= 8 && i.vignettes.length <= 10 && i.vignettes.every((v) => Number.isInteger(v.answer_index) && v.answer_index < i.options.length),
  kfp: (i) => Array.isArray(i.options) && i.options.length >= 10 && Array.isArray(i.correct_indices) && i.correct_indices.length && i.correct_indices.every((n) => Number.isInteger(n) && n < i.options.length),
  stamps: (i) => i.title && i.scenario && Array.isArray(i.tasks),
  cce: (i) => i.title && i.scenario && i.model_answer,
  osce: (i) => i.title && i.scenario && i.candidate_task,
};
const arg = (k, d) => { const a = process.argv.indexOf(k); return a > 0 ? process.argv[a + 1] : d; };
const fmt = arg('--format', 'mcq'), calls = Number(arg('--calls', 5)), per = Number(arg('--per', fmt === 'emq' ? 2 : 8));
const OUT = resolve('drafts/ai-generated/exam'); mkdirSync(OUT, { recursive: true });
const have = () => JSON.parse(readFileSync('public/exam-studio/index.json', 'utf8')).formats[fmt]?.count ?? 0;
const textOf = (r) => r.output_text ?? r.output?.flatMap((o) => o.content ?? []).map((c) => c.text ?? '').join('') ?? '';

for (let c = 0; c < calls; c++) {
  if (have() >= TARGET[fmt]) { console.log(JSON.stringify({ fmt, done: true, count: have() })); break; }
  const level = LEVEL_MIX[(Date.now() / 1000 | 0) % 5], topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
  let items = [];
  try {
    const r = await generateResponse({ model: MODEL, instructions: RULES,
      input: [{ role: 'user', content: `Return JSON {"items":[...]} with ${per} distinct ${fmt.toUpperCase()} items on ${topic}, all at level "${level}" (${LEVEL_DESC[level]}). Each item shape: ${SHAPE[fmt]}. Vary age, setting and sex.` }],
      text: { format: { type: 'json_object' } } });
    items = (JSON.parse(textOf(r)).items ?? []).filter(ok[fmt]).map((i) => ({ ...i, difficulty: level === 'Very difficult' ? 'very difficult' : level === 'Difficult' ? 'difficult' : 'moderate', topic, source: 'AI-generated (development)', review: 'AI-drafted, unreviewed' }));
  } catch (e) {
    if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
    console.log(JSON.stringify({ error: String(e?.code ?? e?.message) })); continue;
  }
  if (items.length) {
    writeFileSync(resolve(OUT, `${fmt}-${Date.now()}.json`), JSON.stringify({ [fmt]: items }), { flag: 'wx' });
    execFileSync('python3', ['scripts/import-exam-studio.py', 'drafts/exam-studio-src'], { stdio: 'ignore' });
  }
  console.log(JSON.stringify({ fmt, call: c + 1, added: items.length, count: have() }));
}
